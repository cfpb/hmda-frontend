import PropTypes from 'prop-types'
import Alert from '../../common/Alert.jsx'
import { isBeta } from '../../common/Beta.jsx'
import { SIGNED } from '../constants/statusCodes.js'
import { formatReceiptTime } from '../utils/date.js'
import PrintPageButton from './PrintPageButton'

function Receipt({ status, timestamp, receipt, filingPeriod, email }) {
  const { code } = status
  if (code !== SIGNED || receipt === null) return null
  if (isBeta()) {
    return (
      <section className='RefileWarning'>
        <Alert type='warning' heading='Beta filing complete'>
          <div>
            You have successfully completed your <strong>beta</strong> HMDA
            filing for {filingPeriod}.
            <br />
            <strong>
              You will still need to file your final HMDA data to the{' '}
              <a href='https://ffiec.cfpb.gov/filing'>live system</a> when the
              filing period is open.
            </strong>
          </div>
        </Alert>
      </section>
    )
  }
  return (
    <section className='RefileWarning'>
      <Alert
        type='success'
        heading={`Congratulations, your ${filingPeriod} HMDA filing has been accepted!`}
      >
        <div>
          <ul className='receipt-notification'>
            <li>
              Your filing was submitted by {email} on{' '}
              <strong>{formatReceiptTime(timestamp)}</strong>.
            </li>
            <li>
              Your receipt number for this submission is{' '}
              <strong>{receipt}</strong>.
            </li>
            <li>
              A receipt was sent to <strong>{email}</strong>.
            </li>
            <li>
              To stay informed, visit the{' '}
              <a href='/updates-notes'>HMDA Platform news and updates page</a>.
            </li>
          </ul>
          <PrintPageButton />
        </div>
      </Alert>
    </section>
  )
}

Receipt.propTypes = {
  email: PropTypes.string,
  filingPeriod: PropTypes.string,
  receipt: PropTypes.string,
  timestamp: PropTypes.number,
  status: PropTypes.object,
  isFetching: PropTypes.bool,
}

export default Receipt
