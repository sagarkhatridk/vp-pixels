import { Link } from 'react-router-dom'
import Photo from '../components/Photo.jsx'
import { FilmCard } from '../components/Film.jsx'
import { Annotated } from '../components/Craft.jsx'
import { ProjectCard } from '../components/Project.jsx'
import { Questions } from '../components/Bits.jsx'
import { groups, servicePath } from '../data/collections.js'
import { projects } from '../data/projects.js'
import { steps } from '../data/studio.js'
import { site } from '../data/site.js'
import { getFilm, getPhoto } from '../lib/photos.js'

// Each section answers the next question a client has: what is this, do they do my kind of job, have they done one
// like it, how would it go, are they any good, what else should I know. The footer then asks for the date.
export default function Home() {
  const [lead] = projects, others = ['jenish-maully', 'vijay-minakshi', 'bhuvan-nisha'].map((s) => projects.find((p) => p.slug === s))
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>One studio for the photographs, the film and the album.</h1>
          <p className="lede">VP PIXEL’S plans, shoots and edits weddings, family occasions and work for businesses, from {site.city}.</p>
          <div className="actions"><Link className="button" to="/contact">Check your date</Link><Link className="text-link" to="/approach">See how we work</Link></div>
        </div>
        <div className="hero-view"><Photo photo={getPhoto('wedding-door')} cover eager priority="high" sizes="(min-width: 900px) 42vw, 100vw" /></div>
      </section>

      <section className="section split" aria-labelledby="do">
        <div><h2 id="do">What we are booked for</h2><p className="mute">Photographs, a film or both, for any of these.</p></div>
        <div className="index">
          {groups.map((g) => (
            <div key={g.id}><h3>{g.name}</h3><ul>{g.services.map((c) => <li key={c.slug}><Link to={servicePath(c)}>{c.name}</Link></li>)}</ul></div>
          ))}
        </div>
      </section>

      <section className="section dark" aria-labelledby="whole">
        <div className="head">
          <h2 id="whole">A whole wedding, covered by one team</h2>
          <div><p className="lede">{lead.name}. {lead.about}</p><Link className="text-link" to={`/work/${lead.slug}`}>See the whole project</Link></div>
        </div>
        <div className="trio">{lead.films.map((id, i) => <FilmCard key={id} film={getFilm(id)} sizes={i ? '(min-width: 900px) 32vw, 100vw' : '(min-width: 900px) 64vw, 100vw'} />)}</div>
      </section>

      <section className="section split" aria-labelledby="how">
        <div><h2 id="how">How a booking runs</h2><p className="mute">The same five stages every time, so you know what happens next and what we need from you.</p><Link className="text-link" to="/approach">How we work, in full</Link></div>
        <ol className="steps">{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.short}</p></li>)}</ol>
      </section>

      <section className="section section--tight" aria-labelledby="craft">
        <div className="head"><h2 id="craft">What goes into a picture</h2><p className="lede">Good equipment helps. Most of it is deciding where to stand, what to leave out and when to press the button.</p></div>
        <Annotated />
      </section>

      <section className="section" aria-labelledby="more">
        <div className="head"><h2 id="more">More complete projects</h2><Link className="text-link" to="/work">See all the work</Link></div>
        <div className="projects projects--row projects--compact">{others.map((p) => <ProjectCard key={p.slug} project={p} sizes="(min-width: 760px) 32vw, 100vw" />)}</div>
      </section>

      <section className="section split split--line" aria-labelledby="ask">
        <div><h2 id="ask">Before you book</h2></div>
        <Questions />
      </section>
    </>
  )
}
