import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Gallery from '../components/Gallery.jsx'
import Photo from '../components/Photo.jsx'
import Wall from '../components/Wall.jsx'
import ServiceList from '../components/ServiceList.jsx'
import EnquiryForm from '../components/EnquiryForm.jsx'
import { Clip, FilmCard } from '../components/Film.jsx'
import { Corners, ShutterLink, useHydrated } from '../components/Bits.jsx'
import { collections, galleries, listed } from '../data/collections.js'
import { films } from '../data/films.js'
import { allPhotos, filmSrc, filmsIn, getPhoto, photosIn } from '../lib/photos.js'
import { site, whatsappLink, enquiryText } from '../data/site.js'

// "Everything" is mixed so neighbouring photographs come from different occasions.
const mixed = (() => {
  const piles = {}
  for (const p of allPhotos) (piles[p.in.split(' ')[0]] ||= []).push(p)
  const out = [], all = Object.values(piles)
  for (let i = 0; out.length < allPhotos.length; i++) for (const p of all) if (p[i]) out.push(p[i])
  return out
})()

export function Films() {
  return (
    <div className="page films dark">
      <h1>Films</h1>
      <p className="lede">{films.length} short cuts from the studio’s own reels. They are silent here; each one links to the full post on Instagram, music included.</p>
      <div className="film-grid">{films.map((f, i) => <FilmCard key={f.id} film={f} eager={i < 2} sizes={i % 5 === 0 ? '(min-width: 760px) 94vw, 100vw' : '(min-width: 760px) 46vw, 100vw'} />)}</div>
    </div>
  )
}

export function Portfolio() {
  const [params, setParams] = useSearchParams()
  const slug = useHydrated() ? params.get('show') : null
  const c = galleries.find((x) => x.slug === slug)
  const photos = useMemo(() => (c ? photosIn(c.slug) : mixed), [c])
  const choose = (s) => setParams(s ? { show: s } : {}, { replace: true, preventScrollReset: true })
  return (
    <>
      <div className="wall-wrap--top"><Wall><div className="wall-label"><h1>Portfolio</h1><a className="button" href="#photographs">See them in order</a></div></Wall></div>
      <div className="page page--flush" id="photographs">
        <div className="filter" role="group" aria-label="Show photographs of">
          {[{ slug: '', name: 'Everything' }, ...galleries].map((g) => (
            <button type="button" key={g.slug} aria-pressed={(c?.slug || '') === g.slug} onClick={() => choose(g.slug)}>{g.name}</button>
          ))}
        </div>
        {c && <p className="filter-line">{c.line} <ShutterLink className="text-link" to={`/collections/${c.slug}`}>Open the full collection</ShutterLink></p>}
        <Gallery key={c?.slug || 'all'} photos={photos} />
      </div>
    </>
  )
}

export function Collection() {
  const { slug } = useParams()
  const i = galleries.findIndex((c) => c.slug === slug)
  if (i < 0) return <NotFound />
  const c = galleries[i], next = galleries[(i + 1) % galleries.length]
  const reels = filmsIn(c.slug)
  return (
    <>
      <section className="cover dark" key={c.slug}>
        <Photo photo={getPhoto(c.cover)} alt="" cover eager priority="high" sizes="(max-aspect-ratio: 1/1) 150vh, 100vw" />
        {c.film && <Clip src={filmSrc(c.film)} />}
        <div><h1>{c.name}</h1><p>{c.intro}</p></div>
      </section>
      {reels.length > 0 && (
        <section className="rail dark" aria-labelledby="rail-title">
          <h2 id="rail-title">The films</h2>
          <div className="film-grid film-grid--even">{reels.map((f) => <FilmCard key={f.id} film={f} sizes="(min-width: 760px) 46vw, 100vw" />)}</div>
        </section>
      )}
      <div className="page page--flush">
        <h2>The photographs</h2>
        {/* The cover was just shown full screen, so it closes the gallery instead of opening it. */}
        <Gallery photos={[...photosIn(c.slug)].sort((a, b) => (a.id === c.cover) - (b.id === c.cover))} />
        <div className="ask">
          <h2>Planning something like this?</h2>
          <div className="actions">
            <a className="button" href={whatsappLink(enquiryText(c))}>Ask on WhatsApp</a>
            <Link className="text-link" to={`/contact?for=${c.slug}`}>Use the enquiry form</Link>
          </div>
        </div>
      </div>
      <ShutterLink className="next dark" to={`/collections/${next.slug}`}>
        <Photo photo={getPhoto(next.cover)} cover alt="" />
        <span>Next collection</span><strong>{next.name}</strong><Corners />
      </ShutterLink>
    </>
  )
}

export function Services() {
  return (
    <div className="page">
      <h1>What the studio shoots</h1>
      <p className="lede">Photographs, films or both, for any of these. Here is what to have ready when you get in touch.</p>
      <ServiceList />
      <section className="also" aria-labelledby="also-title">
        <h2 id="also-title">Also on the list</h2>
        <ul>
          {listed.map((c) => <li key={c.slug} id={c.slug}><Link to={`/contact?for=${c.slug}`}><strong>{c.name}</strong><span>{c.intro}</span><em>Enquire</em></Link></li>)}
        </ul>
      </section>
    </div>
  )
}

export function Studio() {
  return (
    <>
      <section className="cover cover--studio dark">
        <Photo photo={getPhoto('sangeet-crowd')} alt="" cover eager priority="high" sizes="(max-aspect-ratio: 1/1) 150vh, 100vw" />
        <Clip src={filmSrc('sumeet-sangeet')} />
        <div><h1>Nobody posed for the best one</h1></div>
      </section>
      <div className="page page--flush studio">
        <div className="studio-lead">
          <p>VP PIXEL’S is a photography and film studio in {site.city}. It shoots weddings, the days around them, and the smaller days that matter just as much.</p>
          <p>In the studio’s own words, the work is about “capturing the raw emotions of your big day”. That means watching for the half-second when somebody forgets the camera is there.</p>
        </div>
        <section className="approach" aria-labelledby="approach-title">
          <h2 id="approach-title">How a booking works</h2>
          <ol>
            <li><h3>Send the date</h3><p>WhatsApp the occasion, the date and the place. Those three decide almost everything else.</p></li>
            <li><h3>Agree the coverage</h3><p>Which events, which hours, photographs or film or both. Ask for a quote based on that.</p></li>
            <li><h3>Get on with your day</h3><p>You look after your guests. The camera looks after the rest.</p></li>
          </ol>
        </section>
      </div>
      <section className="insta"><a href={site.instagram}><Corners /><h2>{site.instagramHandle}</h2><span>See the latest shoots, with the music on</span></a></section>
    </>
  )
}

// The left half is a viewfinder: it shows the occasion being asked about, and the question itself takes in the date.
export function Contact() {
  const [v, setV] = useState({ type: '', date: '', place: '' })
  const c = collections.find((x) => x.enquiry === v.type)
  const photo = v.type ? getPhoto(c?.cover || c?.photo) : getPhoto('wedding-veil') // no picture where there is no work to show
  const when = v.date && new Date(`${v.date}T00:00`)
  const valid = when && !Number.isNaN(+when) && when.getFullYear() > 2000
  return (
    <div className="contact">
      <div className="contact-frame dark">
        {photo && <Photo key={photo.id} photo={photo} alt="" cover eager priority="high" sizes="(min-width: 900px) 50vw, 100vw" />}
        <div className="contact-osd" aria-hidden="true"><span>{v.type}</span><span>{v.place}</span></div>
        <Corners />
        <div>
          <h1>Is {valid ? <span key={v.date} className="contact-date">{when.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</span> : 'your date'} free?</h1>
          <p>Ask the studio directly. WhatsApp is the quickest way to start.</p>
        </div>
      </div>
      <div className="contact-form">
        <ul className="contact-list">
          <li><a href={whatsappLink(enquiryText())}><span>WhatsApp</span>{site.phoneLabel}</a></li>
          <li><a href={`tel:${site.phone}`}><span>Call</span>{site.phoneLabel}</a></li>
          <li><a href={site.instagram}><span>Instagram</span>{site.instagramHandle}</a></li>
        </ul>
        <h2>Write your enquiry</h2>
        <EnquiryForm onValues={setV} />
      </div>
    </div>
  )
}

export function NotFound() {
  return (
    <div className="page missing">
      <Corners />
      <h1>Nothing in focus here</h1>
      <p className="lede">This page does not exist, or it has moved.</p>
      <div className="actions"><Link className="button" to="/portfolio">Go to the portfolio</Link><Link className="text-link" to="/">Back to the start</Link></div>
    </div>
  )
}
