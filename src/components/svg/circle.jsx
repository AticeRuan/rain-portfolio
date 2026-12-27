import React from 'react'
import { motion } from 'framer-motion'
const Circle = () => {
  return (
    <motion.svg
      animate={{ rotate: 360 }}
      transition={{ duration: 15, ease: 'linear', repeat: Infinity }}
      viewBox="0 0 300 300"
      className="w-80 h-80 md:w-[500px] md:h-[500px] lg:w-[max(500px,min(680px,72vh))] lg:h-[max(500px,min(680px,72vh))]"
    >
      <defs>
        <path
          id="circlePath"
          d="M 150, 150 m -60, 0 a 60,60 0 0,1 120,0 a 60,60 0 0,1 -120,0 "
        />
      </defs>
      <text fill="#17352e">
        <textPath xlinkHref="#circlePath" className="text-xl">
          {' '}
          Full Stack Developer and UI Designer{' '}
        </textPath>
      </text>
    </motion.svg>
  )
}

export default Circle
