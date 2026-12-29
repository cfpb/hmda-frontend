import React from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import Icon from '../../common/uswds/components/Icon'

function InstitutionNameAndId({ name, lei, filingPeriod, badge }) {
  return (
    <div className='institution-header'>
      <h3>
        <Icon
          iconName='account_balance'
          styleIcon={{ height: '1.6rem', width: '1.6rem' }}
        />
        <span className='institution-name'>{name}</span>
        <span className='institution-separator'>|</span>
        <Link
          to={`/filing/${filingPeriod}/institutions/${lei}`}
          className='institution-lei'
        >
          {lei}
        </Link>
      </h3>
      {badge}
    </div>
  )
}

InstitutionNameAndId.propTypes = {
  name: PropTypes.string,
  lei: PropTypes.string,
  filingPeriod: PropTypes.string,
  badge: PropTypes.node,
}

export default InstitutionNameAndId
