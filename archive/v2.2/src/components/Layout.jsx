import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { collections, galleries } from '../data/collections.js'
import { site, whatsappLink, enquiryText } from '../data/site.js'
import { metaFor } from '../lib/meta.js'
import { Logo, usePath } from './Bits.jsx'

const nav = [['/films', 'Films'], ['/portfolio', 'Portfolio'], ['/services', 'Services'], ['/studio', 'Studio'], ['/contact', 'Enquire']]

const NavItems = ({ onClick }) => nav.map(([to, label]) => (
  <NavLink key={to} to={to} onClick={onClick}>{label}</NavLink>
))

function Header() {
  const menu = useRef(null)
  const [solid, setSolid] = useState(false), [shade, setShade] = useState(false)
  const pathname = usePath()
  useEffect(() => {
    // On the homepage the bar stays clear until the camera sequence is over.
    const on = () => { setShade(scrollY > (pathname === '/' ? innerHeight * 0.7 : 60)); setSolid(scrollY > (document.querySelector('.hero, .wall-wrap--top')?.offsetHeight ?? 0) - 90) }
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [pathname])
  useEffect(() => { menu.current?.close() }, [pathname])
  return (
    <header className={`header ${solid ? 'is-solid' : shade ? 'has-shade' : ''}`}>
      <Link to="/" className="brand" aria-label="VP PIXEL’S, home"><Logo /></Link>
      <nav className="nav" aria-label="Main"><NavItems /></nav>
      <button type="button" className="menu-button" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>Menu</button>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="menu-top">
          <Link to="/" className="brand" aria-label="VP PIXEL’S, home" onClick={() => menu.current.close()}><Logo /></Link>
          <button type="button" className="menu-button" onClick={() => menu.current.close()}>Close</button>
        </div>
        <nav aria-label="Menu"><NavItems onClick={() => menu.current.close()} /></nav>
        <p><a href={`tel:${site.phone}`}>{site.phoneLabel}</a><a href={site.instagram}>{site.instagramHandle}</a></p>
      </dialog>
    </header>
  )
}

// Asking for the date is the first real step of a booking, so it can be taken from the end of every page.
function AskDate() {
  const navigate = useNavigate()
  const go = (e) => { e.preventDefault(); const d = new FormData(e.currentTarget).get('date'); navigate(d ? `/contact?date=${d}` : '/contact') }
  return (
    <form className="ask-date" action={`${import.meta.env.BASE_URL}contact/`} onSubmit={go}>
      <label htmlFor="ask-date">Your date</label>
      <div><input id="ask-date" name="date" type="date" /><button className="button" type="submit">Ask if it is free</button></div>
      <p>Or <a href={whatsappLink(enquiryText())}>WhatsApp the studio</a>. The latest shoots, with the music on, are at <a href={site.instagram}>{site.instagramHandle}</a>.</p>
    </form>
  )
}

const Footer = () => (
  <footer className="footer red">
    {usePath() !== '/contact' && <div className="footer-top">
      <p className="footer-line">Tell us<br />the date</p>
      <AskDate />
    </div>}
    <div className="footer-grid">
      <div><Logo full /><p>Photography and films<br />{site.city}, Gujarat</p></div>
      <nav aria-label="Services">{collections.map((c) => <Link key={c.slug} to={galleries.includes(c) ? `/collections/${c.slug}` : `/services#${c.slug}`}>{c.name}</Link>)}</nav>
      <nav aria-label="Pages">{nav.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</nav>
      <div className="footer-contact"><a href={`tel:${site.phone}`}>{site.phoneLabel}</a><a href={site.instagram}>{site.instagramHandle}</a></div>
    </div>
  </footer>
)

// Phones: WhatsApp and Call stay within thumb reach once the visitor is past the first screen.
function ActionBar() {
  const pathname = usePath()
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(pathname !== '/contact' && scrollY > innerHeight * 0.7)
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [pathname])
  return (
    <div className={`actionbar ${show ? 'is-on' : ''}`} inert={!show}>
      <a href={whatsappLink(enquiryText())}>WhatsApp</a><a href={`tel:${site.phone}`}>Call</a>
    </div>
  )
}

export default function Layout({ children }) {
  const pathname = usePath(), { hash } = useLocation()
  const type = useNavigationType()
  const first = useRef(true)
  useEffect(() => {
    document.title = metaFor(pathname).title
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    if (first.current) { first.current = false; return }
    if (type !== 'POP' && !hash) scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname, hash]) // eslint-disable-line
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <ActionBar />
    </>
  )
}
