import { isBeta } from '../../support/helpers'

const {
  HOST,
  USERNAME,
  PASSWORD,
  INSTITUTION,
  ACTION_DELAY,
  TEST_DELAY,
  NAV_DELAY,
  ENVIRONMENT,
  AUTH_BASE_URL,
  AUTH_REALM,
  AUTH_CLIENT_ID,
} = Cypress.env()

describe(
  'Institutions landing page',
  { testIsolation: false, tags: ['@auth-required'] },
  function () {
    before(() => {
      cy.keycloakLogin('filing/2024/institutions/')
    })

    beforeEach(() => {
      cy.get({
        HOST,
        USERNAME,
        PASSWORD,
        INSTITUTION,
        ACTION_DELAY,
        TEST_DELAY,
        NAV_DELAY,
        ENVIRONMENT,
        AUTH_BASE_URL,
        AUTH_REALM,
        AUTH_CLIENT_ID,
      }).logEnv()

      cy.visit(`${AUTH_BASE_URL}filing/2020/institutions`)
      cy.viewport(1600, 900)
      cy.get('.LoadingIcon', { timeout: 20000 }).should('not.exist')
    })

    const THIS_IS_BETA = isBeta(HOST)

    it('Numbers the filing period and filings sections', () => {
      cy.visit(`${AUTH_BASE_URL}filing/2020/institutions`)
      cy.get('.YearSelector h2').should(
        'have.text',
        '1. Select a filing period',
      )
      cy.get('.filings-heading').should('contain.text', '2. Filings for')
    })

    it('Shows the institution name and LEI as a link', () => {
      cy.get('#main-content .institution', { timeout: 20000 })
        .first()
        .within(() => {
          cy.get('.institution-name').should('not.be.empty')
          cy.get('.institution-lei')
            .should('have.attr', 'href')
            .and('match', /\/filing\/\d{4}(?:-Q[1-4])?\/institutions\/\w+$/)
        })
    })

    it('Shows a status badge and heading for each institution', () => {
      cy.get('#main-content .institution', { timeout: 20000 })
        .first()
        .within(() => {
          cy.get('.status-badge').should('be.visible').and('not.be.empty')
          cy.get('.status h4').should('be.visible').and('not.be.empty')
        })
    })

    it('Labels the submission history accordion', () => {
      cy.get('#main-content .institution', { timeout: 20000 })
        .first()
        .find('.SubmissionHistory .accordion-button')
        .should(
          'have.text',
          'View history of your progress for this filing period',
        )
    })

    it('Uses descriptive text on the refile action', () => {
      cy.get('#main-content .institution', { timeout: 20000 })
        .first()
        .then(($institution) => {
          const refile = $institution.find('.RefileButton')
          if (!refile.length) return

          cy.wrap(refile)
            .invoke('text')
            .should(
              'match',
              /^(Refile with a new LAR|Restart and upload a new file)$/,
            )
        })
    })

    if (!THIS_IS_BETA) {
      it('Shows the closed-period notice for a passed filing period', () => {
        cy.visit(`${AUTH_BASE_URL}filing/2020/institutions`)
        cy.wait(ACTION_DELAY)
        cy.contains('Collection of 2020 HMDA data has ended.').should('exist')
      })
    }
  },
)
