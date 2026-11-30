import React from 'react'
import PropTypes from 'prop-types'
import RefileButton from '../common/RefileButton'
import { PARSED_WITH_ERRORS, VALIDATING } from '../constants/statusCodes.js'

function InstitutionRefile({ status, institution, isClosed }) {
  if (!status || !status.code) return null
  if (isClosed) return null
  if (status.code === PARSED_WITH_ERRORS || status.code > VALIDATING) {
    return (
      <RefileButton
        institution={institution}
        isLink
        isSmall
        text='Refile with a new LAR'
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
