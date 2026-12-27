// Runs before every build: catches content mistakes before a visitor does.
import fs from 'node:fs'
import { photos } from '../src/data/photos.js'
import { films, hero } from '../src/data/films.js'
import { collections, galleries } from '../src/data/collections.js'
const built = JSON.parse(fs.readFileSync('src/data/photos.generated.json', 'utf8'))
const bad = [], ids = new Set(), filmIds = new Set(films.map((f) => f.id)), slugs = collections.map((c) => c.slug)
for (const p of photos) {
  if (ids.has(p.id)) bad.push(`photo "${p.id}" is listed twice`)
  ids.add(p.id)
  if (!p.alt) bad.push(`photo "${p.id}" has no alt text`)
  if (!(p.focus?.length === 2 && p.focus.every((n) => n >= 0 && n <= 1))) bad.push(`photo "${p.id}" needs focus: [x, y] between 0 and 1`)
  if (!built[p.id]) bad.push(`photo "${p.id}" is not built yet: run npm run images`)
  for (const s of p.in.split(' ').filter(Boolean)) if (!slugs.includes(s)) bad.push(`photo "${p.id}" is in "${s}", which is not a collection`)
}
for (const c of collections) {
  for (const id of [c.cover, c.photo].filter(Boolean)) if (!ids.has(id)) bad.push(`collection "${c.slug}" uses photo "${id}", which does not exist`)
  if (c.film && !filmIds.has(c.film)) bad.push(`collection "${c.slug}" uses film "${c.film}", which does not exist`)
}
for (const c of galleries) if (photos.filter((p) => p.in.split(' ').includes(c.slug)).length < 4) bad.push(`collection "${c.slug}" needs at least 4 photos`)
for (const f of films) {
  if (!galleries.some((c) => c.slug === f.collection)) bad.push(`film "${f.id}" is in "${f.collection}", which has no gallery`)
  for (const n of [`${f.id}.mp4`, `${f.id}-loop.mp4`]) if (!fs.existsSync(`public/films/${n}`)) bad.push(`public/films/${n} is missing: run npm run films`)
}
for (const h of hero) {
  if (!filmIds.has(h.film)) bad.push(`headline word "${h.word}" opens film "${h.film}", which does not exist`)
  if (!fs.existsSync(`public/films/hero-${h.word}.mp4`)) bad.push(`public/films/hero-${h.word}.mp4 is missing: run npm run films`)
}
if (bad.length) { console.error(`Content problems:\n- ${bad.join('\n- ')}`); process.exit(1) }
console.log(`Content OK: ${collections.length} services, ${photos.length} images, ${films.length} films`)
