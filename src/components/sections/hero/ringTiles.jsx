/* eslint-disable react-refresh/only-export-components -- data, not a component file */
/* What hangs on the home hero's ring (HeroRing.jsx): real work, the two
   industries, and the facts the rest of the page already states. Nothing
   here is a claim made only here:
     - the screenshots are the builds on /software/ and /work/
     - 168 / 45 / 123 is the arithmetic in the page's first section
     - Surkhab's and Frontier's figures are in data/work.json
     - the two messages are quoted from data/convos.json and say so
   A tile with `core` is kept on phones, where the ring holds ten. */
import { Emblem } from '@/components/brand/Emblem'
import { BASE } from '@/lib/links'

const photo = (file) => (
  <img src={`${BASE}images/ring/${file}.jpg`} width="520" height="720" alt="" draggable="false" decoding="async" />
)

const STAR = 'M20 0 Q21 19 40 20 Q21 21 20 40 Q19 21 0 20 Q19 19 20 0Z'

/* one week, a row per day: the 45 hours a nine-to-six office is open are
   outlines, the other 123 are filled */
function Week() {
  return (
    <svg viewBox="0 0 48 14" className="rt-week" preserveAspectRatio="none">
      {Array.from({ length: 168 }, (_, i) => {
        const d = Math.floor(i / 24), h = i % 24
        const open = d < 5 && h >= 9 && h < 18
        return <rect key={i} x={h * 2 + 0.2} y={d * 2 + 0.2} width="1.6" height="1.6" className={open ? 'is-open' : undefined} />
      })}
    </svg>
  )
}

const say = (text, foot) => (
  <>
    <p className="rt-say">{text}</p>
    <span className="rt-foot">{foot}</span>
  </>
)

const big = (figure, foot) => (
  <>
    <b className="rt-big">{figure}</b>
    <span className="rt-foot">{foot}</span>
  </>
)

export const TILES = [
  { id: 'surkhab', core: true, body: photo('surkhab') },
  { id: 'hours', core: true, tone: 'indigo', body: big('123', 'hours a week an office is shut') },
  { id: 'key', body: photo('key') },
  { id: 'jacket', core: true, tone: 'paper', body: say('Is the olive jacket still in a 42?', 'Example message, 11:41pm') },
  { id: 'fahhm', core: true, body: photo('fahhm') },
  { id: 'star', tone: 'haze', body: <svg viewBox="0 0 40 40" className="rt-star"><path d={STAR} /></svg> },
  { id: 'parcels', core: true, body: photo('parcels') },
  { id: 'cover', core: true, tone: 'ink', body: big('24/7', 'cover for Surkhab') },
  { id: 'building', core: true, body: photo('building') },
  { id: 'week', tone: 'paper', body: <><Week /><span className="rt-foot">A week is 168 hours</span></> },
  { id: 'clinic', core: true, body: photo('clinic') },
  { id: 'orders', tone: 'blue', body: big('150+', 'orders a day at Surkhab') },
  { id: 'boxes', body: photo('boxes') },
  { id: 'leak', core: true, tone: 'ink', body: say('Water is coming through the ceiling.', 'Example message, 2:07am') },
  { id: 'night', body: photo('night') },
  { id: 'emblem', core: true, tone: 'paper', body: <Emblem className="rt-emblem" /> },
  { id: 'channels', tone: 'indigo', body: (
    <ul className="rt-list"><li>Email</li><li>Live chat</li><li>Instagram</li><li>WhatsApp</li><li>Phone</li></ul>
  ) },
  { id: 'frontier', tone: 'haze', body: say('Live chat, day and night', 'for Frontier Windows') },
]
