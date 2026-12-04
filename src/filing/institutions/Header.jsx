import PropTypes from 'prop-types'
import { isBeta } from '../../common/Beta.jsx'
import { splitYearQuarter } from '../api/utils.js'
import { HeaderBeforeOpen } from './HeaderBeforeOpen.jsx'
import { HeaderClosed } from './HeaderClosed'
import { HeaderEnded } from './HeaderEnded'
import { HeaderOpen } from './HeaderOpen'

function InstitutionsHeader({ selectedPeriod }) {
  if (!selectedPeriod.period || isBeta()) return null

  const [filingYear, _] = splitYearQuarter(selectedPeriod.period)
  if (!filingYear) return

  if (selectedPeriod.isClosed && selectedPeriod.isPassed)
    return <HeaderEnded {...selectedPeriod} />

  if (selectedPeriod.isLate) return <HeaderClosed {...selectedPeriod} />

  if (selectedPeriod.isOpen) return <HeaderOpen {...selectedPeriod} />

  return <HeaderBeforeOpen {...selectedPeriod} />
}

export function HeaderDocsLink({ period }) {
  const [filingYear, isQuarterly] = period.split('-')

  const text = isQuarterly
    ? 'For more information on quarterly filing dates, visit our '
    : 'For more information regarding filing, please visit our '

  const linkText = isQuarterly ? 'Documentation' : 'FAQ'

  const url = isQuarterly
    ? `/documentation/faq/data-collection-timelines#quarterly-filing-period-dates`
    : `/documentation/category/frequently-asked-questions`

  return (
    <>
      {text}
      <a href={url} rel='noopener noreferrer' target='_blank'>
        {linkText}
      </a>{' '}
      page.
    </>
  )
}

InstitutionsHeader.propTypes = {
  selectedPeriod: PropTypes.object,
  hasQuarterlyFilers: PropTypes.bool,
}

export default InstitutionsHeader
