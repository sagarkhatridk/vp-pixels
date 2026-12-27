import { Link, useParams } from 'react-router-dom'
import Gallery from '../components/Gallery.jsx'
import { FilmCard, Upright } from '../components/Film.jsx'
import { Share } from '../components/Bits.jsx'
import { ProjectCard, made } from '../components/Project.jsx'
import { albums } from '../data/albums.js'
import { collections } from '../data/collections.js'
import { projects } from '../data/projects.js'
import { getFilm, getPhoto } from '../lib/photos.js'
import { NotFound } from './Pages.jsx'

export function Work() {
  return (
    <div className="page">
      <h1>Work</h1>
      <p className="lede">Complete projects, not single favourites. Each keeps its films, pictures and album pages together, so you can judge the whole job.</p>
      <div className="projects projects--all">{projects.map((p, i) => <ProjectCard key={p.slug} project={p} eager={!i} sizes={i && i !== 3 ? '(min-width: 760px) 46vw, 100vw' : '94vw'} />)}</div>
      <p className="onward onward--plain">Looking for one occasion? Each <Link to="/services">service page</Link> has more films and photographs.</p>
    </div>
  )
}

export function Project() {
  const { slug } = useParams()
  const i = projects.findIndex((p) => p.slug === slug)
  if (i < 0) return <NotFound />
  const p = projects[i], next = projects[(i + 1) % projects.length], album = albums.find((a) => a.id === p.album)
  const pages = album && Array.from({ length: album.pages }, (_, n) => getPhoto(`album-${album.id}-${n + 1}`))
  const pictures = <Gallery photos={p.photos.map(getPhoto)} first={!p.films.length} />
  return (
    <div className="page" key={slug}>
      <div className="project-head">
        <h1>{p.name}</h1>
        <p className="lede">{p.about}</p>
        <dl>
          <div><dt>Occasion</dt><dd>{p.kind}</dd></div>
          {p.place && <div><dt>Place</dt><dd>{p.place}</dd></div>}
          <div><dt>Shown here</dt><dd>{made(p)}</dd></div>
          <div><dt>Services</dt><dd>{p.services.map((s) => collections.find((c) => c.slug === s)).map((c) => <Link key={c.slug} to={`/services/${c.slug}`}>{c.name}</Link>)}</dd></div>
        </dl>
        <Share title={p.name} path={`/work/${p.slug}`} />
      </div>
      {p.films.length > 0 && <div className={`trio trio--${p.films.length}`}>{p.films.map((id, n) => <FilmCard key={id} film={getFilm(id)} eager={!n} sizes={n ? '(min-width: 900px) 46vw, 100vw' : '94vw'} />)}</div>}
      {p.note && <section className="section--in split note" aria-labelledby="note"><div><h2 id="note">The announcement</h2><p className="mute">A short upright clip, made to be sent from phone to phone.</p></div><Upright id={p.note} sizes="(min-width: 900px) 24rem, 70vw" /></section>}
      <section className="section--in" aria-labelledby="pics"><h2 id="pics">From the shoot</h2>{pictures}</section>
      {pages && <section className="section--in" aria-labelledby="album"><div className="head"><h2 id="album">{album.heading}</h2><p className="mute">{album.kind}, {album.pages} shown. Open one to see it full size.</p></div><div className="album-pages"><Gallery photos={pages} /></div></section>}
      <p className="onward"><Link to={`/work/${next.slug}`}><span>Next project</span><strong>{next.name}</strong></Link></p>
    </div>
  )
}
