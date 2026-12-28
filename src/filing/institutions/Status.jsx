import PropTypes from 'prop-types'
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
  UNINITIALIZED,
  VALIDATED,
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

// Does a previous `SIGNED` submission exist and is the current submission not `SIGNED`?
const isRefileInProgress = (code, previousSignedSubmission) =>
  previousSignedSubmission !== undefined && code !== SIGNED

// The little badge at the top of institution cards
export function statusBadge(submission, previousSignedSubmission, isClosed) {
  const currSubmission =
    submission.status.code !== UNINITIALIZED
      ? submission
      : defaultSubmission(isClosed)
  const { code } = currSubmission.status

  if (isRefileInProgress(code, previousSignedSubmission))
    return { text: 'Refiling in progress', type: 'info' }
  if (code === SIGNED) return { text: 'Accepted', type: 'success' }
  if (code === FAILED || currSubmission.isStalled)
    return { text: 'Upload failed', type: 'warning' }
  if (code === CREATED)
    return isClosed
      ? { text: 'No data submitted', type: 'warning' }
      : { text: 'Ready to start', type: 'info' }
  if (code === VALIDATED) return { text: 'Ready to submit', type: 'info' }
  return { text: 'In progress', type: 'info' }
}

export function StatusBadge({
  submission,
  previousSignedSubmission,
  isClosed,
}) {
  const { text, type } = statusBadge(
    submission,
    previousSignedSubmission,
    isClosed,
  )
  return <span className={`status-badge status-badge--${type}`}>{text}</span>
}

// Step X of 5 for the status heading
function statusStep(submission, isClosed, qualityOverride) {
  const { code } = submission.status

  if (code === SIGNED) return 'Step 5 of 5: Submission accepted'
  if (code === CREATED)
    return isClosed
      ? 'Filing was not completed for this period'
      : 'Step 1: Upload your LAR file to begin'
  if (code === PARSED_WITH_ERRORS || code === SYNTACTICAL_VALIDITY_EDITS)
    return 'Step 2 of 5: Syntactical and validity edits'
  if (code === QUALITY_EDITS || (code === MACRO_EDITS && qualityOverride))
    return 'Step 3 of 5: Quality edits'
  if (code === MACRO_EDITS) return 'Step 4 of 5: Macro quality edits'
  if (code === NO_MACRO_EDITS || code === VALIDATED)
    return 'Step 5 of 5: Review and submit'

  return null
}

function InstitutionStatus({ submission, isClosed, previousSignedSubmission }) {
  const currSubmission =
    submission.status.code !== UNINITIALIZED
      ? submission
      : defaultSubmission(isClosed)
  const { isStalled } = currSubmission
  const { code, message, description } = currSubmission.status
  const qualityOverride =
    code > NO_QUALITY_EDITS &&
    currSubmission.qualityExists &&
    !currSubmission.qualityVerified
  const submitOverride = code === NO_MACRO_EDITS
  const refileInProgress = isRefileInProgress(code, previousSignedSubmission)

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

  return (
    <section className='status'>
      {refileInProgress ? (
        <div className='refile-notice'>
          <h4>
            You have an already accepted filing and a refiling in progress
          </h4>
          <p>{refileNotice(previousSignedSubmission)}</p>
        </div>
      ) : null}
      <h4>
        {statusStep(currSubmission, isClosed, qualityOverride) || heading}
      </h4>
      <p>{body}</p>
    </section>
  )
}

// Customized refile notice with their metadata and stuff
function refileNotice(previousSignedSubmission) {
  const fallback =
    'Your previously accepted filing will remain your official filing until you complete, sign, and submit a new filing.'

  if (!previousSignedSubmission) return fallback

  const { signerUsername, end } = previousSignedSubmission
  const signedBy = signerUsername ? `, signed by ${signerUsername},` : ','
  const acceptedOn = end ? ` and accepted on ${ordinalHour(new Date(end))}` : ''

  return `Your completed filing${signedBy}${acceptedOn}, will remain your official filing until you complete, sign, and submit a new filing.`
}

InstitutionStatus.propTypes = {
  submission: PropTypes.object,
  previousSignedSubmission: PropTypes.object,
  isClosed: PropTypes.bool,
}

export default InstitutionStatus
