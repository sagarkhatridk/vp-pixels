import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { collections } from '../data/collections.js'
import { site, whatsappLink } from '../data/site.js'

const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
const nice = (iso) => new Date(`${iso}T00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

const rules = {
  name: (v) => (v.trim().length < 2 ? 'Enter your name.' : ''),
  type: (v) => (!v ? 'Choose what you would like photographed.' : ''),
  date: (v) => (v && v < today() ? 'Choose a date that has not passed.' : ''),
  place: (v) => (v.trim().length < 2 ? 'Enter a city or venue.' : ''),
}
const compose = (v) => [
  'Hello VP PIXEL’S, I would like to enquire about a booking.', '',
  `Name: ${v.name.trim()}`, `For: ${v.type}`, `Date: ${v.date ? nice(v.date) : 'Not decided yet'}`, `Place: ${v.place.trim()}`,
  ...(v.message.trim() ? ['', v.message.trim()] : []),
].join('\n')

// There is no server. The form writes a WhatsApp message and the visitor sends it, so nothing here ever
// claims an enquiry was received.
// onValues: told of every change, so the page around the form can follow it.
export default function EnquiryForm({ onValues }) {
  const [params] = useSearchParams()
  const [values, setValues] = useState({ name: '', type: '', date: '', place: '', message: '' })
  const [errors, setErrors] = useState({})
  const [text, setText] = useState('')
  const [copied, setCopied] = useState('')
  const form = useRef(null), next = useRef(null)
  const [min, setMin] = useState()
  useEffect(() => {
    setMin(today())
    const c = collections.find((s) => s.slug === params.get('for'))
    const date = /^\d{4}-\d\d-\d\d$/.test(params.get('date')) ? params.get('date') : ''
    if (c || date) setValues((v) => ({ ...v, type: v.type || c?.enquiry || '', date: v.date || date }))
  }, [params])
  useEffect(() => { if (text) next.current?.focus() }, [text])
  useEffect(() => onValues?.(values), [values, onValues])

  const set = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value })); setText('')
    if (errors[name]) setErrors((x) => ({ ...x, [name]: rules[name]?.(value) }))
  }
  const submit = (e) => {
    e.preventDefault()
    const found = Object.fromEntries(Object.entries(rules).map(([k, f]) => [k, f(values[k])]).filter(([, m]) => m))
    setErrors(found)
    const firstBad = Object.keys(found)[0]
    if (firstBad) return form.current.elements[firstBad].focus()
    const t = compose(values)
    setText(t); setCopied('')
    window.open(whatsappLink(t), '_blank', 'noopener')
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
      {field('name', 'Your name', (a) => <input {...a} autoComplete="name" required />)}
      {field('type', 'What is it for?', (a) => (
        <select {...a} required><option value="">Choose one</option>{collections.map((c) => <option key={c.slug}>{c.enquiry}</option>)}<option>Something else</option></select>
      ))}
      {field('date', 'Date', (a) => <input {...a} type="date" min={min} />, '(leave empty if not decided)')}
      {field('place', 'City or venue', (a) => <input {...a} required />)}
      {field('message', 'Anything else', (a) => <textarea {...a} rows={4} />, '(optional)')}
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
