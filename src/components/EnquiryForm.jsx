import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { collections } from '../data/collections.js'
import { packages, priceLabel } from '../data/packages.js'
import { site, whatsappLink } from '../data/site.js'
import { nice, openWhatsApp, setAsked, today } from '../lib/enquiry.js'
import Occasion from './Occasion.jsx'

const rules = {
  type: (v) => (!v ? 'Choose the occasion.' : ''),
  date: (v) => (v && v < today() ? 'Choose a date that has not passed.' : ''),
  place: (v) => (v.trim().length < 2 ? 'Enter a city or venue.' : ''),
  name: (v) => (v.trim().length < 2 ? 'Enter your name.' : ''),
}
const NEEDS = ['Photographs', 'Film', 'Album']
const packName = (p) => (p.price ? `${p.name}, ${priceLabel(p)}` : p.name)
const compose = (v) => [
  'Hello VP PIXEL’S, I would like to enquire about a booking.', '',
  `Name: ${v.name.trim()}`, `For: ${v.type}`, ...(v.pack ? [`Package: ${packName(v.pack)}`] : []), `Date: ${v.date ? nice(v.date) : 'Not decided yet'}`, `Place: ${v.place.trim()}`,
  ...(v.needs.length ? [`Needed: ${v.needs.join(', ')}`] : []),
  ...(v.message.trim() ? ['', v.message.trim()] : []),
].join('\n')

// There is no server. The form writes a WhatsApp message and the visitor sends it, so nothing here ever
// claims an enquiry was received.
// onValues: told of every change, so the page around the form can follow it.
export default function EnquiryForm({ onValues }) {
  const [params] = useSearchParams()
  const [values, setValues] = useState({ name: '', type: '', date: '', place: '', message: '', needs: [], pack: null })
  const need = (n) => { setText(''); setValues((v) => ({ ...v, needs: NEEDS.filter((x) => (x === n ? !v.needs.includes(n) : v.needs.includes(x))) })) }
  const [errors, setErrors] = useState({})
  const [text, setText] = useState('')
  const [copied, setCopied] = useState('')
  const form = useRef(null), next = useRef(null)
  const [min, setMin] = useState()
  useEffect(() => {
    setAsked(); setMin(today())
    const c = collections.find((s) => s.slug === params.get('for'))
    const date = /^\d{4}-\d\d-\d\d$/.test(params.get('date')) ? params.get('date') : ''
    const pack = packages.find((p) => p.slug === params.get('package')) || null
    if (c || date || pack) setValues((v) => ({ ...v, type: v.type || c?.enquiry || '', date: v.date || date, pack }))
  }, [params])
  useEffect(() => { if (text) next.current?.focus() }, [text])
  useEffect(() => onValues?.(values), [values, onValues])

  const set = (e) => {
    const { name, value } = e.target
    // A fixed package belongs to one occasion, so choosing another occasion lets go of it.
    setValues((v) => ({ ...v, [name]: value, ...(name === 'type' && v.pack?.price && value !== v.type && { pack: null }) })); setText('')
    if (errors[name]) setErrors((x) => ({ ...x, [name]: rules[name]?.(value) }))
  }
  const submit = (e) => {
    e.preventDefault()
    const found = Object.fromEntries(Object.entries(rules).map(([k, f]) => [k, f(values[k])]).filter(([, m]) => m))
    setErrors(found)
    const firstBad = Object.keys(found)[0]
    if (firstBad) { const el = form.current.elements[firstBad]; return (el.length ? [...el].find((x) => x.offsetParent) : el).focus() }
    const t = compose(values)
    setText(t); setCopied('')
    openWhatsApp(t)
  }
  const copy = () => navigator.clipboard.writeText(text).then(() => setCopied('Copied.'), () => setCopied('Could not copy. Select the text above instead.'))

  const field = (name, label, control, hint) => (
    <div className={`field ${errors[name] ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}{hint && <span> {hint}</span>}</label>
      {control({ id: name, name, value: values[name], onChange: set, 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `${name}-error` : undefined })}
      {errors[name] && <p className="error" id={`${name}-error`}>{errors[name]}</p>}
    </div>
  )
  return (
    <form ref={form} className="enquiry" onSubmit={submit} noValidate>
      {values.pack && <p className="chosen"><span>Package: <strong>{packName(values.pack)}</strong></span><button type="button" className="text-link" onClick={() => { setText(''); setValues((v) => ({ ...v, pack: null })) }}>Remove</button></p>}
      <fieldset className={`field choices ${errors.type ? 'has-error' : ''}`} aria-describedby={errors.type ? 'type-error' : undefined}>
        <legend id="type-label">What is the occasion?</legend>
        {/* Phones get a panel that slides up, wider screens get buttons. The stylesheet shows one and hides the other. */}
        <Occasion name="type" value={values.type} onPick={(value) => set({ target: { name: 'type', value } })} labelledBy="type-label" describedBy={errors.type ? 'type-error' : undefined} />
        <div className="choices-buttons">{[...collections.map((c) => c.enquiry), 'Something else'].map((t) => (
          <label key={t}><input type="radio" name="type" value={t} checked={values.type === t} onChange={set} /><span>{t}</span></label>
        ))}</div>
        {errors.type && <p className="error" id="type-error">{errors.type}</p>}
      </fieldset>
      <fieldset className="field choices">
        <legend>What do you need? <span>(choose any)</span></legend>
        <div>{NEEDS.map((n) => <label key={n}><input type="checkbox" name="needs" checked={values.needs.includes(n)} onChange={() => need(n)} /><span>{n}</span></label>)}</div>
      </fieldset>
      <div className="field-pair">
        {field('date', 'Date', (a) => <input {...a} type="date" min={min} />, '(leave empty if not decided)')}
        {field('place', 'City or venue', (a) => <input {...a} required />)}
      </div>
      {field('name', 'Your name', (a) => <input {...a} autoComplete="name" required />)}
      {field('message', 'Anything else', (a) => <textarea {...a} rows={3} />, '(optional)')}
      <button className="button" type="submit">Continue in WhatsApp</button>
      <p className="hint">This opens WhatsApp with your details written out. Nothing is sent until you press send there.</p>
      {text && (
        <div className="handover" ref={next} tabIndex={-1} role="status">
          <p><strong>Your message is ready.</strong> Send it from the WhatsApp window that just opened. If nothing opened, use one of these:</p>
          <pre>{text}</pre>
          <div className="actions">
            <a className="button button--line" href={whatsappLink(text)}>Open WhatsApp</a>
            <button type="button" className="button button--line" onClick={copy}>Copy message</button>
            <a className="button button--line" href={`tel:${site.phone}`}>Call instead</a>
          </div>
          {copied && <p>{copied}</p>}
        </div>
      )}
    </form>
  )
}
