import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { films, filmLink } from '../data/films.js'
import { filmFacts, filmSrc, filmStill, getFilm, getPhoto, src } from '../lib/photos.js'
import Photo from './Photo.jsx'
import { Share, canHover, reducedMotion, saveData } from './Bits.jsx'

// A silent moving picture that runs only while it is on screen (or while `on` is true, if given).
// It loads nothing until then, and never starts for people who asked for less motion or less data.
export function Clip({ src: file, on, className = '', innerRef }) {
  const own = useRef(null), video = innerRef || own
  const [seen, setSeen] = useState(false), [ready, setReady] = useState(false)
  useEffect(() => {
    if (on !== undefined) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 })
    io.observe(video.current); return () => io.disconnect()
  }, [on, video])
  const run = on ?? seen
  useEffect(() => {
    const v = video.current
    if (!run) { v.pause(); return }
    if (reducedMotion() || saveData()) return
    if (!v.getAttribute('src')) v.src = file
    v.play().catch(() => {}) // some phones refuse in battery saver: the still stays
  }, [run, file, video])
  return <video ref={video} className={`clip ${ready ? 'is-on' : ''} ${className}`} muted loop playsInline preload="none" onPlaying={() => setReady(true)} aria-hidden="true" tabIndex={-1} />
}

// One film as a card: still first, moving preview on hover, or by itself on touch screens.
export function FilmCard({ film: f, sizes = '(min-width: 900px) 45vw, 92vw', eager, title = f.title, facts = filmFacts(f) }) {
  const play = useFilm()
  const [over, setOver] = useState(false), [touch, setTouch] = useState(false)
  useEffect(() => setTouch(!canHover()), [])
  return (
    <button type="button" className="film-card" onClick={() => play(f.id)} onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)} onFocus={() => setOver(true)} onBlur={() => setOver(false)}>
      <span className="film-card-view"><Photo photo={filmStill(f)} alt="" cover sizes={sizes} eager={eager} /><Clip src={filmSrc(f.id, 'loop')} on={touch ? undefined : over} /></span>
      <span className="film-card-text"><strong>{title}</strong><span>{facts}</span></span>
      <span className="sr-only">Play film</span>
    </button>
  )
}

// An upright clip made for phones, playing by itself while it is on screen.
export const Upright = ({ id, sizes }) => <span className="upright"><Photo photo={getPhoto(`film-${id}`)} cover sizes={sizes} /><Clip src={filmSrc(id)} /></span>

// The film behind the homepage headline. The photograph under it is what loads; the film follows once the page has finished,
// and never for people who asked for less motion or less data (they can still press play). Phones get their own upright cut.
export function HeroFilm() {
  const video = useRef(null), wants = useRef(false)
  const [playing, setPlaying] = useState(false), [seen, setSeen] = useState(false)
  const start = useCallback(() => {
    const v = video.current
    if (!v.getAttribute('src')) v.src = filmSrc(matchMedia('(max-aspect-ratio: 1/1)').matches ? 'hero-phone' : 'hero')
    wants.current = true; v.play().catch(() => {})
  }, [])
  useEffect(() => {
    const v = video.current, slow = /2g|3g/.test(navigator.connection?.effectiveType || '')
    let timer
    const ready = () => { if (!reducedMotion() && !saveData() && !slow) timer = setTimeout(start, 1200) }
    if (document.readyState === 'complete') ready(); else addEventListener('load', ready, { once: true })
    const io = new IntersectionObserver(([e]) => { if (!wants.current) return; if (e.isIntersecting) v.play().catch(() => {}); else v.pause() })
    io.observe(v)
    return () => { clearTimeout(timer); removeEventListener('load', ready); io.disconnect() }
  }, [start])
  const toggle = () => { if (playing) { wants.current = false; video.current.pause() } else start() }
  return (
    <>
      <video ref={video} className={`clip ${seen ? 'is-on' : ''}`} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => { setSeen(true); setPlaying(true) }} onPause={() => setPlaying(false)} />
      <button type="button" className="hero-toggle" onClick={toggle}>{playing ? 'Pause film' : 'Play film'}</button>
    </>
  )
}

// Any component can open a film. The open one lives in the address (?film=), so Back closes it and it can be shared.
const FilmContext = createContext(() => {})
export const useFilm = () => useContext(FilmContext)
export function FilmProvider({ children }) {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate(), location = useLocation()
  const wanted = params.get('film')
  const [open, setOpen] = useState(null)
  const from = useRef(null)
  useEffect(() => { setOpen(getFilm(wanted) || null) }, [wanted])
  // Once the player has gone, put keyboard focus back on whatever opened it.
  useEffect(() => { if (!open) { from.current?.focus?.({ preventScroll: true }); from.current = null } }, [open])
  const put = useCallback((id, opts) => setParams((prev) => { const n = new URLSearchParams(prev); n.set('film', id); return n }, { preventScrollReset: true, ...opts }), [setParams])
  const play = useCallback((id) => { from.current ||= document.activeElement; put(id, { state: { fromPage: true } }) }, [put])
  const close = () => {
    if (location.state?.fromPage) navigate(-1)
    else setParams((prev) => { const n = new URLSearchParams(prev); n.delete('film'); return n }, { replace: true, preventScrollReset: true })
  }
  return (
    <FilmContext.Provider value={play}>
      {children}
      {open && <Player film={open} onClose={close} onChange={(id) => put(id, { replace: true, state: location.state })} />}
    </FilmContext.Provider>
  )
}

function Player({ film: f, onClose, onChange }) {
  const dialog = useRef(null), video = useRef(null)
  const [prev, next] = useMemo(() => [-1, 1].map((d) => films[(films.indexOf(f) + d + films.length) % films.length]), [f])
  // Swipe left or right for another film. The bottom of the picture is left alone: the player's own controls are there.
  const from = useRef(null)
  const down = (e) => { const t = e.touches[0], r = e.currentTarget.getBoundingClientRect(); from.current = e.touches.length === 1 && t.clientY < r.bottom - 90 ? [t.clientX, t.clientY] : null }
  const up = (e) => {
    if (!from.current) return
    const t = e.changedTouches[0], dx = t.clientX - from.current[0], dy = t.clientY - from.current[1]; from.current = null
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) onChange((dx < 0 ? next : prev).id)
  }
  // A wide film is a small strip on an upright phone, so offer the whole screen and turn it where the phone allows.
  const fill = async () => {
    const v = video.current
    try { await v.requestFullscreen(); await screen.orientation.lock('landscape') } catch { if (!document.fullscreenElement) v.webkitEnterFullscreen?.() }
  }
  useEffect(() => {
    const d = dialog.current
    d.showModal(); video.current.focus(); document.documentElement.classList.add('is-locked')
    return () => { d.close(); document.documentElement.classList.remove('is-locked') }
  }, [])
  useEffect(() => { if (!reducedMotion()) video.current.play().catch(() => {}) }, [f])
  const still = filmStill(f)
  return (
    <dialog ref={dialog} className="player" aria-label={`Film: ${f.title}`} onCancel={(e) => { e.preventDefault(); onClose() }}>
      <div className="player-stage" onTouchStart={down} onTouchEnd={up}><video ref={video} key={f.id} src={filmSrc(f.id, f.file && innerWidth >= 1000 && !saveData() ? 'hd' : '')} poster={src(still, still.widths.at(-1), 'webp')} controls muted playsInline preload="auto" aria-label={`${f.title}, ${filmFacts(f)}. Silent film.`} /></div>
      <div className="player-bar">
        <p aria-live="polite"><strong>{f.title}</strong><span>{filmFacts(f)}</span></p>
        <div>
          <a href={filmLink(f)} target="_blank" rel="noopener">Watch with sound on Instagram</a>
          <button type="button" className="player-fill" onClick={fill}>Full screen</button>
          <Share title={f.title} path={`?film=${f.id}`} />
          <button type="button" onClick={() => onChange(next.id)}>Next film</button>
          <button type="button" onClick={onClose}>Close</button>
        </div>
      </div>
    </dialog>
  )
}
