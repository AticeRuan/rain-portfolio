'use client'
import { motion } from 'framer-motion'
import { useState } from 'react'
import Link from 'next/link'
import Circle from '@/components/svg/circle'

import BackToTopButton from '@/components/backToTopButton'
import { brush, hand } from '@/app/fonts'
import useRead from '@/hooks/useRead'
import PortfolioItem from '@/components/PortfolioItem'
import Drawing from '@/components/gouache/drawing'
import SkyScene from '@/components/gouache/skyScene'
import FunFact from '@/components/gouache/funFact'
import Loader from '@/components/Loader'

const Portfolio = () => {
  const { data, loading, error, refetch } = useRead()
  const [activeFilter, setActiveFilter] = useState('all')
  const sortedData = [...data].sort((a, b) => {
    const dateA = new Date(a.createdAt)
    const dateB = new Date(b.createdAt)
    return dateB - dateA
  })

  const filteredData = sortedData.filter((item) => {
    if (activeFilter === 'all') return true
    return item.category === activeFilter
  })

  const filterButtons = [
    { label: 'All', value: 'all' },
    { label: 'Development', value: 'development' },
    { label: 'Design', value: 'design' },
    { label: 'Media Production', value: 'media' },
  ]

  return (
    <>
      <motion.div
        className="h-full flex flex-col items-center justify-center overflow-x-hidden w-full "
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 2.2 }}
      >
        <div className="w-[90vw]  flex items-start justify-center mx-3 flex-col mt-10 gap-10">
          <div className="relative">
            <h1
              className={`${brush.className} gouache-letters gouache-page-title font-semibold`}
            >
              Portfolio
            </h1>
            <FunFact />
          </div>
          <p
            className={`${hand.className} text-lg md:text-xl font-semibold w-10/12 xl:w-3/5 md:ml-10 `}
          >
            I specialize in creating intuitive digital experiences, blending
            full-stack development, UX/UI design, and multimedia production. I
            focus on delivering functional, creative solutions that provide
            seamless, engaging user experiences across mobile apps, websites,
            and visual assets. Explore my work and discover more!
          </p>

          {loading ? (
            <div className="w-full flex items-center justify-center py-10">
              <Loader />
            </div>
          ) : error ? (
            <motion.div className="w-full flex flex-col gap-2 items-center justify-center text-center px-8 py-12 gouache-paper">
              <Drawing name="mask" className="w-[96px] mb-3" />
              <p
                className={`${brush.className} flex flex-col gap-1 font-[600] text-xl`}
              >
                Opps...Something went wrong....x_x
              </p>
              <button
                onClick={() => refetch()}
                className="gouache-button gouache-red font-semibold transition-all duration-500"
              >
                Retry
              </button>
            </motion.div>
          ) : (
            <div className="gouache-door relative w-full flex flex-col gap-10">
              <div className="door-top" aria-hidden="true">
                <Drawing name="campervan" className="top-van" />
                <Drawing name="cactus-llama" className="top-cactus" />
              </div>
              <div className="flex flex-wrap items-center justify-center md:justify-start text-center gap-2 md:gap-4">
                {filterButtons.map((button) => (
                  <button
                    key={button.value}
                    onClick={() => setActiveFilter(button.value)}
                    className={`gouache-button text-xs md:text-sm font-semibold transition-colors duration-200 ${
                      activeFilter === button.value
                        ? 'gouache-red'
                        : 'gouache-white'
                    }`}
                  >
                    {button.label}
                  </button>
                ))}
              </div>
              <motion.div
                className="gouache-pinboard grid w-full xl:grid-cols-3 grid-cols-1 lg:grid-cols-2 gap-y-12 justify-items-center 2xl:grid-cols-4  "
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
              >
                {filteredData.map((item) => (
                  <PortfolioItem key={item._id} data={item} />
                ))}
              </motion.div>
            </div>
          )}
        </div>
        {/* last screen */}
        <div className="portfolio-talk-scene desktop-composition w-full h-screen relative flex flex-col gap-16 items-center justify-center text-center">
          <SkyScene />
          <h1 className={`relative font-semibold text-4xl mx-10 md:text-7xl  ${brush.className}`}>
            Let&apos;s talk about your project!
          </h1>
          <div className="portfolio-talk-circle relative lg:-my-20">
            <Circle />

            <Link
              className="gouache-big-magnet w-32 h-32 md:w-52 md:h-52 lg:w-[42%] lg:h-[42%] lg:text-2xl absolute top-0 left-0 right-0 bottom-0 m-auto font-bold flex items-center justify-center z-30"
              href="/contact"
            >
              <button>Email me</button>
            </Link>
          </div>
        </div>
        <BackToTopButton />{' '}
      </motion.div>
    </>
  )
}

export default Portfolio
