import PropTypes from 'prop-types'
import CSVDownload from '../common/CSVContainer.jsx'
import {
  CREATED,
  FAILED,
  MACRO_EDITS,
  NO_MACRO_EDITS,
  NO_QUALITY_EDITS,
  PARSED_WITH_ERRORS,
  QUALITY_EDITS,
  SIGNED,
  SYNTACTICAL_VALIDITY_EDITS,
  VALIDATED,
  VALIDATING,
} from '../constants/statusCodes.js'
import { ordinalHour } from '../utils/date.js'

import './Status.css'

const defaultSubmission = (closed) => ({
  status: {
    code: CREATED,
    message: closed
      ? 'No data was uploaded.'
      : 'No data has been uploaded yet.',
    description: closed
      ? 'The filing period is closed and not accepting HMDA data.'
      : 'The filing period is open and available to accept HMDA data. Make sure your data is in a pipe-delimited text file.',
  },
})

// The little badge at the top of institution cards
export function statusBadge(submission, filing, isClosed) {
  const currSubmission = submission || defaultSubmission(isClosed)
  const { code } = currSubmission.status
  const refileInProgress =
    filing && filing.status && filing.status.code === 3 && code !== SIGNED

  if (refileInProgress) return { text: 'Refiling in progress', type: 'info' }
  if (code === SIGNED) return { text: 'Accepted', type: 'success' }
  if (code === FAILED || currSubmission.isStalled)
    return { text: 'Upload failed', type: 'warning' }
  if (code === CREATED)
    return isClosed
      ? { text: 'No data submitted', type: 'warning' }
      : { text: 'Ready to start', type: 'info' }
  if (code === NO_MACRO_EDITS) return { text: 'Ready to submit', type: 'info' }
  return { text: 'In progress', type: 'info' }
}

export function StatusBadge({ submission, filing, isClosed }) {
  const { text, type } = statusBadge(submission, filing, isClosed)
  return <span className={`status-badge status-badge--${type}`}>{text}</span>
}

// Step X of 5 for the status heading
function statusStep(submission, isClosed) {
  const { code } = submission.status

  if (code === SIGNED) return { heading: 'Step 5 of 5: Submission accepted' }
  if (code === CREATED)
    return isClosed
      ? { heading: 'Filing was not completed for this period' }
      : { heading: 'Step 1: Upload your LAR file to begin' }
  if (code === PARSED_WITH_ERRORS || code === SYNTACTICAL_VALIDITY_EDITS)
    return { heading: 'Step 2 of 5: Syntactical and validity edits' }
  if (code === QUALITY_EDITS) return { heading: 'Step 3 of 5: Quality edits' }
  if (code === MACRO_EDITS)
    return { heading: 'Step 4 of 5: Macro quality edits' }
  if (code === NO_MACRO_EDITS || code === VALIDATED)
    return { heading: 'Step 5 of 5: Review and submit' }

  return null
}

function InstitutionStatus({
  submission,
  filing,
  isClosed,
  previousSubmission,
}) {
  const currSubmission = submission || defaultSubmission(isClosed)
  const { isStalled } = currSubmission
  const { code, message, description } = currSubmission.status
  const qualityOverride =
    code > NO_QUALITY_EDITS &&
    currSubmission.qualityExists &&
    !currSubmission.qualityVerified
  const submitOverride = code === NO_MACRO_EDITS
  const refileInProgress =
    filing && filing.status && filing.status.code === 3 && code !== SIGNED

  let heading = message
  let body = description

  if (isStalled) {
    heading = 'Your previous upload attempt failed.'
    body = 'Please upload a new file.'
  } else if (qualityOverride) {
    heading = 'Your data has quality edits that need to be reviewed.'
  } else if (submitOverride) {
    heading = 'Your data is ready for submission.'
    body =
      'Your financial institution has certified that the data is correct, but it has not been submitted yet.'
  }

  if (isClosed && code === CREATED) {
    body = 'The filing period is closed and no longer able to accept HMDA data.'
  }

  const step = statusStep(currSubmission, isClosed)

  return (
    <section className='status'>
      {refileInProgress ? (
        <div className='refile-notice'>
          <h4>
            You have an already accepted filing and a refiling in progress
          </h4>
          <p>{refileNotice(previousSubmission)}</p>
        </div>
      ) : null}
      <h4>{step ? step.heading : heading}</h4>
      <p>{body}</p>
      {code > VALIDATING ? (
        <div className='text-small' style={{ lineHeight: '1.5em' }}>
          <CSVDownload
            submission={currSubmission}
            text='Download edit report'
          />
        </div>
      ) : null}
    </section>
  )
}

// Customized refile notice with their metadata and stuff
function refileNotice(previousSubmission) {
  const fallback =
    'Your previously accepted filing will remain your official filing until you complete, sign, and submit a new filing.'

  if (!previousSubmission) return fallback

  const { signerUsername, end } = previousSubmission
  const signedBy = signerUsername ? `, signed by ${signerUsername},` : ','
  const acceptedOn = end ? ` and accepted on ${ordinalHour(new Date(end))}` : ''

  return `Your completed filing${signedBy}${acceptedOn}, will remain your official filing until you complete, sign, and submit a new filing.`
}

InstitutionStatus.propTypes = {
  filing: PropTypes.object,
  submission: PropTypes.object,
  previousSubmission: PropTypes.object,
  isClosed: PropTypes.bool,
}

export default InstitutionStatus
