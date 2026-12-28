import React from 'react'
import DeskCactus from './deskCactus'

// The painted desk along the bottom of the home page. Decorative, but
// for the two cacti, which speak when clicked. The things on it share one layer, so the camera can leave them behind.
const DeskScene = ({ children }) => {
  return (
    <div className="gouache-desk">
      <span className="desk-top"></span>
      <div className="desk-things">
        <DeskCactus
          name="cactus-juggler"
          className="desk-juggler"
          label="Juggling cactus"
          says="Rain doodled me. The juggling was my idea."
        />
        <DeskCactus
          name="cactus-guitar"
          className="desk-guitarist"
          label="Cactus with a ukulele"
          lean="left"
          says="The kitchen owner doodled me mid-song. I never stopped."
        />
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
