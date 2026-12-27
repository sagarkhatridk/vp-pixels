import { useEffect, useRef, useState } from 'react'
import { whatsappLink, enquiryText } from '../data/site.js'
import { reducedMotion } from './Bits.jsx'

// Top to bottom, as they sit in the drawing. `layer` is the drawing's own number, counted from the bottom.
const steps = [
  { layer: 3, name: 'camera', title: 'The shoot', text: 'One team takes the photographs and the films, so you brief once and the two match.' },
  { layer: 2, name: 'film', title: 'The film', text: 'A cut of the day, like the ones playing on this page.' },
  { layer: 1, name: 'photographs', title: 'The photographs', text: 'Roka, pre-wedding, haldi, sangeet and the wedding itself. Book one, or the whole run.' },
  { layer: 0, name: 'album', title: 'The album', text: 'Designed by the studio, like the four you can turn above.' },
]

// The list and the drawing point at each other: choosing either one lights up the other.
export default function StartToFinish() {
  const section = useRef(null), stage = useRef(null), fig = useRef(null)
  const [now, setNow] = useState('')
  useEffect(() => {
    let dead = false, handle, timers = []
    const quit = () => { timers.forEach(clearTimeout); timers = [] }
    const el = stage.current
    const load = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      load.disconnect()
      import('../gl/figure.generated.js').then(({ HL, figure }) => {
        if (dead) return
        HL.inject(document); el.setAttribute('data-hairline', figure.name)
        const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, el)
        handle = fig.current = figure.mount({ stage: el, svg, read: { set textContent(v) { setNow(v === 'rest' ? '' : v) } } }, figure.range[1])
        if (reducedMotion()) return
        // Once, when it is first seen, the stack shows what it does. Any touch of the pointer ends that.
        const lap = new IntersectionObserver(([x]) => {
          if (!x.isIntersecting) return
          lap.disconnect(); timers = [3, 2, 1, 0, -1].map((n, i) => setTimeout(() => handle.pick(n), 500 + i * 1000))
        }, { threshold: 0.7 })
        lap.observe(el)
      }).catch(() => {}) // the words stand without the drawing
    }, { rootMargin: '600px' })
    load.observe(el); section.current.addEventListener('pointerover', quit)
    const s = section.current
    return () => { dead = true; load.disconnect(); quit(); s.removeEventListener('pointerover', quit); handle?.destroy(); el.replaceChildren() }
  }, [])
  return (
    <section className="section finish" aria-labelledby="finish-title" ref={section}>
      <div className="finish-figure" ref={stage} aria-hidden="true" />
      <div>
        <h2 id="finish-title">One studio, start to finish</h2>
        <ol onPointerLeave={() => fig.current?.pick(-1)}>
          {steps.map((s) => (
            <li key={s.name} className={now === s.name ? 'is-on' : ''} onPointerEnter={() => fig.current?.pick(s.layer)}><h3>{s.title}</h3><p>{s.text}</p></li>
          ))}
        </ol>
        <p className="finish-ask">Questions go straight to the studio, not a call centre. <a href={whatsappLink(enquiryText())}>Ask on WhatsApp</a></p>
      </div>
    </section>
  )
}
