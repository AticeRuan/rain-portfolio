'use client'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { throughRoom } from './room/journey'

const NavLink = ({ link }) => {
  const pathName = usePathname()

  return (
    <Link
      href={link.url}
      onClick={(e) => throughRoom(e, link.url)}
      className="relative px-5 py-3 overflow font-bold  bg-tranparent border-none hover:border border-gray-100 rounded-lg  group "
    >
      {pathName !== link.url && (
        <>
          <span className="absolute top-0 left-0 w-0 h-0 transition-all duration-200 border-t-2 border-[#17352e] group-hover:w-full ease rounded-lg"></span>
          <span className="absolute bottom-0 right-0 w-0 h-0 transition-all duration-200 border-none hover:border-b-2 border-[#17352e] group-hover:w-full ease  rounded-lg"></span>
          <span className="absolute top-0 left-0 w-full h-0 transition-all duration-300 delay-200 bg-[#17352e] group-hover:h-full ease  rounded-lg"></span>
          <span className="absolute bottom-0 left-0 w-full h-0 transition-all duration-300 delay-200 bg-[#17352e] group-hover:h-full ease  rounded-lg"></span>
          <span className="absolute inset-0 w-full h-full duration-300 delay-300 bg-[#17352e] opacity-0 group-hover:opacity-100  rounded-lg"></span>
        </>
      )}
      <span
        className={`relative transition-colors duration-300 delay-200 ${
          pathName === link.url
            ? 'gouache-underline'
            : 'group-hover:text-[#fffdf2] '
        } ease  rounded-lg `}
      >
        {link.title}
      </span>
    </Link>
  )
}

export default NavLink
