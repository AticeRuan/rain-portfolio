import React from 'react'
import Drawing from './gouache/drawing'

const Footer = () => {
  const date = new Date()
  const year = date.getFullYear()
  return (
    <div className="gouache-floor relative flex items-end justify-center text-center px-4 sm:px-8 md:px-12 lg:px-20 xl:px-48 text-sm font-semibold mt-10 ">
      © {year} Rain Ruan @ Chill Otters. All rights reserved.
      <Drawing name="penguin" className="floor-penguin" />
      <Drawing name="cactus-sombrero" className="floor-sombrero" />
      <Drawing name="campervan" className="floor-campervan" />
      <Drawing name="kiwi" className="floor-kiwi" />
    </div>
  )
}

export default Footer
