import { detect } from 'detect-browser'
import 'normalize.css'
import React, { useEffect, useState } from 'react'
import { connect } from 'react-redux'
import '../common/Header.css'
import Loading from '../common/LoadingIcon.jsx'
import { ShowUserName } from '../common/ShowUserName'
import * as AccessToken from '../common/api/AccessToken.js'
import { getKeycloak, initKeycloak } from '../common/api/Keycloak.js'
import { PERIODS } from '../deriveConfig'
import isRedirecting from './actions/isRedirecting.js'
import updateFilingPeriod from './actions/updateFilingPeriod.js'
import { splitYearQuarter } from './api/utils.js'
import './app.css'
import BrowserBlocker from './common/BrowserBlocker.jsx'
import { FilingAnnouncement } from './common/FilingAnnouncement'
import { USER_FOUND, USER_SIGNED_OUT } from './constants'
import ConfirmationModal from './modals/confirmationModal/container.jsx'
import { login, refresh } from './utils/keycloak.js'

const browser = detect()

function AppContainer({
  children,
  dispatch,
  config,
  maintenanceMode,
  redirecting,
  filingPeriod,
  selectedPeriod,
  isLoggedIn,
  history,
  location,
  match,
}) {
  const [keycloakConfigured, setKeycloakConfigured] = useState(false)
  const [authenticationAttempted, setAuthenticationAttempted] = useState(false)

  const isOldBrowser = () => {
    return browser.name === 'ie' && Number(browser.version.split('.')[0]) < 11
  }

  const isHome = () => {
    return !!location.pathname.match(/^\/filing\/\d{4}(-Q\d)?\/$/)
  }

  const isPeriodReachable = (period) => {
    if (period === '2017') return true // We display a special message for 2017
    const guards = config.filingPeriodStatus
    const current = guards[period]
    return current && current.isVisible
  }

  const redirectToDefaultPeriod = (previous) => {
    const { defaultPeriod } = config
    dispatch(updateFilingPeriod(defaultPeriod))
    history.replace(location.pathname.replace(previous, defaultPeriod))
  }

  const redirectToReachablePeriod = (period) => {
    const quarters = PERIODS.filter((p) => p.includes('Q')).map(
      (period) => `-${period}`,
    )
    const [year, _quarter] = splitYearQuarter(period)

    // Try to redirect to the latest Quarterly period
    for (let i = 0; i < quarters.length; i++) {
      const fp = year + quarters[i]
      if (isPeriodReachable(fp)) {
        dispatch(updateFilingPeriod(fp))
        history.replace(location.pathname.replace(period, fp))
        return
      }
    }

    // If we can't find a reachable Quarter, fall back to the default filing period
    redirectToDefaultPeriod(period)
  }

  useEffect(() => {
    const initializeKeycloak = async () => {
      if (maintenanceMode && !isHome()) {
        return history.push('/filing')
      }

      const currentFilingPeriod = match.params.filingPeriod

      if (!location.pathname.includes('/profile')) {
        if (isPeriodReachable(currentFilingPeriod)) {
          dispatch(updateFilingPeriod(currentFilingPeriod))
        } else {
          redirectToReachablePeriod(currentFilingPeriod)
        }
      }

      try {
        const keycloak = await initKeycloak()
        setKeycloakConfigured(true)
        setAuthenticationAttempted(true)

        if (keycloak.authenticated) {
          dispatch({ type: USER_FOUND, payload: keycloak })
          AccessToken.set(keycloak.token)
          refresh()
          if (redirecting) {
            dispatch(isRedirecting(false))
          }
        } else if (!isHome()) {
          dispatch({ type: USER_SIGNED_OUT })
          login(location.pathname)
        } else {
          dispatch({ type: USER_SIGNED_OUT })
        }
      } catch (error) {
        dispatch({ type: USER_SIGNED_OUT })
        setAuthenticationAttempted(true)
        console.error('Failed to initialize Keycloak:', error)
        history.replace(`/filing/${config.defaultPeriod}/`)
      }
    }

    initializeKeycloak()
  }, [])

  useEffect(() => {
    if (maintenanceMode && !isHome()) {
      return history.push('/filing')
    }

    const currentFilingPeriod = match.params.filingPeriod

    if (!location.pathname.includes('/profile')) {
      if (!isPeriodReachable(currentFilingPeriod)) {
        redirectToReachablePeriod(currentFilingPeriod)
      } else if (currentFilingPeriod !== filingPeriod) {
        dispatch(updateFilingPeriod(currentFilingPeriod))
      }
    }

    const keycloak = getKeycloak()
    if (!keycloak.authenticated && !isHome()) {
      if (keycloakConfigured) {
        login(location.pathname)
      }
    }
  }, [location.pathname, match.params.filingPeriod, maintenanceMode])

  // Scroll to top on pathname change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const renderAppContents = () => {
    if (isOldBrowser()) return <BrowserBlocker />

    // Only show loading during initial authentication attempt
    if (!authenticationAttempted) {
      return <Loading className='floatingIcon' />
    }

    return React.cloneElement(children, {
      match,
      location,
      config,
      selectedPeriod,
    })
  }

  const isLoginPage = isHome() && (!isLoggedIn || maintenanceMode)

  return (
    <div className={`AppContainer${isLoginPage ? ' filing-login' : ''}`}>
      <a className='skipnav' href='#main-content'>
        Skip to main content
      </a>
      <ShowUserName isLoggedIn={getKeycloak().authenticated} />

      <ConfirmationModal />
      {config.filingAnnouncement ? (
        <FilingAnnouncement data={config.filingAnnouncement} />
      ) : null}
      {match.params.filingPeriod === '2017' ? (
        <p className='full-width'>
          Files are no longer being accepted for the 2017 filing period. For
          further assistance, please contact{' '}
          <a href='mailto:hmdahelp@cfpb.gov'>HMDA Help</a>.
        </p>
      ) : (
        renderAppContents()
      )}
    </div>
  )
}

function mapStateToProps(state, ownProps) {
  const { filingPeriod, redirecting, statePathname, filingPeriodOptions } =
    state.app
  const { maintenanceMode, filingAnnouncement } = ownProps.config
  const selectedPeriod = ownProps.config.filingPeriodStatus[filingPeriod] || {}

  return {
    redirecting,
    statePathname,
    maintenanceMode,
    filingAnnouncement,
    filingPeriod,
    filingPeriodOptions,
    selectedPeriod,
    isLoggedIn: Boolean(state.app.user?.oidc),
  }
}

export default connect(mapStateToProps)(AppContainer)
