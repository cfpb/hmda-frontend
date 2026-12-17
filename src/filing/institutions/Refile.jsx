import PropTypes from 'prop-types'
import RefileButton from '../common/RefileButton'
import {
  PARSED_WITH_ERRORS,
  SIGNED,
  VALIDATING,
} from '../constants/statusCodes.js'

function InstitutionRefile({ status, institution, isClosed }) {
  if (!status || !status.code) return null
  if (isClosed) return null
  let refileText
  if (
    status.code === PARSED_WITH_ERRORS ||
    (status.code > VALIDATING && status.code < SIGNED)
  ) {
    refileText = 'Restart and upload a new file'
  }
  if (status.code === SIGNED) {
    refileText = 'Refile with a new LAR'
  }
  if (refileText) {
    return (
      <RefileButton
        institution={institution}
        isLink
        isSmall
        text={refileText}
      />
    )
  }
  return null
}

InstitutionRefile.propTypes = {
  status: PropTypes.object,
  institution: PropTypes.object,
}

export default InstitutionRefile
