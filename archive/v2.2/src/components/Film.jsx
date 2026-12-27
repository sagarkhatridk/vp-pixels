import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { films, filmLink } from '../data/films.js'
import { filmFacts, filmSrc, filmStill, getFilm, src } from '../lib/photos.js'
import Photo from './Photo.jsx'
import { canHover, reducedMotion, saveData } from './Bits.jsx'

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
export function FilmCard({ film: f, sizes = '(min-width: 900px) 45vw, 92vw', eager }) {
  const play = useFilm()
  const [over, setOver] = useState(false), [touch, setTouch] = useState(false)
  useEffect(() => setTouch(!canHover()), [])
  return (
    <button type="button" className="film-card" onClick={() => play(f.id)} onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)} onFocus={() => setOver(true)} onBlur={() => setOver(false)}>
      <span className="film-card-view"><Photo photo={filmStill(f)} alt="" cover sizes={sizes} eager={eager} /><Clip src={filmSrc(f.id, true)} on={touch ? undefined : over} /></span>
      <span className="film-card-text"><strong>{f.title}</strong><span>{filmFacts(f)}</span></span>
      <span className="sr-only">Play film</span>
    </button>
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
  const next = useMemo(() => films[(films.indexOf(f) + 1) % films.length], [f])
  useEffect(() => {
    const d = dialog.current
    d.showModal(); video.current.focus(); document.documentElement.classList.add('is-locked')
    return () => { d.close(); document.documentElement.classList.remove('is-locked') }
  }, [])
  useEffect(() => { if (!reducedMotion()) video.current.play().catch(() => {}) }, [f])
  const still = filmStill(f)
  return (
    <dialog ref={dialog} className="player" aria-label={`Film: ${f.title}`} onCancel={(e) => { e.preventDefault(); onClose() }}>
      <video ref={video} key={f.id} src={filmSrc(f.id)} poster={src(still, still.widths.at(-1), 'webp')} controls muted playsInline preload="auto" aria-label={`${f.title}, ${filmFacts(f)}. Silent film.`} />
      <div className="player-bar">
        <p aria-live="polite"><strong>{f.title}</strong><span>{filmFacts(f)}</span></p>
        <div>
          <a href={filmLink(f)} target="_blank" rel="noopener">Watch with sound on Instagram</a>
          <button type="button" onClick={() => onChange(next.id)}>Next film</button>
          <button type="button" onClick={onClose}>Close</button>
        </div>
      </div>
    </dialog>
  )
}
