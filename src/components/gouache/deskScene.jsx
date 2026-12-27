import React from 'react'
import Drawing from './drawing'

// The painted desk along the bottom of the home page. Decorative only.
const DeskScene = () => {
  return (
    <div className="gouache-desk" aria-hidden="true">
      <span className="desk-top"></span>
      <Drawing name="cactus-juggler" className="desk-juggler" />
      <Drawing name="cactus-guitar" className="desk-guitarist" />
      <span className="desk-prop desk-jar"></span>
      <span className="desk-prop desk-tubes"></span>
      <span className="desk-prop desk-laptop"></span>
      <span className="desk-prop desk-camera"></span>
    </div>
  )
}

export default DeskScene
