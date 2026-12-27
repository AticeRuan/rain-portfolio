import localFont from 'next/font/local'

// Kept in the repository, so a build never depends on Google Fonts answering.
// All three are under the SIL Open Font License, see src/assets/fonts.

// Hand-painted lettering for titles. It comes in one weight only.
export const brush = localFont({
  src: '../assets/fonts/DarumadropOne-latin.woff2',
  weight: '400',
})

// Neat handwriting for everything people read at small sizes.
export const hand = localFont({
  src: '../assets/fonts/PlaypenSans-latin.woff2',
  weight: '100 800',
})

// The "Rain Ruan" signature.
export const signature = localFont({
  src: '../assets/fonts/Stalemate-latin.woff2',
  weight: '400',
})
