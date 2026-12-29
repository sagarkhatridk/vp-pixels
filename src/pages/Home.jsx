import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Photo from '../components/Photo.jsx'
import { FilmCard, HeroFilm, Upright } from '../components/Film.jsx'
import Gallery from '../components/Gallery.jsx'
import { Questions } from '../components/Bits.jsx'
import SlideIn from '../components/SlideIn.jsx'
import { Equipment, equipmentNote } from '../components/Equipment.jsx'
import { ProjectCard } from '../components/Project.jsx'
import { collections, servicePath } from '../data/collections.js'
import { projects } from '../data/projects.js'
import { steps } from '../data/studio.js'
import { hours, reasons, wall } from '../data/story.js'
import { site, whatsappLink, enquiryText } from '../data/site.js'
import { getFilm, getPhoto, ratio } from '../lib/photos.js'
import { useReveal } from '../lib/reveal.js'

const pictured = collections.filter((c) => c.card), favourites = wall.map(getPhoto)

const Frame = ({ f, sizes }) => (
  <figure className="frame" style={{ '--ar': ratio(getPhoto(f.photo)) }}>
    <div><Photo photo={getPhoto(f.photo)} cover sizes={sizes} /></div>
    <figcaption><time>{f.time}</time><p>{f.text}</p><p className="taken">{f.settings}</p></figcaption>
  </figure>
)

// Each section answers the next question a client has: who are you, do you do my kind of job, how closely do you look,
// what would I get, are the pictures good, how does it go, what do you work with, why you, what else should I know. The footer then asks for the date.
export default function Home() {
  const [first, ...rest] = hours.frames
  const story = useRef(null), seen = useRef(null)
  useReveal(story, '.frame')
  const others = ['sumeet-riya', 'vijay-minakshi', 'rahul-daksha'].map((s) => projects.find((p) => p.slug === s))
  return (
    <>
      <section className="hero dark">
        <div className="hero-view"><Photo photo={getPhoto('wedding-mono')} cover eager priority="high" sizes="(max-aspect-ratio: 1/1) 60svh, 100vw" /></div>
        <div className="hero-text">
          <h1>One studio for the photographs, the film and the album.</h1>
          <p className="lede">Weddings, family occasions and work for businesses, planned, shot and edited from {site.city}.</p>
          <div className="actions"><Link className="button" to="/contact">Check your date</Link><Link className="text-link" to="/approach">See how we work</Link></div>
        </div>
        <HeroFilm />
      </section>

      <section className="section" aria-labelledby="do">
        <div className="head"><h2 id="do">What we are booked for</h2><p className="lede">Photographs, a film or both, for any of these.</p></div>
        <ul className="booked">{pictured.map((c, i) => (
          <li key={c.slug}><Link to={servicePath(c)}><span className="booked-view"><Photo photo={{ ...getPhoto(c.card), ...(c.cardFocus && { focus: c.cardFocus }) }} alt="" cover sizes={i ? '(min-width: 760px) 24vw, 46vw' : '(min-width: 760px) 48vw, 100vw'} /></span><strong>{c.name}</strong></Link></li>
        ))}</ul>
        <ul className="booked-more" aria-label="We also cover">{collections.filter((c) => !c.card).map((c) => <li key={c.slug}><Link to={servicePath(c)}>{c.name}</Link></li>)}</ul>
      </section>

      <section ref={story} className="hours dark" aria-labelledby="hours">
        <Frame f={first} sizes="(min-width: 760px) 100vw, 190vw" />
        <div className="hours-head"><h2 id="hours">The hours before</h2><p className="lede">Nothing has started yet, and there is already plenty to notice. One afternoon, by the camera’s own clock.</p></div>
        <div className="frames">{rest.map((f) => <Frame key={f.photo} f={f} sizes={ratio(getPhoto(f.photo)) > 1 ? '(min-width: 760px) 50vw, 100vw' : '(min-width: 760px) 23vw, 50vw'} />)}</div>
        <Link className="text-link" to={`/work/${hours.project}`}>See the whole afternoon</Link>
      </section>

      <section className="section" aria-labelledby="one">
        <div className="head">
          <h2 id="one">One occasion, made four ways</h2>
          <div><p className="lede">Jenish and Maully’s roka became a film, a reel, an announcement and an album.</p><Link className="text-link" to="/work/jenish-maully">See the whole project</Link></div>
        </div>
        <div className="ways">
          <FilmCard film={getFilm('jenish-maully')} title="The film" facts="For the family to sit down and watch" sizes="(min-width: 900px) 64vw, 100vw" />
          <figure className="way-note"><Upright id="jenish-note" sizes="(min-width: 900px) 28vw, 46vw" /><figcaption className="film-card-text"><strong>The announcement</strong><span>Upright, for phones</span></figcaption></figure>
          <FilmCard film={getFilm('jenish-reel')} title="The reel" facts="Short enough to forward" sizes="(min-width: 900px) 32vw, 46vw" />
          <Link className="way-album film-card" to="/work/jenish-maully#album"><span className="way-page">{[1, 5].map((n) => <Photo key={n} photo={getPhoto(`album-jm-${n}`)} alt="" sizes="(min-width: 900px) 16vw, 23vw" />)}</span><span className="film-card-text"><strong>The album</strong><span>Designed page by page</span></span></Link>
        </div>
      </section>

      <section ref={seen} className="section" aria-labelledby="wall">
        <div className="head"><h2 id="wall">Selected photographs</h2><p className="lede">Open any of them to see it full size.</p></div>
        <Gallery wall photos={favourites} />
      </section>

      <section className="section split" aria-labelledby="how">
        <div><h2 id="how">How a booking runs</h2><p className="mute">The same five stages every time.</p><Link className="text-link" to="/approach">How we work, prices and travel</Link></div>
        <ol className="steps">{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.short}</p></li>)}</ol>
      </section>

      <section className="section dark kit-brief" aria-labelledby="equipment">
        <div className="head"><h2 id="equipment">Equipment and tools</h2><p className="lede">{equipmentNote}</p></div>
        <Equipment brief />
        <Link className="text-link" to="/approach#equipment">Every lens and tool</Link>
      </section>

      <section className="section" aria-labelledby="why">
        <div className="head"><h2 id="why">Why choose us</h2><p className="lede">Four reasons, each with something on this site you can check.</p></div>
        <ul className="reasons">{reasons.map((r) => <li key={r.title}><h3>{r.title}</h3><p>{r.text} <Link to={r.to[0]}>{r.to[1]}</Link></p></li>)}</ul>
      </section>

      <section className="section" aria-labelledby="more">
        <div className="head"><h2 id="more">More complete projects</h2><Link className="text-link" to="/work">See all the work</Link></div>
        <div className="projects projects--row projects--compact">{others.map((p) => <ProjectCard key={p.slug} project={p} sizes="(min-width: 760px) 32vw, 100vw" />)}</div>
      </section>

      <section className="section split" aria-labelledby="ask">
        <div><h2 id="ask">Before you book</h2><p className="mute">Something else on your mind?</p><a className="text-link" href={whatsappLink(enquiryText())}>Ask on WhatsApp</a></div>
        <Questions />
      </section>
      <SlideIn after={seen} />
    </>
  )
}
