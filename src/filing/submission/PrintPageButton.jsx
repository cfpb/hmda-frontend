import React from 'react'
import Icon from '../../common/uswds/components/Icon'
import './PrintPageButton.css'

function clickHandler(e) {
  e.preventDefault()
  window.print()
  document.activeElement.blur()
}

function PrintPageButton() {
  return (
    <div className='print-page-container'>
      <button className='print-page' onClick={clickHandler}>
        <Icon iconName='print' />
        Print receipt
      </button>
    </div>
  )
}

export default PrintPageButton
