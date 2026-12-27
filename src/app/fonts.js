import { Darumadrop_One, Playpen_Sans } from 'next/font/google'

// Hand-painted lettering for titles. It comes in one weight only.
export const brush = Darumadrop_One({ subsets: ['latin'], weight: '400' })

// Neat handwriting for everything people read at small sizes.
export const hand = Playpen_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})
