import React from 'react'
import Drawing from './drawing'

// The painted desk along the bottom of the home page. Decorative only. The
// things on it share one layer, so the camera can leave them behind.
const DeskScene = ({ children }) => {
  return (
    <div className="gouache-desk" aria-hidden="true">
      <span className="desk-top"></span>
      <div className="desk-things">
        <Drawing name="cactus-juggler" className="desk-juggler" />
        <Drawing name="cactus-guitar" className="desk-guitarist" />
        {children}
        <span className="desk-prop desk-jar"></span>
        <span className="desk-prop desk-tubes"></span>
        <span className="desk-prop desk-laptop"></span>
        <span className="desk-prop desk-camera"></span>
      </div>
    </div>
  )
}

export default DeskScene
