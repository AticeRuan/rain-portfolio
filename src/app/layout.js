import { hand } from '@/app/fonts'
import './globals.css'
import TransitionProvider from '../components/transitionProvider'
import Edges from '@/components/room/edges'
import Raindrop from '@/components/raindrop'
import DoodleBag from '@/components/doodles/doodleBag'
import { NextUIProvider } from '@nextui-org/system'
import { isPreview, me, site } from '@/lib/site'

// Each page has its own title and description (pageMeta in lib/site.js).
export const metadata = {
  metadataBase: new URL(site),
  title: `${me} | Designer and Developer`,
  ...(isPreview && { robots: { index: false, follow: false } }),
}

// The paintings reach under a phone's own bars and round its notch; what has to
// be seen or pressed keeps clear with env(safe-area-inset-*).
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f9d565',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={hand.className}>
        {' '}
        <NextUIProvider>
          {' '}
          <div>
            <div className="fixed gouache-wall w-full h-full  -z-20"></div>
            {/* gives the big titles a hand-painted edge */}
            <svg className="absolute w-0 h-0" aria-hidden="true">
              <filter id="gouache-edge" x="-2%" y="-5%" width="104%" height="110%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.045"
                  numOctaves="2"
                  seed="7"
                />
                <feDisplacementMap in="SourceGraphic" scale="7" />
              </filter>
              <filter id="gouache-edge-small">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.09"
                  numOctaves="2"
                  seed="7"
                />
                <feDisplacementMap in="SourceGraphic" scale="3" />
              </filter>
            </svg>
            <Edges />
            <TransitionProvider>
              {' '}
              {children}
              <Raindrop />
            </TransitionProvider>
            <DoodleBag />
          </div>{' '}
        </NextUIProvider>
      </body>
    </html>
  )
}
