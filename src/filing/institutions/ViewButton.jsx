import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { isBeta } from '../../common/Beta'
import RefileButton from '../common/RefileButton'

import {
  CREATED,
  FAILED,
  NO_MACRO_EDITS,
  NO_SYNTACTICAL_VALIDITY_EDITS,
  PARSED_WITH_ERRORS,
  VALIDATED,
  VALIDATING,
} from '../constants/statusCodes.js'

import './ViewButton.css'

function InstitutionViewButton({
  submission,
  institution,
  filingPeriod,
  isClosed,
}) {
  const { status, isStalled } = submission
  const code = status ? status.code : CREATED
  let text
  let link = `/filing/${filingPeriod}/${institution.lei}`

  if (isClosed && code <= CREATED) return null
  if (code === FAILED || isStalled) {
    return (
      <RefileButton
        className='ViewButton'
        institution={institution}
        text='Restart and upload a new file'
      />
    )
  }
  if (code <= CREATED) {
    text = `Upload your ${isBeta() ? 'test file' : 'official file'}`
  } else if (code < PARSED_WITH_ERRORS) {
    text = 'View upload progress'
  } else if (code === PARSED_WITH_ERRORS) {
    text = 'Review formatting errors'
  } else if (code < NO_SYNTACTICAL_VALIDITY_EDITS) {
    text = 'View progress'
  } else if (
    code > VALIDATING &&
    code < VALIDATED &&
    code !== NO_MACRO_EDITS &&
    code !== 8 &&
    code !== 12
  ) {
    text = 'Continue filing'
  } else if (code === VALIDATED || code === NO_MACRO_EDITS) {
    text = 'Review summary'
  } else if (code === 8 || code === 12) {
    text = 'View progress'
    link = `/filing/${filingPeriod}/${institution.lei}/upload`
  } else {
    text = 'View completed filing'
  }

  return (
    <Link className='ViewButton button' to={link}>
      {text}
    </Link>
  )
}

InstitutionViewButton.propTypes = {
  status: PropTypes.object,
  institution: PropTypes.object,
  filingPeriod: PropTypes.string,
  isClosed: PropTypes.bool,
}

export default InstitutionViewButton
