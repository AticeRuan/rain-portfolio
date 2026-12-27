import React from 'react'

// Rain's own drawings, cut out and split into layers so parts can move.
// Every layer shares one canvas; `ratio` is that canvas's width / height.
// The motion for each part is in globals.css under "Rain's drawings".
const drawings = {
  'cactus-juggler': {
    ratio: '520 / 741',
    parts: ['base', 'chillia', 'chillib', 'avocado'],
  },
  'cactus-guitar': {
    ratio: '520 / 773',
    parts: ['base', 'guitar', 'hearts'],
  },
  'cactus-llama': { ratio: '520 / 724', parts: ['llama', 'base'] },
  'cactus-sombrero': { ratio: '520 / 634', parts: ['base', 'notes'] },
  penguin: { ratio: '720 / 481', parts: ['lupinsa', 'lupinsb', 'base'] },
  kiwi: { ratio: '620 / 514', parts: ['feet', 'base'] },
  // the kiwi with dangling legs, for sitting on an edge
  'letter-kiwi': { ratio: '620 / 513', parts: ['legs', 'body'] },
  sheep: { ratio: '680 / 518', parts: ['base', 'bubble'] },
  campervan: { ratio: '640 / 440', parts: ['base'] },
  pie: { ratio: '340 / 353', parts: ['base', 'steam'] },
  cherries: { ratio: '260 / 325', parts: ['base'] },
  watermelon: { ratio: '300 / 241', parts: ['base'] },
  icecream: { ratio: '240 / 400', parts: ['base'] },
  strawberry: { ratio: '300 / 234', parts: ['base'] },
  pomegranate: { ratio: '300 / 359', parts: ['base'] },
  cake: { ratio: '360 / 262', parts: ['base'] },
  drink: { ratio: '240 / 428', parts: ['base'] },
  cedarwood: { ratio: '460 / 525', parts: ['base'] },
  nashi: { ratio: '460 / 493', parts: ['base'] },
  orris: { ratio: '460 / 502', parts: ['base'] },
  mask: { ratio: '360 / 605', parts: ['base'] },
  'mask-framed': { ratio: '640 / 752', parts: ['base'] },
  cloud: { ratio: '420 / 170', parts: ['base'] },
  'cloud-sunset': { ratio: '420 / 270', parts: ['base'] },
}

const Drawing = ({ name, className = '' }) => {
  const { ratio, parts } = drawings[name]
  return (
    <div
      className={`drawing drawing-${name} ${className}`}
      style={{ aspectRatio: ratio }}
      aria-hidden="true"
    >
      {parts.map((part) => (
        <span
          key={part}
          className={`part-${part}`}
          style={{ backgroundImage: `url(/paint/rain/${name}-${part}.webp)` }}
        ></span>
      ))}
    </div>
  )
}

export default Drawing
