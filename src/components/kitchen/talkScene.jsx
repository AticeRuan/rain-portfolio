import Drawing from '@/components/gouache/drawing'

// Behind "Let's talk": Rain's own drawings, served on blue plates that stay
// where they are. The clouds are studies after other people's work, so they
// float in the gaps on their own and never go on a plate.
const plates = [
  ['perfume', 270, [['orris', 128], ['strawberry', 78]]],
  ['dessert', 370, [['cedarwood', 128], ['pie', 88], ['icecream', 58]]],
  ['drinks', 350, [['nashi', 122], ['watermelon', 82], ['drink', 58]]],
  ['feast', 480, [['cake', 118], ['mask-framed', 112], ['cherries', 64], ['pomegranate', 78]]],
  ['van', 330, [['campervan', 220]]],
]
const clouds = ['cloud', 'cloud-sunset']

const TalkScene = () => (
  <>
    <div className="talk-sky" aria-hidden="true">
      {clouds.map((name) => (
        <div key={name} className={`talk-cloud talk-${name}`}>
          <Drawing name={name} />
        </div>
      ))}
      {plates.map(([name, size, food], i) => (
        <div key={name} className={`plate plate-${name}`} style={{ '--w': size, '--i': i }}>
          <div className="plate-food">
            {food.map(([item, w]) => (
              <div key={item} style={{ '--w': w }}>
                <Drawing name={item} />
              </div>
            ))}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/paint/kitchen/dish.webp" alt="" loading="lazy" />
        </div>
      ))}
    </div>
    <p className="talk-fact gouache-paper">
      <strong>Fun fact:</strong> everything served on these plates is my own work. I painted every doodle by hand.
    </p>
  </>
)

export default TalkScene
