import { galleries } from '../data/collections.js'
import { site } from '../data/site.js'

const base = {
  '/': ['VP PIXEL’S | Photography and films, Ahmedabad', 'Weddings, pre-weddings, engagements, haldi, sangeet, maternity and birthdays, photographed and filmed by VP PIXEL’S, a studio in Ahmedabad.'],
  '/films': ['Films | VP PIXEL’S', 'Wedding, pre-wedding, engagement, haldi and sangeet films shot and edited by VP PIXEL’S, Ahmedabad.'],
  '/portfolio': ['Portfolio | VP PIXEL’S', 'Browse the VP PIXEL’S portfolio by occasion: weddings, pre-weddings, engagements, haldi, sangeet, maternity and portraits.'],
  '/services': ['Services | VP PIXEL’S', 'What VP PIXEL’S photographs and films, and what to have ready when you enquire.'],
  '/studio': ['The studio | VP PIXEL’S', 'How VP PIXEL’S, a photography and film studio in Ahmedabad, approaches a shoot.'],
  '/contact': ['Enquire | VP PIXEL’S', `Ask VP PIXEL’S about a date. WhatsApp or call ${site.phoneLabel}.`],
}
export const allRoutes = [...Object.keys(base), ...galleries.map((c) => `/collections/${c.slug}`)]

export function metaFor(path) {
  const p = path.replace(/\/$/, '') || '/'
  if (base[p]) return { title: base[p][0], description: base[p][1] }
  const c = galleries.find((x) => p === `/collections/${x.slug}`)
  if (c) return { title: `${c.name} | VP PIXEL’S`, description: `${c.line} Photography by VP PIXEL’S, Ahmedabad.` }
  return { title: 'Page not found | VP PIXEL’S', description: '' }
}
