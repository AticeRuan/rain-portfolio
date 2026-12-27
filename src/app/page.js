'use client'
import DownArrow from '@/components/svg/downArrow'
import { motion } from 'framer-motion'
import { useScroll, useTransform, useInView } from 'framer-motion'
import { useRef } from 'react'
import Link from 'next/link'
import { Stalemate } from 'next/font/google'
import { brush } from '@/app/fonts'
import Logo from '@/components/svg/logo'
import BackToTopButton from '@/components/backToTopButton'
import DeskScene from '@/components/gouache/deskScene'

const nicone = Stalemate({ subsets: ['latin'], weight: '400' })
// skills data
const skills = [
  'JavaScript',
  'C#',
  'React.js',
  'React Native',
  'Expo',
  'Next.js',
  'Redux Toolkit',
  'RTK Query',
  'Material-UI',
  'CSS',
  'TailwindCSS',
  'Node.js',
  'Express.js',
  'MongoDB',
  'Firebase',
  'Framer Motion',
  'RESTful API',
  'TypeScript',
  'MSSQL',
  'MySQL',
  'PHP',
  'Git',
  'Figma',
  'Photoshop',
  'Canva',
  'CapCut',
  'Garage Band',
]

// painted swatches for the skill tags
const swatches = ['mint', 'yellow', 'cream', 'blue', 'peach']

const Homepage = () => {
  const targetRef = useRef()
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['end end', 'end start'],
  })
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])

  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8])
  const nameScale = useTransform(scrollYProgress, [0, 0.5], [1, 1])
  const introRef = useRef()
  const isIntroInView = useInView(introRef, { margin: '-100px' })
  const welcomeRef = useRef()
  const isWelcomeInView = useInView(welcomeRef, { margin: '-100px' })
  const contentRef = useRef()
  const isContentInView = useInView(contentRef, { margin: '-100px' })
  const buttonRef = useRef()
  const isButtonInView = useInView(buttonRef, { margin: '-100px' })

  const arrow02Ref = useRef()
  const isArrow02InView = useInView(arrow02Ref, { margin: '-100px' })
  const skillRef = useRef()
  const skillTagRef = useRef()
  const isSkillRefInView = useInView(skillRef, { margin: '-500px' })
  const isSkillTagRefInView = useInView(skillTagRef, {
    margin: '-100px',
  })

  const skillMobileRef = useRef()

  const isSkillMobileRefInView = useInView(skillMobileRef, { once: true })
  return (
    <motion.div className="h-full ">
      <div className="flex flex-col h-full justify-center items-center ">
        {/* wrapper */}
        <motion.div
          className="relative h-screen "
          ref={targetRef}
          style={{ opacity }}
        >
          {' '}
          <DeskScene />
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
                <h1
                  className={`${brush.className} gouache-letters gouache-hero-title font-semibold`}
                >
                  Developer
                </h1>
                <h1
                  className={`${brush.className} gouache-letters gouache-hero-title font-semibold`}
                >
                  Designer
                </h1>{' '}
              </motion.div>
              <motion.div
                className="absolute inset-0 flex items-center justify-center  "
                style={{ nameScale }}
              >
                {' '}
                <div className={nicone.className}>
                  <p className="gouache-signature text-7xl md:text-[7rem] sm:text-8xl lg:text-[8rem] xl:text-[10rem]  2xl:text-[13rem] whitespace-nowrap ">
                    Rain Ruan{' '}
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
        {/* text */}
        <div className="relative flex flex-col justify-center items-center ">
          {' '}
          <div
            id="text"
            className="gouache-paper gouache-magnet w-[94vw] md:w-[88vw] lg:w-[74vw] xl:w-[62vw] max-w-5xl flex flex-col gap-8 px-8 pt-16 pb-12 md:px-16 md:pt-20 md:pb-16 justify-center relative z-10"
          >
            {' '}
            <div ref={introRef}>
              <motion.h1
                initial={{ opacity: 0, y: '50%' }}
                animate={isIntroInView ? { y: 0, opacity: 1 } : {}}
                transition={{ delay: 0.5, duration: 0.5 }}
                className={`${brush.className} font-semibold text-4xl md:text-6xl  origin-bottom-left `}
              >
                Limitless creativity transcends knowledge boundaries
              </motion.h1>
            </div>
            <div ref={welcomeRef}>
              <motion.p
                initial={{ opacity: 0, y: '50%' }}
                animate={isWelcomeInView ? { y: 0, opacity: 1 } : {}}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="text-lg md:text-2xl font-bold"
              >
                Welcome! I&apos;m thrilled to have you here.
              </motion.p>
            </div>
            <div ref={contentRef} className="flex flex-col gap-8">
              <motion.p
                initial={{ opacity: 0, y: '50%' }}
                animate={isContentInView ? { y: 0, opacity: 1 } : {}}
                transition={{ delay: 1, duration: 0.5 }}
                className="text-sm md:text-lg"
              >
                I&apos;m passionate about creating, whether it&apos;s crafting
                websites, developing software, designing graphics, composing
                music, or producing videos. My skills are diverse and adaptable,
                allowing me to bring creativity to any project.
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: '50%' }}
                animate={isContentInView ? { y: 0, opacity: 1 } : {}}
                transition={{ delay: 1.1, duration: 0.5 }}
                className="text-sm md:text-lg"
              >
                I&apos;m currently open to new opportunities, whether it&apos;s
                a part-time or full-time position, or a freelance project, big
                or small. I&apos;m eager to collaborate and bring your ideas to
                life.
              </motion.p>
              <div
                ref={skillTagRef}
                className="flex gap-2 md:gap-3 flex-wrap cursor-pointer w-full"
              >
                {skills.map((skill, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: '50%' }}
                    animate={isSkillTagRefInView ? { y: 0, opacity: 1 } : {}}
                    transition={{ delay: index * 0.1 + 1, duration: 0.2 }}
                    key={index}
                    className={`gouache-chip gouache-${swatches[index % swatches.length]} text-xs md:text-sm font-semibold`}
                  >
                    {skill}
                  </motion.div>
                ))}
              </div>
              <motion.p
                initial={{ opacity: 0, y: '50%' }}
                animate={isContentInView ? { y: 0, opacity: 1 } : {}}
                transition={{ delay: 1.2, duration: 0.5 }}
                className="text-sm md:text-xl font-bold"
              >
                Let&apos;s create something amazing together!
              </motion.p>
            </div>
            <div ref={buttonRef}>
              <motion.div
                className="w-full flex gap-4 mb-2"
                initial={{ opacity: 0, y: '50%' }}
                animate={isButtonInView ? { y: 0, opacity: 1 } : {}}
                transition={{ delay: 1, duration: 0.5 }}
              >
                <Link href="/portfolio">
                  <button
                    className="gouache-button gouache-red text-sm md:text-xl font-semibold transition-all duration-300"
                  >
                    View My Work
                  </button>
                </Link>
                <Link href="/contact">
                  <button className="gouache-button gouache-white text-sm md:text-xl font-bold transition-all duration-300">
                    Contact me
                  </button>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      <BackToTopButton />
    </motion.div>
  )
}

export default Homepage
