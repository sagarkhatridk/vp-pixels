import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigationType } from 'react-router-dom'
import { collections, groups, servicePath } from '../data/collections.js'
import { site, whatsappLink, enquiryText } from '../data/site.js'
import { metaFor } from '../lib/meta.js'
import { AskDate, Logo, usePath, Cross } from './Bits.jsx'

const nav = [['/', 'Home'], ['/services', 'Services'], ['/approach', 'How we work'], ['/work', 'Work'], ['/contact', 'Enquire']]
const NavItems = ({ onClick }) => nav.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={onClick}>{label}</NavLink>)
// On a service page every WhatsApp button and date box already names that service.
const useService = () => { const p = usePath(); return collections.find((c) => p === `/services/${c.slug}`) }

function Header() {
  const menu = useRef(null)
  const [away, setAway] = useState(false), [top, setTop] = useState(true)
  const pathname = usePath(), over = pathname === '/' && top // clear, on top of the opening film
  // The bar steps aside while reading down and returns on the way up.
  useEffect(() => {
    let last = scrollY
    const on = () => { const y = scrollY; setTop(y < innerHeight - 90); if (Math.abs(y - last) < 6) return; setAway(y > last && y > 160); last = y }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => { menu.current?.close(); setAway(false); setTop(scrollY < innerHeight - 90) }, [pathname])
  useEffect(() => { document.querySelector('meta[name=theme-color]')?.setAttribute('content', over ? '#0a0a0a' : '#ffffff') }, [over])
  return (
    <header className={`header ${pathname === '/' ? 'header--home' : ''} ${over ? 'is-over' : ''} ${away ? 'is-away' : ''}`} onFocus={() => setAway(false)}>
      <Link to="/" className="brand" aria-label="VP PIXEL’S, home"><Logo /></Link>
      <nav className="nav" aria-label="Main"><NavItems /></nav>
      <button type="button" className="menu-button icon-button" aria-label="Menu" aria-haspopup="dialog" onClick={() => menu.current.showModal()}><svg viewBox="0 0 24 5" aria-hidden="true"><circle cx="2.5" cy="2.5" r="2.5" /><circle cx="12" cy="2.5" r="2.5" /><circle cx="21.5" cy="2.5" r="2.5" /></svg></button>
      <dialog ref={menu} className="menu dark" aria-label="Menu">
        <div className="menu-top">
          <Link to="/" className="brand" aria-label="VP PIXEL’S, home" onClick={() => menu.current.close()}><Logo /></Link>
          <button type="button" className="menu-button icon-button" aria-label="Close menu" onClick={() => menu.current.close()}><Cross /></button>
        </div>
        <nav aria-label="Menu"><NavItems onClick={() => menu.current.close()} /></nav>
        <p><a href={`tel:${site.phone}`}>{site.phoneLabel}</a><a href={site.instagram}>{site.instagramHandle}</a></p>
      </dialog>
    </header>
  )
}

function Footer() {
  const pathname = usePath(), service = useService()
  return (
    <footer className="footer dark">
      {pathname !== '/contact' && <div className="footer-ask">
        <h2>Is your date free?</h2>
        <AskDate service={service} />
      </div>}
      <div className="footer-grid">
        <div className="footer-studio">
          <Logo />
          <p>Photography, film and albums<br />{site.city}, Gujarat</p>
          <p><a href={`tel:${site.phone}`}>{site.phoneLabel}</a><a href={site.instagram}>Instagram {site.instagramHandle}</a></p>
        </div>
        {groups.map((g) => <nav key={g.id} className="footer-services" aria-label={g.name}><strong>{g.name}</strong>{g.services.map((c) => <Link key={c.slug} to={servicePath(c)}>{c.name}</Link>)}</nav>)}
        <nav aria-label="Studio"><strong>Studio</strong><NavItems /></nav>
      </div>
      <p className="credit">Developed by <a href="https://www.actoelevate.com" target="_blank" rel="noopener">ActoElevate</a></p>
    </footer>
  )
}

// Phones: the two ways to get in touch stay within thumb reach once the visitor is past the first screen.
function ActionBar() {
  const pathname = usePath(), service = useService()
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => {
      const foot = document.querySelector('.footer')?.getBoundingClientRect().top ?? Infinity
      setShow(pathname !== '/contact' && scrollY > innerHeight * 0.7 && foot > innerHeight * 0.6) // the footer asks the same thing, larger
    }
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [pathname])
  return (
    <div className={`actionbar ${show ? 'is-on' : ''}`} inert={!show}>
      <Link to={service ? `/contact?for=${service.slug}` : '/contact'}>Check your date</Link><a href={whatsappLink(enquiryText(service))}>WhatsApp</a>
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
