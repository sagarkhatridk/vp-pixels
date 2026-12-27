import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { questions } from '../data/studio.js'
import { site, whatsappLink, enquiryText } from '../data/site.js'

// The studio's logo, traced from its own film end card. A mask lets it take the colour of the text around it.
export const Logo = ({ full }) => (
  <span className="logo" role="img" aria-label="VP PIXEL’S" style={{ '--logo': `url("${import.meta.env.BASE_URL}assets/brand/vp-pixels-${full ? 'full' : 'mark'}.svg")` }} />
)

// The host serves /contact as /contact/, so compare paths without the last slash.
export const usePath = () => useLocation().pathname.replace(/(.)\/$/, '$1')

const media = (q) => typeof window !== 'undefined' && matchMedia(q).matches
export const reducedMotion = () => media('(prefers-reduced-motion: reduce)')
export const saveData = () => typeof navigator !== 'undefined' && !!navigator.connection?.saveData
export const canHover = () => media('(hover: hover) and (pointer: fine)')

// Asking for the date is the first real step of a booking. It carries over to the enquiry form.
export function AskDate({ service, id = 'ask-date' }) {
  const navigate = useNavigate()
  const go = (e) => {
    e.preventDefault()
    const q = new URLSearchParams([...new FormData(e.currentTarget)].filter(([, v]) => v))
    navigate(`/contact${q.size ? `?${q}` : ''}`)
  }
  return (
    <form className="ask-date" action={`${import.meta.env.BASE_URL}contact/`} onSubmit={go}>
      {service && <input type="hidden" name="for" value={service.slug} />}
      <label htmlFor={id}>Your date</label>
      <div><input id={id} name="date" type="date" /><button className="button" type="submit">Check this date</button></div>
      <p>No date yet? <a href={whatsappLink(enquiryText(service))}>Ask on WhatsApp</a> or call <a href={`tel:${site.phone}`}>{site.phoneLabel}</a>.</p>
    </form>
  )
}

// Families decide together, so any project, service or film can be passed on. Phones open their own share sheet
// (WhatsApp included); elsewhere the link is copied.
export function Share({ title, path, children = 'Send to family' }) {
  const [said, setSaid] = useState('')
  const send = async () => {
    const url = new URL(path ?? location.href, location.href).href
    try {
      if (navigator.share && !canHover()) return await navigator.share({ title: `${title} | VP PIXEL’S`, url })
      await navigator.clipboard.writeText(url); setSaid('Link copied')
    } catch (e) { if (e.name === 'AbortError') return; window.open(`https://wa.me/?text=${encodeURIComponent(`${title}: ${url}`)}`, '_blank', 'noopener') }
    setTimeout(() => setSaid(''), 2500)
  }
  return <button type="button" className="text-link share" onClick={send}><span aria-live="polite">{said || children}</span></button>
}

export const Questions = ({ list = questions }) => (
  <div className="questions">
    {list.map((x) => (
      <details key={x.q}><summary>{x.q}</summary><p>{x.a}{x.to && <> <Link to={x.to[0]}>{x.to[1]}</Link></>}</p></details>
    ))}
  </div>
)

export const Cross = () => <svg viewBox="0 0 20 20" className="cross" aria-hidden="true"><path d="m2 2 16 16M18 2 2 18" /></svg>
