import { Link } from 'react-router-dom'
import { collections } from '../data/collections.js'
import { getPhoto, ratio } from '../lib/photos.js'
import Photo from './Photo.jsx'

// Six photographs, shown large and left alone. Change them here: any id from src/data/photos.js, wide next to tall.
const rows = [['wedding-mirror', 'engagement-ring'], ['wedding-door', 'pre-scarf'], ['haldi-marigold', 'maternity-rose']]

export default function Selected() {
  return (
    <section className="section selected" aria-labelledby="selected-title">
      <h2 id="selected-title">In its own words, the studio is about “capturing the raw emotions of your big day”. This is what that looks like.</h2>
      {rows.map((row, i) => (
        <div className="selected-row" key={i}>
          {row.map((id) => {
            const p = getPhoto(id), c = collections.find((x) => x.slug === p.in.split(' ')[0]), wide = ratio(p) > 1
            return (
              <Link key={id} to={`/collections/${c.slug}?photo=${id}`} className={wide ? 'is-wide' : ''} style={{ '--ar': ratio(p) }}>
                <span><Photo photo={p} sizes={wide ? '(min-width: 760px) 64vw, 100vw' : '(min-width: 760px) 30vw, 50vw'} /></span>
                <em>{c.name}</em>
              </Link>
            )
          })}
          {i === rows.length - 1 && <div className="selected-more"><p>Weddings, engagements, haldi, sangeet, maternity and portraits, each in its own collection.</p><Link className="button" to="/portfolio">See the portfolio</Link></div>}
        </div>
      ))}
    </section>
  )
}
