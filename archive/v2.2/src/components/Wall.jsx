import { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { filmSrc, filmStill, getFilm, getPhoto, ratio } from '../lib/photos.js'
import { galleries } from '../data/collections.js'
import Photo from './Photo.jsx'
import { Clip, useFilm } from './Film.jsx'
import { reducedMotion } from './Bits.jsx'

// Five endless rows. "film:" entries move; everything else is a photograph.
const ROWS = [
  ['pre-scarf', 'engagement-jaya', 'film:haldi-carnival', 'wedding-gown', 'wedding-petals', 'pre-van', 'sangeet-stage', 'maternity-walk', 'pre-swing', 'wedding-mirror'],
  ['film:film-city', 'wedding-harshita', 'haldi-yellow', 'engagement-ring', 'pre-dune', 'maternity-together', 'wedding-sparks', 'haldi-marigold', 'film:khushi-gaurav', 'birthday-cake'],
  ['wedding-gaze', 'pre-arbour', 'film:rahul-daksha', 'wedding-float', 'haldi-dog', 'pre-haveli', 'baby-santa', 'wedding-garland', 'pre-leather', 'engagement-night'],
  ['haldi-stage', 'maternity-hands', 'pre-silhouette', 'film:bhuvan-nisha', 'wedding-door', 'engagement-garland', 'pre-dog', 'wedding-flowers', 'maternity-look', 'sangeet-red'],
  ['wedding-sky', 'pre-jaipur', 'wedding-palms', 'film:pink-mandap', 'maternity-rose', 'haldi-turn', 'pre-horse', 'maternity-stroll', 'wedding-leaf', 'engagement-look'],
]
const wrap = (v, n) => ((v % n) + n) % n

// The wall: the studio's work laid over the front of a lens. It drifts by itself, follows the mouse or a finger in
// any direction and keeps going for ever. It is decoration for the galleries below it, which hold the same
// photographs in an ordinary, readable order, so it stays out of the way of screen readers and the Tab key.
export default function Wall({ children }) {
  const root = useRef(null)
  const play = useFilm(), navigate = useNavigate()
  const rows = useMemo(() => ROWS.map((r) => r.map((id) => {
    const film = id.startsWith('film:') && getFilm(id.slice(5))
    return film ? { id, film, photo: filmStill(film) } : { id, photo: getPhoto(id) }
  })), [])

  useEffect(() => {
    const el = root.current, still = reducedMotion()
    let W = 0, H = 0, tiles = [], widths = [], rowH = 0, gap = 0, raf = 0, on = false, last = 0
    const pos = { x: 0, y: 0 }, speed = { x: 0, y: 0 }
    let drag = null, moved = 0, near = 0
    const measure = () => {
      W = el.clientWidth; H = el.clientHeight; tiles = []; widths = []
      const rowEls = [...el.querySelectorAll('.wall-row')]
      gap = parseFloat(getComputedStyle(rowEls[0]).columnGap); rowH = rowEls[0].offsetHeight + gap
      rowEls.forEach((r, j) => {
        let x = 0
        for (const t of r.children) { tiles.push({ t, j, x, w: t.offsetWidth, ox: t.offsetLeft, oy: r.offsetTop }); x += t.offsetWidth + gap }
        widths.push(x)
      })
      draw()
    }
    const draw = () => {
      const all = rowH * ROWS.length, h = rowH - gap
      for (const c of tiles) {
        // Neighbouring rows run slightly offset, like contact sheets that were never lined up.
        const x = wrap(c.x + pos.x * (c.j % 2 ? 1 : 1.12) + c.j * 137 + 500, widths[c.j]) - 500
        const y = wrap(c.j * rowH + pos.y + rowH, all) - rowH
        const nx = (x + c.w / 2 - W / 2) / (W / 2), ny = (y + h / 2 - H / 2) / (H / 2), d = Math.min(3, nx * nx + ny * ny * 0.8)
        const seen = x < W + 260 && x + c.w > -260 && y < H + 160 && y + h > -160
        c.t.style.visibility = seen ? 'visible' : 'hidden'
        if (!seen) continue
        c.t.style.transform = `translate3d(${(x - c.ox).toFixed(1)}px, ${(y - c.oy).toFixed(1)}px, ${(-150 * d + 60).toFixed(1)}px) rotateY(${(nx * 21).toFixed(2)}deg) rotateX(${(-ny * 17).toFixed(2)}deg)`
      }
    }
    const tick = (t) => {
      raf = 0
      const dt = Math.min(40, t - last || 16) / 16; last = t
      if (!drag) {
        speed.x *= 0.95 ** dt; speed.y *= 0.95 ** dt
        const drift = still ? 0 : 1 - near
        pos.x += (speed.x - 0.55 * drift) * dt; pos.y += (speed.y - 0.18 * drift) * dt
      }
      draw()
      if (on && (!still || drag || Math.abs(speed.x) + Math.abs(speed.y) > 0.05)) raf = requestAnimationFrame(tick)
    }
    const run = () => { if (on && !raf) { last = 0; raf = requestAnimationFrame(tick) } }
    const down = (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType !== 'mouse' }; moved = 0; speed.x = speed.y = 0; run() }
    const move = (e) => {
      if (!drag || drag.id !== e.pointerId) return
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      if (!moved && Math.hypot(dx, dy) > 6) { el.setPointerCapture(e.pointerId); el.classList.add('is-held') }
      moved = Math.max(moved, Math.hypot(dx, dy) > 6 || moved ? 7 : 0); if (!moved) return
      pos.x += dx; pos.y += drag.touch ? 0 : dy; speed.x = dx * 0.7 + speed.x * 0.3; speed.y = drag.touch ? 0 : dy * 0.7 + speed.y * 0.3
      drag.x = e.clientX; drag.y = e.clientY
    }
    const up = (e) => { if (drag?.id === e.pointerId) { drag = null; el.classList.remove('is-held') } }
    const click = (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = 0 } }
    const enter = (e) => { if (e.pointerType === 'mouse') near = 0.75 }, leave = () => { near = 0 }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('click', click, true)
    el.addEventListener('pointerenter', enter); el.addEventListener('pointerleave', leave)
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; run() }, { rootMargin: '20%' }); io.observe(el)
    const sized = new ResizeObserver(measure); sized.observe(el)
    el.classList.add('is-ready')
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); sized.disconnect(); for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['pointerenter', enter], ['pointerleave', leave]]) el.removeEventListener(n, f); el.removeEventListener('click', click, true) }
  }, [])

  const open = (c) => {
    if (c.film) return play(c.film.id)
    const home = c.photo.in.split(' ')[0]
    navigate(galleries.some((g) => g.slug === home) ? `/collections/${home}?photo=${c.id}` : `/services#${home}`)
  }
  return (
    <div className="wall-wrap dark">
      <div className="wall" ref={root} aria-hidden="true">
        {rows.map((r, j) => (
          <div className="wall-row" key={j}>
            {r.map((c) => (
              <div className="wall-tile" key={c.id} style={{ '--ar': ratio(c.photo) }} onClick={() => open(c)}>
                <Photo photo={c.photo} alt="" cover sizes="(min-width: 760px) 28vw, 60vw" />
                {c.film && <Clip src={filmSrc(c.film.id, true)} />}
              </div>
            ))}
          </div>
        ))}
      </div>
      {children}
    </div>
  )
}
