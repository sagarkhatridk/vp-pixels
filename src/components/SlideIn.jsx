import { useEffect, useState } from 'react'
import { asked, nice, openWhatsApp, setAsked, today } from '../lib/enquiry.js'
import { Cross } from './Bits.jsx'
import Occasion from './Occasion.jsx'

// A small enquiry card that slides in once per visit, after the visitor has passed the element `after` points to.
// It never covers the page, takes the keyboard focus or returns once closed, and it steps aside for the footer, which asks the same.
export default function SlideIn({ after }) {
  const [on, setOn] = useState(false), [done, setDone] = useState(true)
  const [type, setType] = useState(''), [date, setDate] = useState('')
  useEffect(() => { setDone(asked()) }, [])
  useEffect(() => {
    if (done) return
    const look = () => {
      const foot = document.querySelector('.footer').getBoundingClientRect().top
      setOn((was) => (was || after.current.getBoundingClientRect().bottom < innerHeight * 0.4) && foot > innerHeight * 0.95)
    }
    // Any other way of getting in touch counts as having asked.
    const sent = (e) => { if (e.target.closest?.('a[href*="wa.me"], a[href^="tel:"]')) { setAsked(); setDone(true) } }
    look(); addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); document.addEventListener('click', sent)
    return () => { removeEventListener('scroll', look); removeEventListener('resize', look); document.removeEventListener('click', sent) }
  }, [done, after])
  if (done || !on) return null
  const finish = () => { setAsked(); setDone(true); document.getElementById('main')?.focus({ preventScroll: true }) }
  const send = (e) => {
    e.preventDefault()
    openWhatsApp(['Hello VP PIXEL’S, is this date free?', '', `For: ${type || 'Not decided yet'}`, `Date: ${date ? nice(date) : 'Not decided yet'}`].join('\n'))
    finish()
  }
  return (
    <aside className="slide-in dark" aria-labelledby="slide-title">
      <div className="sheet-top"><h2 id="slide-title">Is your date free?</h2><button type="button" className="icon-button" aria-label="Close this question" onClick={finish}><Cross /></button></div>
      <form onSubmit={send}>
        <div><span className="slide-label" id="slide-type">Occasion</span><Occasion value={type} onPick={setType} labelledBy="slide-type" /></div>
        <div><label className="slide-label" htmlFor="slide-date">Date</label><input id="slide-date" type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <button className="button" type="submit">Ask on WhatsApp</button>
      </form>
    </aside>
  )
}
