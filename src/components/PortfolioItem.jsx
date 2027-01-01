import { useState } from 'react'
import Image from 'next/image'
import { hand } from '@/app/fonts'
import Popup from './gouache/popup'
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
  const [isOpen, setIsOpen] = useState(false)
  const onOpen = () => setIsOpen(true)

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
      {isOpen && (
        <Popup
          onClose={() => setIsOpen(false)}
          title={
            <>
              <p className="captalize text-xl">{data.title}</p>
              {data.subtitle && <p className="font-semibold">{data.subtitle}</p>}

              <p className="gouache-chip gouache-mint text-xs uppercase animate-pulse w-fit h-fit">
                {data.category === 'media'
                  ? 'media production'
                  : data.category}
              </p>
            </>
          }
          footer={
            data.link.map((link) => (
              <Link
                href={link.url}
                key={link.url}
                target="_blank"
                aria-label={link.site}
                className="flex justify-end items-center gap-4  w-5 md:w-7"
              >
                {renderIconByLink(link.site)}
              </Link>
            ))
          }
        >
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
        </Popup>
      )}
    </>
  )
}

export default PortfolioItem
