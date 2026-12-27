import { useEffect, useRef, useState } from 'react'
import { galleries } from '../data/collections.js'
import { filmSrc, getPhoto } from '../lib/photos.js'
import Photo from './Photo.jsx'
import { Clip } from './Film.jsx'
import { Corners, ShutterLink, reducedMotion } from './Bits.jsx'

// Choose an occasion, looking through the finder. Picking one trips the shutter, the picture behind changes and the
// name zooms from a long-lens width to a wide one.
export default function Viewfinder() {
  const [active, setActive] = useState(0)
  const [seen, setSeen] = useState(() => new Set([0]))
  const [blink, setBlink] = useState(false), [near, setNear] = useState(false)
  const timer = useRef(0), root = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.15 }); io.observe(root.current); return () => io.disconnect() }, [])
  const pick = (i) => {
    if (i === active) return
    clearTimeout(timer.current)
    setSeen((s) => new Set(s).add(i))
    if (reducedMotion()) return setActive(i)
    setBlink(true)
    timer.current = setTimeout(() => { setActive(i); setBlink(false) }, 130)
  }
  const c = galleries[active], subject = getPhoto(c.cover)
  return (
    <section className="finder dark" id="work" ref={root} aria-labelledby="finder-title">
      {galleries.map((g, i) => seen.has(i) && (
        <div key={g.slug} className={`finder-photo ${i === active ? 'is-on' : ''}`} aria-hidden={i !== active}>
          <Photo photo={getPhoto(g.cover)} alt="" cover sizes="(max-aspect-ratio: 1/1) 150vh, 100vw" />
          {g.film && <Clip src={filmSrc(g.film)} on={near && i === active} />}
        </div>
      ))}
      <span className="finder-shade" aria-hidden="true" />
      {!c.film && <Corners className="finder-focus" style={{ left: `${subject.focus[0] * 100}%`, top: `${subject.focus[1] * 100}%` }} />}
      <span className={`finder-blink ${blink ? 'is-on' : ''}`} aria-hidden="true" />
      <div className="finder-panel">
        <h2 id="finder-title">What are we shooting?</h2>
        <ul>
          {galleries.map((g, i) => (
            <li key={g.slug}><button type="button" aria-pressed={i === active} onClick={() => pick(i)}>{g.name}</button></li>
          ))}
        </ul>
        <div className="finder-detail" aria-live="polite">
          <p>{c.line}</p>
          <ShutterLink className="button" to={`/collections/${c.slug}`}>Open {c.name}</ShutterLink>
        </div>
      </div>
    </section>
  )
}
