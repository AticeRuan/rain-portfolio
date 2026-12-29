import React from 'react'
import Image from 'next/image'
import { hand } from '@/app/fonts'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  useDisclosure,
} from '@nextui-org/react'
import Link from 'next/link'
import Figma from './svg/figma'
import Github from './svg/github'
import Website from './svg/website'
import Youtube from './svg/youtube'

import { generateBlurPlaceholder } from '@/lib/generateBlurPlaceholder'


const colours = ['red', 'yel', 'blue', 'green']

function pinColourForId(id) {
  let hash = 2166136261
  for (const character of String(id)) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619)
  }
  // Mix the high and low bits so sequential MongoDB IDs do not form a colour cycle.
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x85ebca6b)
  hash ^= hash >>> 13
  hash = Math.imul(hash, 0xc2b2ae35)
  hash ^= hash >>> 16
  return colours[(hash >>> 0) % colours.length]
}

// `card` draws a different card for the same details window: card(open).
const PortfolioItem = ({ data, card }) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure()

  const renderIconByLink = (site) => {
    if (site === 'figma') return <Figma />
    else if (site === 'github') return <Github />
    else if (site === 'website') return <Website />
    else if (site === 'youtube') return <Youtube />
    else return null
  }

  return (
    <>
      {card ? card(onOpen) : <div
        className="gouache-paper gouache-pinned flex flex-col gap-3 items-center justify-center group hover:cursor-pointer w-[280px] sm:w-[310px] h-[290px] px-6 pt-10 pb-6"
        style={{ '--portfolio-pin': `url('/paint/mag_${pinColourForId(data._id)}.webp')` }}
        onClick={onOpen}
      >
        {data.category !== 'media' ? (
          <Image
            src={data.img}
            alt="portfolio item"
            width={800}
            height={600}
            placeholder="blur"
            blurDataURL={generateBlurPlaceholder()}
            className="rounded-sm object-cover group-hover:scale-105 transition-transform duration-[0.8s] hover:cursor-pointer w-full h-[170px] bg-white"
          />
        ) : (
          <iframe
            className="hover:filter-none filter brightness-50 w-full h-[170px] group-hover:scale-105 ransition-transform duration-[0.8s] hover:cursor-pointer rounded-sm object-cover "
            src={data.img}
          ></iframe>
        )}
        <p className={`${hand.className} capitalize font-semibold text-base leading-tight text-center`}>
          {data.title}
        </p>
      </div>}
      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        isDismissable={true}
        backdrop="blur"
        placement="bottom-center"
        scrollBehavior="inside"
        size="4xl"
        motionProps={{
          variants: {
            enter: {
              transformOrigin: 'center',
              height: 'fit-content',
              opacity: 1,
              transition: {
                duration: 0.3,
                ease: 'easeOut',
              },
            },
            exit: {
              transformOrigin: 'center',
              height: 0,
              opacity: 0,
              transition: {
                duration: 0.2,
                ease: 'easeIn',
              },
            },
          },
        }}
        classNames={{
          wrapper: 'overflow-hidden',
          body: 'py-6 min-h-0 overflow-y-auto overscroll-contain',
          backdrop: 'bg-[#17352e]/60 backdrop-opacity-60',
          base: 'portfolio-modal gouache-paper gouache-sheet',
          closeButton: 'gouache-close',
          //   base: 'border-[#292f46] bg-[#19172c] dark:bg-[#19172c] text-[#a8b0d3]',
          //   header: 'border-b-[1px] border-[#292f46]',
          //   footer: 'border-t-[1px] border-[#292f46]',
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col md:flex-row md:gap-4 md:items-center">
                <p className="captalize text-xl">{data.title}</p>
                {data.subtitle && <p className="font-semibold">{data.subtitle}</p>}

                <p className="gouache-chip gouache-mint text-xs uppercase animate-pulse w-fit h-fit">
                  {data.category === 'media'
                    ? 'media production'
                    : data.category}
                </p>
              </ModalHeader>
              <ModalBody className="flex flex-col gap-10 items-center">
                {data.category !== 'media' ? (
                  <Image
                    src={data.img}
                    alt="portfolio item"
                    width={800}
                    height={600}
                    className="rounded-lg object-contain  "
                  />
                ) : (
                  <iframe
                    className="  rounded-lg h-[300px] object-contain "
                    src={data.img}
                  ></iframe>
                )}
                {data.hashtag && (
                  <p className="text-[#b3231f] font-semibold w-full">
                    {data.hashtag}
                  </p>
                )}
                <p>{data.desc}</p>
                <div className="flex gap-3 flex-wrap w-full">
                  {data.skills.map((skill, index) => (
                    <div
                      className="gouache-chip gouache-yellow text-[.7rem] md:text-[.8rem] font-semibold transition-all duration-500 hover:cursor-pointer"
                      key={index}
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              </ModalBody>
              <ModalFooter className="flex gap-5">
                {data.link.map((link) => (
                  <Link
                    href={link.url}
                    key={link.url}
                    target="_blank"
                    className="flex justify-end items-center gap-4  w-5 md:w-7"
                  >
                    {renderIconByLink(link.site)}
                  </Link>
                ))}
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  )
}

export default PortfolioItem
