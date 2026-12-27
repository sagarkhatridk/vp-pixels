import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { shown } from '../data/collections.js'
import { filmSrc, getPhoto } from '../lib/photos.js'
import { Clip } from './Film.jsx'
import Photo from './Photo.jsx'
import { Corners, ShutterLink } from './Bits.jsx'

const picture = (c) => getPhoto(c.cover || c.photo)

// On wide screens one large frame stays put and changes as the services scroll past it. On phones, and for people
// who asked for less motion, every service simply carries its own picture.
export default function ServiceList() {
  const list = useRef(null), [n, setN] = useState(0), [staged, setStaged] = useState(false)
  useEffect(() => {
    const wide = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)')
    const set = () => setStaged(wide.matches)
    set(); wide.addEventListener('change', set)
    const items = [...list.current.children]
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setN(items.indexOf(e.target))), { rootMargin: '-50% 0px -50% 0px' })
    items.forEach((e) => io.observe(e))
    return () => { wide.removeEventListener('change', set); io.disconnect() }
  }, [])
  return (
    <div className="services">
      <div className="services-frame" aria-hidden="true">
        {shown.map((c, i) => (
          <div key={c.slug} className={i === n ? 'is-on' : ''}>
            {/* The next picture is fetched early, so it is there when its turn comes. */}
            {staged && i <= n + 1 && <Photo photo={picture(c)} alt="" cover eager sizes="56vw" />}
            {staged && c.film && i === n && <Clip src={filmSrc(c.film, true)} on />}
          </div>
        ))}
        <Corners />
      </div>
      <div ref={list}>
        {shown.map((c) => (
          <section key={c.slug} id={c.slug} className="service" aria-labelledby={`${c.slug}-title`}>
            <div className="service-view"><Photo photo={picture(c)} alt="" cover sizes="100vw" />{!staged && c.film && <Clip src={filmSrc(c.film, true)} />}</div>
            <div className="service-text">
              <h2 id={`${c.slug}-title`}>{c.name}</h2>
              <p>{c.intro}</p>
              <h3>Useful to tell us</h3>
              <ul>{c.settle.map((s) => <li key={s}>{s}</li>)}</ul>
              <div className="actions">
                <Link className="button" to={`/contact?for=${c.slug}`}>Enquire</Link>
                {c.cover && <ShutterLink className="text-link" to={`/collections/${c.slug}`}>See the work</ShutterLink>}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
