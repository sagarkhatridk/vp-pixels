import { useEffect, useRef, useState } from 'react'
import { albums } from '../data/albums.js'
import { getPhoto } from '../lib/photos.js'
import Photo from './Photo.jsx'
import { Logo } from './Bits.jsx'

const pagesOf = (a) => Array.from({ length: a.pages }, (_, i) => getPhoto(`album-${a.id}-${i + 1}`))

// The studio's album designs as a book you can leaf through. Phones, and anyone who asked for less motion, get the
// same pages side by side instead.
export default function Albums() {
  const [album, setAlbum] = useState(albums[0])
  const [at, setAt] = useState(0) // how many leaves have been turned
  const pages = pagesOf(album)
  // Leaves: cover | 1, 2 | 3, 4 | 5 ... and a plain back cover if a side is left over.
  const sides = ['cover', ...pages], back = sides.length % 2 ? ['back'] : ['inside', 'back']
  const all = [...sides, ...back], leaves = []
  for (let i = 0; i < all.length; i += 2) leaves.push([all[i], all[i + 1]])
  const turn = (d) => setAt((n) => Math.min(leaves.length, Math.max(0, n + d)))
  const pick = (a) => { setAt(0); setAlbum(a) }

  // The book opens itself the first time it comes into view.
  const book = useRef(null), greeted = useRef(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !greeted.current) { greeted.current = true; setAt(1) } }, { threshold: 0.6 })
    io.observe(book.current); return () => io.disconnect()
  }, [])

  const side = (s) => s === 'cover' ? <span className="book-cover"><Logo /><strong>{album.title}</strong><span>{album.kind}</span></span>
    : s === 'back' ? <span className="book-cover book-cover--back"><Logo /></span>
      : s === 'inside' ? <span className="book-inside" />
        : <Photo photo={s} alt="" cover sizes="(min-width: 760px) 34vw, 1px" />
  const showing = at === 0 ? 'Front cover' : at === leaves.length ? 'Back cover' : `Pages ${at * 2 - 1} and ${at * 2}`.replace(/ and (\d+)/, (m, n) => (+n > album.pages ? '' : m)).replace(/^Pages (\d+)$/, 'Page $1')
  return (
    <section className="albums" aria-labelledby="albums-title">
      <div className="albums-text">
        <h2 id="albums-title">Then it becomes a book</h2>
        <p>The studio designs the album too. Pick a couple and turn the pages.</p>
        <ul>{albums.map((a) => <li key={a.id}><button type="button" aria-pressed={a === album} onClick={() => pick(a)}>{a.title}<span>{a.kind}</span></button></li>)}</ul>
      </div>
      <div className="book-stage" ref={book}>
        <div className={`book ${at === 0 ? 'is-shut' : at === leaves.length ? 'is-done' : ''}`} key={album.id} aria-hidden="true">
          {leaves.map(([a, b], i) => (
            <div key={i} className={`leaf ${i < at ? 'is-turned' : ''}`} style={{ zIndex: i < at ? i + 1 : leaves.length - i, '--lift': `${(i < at ? i : leaves.length - i) * 0.6}px` }} onClick={() => turn(i < at ? -1 : 1)}>
              <span className="leaf-side">{side(a)}</span><span className="leaf-side leaf-side--back">{side(b)}</span>
            </div>
          ))}
        </div>
        <div className="book-controls">
          <button type="button" className="text-link" onClick={() => turn(-1)} disabled={at === 0}>Turn back</button>
          <span aria-live="polite">{showing}</span>
          <button type="button" className="text-link" onClick={() => turn(1)} disabled={at === leaves.length}>Turn page</button>
        </div>
      </div>
      <div className="book-strip" tabIndex={0} role="group" aria-label={`${album.title}, album pages, scrolls sideways`}>
        {pages.map((p) => <Photo key={p.id} photo={p} sizes="80vw" />)}
      </div>
    </section>
  )
}
