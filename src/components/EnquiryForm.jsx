import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { collections, groups } from '../data/collections.js'
import { site, whatsappLink } from '../data/site.js'
import { Cross } from './Bits.jsx'

const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
const nice = (iso) => new Date(`${iso}T00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

const rules = {
  type: (v) => (!v ? 'Choose the occasion.' : ''),
  date: (v) => (v && v < today() ? 'Choose a date that has not passed.' : ''),
  place: (v) => (v.trim().length < 2 ? 'Enter a city or venue.' : ''),
  name: (v) => (v.trim().length < 2 ? 'Enter your name.' : ''),
}
const NEEDS = ['Photographs', 'Film', 'Album']
const compose = (v) => [
  'Hello VP PIXEL’S, I would like to enquire about a booking.', '',
  `Name: ${v.name.trim()}`, `For: ${v.type}`, `Date: ${v.date ? nice(v.date) : 'Not decided yet'}`, `Place: ${v.place.trim()}`,
  ...(v.needs.length ? [`Needed: ${v.needs.join(', ')}`] : []),
  ...(v.message.trim() ? ['', v.message.trim()] : []),
].join('\n')

// There is no server. The form writes a WhatsApp message and the visitor sends it, so nothing here ever
// claims an enquiry was received.
// onValues: told of every change, so the page around the form can follow it.
export default function EnquiryForm({ onValues }) {
  const [params] = useSearchParams()
  const [values, setValues] = useState({ name: '', type: '', date: '', place: '', message: '', needs: [] })
  const need = (n) => { setText(''); setValues((v) => ({ ...v, needs: NEEDS.filter((x) => (x === n ? !v.needs.includes(n) : v.needs.includes(x))) })) }
  const [errors, setErrors] = useState({})
  const [text, setText] = useState('')
  const [copied, setCopied] = useState('')
  const form = useRef(null), sheet = useRef(null), opener = useRef(null), next = useRef(null)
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
  const pick = (value) => { set({ target: { name: 'type', value } }); sheet.current.close(); opener.current.focus({ preventScroll: true }) }
  const option = (t) => <button key={t} type="button" aria-pressed={values.type === t} onClick={() => pick(t)}>{t}</button>
  const submit = (e) => {
    e.preventDefault()
    const found = Object.fromEntries(Object.entries(rules).map(([k, f]) => [k, f(values[k])]).filter(([, m]) => m))
    setErrors(found)
    const firstBad = Object.keys(found)[0]
    if (firstBad) { const el = form.current.elements[firstBad]; return (el.length ? [...el].find((x) => x.offsetParent) : el).focus() }
    const t = compose(values)
    setText(t); setCopied('')
    // Instagram's and Facebook's own browsers block new windows, so there the page itself hands over to WhatsApp.
    if (/Instagram|FBAN|FBAV/.test(navigator.userAgent)) location.href = whatsappLink(t)
    else window.open(whatsappLink(t), '_blank', 'noopener')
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
      <fieldset className={`field choices ${errors.type ? 'has-error' : ''}`} aria-describedby={errors.type ? 'type-error' : undefined}>
        <legend id="type-label">What is the occasion?</legend>
        {/* Phones get a panel that slides up, wider screens get buttons. The stylesheet shows one and hides the other. */}
        <button ref={opener} type="button" name="type" className="choices-menu" aria-haspopup="dialog" aria-labelledby="type-label type-value" aria-describedby={errors.type ? 'type-error' : undefined} onClick={() => sheet.current.showModal()}>
          <span id="type-value">{values.type || 'Choose one'}</span>
        </button>
        <dialog ref={sheet} className="sheet" aria-labelledby="sheet-title" onClick={(e) => { if (e.target === e.currentTarget) sheet.current.close() }}>
          <div className="sheet-in">
            <div className="sheet-top"><h2 id="sheet-title">What is the occasion?</h2><button type="button" className="icon-button" aria-label="Close" onClick={() => sheet.current.close()}><Cross /></button></div>
            {groups.map((g) => (
              <div key={g.id} role="group" aria-labelledby={`sheet-${g.id}`}>
                <h3 id={`sheet-${g.id}`}>{g.name}</h3>
                <div className="sheet-options">{g.services.map((c) => option(c.enquiry))}</div>
              </div>
            ))}
            <div className="sheet-options">{option('Something else')}</div>
          </div>
        </dialog>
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
