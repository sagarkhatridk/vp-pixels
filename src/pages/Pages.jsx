import { useState } from 'react'
import { Link } from 'react-router-dom'
import EnquiryForm from '../components/EnquiryForm.jsx'
import { Equipment, equipmentNote } from '../components/Equipment.jsx'
import { Annotated, Techniques } from '../components/Craft.jsx'
import { Questions } from '../components/Bits.jsx'
import { experience, standards, steps } from '../data/studio.js'
import { site, whatsappLink, enquiryText } from '../data/site.js'

export function Approach() {
  return (
    <div className="page">
      <h1>How we work</h1>
      <p className="lede">Most of what makes a shoot go well is settled before the camera comes out. This is the order we do things in, and what we need from you at each stage.</p>
      {experience && <p className="lede">{experience}</p>}
      <ol className="stages">
        {steps.map((s) => (
          <li key={s.title}><h2>{s.title}</h2><div><h3>What you do</h3><p>{s.you}</p></div><div><h3>What we do</h3><p>{s.we}</p></div></li>
        ))}
      </ol>
      <section className="section--in" aria-labelledby="craft">
        <div className="head"><h2 id="craft">The craft</h2><p className="lede">Five decisions, shown on our own pictures.</p></div>
        <Annotated />
        <Techniques />
      </section>
      <section className="section dark full" aria-labelledby="equipment"><div className="head"><h2 id="equipment">Equipment and tools</h2><p className="lede">{equipmentNote}</p></div><Equipment /></section>
      {standards.length > 0 && <section className="section--in split" aria-labelledby="standards"><h2 id="standards">Our standards</h2><ul className="lines">{standards.map((s) => <li key={s}>{s}</li>)}</ul></section>}
      <section className="section--in split split--line" aria-labelledby="ask"><div><h2 id="ask">Before you book</h2></div><Questions /></section>
    </div>
  )
}

// The question at the top takes in the date as it is chosen.
export function Contact() {
  const [v, setV] = useState({ date: '' })
  const when = v.date && new Date(`${v.date}T00:00`)
  const valid = when && !Number.isNaN(+when) && when.getFullYear() > 2000
  return (
    <div className="page contact">
      <div className="contact-text">
        <h1>Is <span className="nowrap">{valid ? when.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }) : 'your date'}</span> free?</h1>
        <p className="lede">Tell us the occasion, the date and the place. That is enough to start.</p>
        <h2>What happens next</h2>
        <ol className="next-steps">
          <li>Your details open in WhatsApp, written out as a message. You press send.</li>
          <li>We tell you whether the date is free and ask about the coverage you need.</li>
          <li>We confirm the package, or quote for your own plan.</li>
        </ol>
        <ul className="contact-list">
          <li><a href={whatsappLink(enquiryText())}><span>WhatsApp</span>{site.phoneLabel}</a></li>
          <li><a href={`tel:${site.phone}`}><span>Call</span>{site.phoneLabel}</a></li>
          <li><a href={site.instagram}><span>Instagram</span>{site.instagramHandle}</a></li>
        </ul>
      </div>
      <EnquiryForm onValues={setV} />
    </div>
  )
}

export const NotFound = () => (
  <div className="page">
    <h1>Page not found</h1>
    <p className="lede">This page does not exist, or it has moved.</p>
    <div className="actions"><Link className="button" to="/services">See our services</Link><Link className="text-link" to="/">Go to the homepage</Link></div>
  </div>
)
