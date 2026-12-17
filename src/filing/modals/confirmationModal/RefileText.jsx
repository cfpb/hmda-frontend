import React from 'react'
import PropTypes from 'prop-types'
import { isBeta } from '../../../common/Beta.jsx'
import { formatPeriodLabel } from '../../api/utils.js'
import { formatReceiptTime } from '../../utils/date.js'

import './RefileText.css'

const fallbackNotice =
  'Your previously accepted filing will remain your official filing until you complete, sign, and submit a new filing.'

function previousFilingNotice(previousSubmission, filingPeriod) {
  const { end, signerUsername } = previousSubmission || {}

  if (!end) return fallbackNotice

  const accepted = `accepted on ${formatReceiptTime(end)}`
  const details = signerUsername
    ? `, signed by ${signerUsername}, and ${accepted}`
    : `, ${accepted}`

  return `Your completed ${formatPeriodLabel(filingPeriod)} filing${details} will remain your official filing until you complete, sign, and submit a new filing.`
}

function BetaInfoBlock() {
  return (
    <p>
      <b className='emphasized urgent'>Note: </b>Official HMDA data must be
      submitted on the live{' '}
      <a href='https://ffiec.cfpb.gov' target='_blank' rel='noreferrer'>
        HMDA Platform.
      </a>
    </p>
  )
}

function RefileText({ isRestart, filingPeriod, previousSubmission }) {
  const action = isRestart ? 'restart the filing process' : 'start a refiling'
  const beta = isBeta()
  const notice =
    !isRestart && !beta
      ? previousFilingNotice(previousSubmission, filingPeriod)
      : null

  return (
    <div className='RefileText'>
      {beta && <BetaInfoBlock />}
      <p className='question'>
        Are you sure you want to {action} for this period and upload a new LAR
        file?
      </p>
      <p>
        Progress on incomplete filings will be lost and you won’t have access to
        previously uploaded LAR files, so please keep copies for your records.
      </p>
      {notice && <p>{notice}</p>}
    </div>
  )
}

RefileText.propTypes = {
  isRestart: PropTypes.bool,
  filingPeriod: PropTypes.string,
  previousSubmission: PropTypes.object,
}

export default RefileText
