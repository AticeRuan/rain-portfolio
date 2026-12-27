import React from 'react'

// Decorative only. Sized in em, so set the font size to scale the whole cat.
const SleepingCat = ({ className = '' }) => {
  return (
    <div className={`gouache-cat ${className}`} aria-hidden="true">
      <span className="cat-tail"></span>
      <span className="cat-body"></span>
      <span className="cat-face">
        <span className="cat-ear"></span>
        <span className="cat-head"></span>
      </span>
      <span className="cat-paws"></span>
    </div>
  )
}

export default SleepingCat
