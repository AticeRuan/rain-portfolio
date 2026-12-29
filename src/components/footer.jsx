import React from 'react'

const Footer = () => {
  const date = new Date()
  const year = date.getFullYear()
  return (
    <div className="gouache-floor relative flex items-end justify-center text-center px-4 sm:px-8 md:px-12 lg:px-20 xl:px-48 text-sm font-semibold mt-10 ">
      © {year} Rain Ruan @ Chill Otters. All rights reserved.
    </div>
  )
}

export default Footer
