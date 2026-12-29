import { useId } from 'react'
import { getImageProps } from 'next/image'
import { brush } from '@/app/fonts'
import { Cooking, useCooked } from '../cooking'
import { canvas } from './shelves'

// One package, built from painted parts that share a canvas. On the shelf only
// the outside is there; in the hand it also has an inside and its contents.

// the baseline of a name at height y, following the front it is printed on
const line = {
  can: (y) => `M18 ${y}A112 26 0 0 0 242 ${y}`,
  bag: (y) => `M20 ${y}Q130 ${y - 17} 240 ${y}`,
  box: (y) => `M8 ${y}H222`,
}
// for one line, or for the lower and the upper of two
const heights = { can: [226, 243, 214], bag: [274, 291, 260], box: [280, 296, 264] }

const Part = ({ name, className }) => <img src={`/paint/pantry/${name}.webp`} alt="" className={className} draggable={false} />

// The picture as it comes out of the package: small, and fetched ahead.
export const slipSrc = (project) => getImageProps({ src: project.picture, alt: '', width: 320, height: 240 }).props.src

function Name({ kind, name }) {
  const id = useId()
  const [one, low, high] = heights[kind]
  const size = Math.min(name.length > 1 ? 31 : 40, 330 / Math.max(...name.map((text) => text.length)))
  return (
    <svg viewBox={`0 0 ${canvas[kind].join(' ')}`} className={`printed ${brush.className}`} aria-hidden="true">
      {name.map((text, i) => (
        <g key={i}>
          <path id={`${id}${i}`} d={line[kind](name.length > 1 ? (i ? low : high) : one)} fill="none" />
          <text fontSize={size}>
            <textPath href={`#${id}${i}`} startOffset={kind === 'box' ? '50%' : '47%'}>{text}</textPath>
          </text>
        </g>
      ))}
    </svg>
  )
}

export function PackageParts({ project, inHand = false }) {
  const { kind, fill, label, name } = project
  const [painted, face] = useCooked()
  const [out, slip] = useCooked()
  return (
    <>
      {inHand && (
        <>
          <Part name={`${kind}-back`} className="back" />
          <div className="slip">{!out && <Cooking />}<img src={slipSrc(project)} alt="" {...slip} /></div>
        </>
      )}
      <Part name={`${kind}-fill-${fill}`} className="body" />
      {/* lazy, so that the steam need not wait until all of them are painted */}
      {!painted && !inHand && <span className="pot"><Cooking /></span>}
      <img src={label} alt="" className="face" draggable={false} loading={inHand ? 'eager' : 'lazy'} {...face} />
      {kind === 'can' && <Part name="can-lid" className="lid" />}
      {kind === 'box' && <Part name={`box-lid-fill-${fill}`} className="lid" />}
      {kind === 'bag' && inHand && <Part name={`bag-fill-${fill}`} className="strip" />}
      <Name kind={kind} name={name} />
    </>
  )
}
