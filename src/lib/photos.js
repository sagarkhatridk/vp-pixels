import { photos } from '../data/photos.js'
import { films } from '../data/films.js'
import manifest from '../data/photos.generated.json'

const byId = Object.fromEntries(photos.map((p) => [p.id, { ...p, ...manifest[p.id] }]))
export const allPhotos = photos.filter((p) => p.in).map((p) => byId[p.id])
export const getPhoto = (id) => byId[id]
export const photosIn = (slug) => allPhotos.filter((p) => p.in.split(' ').includes(slug))
export const src = (p, w, ext) => `${import.meta.env.BASE_URL}photos/${p.id}-${w}.${ext}`
export const srcSet = (p, ext) => p.widths.map((w) => `${src(p, w, ext)} ${w}w`).join(', ')
export const ratio = (p) => p.w / p.h

export const getFilm = (id) => films.find((f) => f.id === id)
export const filmsIn = (slug) => films.filter((f) => f.collection === slug)
export const filmStill = (f) => byId[`film-${f.id}`]
// size: '' for 720p, 'loop' for the small moving preview, 'hd' for 1080p (only films that have a full-size original)
export const filmSrc = (id, size) => `${import.meta.env.BASE_URL}films/${id}${size ? `-${size}` : ''}.mp4`
export const filmFacts = (f) => [f.kind, f.place].filter(Boolean).join(', ')

// Arranges photographs into editorial rows without cropping any of them. Inside a row, widths follow each
// photo's own shape, so heights always match.
export function compose(list) {
  const rows = [], rest = [...list]
  const wide = (p) => p && ratio(p) >= 1.2
  let n = 0
  while (rest.length) {
    const a = rest.shift()
    if (wide(a)) {
      const i = rest.findIndex((p) => !wide(p))
      const j = rest.findIndex(wide)
      if (n % 3 === 0 || (i === -1 && j === -1)) rows.push({ kind: 'full', items: [a] })
      else if (i === -1) rows.push({ kind: 'pair', items: [a, rest.splice(j, 1)[0]] })
      else { const [b] = rest.splice(i, 1); rows.push({ kind: 'pair', items: n % 2 ? [b, a] : [a, b] }) }
    } else {
      const two = []
      for (let k = 0; k < 2; k++) { const i = rest.findIndex((p) => !wide(p)); if (i > -1 && i < 4) two.push(rest.splice(i, 1)[0]) }
      if (two.length) rows.push({ kind: 'pair', items: [a, ...two] })
      else if (rest.length) rows.push({ kind: 'pair', items: [a, rest.shift()] })
      else rows.push({ kind: 'left', items: [a] })
    }
    n++
  }
  return rows
}
