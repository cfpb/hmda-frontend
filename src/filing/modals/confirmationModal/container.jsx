import { connect } from 'react-redux'
import { withRouter } from 'react-router-dom'
import hideConfirm from '../../actions/hideConfirm.js'
import startRefile from '../../actions/startRefile.js'
import refileReady from '../../actions/refileReady.js'
import fetchNewSubmission from '../../actions/fetchNewSubmission.js'
import refreshState from '../../actions/refreshState.js'
import selectFile from '../../actions/selectFile.js'
import fetchUpload from '../../actions/fetchUpload.js'
import processFileErrors from '../../actions/processFileErrors.js'
import checkFileErrors from '../../utils/checkFileErrors.js'
import { SIGNED, UNINITIALIZED } from '../../constants/statusCodes.js'
import ConfirmationModal from './index.jsx'

export function mapStateToProps(state) {
  const { lei, filingPeriod, confirmation, upload, submission } = state.app
  const latest = (state.app.latestSubmissions || {}).latestSubmissions || {}
  const latestSubmission = latest[lei]
  const current =
    submission.id && submission.id.lei === lei
      ? submission
      : latestSubmission || submission
  const filings = state.app.filings || {}
  const filing = filings[lei] || {}
  const pages = filing.submissionPages || {}
  const submissionCandidates = [
    ...Object.values(pages).flat(),
    current,
    latestSubmission,
  ]
  const previousSubmission = submissionCandidates.find((candidate) => {
    if (!candidate || !candidate.status) return false
    return candidate.status.code === SIGNED
  })
  const { newFile } = upload[lei] || upload.__DEFAULT_UPLOAD__

  return {
    lei,
    filingPeriod,
    code: (current.status || {}).code || UNINITIALIZED,
    showing: confirmation.showing,
    newFile,
    previousSubmission,
  }
}

export function mapDispatchToProps(dispatch, ownProps) {
  const hideConfirmModal = () => {
    dispatch(hideConfirm())
  }

  const triggerRefile = (lei, period, page = '', file) => {
    dispatch(startRefile())
    dispatch(refreshState())
    if (page === 'upload' && file) {
      checkFileErrors(file, (fileErrors) => {
        if (fileErrors.length) {
          dispatch(refileReady())
          return dispatch(processFileErrors(fileErrors, file.name))
        }
        return dispatch(fetchNewSubmission(lei, period)).then(() => {
          dispatch(selectFile(file))
          dispatch(fetchUpload(file))
          dispatch(refileReady())
        })
      })
    } else {
      return dispatch(fetchNewSubmission(lei, period)).then(() => {
        const pathname = `/filing/${period}/${lei}/upload`
        if (page === 'institutions') ownProps.history.push(pathname)
        else ownProps.history.replace(pathname)
        dispatch(refileReady())
      })
    }
  }

  return {
    hideConfirmModal,
    triggerRefile,
  }
}

export default withRouter(
  connect(mapStateToProps, mapDispatchToProps)(ConfirmationModal),
)
