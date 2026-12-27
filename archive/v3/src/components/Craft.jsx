import { useState } from 'react'
import { craft } from '../data/studio.js'
import { getPhoto, ratio } from '../lib/photos.js'
import Photo from './Photo.jsx'

// One of the studio's photographs with its decisions pointed out. Pointing at a note marks its place in the picture.
export function Annotated({ eager }) {
  const c = craft[0], p = getPhoto(c.photo)
  const [on, setOn] = useState(-1)
  return (
    <div className="annotated">
      <figure style={{ aspectRatio: ratio(p) }}>
        <Photo photo={p} cover eager={eager} sizes="100vw" />
        {c.points.map(([x, y], i) => <span key={i} className={`point ${on === i ? 'is-on' : ''}`} style={{ left: `${x * 100}%`, top: `${y * 100}%` }} aria-hidden="true">{i + 1}</span>)}
      </figure>
      <ol>
        {c.points.map(([, , title, text], i) => (
          <li key={title} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(-1)}><h3>{title}</h3><p>{text}</p></li>
        ))}
      </ol>
    </div>
  )
}

export const Techniques = () => (
  <div className="techniques">
    {craft.slice(1).map((c) => {
      const p = getPhoto(c.photo)
      return <figure key={c.photo}><Photo photo={p} sizes="(min-width: 760px) 46vw, 100vw" /><figcaption><h3>{c.title}</h3><p>{c.text}</p></figcaption></figure>
    })}
  </div>
)
