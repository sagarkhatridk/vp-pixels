import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Gallery from '../components/Gallery.jsx'
import Photo from '../components/Photo.jsx'
import { FilmCard } from '../components/Film.jsx'
import { Share } from '../components/Bits.jsx'
import Packages from '../components/Packages.jsx'
import { ProjectCard } from '../components/Project.jsx'
import { galleries, groups } from '../data/collections.js'
import { packages } from '../data/packages.js'
import { projectsFor } from '../data/projects.js'
import { filmsIn, getPhoto, photosIn } from '../lib/photos.js'
import { NotFound } from './Pages.jsx'

export function Services() {
  return (
    <div className="page">
      <h1>Services</h1>
      <p className="lede">Every service can be booked as photographs, a film or both. Album design can be added to any of them.</p>
      <a className="text-link" href="#packages">Packages and prices</a>
      {groups.map((g) => (
        <section className="group" key={g.id} aria-labelledby={g.id}>
          <h2 id={g.id}>{g.name}</h2>
          <ul>
            {g.services.map((c) => {
              const photo = getPhoto(c.cover || c.photo)
              return (
                <li key={c.slug} id={c.slug}>
                  <Link to={c.cover ? `/services/${c.slug}` : `/contact?for=${c.slug}`}>
                    {photo && <span className="group-view"><Photo photo={photo} alt="" cover sizes="(min-width: 760px) 16rem, 34vw" /></span>}
                    <span><strong>{c.name}</strong><span>{c.line || c.intro}</span></span>
                    <em>{c.cover ? 'Details' : 'Enquire'}</em>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      <section className="section--in" aria-labelledby="packages">
        <div className="head"><h2 id="packages">Packages and prices</h2><p className="lede">Four fixed prices, and a custom plan for everything else.</p></div>
        <Packages />
      </section>
    </div>
  )
}

const FIRST = 6
export function Service() {
  const { slug } = useParams(), [params] = useSearchParams()
  const [all, setAll] = useState('')
  // Opening a photograph brings in the whole set, and it stays: the viewer steps through all of them.
  const viewing = params.has('photo')
  useEffect(() => { if (viewing) setAll(slug) }, [viewing, slug])
  const i = galleries.findIndex((c) => c.slug === slug)
  if (i < 0) return <NotFound />
  const c = galleries[i], next = galleries[(i + 1) % galleries.length]
  const photos = photosIn(slug).filter((p) => p.id !== c.cover), jobs = projectsFor(slug)
  const inJobs = new Set(jobs.flatMap((p) => p.films)), films = filmsIn(slug).filter((f) => !inJobs.has(f.id))
  const open = all === slug || photos.length <= FIRST + 1
  return (
    <div className="page" key={slug}>
      <div className="intro">
        <div><h1>{c.name}</h1><p className="lede">{c.intro}</p><div className="actions"><Link className="button" to={`/contact?for=${slug}`}>Check your date</Link><Share title={c.name} path={`/services/${slug}`} /></div></div>
        <div className="intro-view"><Photo photo={getPhoto(c.cover)} cover eager priority="high" sizes="(min-width: 900px) 55vw, 100vw" /></div>
      </div>
      <section className="section--in split" aria-labelledby="plan">
        <div><h2 id="plan">What we settle first</h2><p className="mute">These answers shape the coverage and the quote.</p></div>
        <ul className="lines">{c.settle.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
      <section className="section--in split" aria-labelledby="get">
        <div><h2 id="get">What you can ask for</h2></div>
        <dl className="facts">
          <div><dt>Photographs</dt><dd>Selected and finished by the studio.</dd></div>
          <div><dt>Film</dt><dd>Shot and edited by the studio.</dd></div>
          <div><dt>Album</dt><dd>Pages designed by the studio from your own pictures.</dd></div>
          {['weddings', 'pre-wedding', 'engagements'].includes(slug) && <div><dt>Countdown or announcement</dt><dd>Pictures or a short clip to send out before the day.<br /><Link className="text-link" to="/work/rahul-daksha#album">See a countdown</Link></dd></div>}
        </dl>
      </section>
      {packages.some((p) => p.service === slug) && <section className="section--in" aria-labelledby="price">
        <div className="head"><h2 id="price">Package and price</h2><Link className="text-link" to="/services#packages">All packages</Link></div>
        <Packages service={slug} />
      </section>}
      {jobs.length > 0 && <section className="section--in" aria-labelledby="jobs"><div className="head"><h2 id="jobs">Complete projects</h2></div>
        <div className={`projects projects--${jobs.length >= 3 ? 'row' : 'two'}`}>{jobs.slice(0, 3).map((p) => <ProjectCard key={p.slug} project={p} sizes="(min-width: 760px) 46vw, 100vw" />)}</div></section>}
      {films.length > 0 && <section className="section--in" aria-labelledby="films"><div className="head"><h2 id="films">{jobs.length ? 'More films' : 'Films'}</h2></div>
        <div className="film-grid">{films.map((f) => <FilmCard key={f.id} film={f} sizes="(min-width: 760px) 46vw, 100vw" />)}</div></section>}
      <section className="section--in" aria-labelledby="pics" data-count={photos.length}><div className="head"><h2 id="pics">Selected photographs</h2></div>
        <Gallery photos={open ? photos : photos.slice(0, FIRST)} />
        {!open && <button type="button" className="button button--line more" onClick={() => setAll(slug)}>Show all {photos.length}</button>}
      </section>
      <p className="onward"><Link to={`/services/${next.slug}`}><span>Next service</span><strong>{next.name}</strong></Link></p>
    </div>
  )
}
