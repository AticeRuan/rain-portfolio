'use client'
import DownArrow from '@/components/svg/downArrow'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { brush, signature } from '@/app/fonts'
import BackToTopButton from '@/components/backToTopButton'
import KitchenStory from '@/components/kitchen/kitchenStory'

const Homepage = () => {
  const targetRef = useRef()
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['end end', 'end start'],
  })
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8])
  const nameScale = useTransform(scrollYProgress, [0, 0.5], [1, 1])
  return (
    <motion.div className="h-full">
      <KitchenStory>
        <div className="flex flex-col h-full justify-center items-center">
          {/* wrapper */}
          <motion.div
            className="relative h-screen "
            ref={targetRef}
            style={{ opacity }}
          >
            {/* title */}
            <motion.div
              className="fixed gouache-hero-spot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 1.5 }}
            >
              <div className="relative flex justify-center flex-col items-center ">
                <motion.div
                  className="absolute inset-0 flex items-center justify-center flex-col font-black"
                  style={{ scale }}
                >
                  <div
                    className={`${brush.className} absolute inset-0 flex items-center justify-center flex-col font-semibold`}
                    aria-hidden="true"
                  >
                    <span className="hero-edge gouache-hero-title">Developer</span>
                    <span className="hero-edge gouache-hero-title">Designer</span>
                  </div>
                  <h1
                    className={`${brush.className} gouache-letters gouache-hero-title font-semibold`}
                  >
                    Developer
                  </h1>
                  <h1
                    className={`${brush.className} gouache-letters gouache-hero-title font-semibold`}
                  >
                    Designer
                  </h1>
                  <p className={`${signature.className} hero-kitchen gouache-hero-title`}>
                    <span>&apos;s kitchen</span>
                  </p>
                </motion.div>
                <motion.div
                  className="absolute inset-0 flex items-center justify-center  "
                  style={{ nameScale }}
                >
                  {' '}
                  <div className={signature.className}>
                    <p className="gouache-signature text-7xl md:text-[7rem] sm:text-8xl lg:text-[8rem] xl:text-[10rem]  2xl:text-[13rem] whitespace-nowrap ">
                      <span className="hero-rain">Rain</span> Ruan{' '}
                    </p>
                  </div>
                </motion.div>{' '}
              </div>
            </motion.div>
          </motion.div>
          <motion.div
            className="absolute top-[calc(6rem+80vh)] "
            style={{ opacity }}
          >
            <DownArrow />
          </motion.div>
        </div>
      </KitchenStory>
      <BackToTopButton />
    </motion.div>
  )
}
export default Homepage
