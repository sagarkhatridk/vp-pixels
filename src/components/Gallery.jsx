import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { compose, ratio } from '../lib/photos.js'
import Photo from './Photo.jsx'
import { reducedMotion } from './Bits.jsx'

const SIZES = { full: '(min-width: 1500px) 1400px, 94vw', pair: '(min-width: 760px) 60vw, 94vw', left: '(min-width: 760px) 42vw, 80vw' }
const wallSize = (p) => `(min-width: 760px) ${Math.round(ratio(p) * 26)}vw, ${ratio(p) > 1.6 ? 94 : ratio(p) > 1 ? 64 : 48}vw`

// Editorial gallery plus full-screen viewer. The open photo lives in the address (?photo=), so the phone's
// Back button closes the viewer and any photograph can be shared as a link.
// wall: keep the given order and pack the photographs edge to edge in rows of equal height.
export default function Gallery({ photos, first, wall }) {
  const rows = useMemo(() => (wall ? [{ kind: 'wall', items: photos }] : compose(photos)), [photos, wall])
  const order = useMemo(() => rows.flatMap((r) => r.items), [rows])
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const wanted = params.get('photo')
  const [open, setOpen] = useState(null)
  const thumbs = useRef({})
  const last = useRef(null)
  useEffect(() => { setOpen(order.some((p) => p.id === wanted) ? wanted : null) }, [wanted, order])
  // Once the viewer has gone, put keyboard focus back on the photograph that was showing.
  useEffect(() => {
    if (!open && last.current) thumbs.current[last.current]?.focus()
    last.current = open
  }, [open])

  const put = useCallback((id, opts) => setParams((prev) => { const n = new URLSearchParams(prev); n.set('photo', id); return n }, { preventScrollReset: true, ...opts }), [setParams])
  const show = (id) => {
    const commit = () => { flushSync(() => setOpen(id)); put(id, { state: { fromGallery: true } }) }
    const thumb = thumbs.current[id]?.querySelector('img')
    if (!document.startViewTransition || reducedMotion() || !thumb) return commit()
    thumb.style.viewTransitionName = 'print'
    document.startViewTransition(() => { thumb.style.viewTransitionName = ''; commit() })
  }
  const close = useCallback(() => {
    if (location.state?.fromGallery) navigate(-1)
    else setParams((prev) => { const n = new URLSearchParams(prev); n.delete('photo'); return n }, { replace: true })
  }, [location.state, navigate, setParams])

  return (
    <div className="gallery">
      {rows.map((row, i) => (
        <div className={`row row--${row.kind}`} key={row.items[0].id}>
          {row.items.map((p) => (
            <button type="button" className={`print ${ratio(p) >= 1.2 ? 'is-wide' : ''}`} key={p.id} ref={(el) => { thumbs.current[p.id] = el }} style={{ '--ar': ratio(p) }} onClick={() => show(p.id)} aria-label={`Open larger: ${p.alt}`}>
              <Photo photo={p} alt="" sizes={wall ? wallSize(p) : SIZES[row.kind]} eager={first && i === 0} priority={first && i === 0 ? 'high' : undefined} />
            </button>
          ))}
        </div>
      ))}
      {order.some((p) => p.id === open) && <Viewer photos={order} id={open} onChange={(id) => put(id, { replace: true, state: location.state })} onClose={close} />}
    </div>
  )
}

function Viewer({ photos, id, onChange, onClose }) {
  const dialog = useRef(null), stage = useRef(null), drag = useRef(null)
  const i = photos.findIndex((p) => p.id === id), p = photos[i]
  const [zoom, setZoom] = useState(false)
  useEffect(() => setZoom(false), [id])
  const step = (d) => onChange(photos[(i + d + photos.length) % photos.length].id)
  useEffect(() => {
    const d = dialog.current
    d.showModal(); d.querySelector('[data-close]').focus(); document.documentElement.classList.add('is-locked')
    return () => { d.close(); document.documentElement.classList.remove('is-locked') }
  }, [])
  // Fetch the neighbours so moving on feels instant.
  useEffect(() => {
    for (const d of [1, -1]) {
      const n = photos[(i + d + photos.length) % photos.length], im = new Image()
      im.sizes = '100vw'; im.srcset = n.widths.map((w) => `${import.meta.env.BASE_URL}photos/${n.id}-${w}.avif ${w}w`).join(', ')
    }
  }, [i, photos])
  const move = (x) => { if (stage.current) stage.current.style.transform = x ? `translateX(${x}px)` : '' }
  return (
    <dialog
      ref={dialog} className="viewer" aria-label="Photograph viewer"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}
    >
      <div
        className={`viewer-stage ${zoom ? 'is-zoomed' : ''}`}
        onPointerDown={(e) => { if (!zoom && e.pointerType !== 'mouse' && e.isPrimary && (window.visualViewport?.scale ?? 1) < 1.05) drag.current = { x: e.clientX, id: e.pointerId } }}
        onPointerMove={(e) => { if (drag.current?.id === e.pointerId) move(e.clientX - drag.current.x) }}
        onPointerUp={(e) => { if (drag.current?.id !== e.pointerId) return; const dx = e.clientX - drag.current.x; drag.current = null; move(0); if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1) }}
        onPointerCancel={() => { drag.current = null; move(0) }}
      >
        <figure ref={stage} key={p.id} style={{ '--ar': ratio(p) }}><Photo photo={p} eager sizes={zoom ? '200vw' : `min(100vw, ${Math.round(ratio(p) * 88)}vh)`} /></figure>
      </div>
      <div className="viewer-bar">
        <p aria-live="polite"><span>{i + 1} of {photos.length}</span> {p.alt}</p>
        <div>
          <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? 'Fit' : 'Zoom'}</button>
          <button type="button" onClick={() => step(-1)}>Previous</button>
          <button type="button" onClick={() => step(1)}>Next</button>
          <button type="button" data-close onClick={onClose}>Close</button>
        </div>
      </div>
    </dialog>
  )
}
