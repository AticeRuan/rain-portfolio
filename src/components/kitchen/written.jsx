import { strokes } from './strokes'

// Words that get written on the wall. Every letter is its own piece, so
// `write.js` can bring them in one after another: `brush` letters are painted
// along the strokes a hand would make, the others are uncovered from the left.
// `edge` puts a cream outline behind the whole line.
const Letter = ({ char, id }) => (
  <span className="wl">
    {char}
    {id && (
      <span className="wl-pen">
        <svg viewBox="0 -1000 1000 1000">
          <mask id={id} maskUnits="userSpaceOnUse" x="-300" y="-1300" width="1900" height="1900">
            <path fill="none" stroke="#fff" strokeWidth={strokes[char].width} strokeLinecap="round" strokeLinejoin="round" />
          </mask>
          <text mask={`url(#${id})`} fontSize="1000">
            {char}
          </text>
        </svg>
      </span>
    )}
  </span>
)

const Line = ({ text, id, className }) => (
  <span className={className} aria-hidden="true">
    {text.split(' ').map((word, w) => (
      <span key={w}>
        <span className="written-word">
          {[...word].map((char, i) => (
            <Letter key={i} char={char} id={id && strokes[char] && `${id}-${w}-${i}`} />
          ))}
        </span>{' '}
      </span>
    ))}
  </span>
)

const Written = ({ as: Tag = 'p', s, text, brush, edge, className = '' }) => (
  <Tag data-s={s} data-write={brush ? 'brush' : 'pen'} className={`written ${className}`}>
    <span className="sr-only">{text}</span>
    {edge && <Line text={text} className="written-edge" />}
    <Line text={text} id={brush && `ink-${s}`} className="written-ink" />
  </Tag>
)

export default Written
