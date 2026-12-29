import React from 'react'
import PropTypes from 'prop-types'
import Alert from '../../common/Alert.jsx'
import { SIGNED } from '../constants/statusCodes.js'
import InstitutionNameAndId from './NameAndId.jsx'
import InstitutionStatus, { StatusBadge } from './Status.jsx'
import InstitutionViewButton from './ViewButton.jsx'
import InstitutionRefile from './Refile.jsx'
import SubmissionHistory from './SubmissionHistory.jsx'

function Institution({
  institution,
  filing,
  submission,
  submissions,
  links,
  submissionPages,
  selectedPeriod,
}) {
  const status = submission && submission.status
  const previousSignedSubmission = Object.values(submissionPages || {})
    .flat()
    .find((s) => s.status && s.status.code === SIGNED)

  return (
    <>
      {/*
        a filing should be created when an institution is created
        so this shouldn't happen but just in case ...
        render the current status if there is a filing
        otherwise render an alert
      */}
      {filing ? (
        <section className='institution'>
          <div className='current-status'>
            <InstitutionNameAndId
              name={institution.name}
              lei={institution.lei}
              filingPeriod={filing.period || selectedPeriod.period}
              badge={
                <StatusBadge
                  previousSignedSubmission={previousSignedSubmission}
                  submission={submission}
                  isClosed={selectedPeriod.isClosed}
                />
              }
            />

            <InstitutionStatus
              submission={submission}
              previousSignedSubmission={previousSignedSubmission}
              isClosed={selectedPeriod.isClosed}
            />

            <InstitutionViewButton
              submission={submission}
              institution={institution}
              filingPeriod={filing.period}
              isClosed={selectedPeriod.isClosed}
            />

            <InstitutionRefile
              institution={institution}
              status={status}
              isClosed={selectedPeriod.isClosed}
            />
          </div>
          <SubmissionHistory
            submissions={submissions}
            lei={institution.lei}
            links={links}
            submissionPages={submissionPages}
          />
        </section>
      ) : (
        // this error is rendered here so we can
        // give the user the FI name and lei
        <section className='institution'>
          <div className='current-status'>
            <InstitutionNameAndId
              name={institution.name}
              lei={institution.lei}
              filingPeriod={selectedPeriod.period}
            />
            <Alert type='error' heading='Sorry, there was a problem.'>
              <p>
                There was a problem initializing your filing. Please contact{' '}
                <a href='mailto:hmdahelp@cfpb.gov'>HMDA Help</a>.
              </p>
            </Alert>
          </div>
        </section>
      )}
    </>
  )
}

Institution.propTypes = {
  institution: PropTypes.object,
  filing: PropTypes.object,
  submission: PropTypes.object,
  submissions: PropTypes.array,
  selectedPeriod: PropTypes.object,
}

export default Institution
