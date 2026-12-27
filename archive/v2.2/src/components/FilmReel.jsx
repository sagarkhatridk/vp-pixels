import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { filmFacts, filmSrc, filmStill, getFilm, src } from '../lib/photos.js'
import { FilmCard, useFilm } from './Film.jsx'
import { canHover, saveData } from './Bits.jsx'

const list = ['rahul-daksha', 'pink-mandap', 'haldi-carnival', 'nitesh-anushka', 'sumeet-riya', 'sumeet-sangeet'].map(getFilm)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// The studio's films on a coil of 35 mm film. Scrolling winds it; clicking a frame plays the film.
// Without WebGL or motion it is an ordinary sideways strip of the same films.
export default function FilmReel() {
  const section = useRef(null), canvas = useRef(null)
  const [now, setNow] = useState(0), [live, setLive] = useState(false)
  const play = useFilm(), playRef = useRef(play)
  playRef.current = play
  const go = useRef(() => {})

  useEffect(() => {
    if (!document.documentElement.classList.contains('motion')) return
    const el = section.current, cv = canvas.current
    let reel = null, raf = 0, dead = false, W = 0, H = 0, near = false, front = -1.4, last = 0, current = -1, castAt = 0
    let aim = { x: 0, y: 0 }, lean = { x: 0, y: 0 }, hover = null
    const flat = () => { el.classList.add('is-flat') }
    const span = () => el.offsetHeight - innerHeight
    const target = () => clamp(-el.getBoundingClientRect().top / span(), -0.12, 1.06) * (list.length - 1)
    go.current = (i) => scrollTo({ top: el.getBoundingClientRect().top + scrollY + (clamp(i, 0, list.length - 1) / (list.length - 1)) * span() + 1, behavior: 'smooth' })

    const draw = (t) => {
      raf = 0
      if (!near || dead || !reel) return
      const to = target(), dt = Math.min(50, t - last || 16); last = t
      const step = (to - front) * (1 - Math.exp(-dt / 130))
      front += step
      lean.x += (aim.x * 0.14 + clamp(step, -0.4, 0.4) * 0.5 - lean.x) * 0.1
      lean.y += (aim.y * 0.06 - lean.y) * 0.1
      const i = clamp(Math.round(front), 0, list.length - 1)
      if (i !== current) { current = i; setNow(i) }
      // Load moving pictures once the coil has slowed down, not for every frame that flies past.
      if (Math.abs(step) < 0.02 && t - castAt > 120) { castAt = t; reel.cast(front, el.getBoundingClientRect().top < innerHeight * 0.6) }
      reel.render(front, lean, hover)
      raf = requestAnimationFrame(draw)
    }
    const wind = () => { if (near && reel && !raf) { last = 0; raf = requestAnimationFrame(draw) } }
    const resize = () => { const s = cv.parentElement; W = s.clientWidth; H = s.clientHeight; reel?.resize(W, H, devicePixelRatio) }
    const start = async () => {
      if (saveData()) return flat()
      try {
        const { createReel } = await import('../gl/reel.js'); await document.fonts?.load('700 27px "Archivo Variable"')
        if (dead) return
        const light = matchMedia('(pointer: coarse)').matches
        reel = createReel(cv, list.map((f) => { const s = filmStill(f); return { still: src(s, s.widths.find((w) => w >= 700), 'webp'), clip: filmSrc(f.id, true) } }), { light, videos: light ? 1 : 2 })
        cv.addEventListener('webglcontextlost', () => { reel = null; setLive(false); flat() }, { once: true })
        resize(); setLive(true); wind()
      } catch { flat() }
    }
    let begun = false
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting
      if (near && !begun) { begun = true; start() }
      if (near) { reel?.resume(); wind() } else reel?.stop()
    }, { rootMargin: '60% 0px' })
    io.observe(el)
    const sized = new ResizeObserver(resize); sized.observe(cv.parentElement)

    const at = (e) => { const r = cv.getBoundingClientRect(); return reel?.pick(e.clientX - r.left, e.clientY - r.top) }
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      aim = { x: (e.clientX / W) * 2 - 1, y: (e.clientY / H) * 2 - 1 }
      if (canHover()) { const h = at(e); hover = h?.k ?? null; cv.style.cursor = h ? 'pointer' : '' }
    }
    const click = (e) => { const h = at(e); if (h) playRef.current(list[h.i].id) }
    cv.addEventListener('pointermove', move); cv.addEventListener('click', click)
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); sized.disconnect(); cv.removeEventListener('pointermove', move); cv.removeEventListener('click', click); reel?.dispose() }
  }, [])

  const f = list[now]
  return (
    <section className={`reel dark ${live ? 'is-live' : ''}`} id="films" ref={section} aria-labelledby="reel-title">
      <div className="reel-screen">
        <canvas ref={canvas} className="reel-canvas" aria-hidden="true" />
        <div className="reel-head"><h2 id="reel-title">On film</h2><Link className="text-link" to="/films">All films</Link></div>
        <div className="reel-now">
          <p className="reel-name" key={f.id} aria-live="polite"><strong>{f.title}</strong><span>{filmFacts(f)}</span></p>
          <div className="actions">
            <button type="button" className="button" onClick={() => play(f.id)}>Play film</button>
            <button type="button" className="text-link" onClick={() => go.current(now - 1)} disabled={now === 0}>Back</button>
            <button type="button" className="text-link" onClick={() => go.current(now + 1)} disabled={now === list.length - 1}>Next</button>
          </div>
        </div>
        <div className="reel-strip" tabIndex={live ? -1 : 0} role="group" aria-label="Films, scrolls sideways">
          {list.map((x) => <FilmCard key={x.id} film={x} sizes="(min-width: 760px) 40vw, 82vw" />)}
        </div>
      </div>
    </section>
  )
}
