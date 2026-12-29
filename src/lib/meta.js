import { galleries } from '../data/collections.js'
import { projects } from '../data/projects.js'
import { site } from '../data/site.js'

const N = 'VP PIXEL’S'
const base = {
  '/': [`${N} | Photography, film and album studio, Ahmedabad`, 'A photography studio in Ahmedabad for weddings, family occasions and businesses. Photographs, films and albums, planned and made by one team.'],
  '/services': [`Services | ${N}`, 'Wedding, pre-wedding, engagement, maternity, portrait, corporate, fashion and product photography in Ahmedabad, with packages and prices.'],
  '/approach': [`How we work | ${N}`, 'How a shoot is planned, photographed, edited and made into an album, and the techniques behind the pictures.'],
  '/work': [`Work | ${N}`, 'Complete projects by VP PIXEL’S, with their films, photographs and album designs kept together.'],
  '/contact': [`Enquire | ${N}`, `Ask VP PIXEL’S about a date. WhatsApp or call ${site.phoneLabel}.`],
}
export const allRoutes = [...Object.keys(base), ...galleries.map((c) => `/services/${c.slug}`), ...projects.map((p) => `/work/${p.slug}`)]

export function metaFor(path) {
  const p = path.replace(/\/$/, '') || '/'
  if (base[p]) return { title: base[p][0], description: base[p][1] }
  const c = galleries.find((x) => p === `/services/${x.slug}`)
  if (c) return { title: `${c.name} photography in Ahmedabad | ${N}`, description: `${c.line} Photographs, films and albums by VP PIXEL’S.` }
  const j = projects.find((x) => p === `/work/${x.slug}`)
  if (j) return { title: `${j.name}, ${j.kind.toLowerCase()} | ${N}`, description: j.line }
  return { title: `Page not found | ${N}`, description: '' }
}
