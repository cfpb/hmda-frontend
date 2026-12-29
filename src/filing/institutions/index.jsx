import PropTypes from 'prop-types'
import { Component } from 'react'
import { Link, Redirect } from 'react-router-dom'
import Alert from '../../common/Alert.jsx'
import { formatPeriodLabel, splitYearQuarter } from '../api/utils.js'
import ErrorWarning from '../common/ErrorWarning.jsx'
import sortInstitutions from '../utils/sortInstitutions.js'
import { FilteredOutList } from './FilteredOutList'
import InstitutionsHeader from './Header.jsx'
import { getNextAnnualPeriod } from './helpers'
import Institution from './Institution.jsx'
import InstitutionPeriodSelector from './InstitutionPeriodSelector'
import './Institutions.css'
import { MissingInstitutionsBanner } from './MissingInstitutionsBanner'
import { wrapLoading } from './wrapLoading'

const _setSubmission = (submission, latest, filingObj) => {
  let [filingYear, filingQuarter] = splitYearQuarter(filingObj.filing.period)
  if (!filingQuarter) filingQuarter = null

  if (
    submission.id &&
    submission.id.lei === filingObj.filing.lei &&
    filingYear === submission.id.period.year.toString() &&
    filingQuarter === submission.id.period.quarter
  ) {
    return submission
  }

  return latest
}

const _whatToRender = ({
  filings,
  institutions,
  submission,
  latestSubmissions,
  hasQuarterlyFilers,
  selectedPeriod,
}) => {
  // we don't have institutions yet
  if (!institutions.fetched) return wrapLoading()

  // we don't have any associated institutions
  // This is probably due to accounts from previous years
  if (Object.keys(institutions.institutions).length === 0)
    return (
      <Alert heading='No associated institutions' type='info'>
        <p>
          In order to access the HMDA Platform, your institution must have a
          Legal Entity Identifier (LEI). In order to provide your{' '}
          institution&#39;s LEI, please access{' '}
          <a
            href='https://hmdahelp.consumerfinance.gov/accounthelp/'
            rel='noopener noreferrer'
            target='_blank'
          >
            this form
          </a>{' '}
          and enter the necessary information, including your HMDA Platform
          account email address in the &#34;Additional comments&#34; text box.
          We will apply the update to your account, please check back 2 business{' '}
          days after submitting your information.
        </p>
      </Alert>
    )

  // sorted to keep the listing consistent
  const sortedInstitutions = Object.keys(institutions.institutions).sort(
    sortInstitutions,
  )

  const [filingYear, showingQuarterly] = splitYearQuarter(selectedPeriod.period)
  const nonQuarterlyInstitutions = []
  const noFilingThisQ = []

  const filteredInstitutions = sortedInstitutions
    .map((key, i) => {
      const institution = institutions.institutions[key]
      const institutionFilings = filings[institution.lei]
      const institutionSubmission = latestSubmissions[institution.lei]

      if (institution.notFound) return null

      if (
        !institutionFilings ||
        !institutionFilings.fetched ||
        !institutionSubmission ||
        institutionSubmission.isFetching
      ) {
        // latest submission or filings are not fetched yet
        return wrapLoading(i)
      }
      // we have good stuff

      if (showingQuarterly) {
        if (!institution.quarterlyFiler) {
          nonQuarterlyInstitutions.push(institution)
          return null
        }
        if (!institutionFilings.filing.filing.status) {
          noFilingThisQ.push(institution)
          return null
        }
      }

      const filingObj = institutionFilings.filing
      return (
        <Institution
          key={i}
          filing={filingObj.filing}
          institution={institution}
          submission={_setSubmission(
            submission,
            institutionSubmission,
            filingObj,
          )}
          submissions={filingObj.submissions}
          links={institutionFilings.links}
          submissionPages={institutionFilings.submissionPages}
          selectedPeriod={selectedPeriod}
        />
      )
    })
    .filter((x) => x)

  if (showingQuarterly) {
    if (!hasQuarterlyFilers)
      return (
        <Alert
          heading={`Annual filing for ${filingYear} is not open.`}
          type='warning'
        >
          <p />
        </Alert>
      )

    if (selectedPeriod.isPassed)
      filteredInstitutions.unshift(
        <ForReviewOnly
          endDate={selectedPeriod.endDate}
          key='review-only-banner'
        />,
      )

    noFilingThisQ.length &&
      filteredInstitutions.push(
        <FilteredOutList
          key='nftq'
          list={noFilingThisQ}
          title='Institutions without a Filing for this period'
        />,
      )

    filteredInstitutions.push(
      <FilteredOutList
        key='nq'
        list={nonQuarterlyInstitutions}
        title='Institutions that are not Quarterly filers'
      />,
    )

    if (!filteredInstitutions.length)
      return (
        <Alert heading='No quarterly filing institutions' type='info'>
          <p>
            None of your associated institutions are registered as quarterly
            filers for {filingYear}.
          </p>
        </Alert>
      )
  } else if (selectedPeriod.isPassed)
    filteredInstitutions.unshift(
      <ForReviewOnly endDate={selectedPeriod.endDate} key='review-only' />,
    )

  return filteredInstitutions
}

function ForReviewOnly({ endDate }) {
  return (
    <div className='review-only' key='review-only-notice'>
      <h4>For Review Only</h4>
      The following information reflects your filing status as of {endDate}
      .<br />
      No further modifications are possible at this time.
    </div>
  )
}

export default class Institutions extends Component {
  render() {
    const {
      error,
      filingPeriod,
      hasQuarterlyFilers,
      history,
      location,
      dispatch,
      filingPeriodOptions,
      selectedPeriod,
    } = this.props

    const [filingYear, filingQtr] = splitYearQuarter(filingPeriod)
    const { institutions } = this.props.institutions
    let unregisteredInstitutions = []
    let leis = []

    // Redirect users without quarterly Institutions,
    // to the next available Annual filing period.
    if (filingQtr && !hasQuarterlyFilers) {
      const nextAnnual = getNextAnnualPeriod(filingPeriodOptions)
      return <Redirect to={`/filing/${nextAnnual}/institutions`} />
    }

    if (this.props.institutions.fetched) {
      leis = Object.keys(institutions)
      unregisteredInstitutions = leis.filter((i) => institutions[i].notFound)
    }

    return (
      <main id='main-content' className='Institutions full-width'>
        <nav className='usa-breadcrumb' aria-label='Breadcrumbs,,'>
          <ol className='usa-breadcrumb__list'>
            <li className='usa-breadcrumb__list-item'>
              <Link to='/' className='usa-breadcrumb__link'>
                <span>HMDA Home</span>
              </Link>
            </li>
          </ol>
        </nav>
        <h1>Your HMDA filings</h1>
        <p className='lead-paragraph'>
          Choose an institution and filing period to submit HMDA data, continue
          an in-progress filing, or review past submissions. For updates related
          to data products for the HMDA data collected in or after 2017, visit{' '}
          <Link to='/updates-notes' rel='noopener noreferrer' target='_blank'>
            HMDA News and Updates
          </Link>
          .
        </p>
        {error ? <ErrorWarning error={error} /> : null}
        <div className='usa-width-one-whole'>
          {filingPeriod ? (
            <InstitutionsHeader selectedPeriod={selectedPeriod} />
          ) : null}

          <InstitutionPeriodSelector
            filingPeriod={filingPeriod}
            history={history}
            pathname={location.pathname}
            dispatch={dispatch}
            hasQuarterlyFilers={hasQuarterlyFilers}
            filingPeriodOptions={filingPeriodOptions}
          />

          <h2 className='filings-heading'>
            2. Filings for {formatPeriodLabel(filingPeriod)}
          </h2>

          {_whatToRender(this.props)}

          {this.props.institutions.fetched && leis.length !== 0 ? (
            <MissingInstitutionsBanner leis={unregisteredInstitutions} />
          ) : null}
        </div>
      </main>
    )
  }
}

Institutions.propTypes = {
  submission: PropTypes.object,
  error: PropTypes.object,
  filings: PropTypes.object,
  filingPeriod: PropTypes.string,
  institutions: PropTypes.object,
}
