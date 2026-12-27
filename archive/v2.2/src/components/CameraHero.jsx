import { useEffect, useRef, useState } from 'react'
import place from '../data/display.generated.json'
import { hero } from '../data/films.js'
import { filmSrc, getFilm, getPhoto } from '../lib/photos.js'
import { quad } from '../lib/quad.js'
import Photo from './Photo.jsx'
import { Corners, saveData } from './Bits.jsx'
import { useFilm } from './Film.jsx'

const pct = (n) => `${(n * 100).toFixed(2)}%`
const clamp = (v) => Math.min(1, Math.max(0, v))
const xs = place.corners.map((c) => c[0]), ys = place.corners.map((c) => c[1])
const box = { l: Math.min(...xs), t: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }
const area = { left: pct(box.l), top: pct(box.t), width: pct(box.w), height: pct(box.h) }
// Before any script runs the film is simply cut to the display's outline; the script then bends it into place.
const outline = `polygon(${place.corners.map(([x, y]) => `${pct((x - box.l) / box.w)} ${pct((y - box.t) / box.h)}`).join(', ')})`
const camera = (w) => `${import.meta.env.BASE_URL}camera/back-${w}.webp`

// Left, a headline whose middle word follows the film. Right, the back of the camera with that film on its display:
// press the dial for the next one, press the display to watch it. Scrolling turns the camera square and takes you
// into the display. It is an ordinary tall section with a sticky screen inside, so scrolling is never taken over.
//
// A still image of the camera is shown first and can do all of this except move in 3D. The live camera replaces it
// on the first sign of a real visitor, or never.
export default function CameraHero() {
  const section = useRef(null), frame = useRef(null), film = useRef(null), canvas = useRef(null), still = useRef(null), text = useRef(null), after = useRef(null), osd = useRef(null), keys = useRef(null)
  const a = useRef(null), b = useRef(null)
  const [n, setN] = useState(0), [paused, setPaused] = useState(false), [front, setFront] = useState(null)
  const live = useRef({ n: 0, paused: false, press: () => {}, visible: true, front: null })
  const play = useFilm()
  const h = hero[n], f = getFilm(h.film)

  // --- What is on the display. Two players take turns, so the next clip is ready before it is needed.
  const show = useRef(() => {})
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion') || saveData()) {
      show.current = (i) => { live.current.n = i; setN(i) } // stills only, changed by the dial
      return
    }
    const L = live.current, players = [a.current, b.current]; let ticket = 0, dead = false
    const load = (v, i) => { const s = filmSrc(`hero-${hero[i].word}`); if (v.getAttribute('src') !== s) { v.src = s; v.load() } }
    const start = (i) => {
      const mine = ++ticket, v = players[L.front === 0 ? 1 : 0]
      L.n = i; load(v, i); if (v.currentTime) v.currentTime = 0
      const ready = () => {
        if (mine !== ticket || dead) return
        const old = players[L.front]; L.front = players.indexOf(v); setFront(L.front); setN(i); old?.pause()
        if (L.paused) v.pause()
        setTimeout(() => { if (mine === ticket && !dead) load(players[1 - L.front], (i + 1) % hero.length) }, 1200)
      }
      v.addEventListener('playing', ready, { once: true })
      v.play().catch(() => { v.removeEventListener('playing', ready); if (mine === ticket && !dead && L.visible) setN(i) }) // refused, for example in battery saver
    }
    const ended = () => start((L.n + 1) % hero.length)
    players.forEach((v) => v.addEventListener('ended', ended))
    show.current = start
    const begin = () => start(L.n)
    if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true })
    const io = new IntersectionObserver(([e]) => { L.visible = e.isIntersecting; const v = players[L.front]; if (v && !L.paused) e.isIntersecting ? v.play().catch(() => {}) : v.pause() })
    io.observe(section.current)
    return () => { dead = true; removeEventListener('load', begin); io.disconnect(); players.forEach((v) => { v.removeEventListener('ended', ended); v.pause() }) }
  }, [])
  const next = () => {
    live.current.press()
    if (live.current.paused) { live.current.paused = false; setPaused(false) }
    // Answer the press at once with the clip's still; its film follows as soon as it can play.
    const i = (live.current.n + 1) % hero.length
    setN(i); setFront(null); show.current(i)
  }
  const hold = () => {
    const L = live.current, v = [a.current, b.current][L.front]
    L.paused = !L.paused; setPaused(L.paused)
    if (v) L.paused ? v.pause() : v.play().catch(() => {})
  }

  // --- The camera, and the way into its display.
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion')) return
    const sectionEl = section.current, canvasEl = canvas.current, stillEl = still.current, frameEl = frame.current, filmEl = film.current
    let stage = null, raf = 0, dead = false, W = 0, H = 0, spot = null, visible = true, revealed = null, last = 0
    let sway = { x: 0, y: 0 }, aim = { x: 0, y: 0 }
    const dial = { turn: 0, to: 0, press: 0 }
    const progress = () => { const r = sectionEl.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)) }
    const draw = (t = 0) => {
      raf = 0
      if (!visible || dead) return
      const dt = Math.min(50, t - last || 16); last = t
      const p = progress(), q = clamp(p / 0.86), out = clamp(p / 0.32)
      text.current.style.transform = `translate3d(${(-out * out * (W < H ? 112 : 60)).toFixed(2)}vw, 0, 0)`
      text.current.inert = keys.current.inert = p > 0.12
      osd.current.style.opacity = 1 - clamp((p - 0.12) / 0.2)
      const on = p > 0.88
      if (on !== revealed) { after.current.classList.toggle('is-on', on); after.current.inert = !on; revealed = on }
      let c, full = false, busy = false
      if (stage) {
        const k = 1 - clamp(p / 0.3), g = 1 - Math.exp(-dt / 190)
        sway.x += (aim.x - sway.x) * g; sway.y += (aim.y - sway.y) * g
        dial.turn += (dial.to - dial.turn) * (1 - Math.exp(-dt / 90)); dial.press *= Math.exp(-dt / 110)
        const r = stage.render(q, spot, { x: sway.x * k, y: sway.y * k }, dial)
        c = r.corners; full = r.full; canvasEl.style.visibility = full ? 'hidden' : 'visible'
        busy = (k && Math.abs(aim.x - sway.x) + Math.abs(aim.y - sway.y) > 0.002) || Math.abs(dial.to - dial.turn) > 0.004 || dial.press > 0.01
      } else {
        // Still image: enlarge the picture about the display until the display covers the window.
        const S = spot.size, l = spot.x - S / 2, u = spot.y - S / 2, e = q * q * (3 - 2 * q)
        const mx = l + (box.l + box.w / 2) * S, my = u + (box.t + box.h / 2) * S
        const z = Math.exp(Math.log(Math.max(W / (box.w * S * 0.97), H / (box.h * S * 0.83))) * e), dx = (W / 2 - mx) * e, dy = (H / 2 - my) * e
        stillEl.style.transformOrigin = `${pct(box.l + box.w / 2)} ${pct(box.t + box.h / 2)}`
        stillEl.style.transform = `translate(${dx}px, ${dy}px) scale(${z})`
        c = place.corners.map(([x, y]) => [mx + dx + (l + x * S - mx) * z, my + dy + (u + y * S - my) * z])
      }
      filmEl.style.transform = quad(filmEl.offsetWidth, filmEl.offsetHeight, c.map(([x, y]) => [x - spot.x + spot.size * (0.5 - box.l), y - spot.y + spot.size * (0.5 - box.t)])) // measured from the film's own place, which never moves
      if (busy) request()
    }
    const request = () => { raf ||= requestAnimationFrame(draw) }
    const resize = () => {
      const s = sectionEl.firstElementChild
      if (s.clientWidth === W && Math.abs(s.clientHeight - H) < 1) return
      W = s.clientWidth; H = s.clientHeight
      spot = { size: frameEl.offsetWidth, x: frameEl.offsetLeft + frameEl.offsetWidth / 2, y: frameEl.offsetTop + frameEl.offsetHeight / 2 }
      filmEl.classList.add('is-placed')
      const w = Math.round(spot.size * box.w); filmEl.style.width = `${w}px`; filmEl.style.height = `${Math.round((w * 9) / 16)}px`
      stage?.resize(W, H, devicePixelRatio)
      cancelAnimationFrame(raf); draw()
    }
    live.current.press = () => { dial.to += Math.PI / 3; dial.press = 1; request() }
    const pointer = (e) => { if (e.pointerType === 'mouse') { aim = { x: (e.clientX / W) * 2 - 1, y: (e.clientY / H) * 2 - 1 }; request() } }

    const wake = async () => {
      stop()
      if (saveData()) return
      try {
        const [{ createStage }] = await Promise.all([import('../gl/stage.js'), document.fonts?.load('700 40px "Archivo Variable"')])
        if (dead) return
        const s = createStage(canvasEl, { light: matchMedia('(pointer: coarse)').matches })
        s.resize(W, H, devicePixelRatio); stage = s
        canvasEl.addEventListener('webglcontextlost', () => { stage = null; canvasEl.style.visibility = 'hidden'; stillEl.style.visibility = ''; request() }, { once: true })
        stillEl.style.visibility = 'hidden'; canvasEl.classList.add('is-on'); draw()
        sectionEl.dataset.live = ''
      } catch { stage = null /* the still image carries on */ }
    }
    const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown']
    const stop = () => { events.forEach((e) => removeEventListener(e, wake)); clearTimeout(timer) }
    events.forEach((e) => addEventListener(e, wake, { passive: true, once: true }))
    // Phones wait for the first touch or scroll, so the page itself is ready first.
    const timer = matchMedia('(pointer: fine) and (min-width: 900px)').matches ? setTimeout(wake, 1800) : 0

    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) request() }); seen.observe(sectionEl)
    const sized = new ResizeObserver(resize); sized.observe(sectionEl.firstElementChild)
    addEventListener('scroll', request, { passive: true }); addEventListener('pointermove', pointer, { passive: true })
    resize()
    return () => {
      dead = true; stop(); cancelAnimationFrame(raf); seen.disconnect(); sized.disconnect()
      removeEventListener('scroll', request); removeEventListener('pointermove', pointer); stage?.dispose()
    }
  }, [])

  return (
    <section className="hero" ref={section} aria-label="Introduction">
      <div className="hero-screen">
        <div className="hero-cam" ref={frame}>
          <div className="hero-film" ref={film} style={{ ...area, clipPath: outline }}>
            <Photo photo={getPhoto(`hero-${h.word}`)} alt="" cover eager priority="high" sizes="(max-aspect-ratio: 1/1) 60vw, 32vw" />
            {[a, b].map((r, i) => <video key={i} ref={r} className={`clip ${front === i ? 'is-on' : ''}`} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />)}
            <div className="hero-osd" ref={osd} aria-hidden="true"><b>REC</b><span>{f.title}</span><span>{f.kind}</span></div>
          </div>
          <img className="hero-still" ref={still} src={camera(1600)} srcSet={`${camera(800)} 800w, ${camera(1600)} 1600w`} sizes="(max-aspect-ratio: 1/1) 104vw, 57vw" width="1600" height="1600" alt="The back of a silver and black camera, a film by VP PIXEL’S playing on its display" fetchPriority="high" />
        </div>
        <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />
        <div className="hero-cam" ref={keys}>
          <button type="button" className="hero-open" style={area} onClick={() => play(f.id)} aria-label={`Play film: ${f.title}`} />
          <button type="button" className="hero-key" style={{ left: pct(place.dial[0]), top: pct(place.dial[1]) }} onClick={next} aria-label="Next clip on the display" title="Next clip" />
        </div>
        <div className="hero-text" ref={text}>
          <h1>
            <span className="sr-only">Every moment has a frame</span>
            <span aria-hidden="true">Every</span>
            <span className="hero-word" aria-hidden="true" key={h.word}><span>{h.word}</span><Corners /></span>
            <span aria-hidden="true">has a frame</span>
          </h1>
          <div>
            <p>Weddings, and all the days around them, photographed and filmed by a studio in Ahmedabad.</p>
            <div className="actions">
              <a className="button" href="#films">Watch the films</a>
              <button type="button" className="text-link hero-hold" onClick={hold}>{paused ? 'Resume clips' : 'Pause clips'}</button>
            </div>
          </div>
        </div>
        <div className="hero-after" ref={after} inert>
          <Corners />
          <button type="button" className="button" onClick={() => play(f.id)}>Play {f.title}</button>
        </div>
      </div>
    </section>
  )
}
