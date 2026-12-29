import { useRef } from 'react'
import { groups } from '../data/collections.js'
import { Cross } from './Bits.jsx'

// A dropdown in the site's own style: a button that opens every occasion in a panel at the bottom of the screen.
export default function Occasion({ value, onPick, labelledBy, describedBy, name }) {
  const sheet = useRef(null), opener = useRef(null)
  const pick = (t) => { onPick(t); sheet.current.close(); opener.current.focus({ preventScroll: true }) }
  const option = (t) => <button key={t} type="button" aria-pressed={value === t} onClick={() => pick(t)}>{t}</button>
  return (
    <>
      <button ref={opener} type="button" name={name} className="choices-menu" aria-haspopup="dialog" aria-labelledby={`${labelledBy} type-value`} aria-describedby={describedBy} onClick={() => sheet.current.showModal()}>
        <span id="type-value">{value || 'Choose one'}</span>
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
    </>
  )
}
