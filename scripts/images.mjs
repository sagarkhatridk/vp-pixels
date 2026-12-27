// npm run images
// Builds AVIF + WebP sizes of every photo listed in src/data/photos.js.
// Originals in assets-src are never modified. Photos already built are skipped unless the original is newer or a different file.
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import sharp from 'sharp'
import { photos } from '../src/data/photos.js'

const SRC = 'assets-src/photos', FULL = 'assets-src/originals/photos', OUT = 'public/photos', MANIFEST = 'src/data/photos.generated.json'
const WIDTHS = [480, 800, 1440, 2200]
await fs.mkdir(SRC, { recursive: true }); await fs.mkdir(OUT, { recursive: true })
const old = JSON.parse(await fs.readFile(MANIFEST, 'utf8').catch(() => '{}'))
const manifest = {}
const mtime = async (f) => (await fs.stat(f).catch(() => null))?.mtimeMs ?? 0

async function original(p) {
  if (p.file) { const f = path.join(FULL, p.file); if (await mtime(f)) return f; throw new Error(`${p.id}: no ${p.file} in ${FULL}`) }
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'tif']) {
    const f = path.join(SRC, `${p.id}.${ext}`)
    if (await mtime(f)) return f
  }
  throw new Error(`${p.id}: no file in ${SRC}`)
}

async function build(p) {
  const src = await original(p)
  const img = sharp(src).rotate()
  const { width: w0, height: h0, orientation } = await sharp(src).metadata()
  const [w, h] = orientation >= 5 ? [h0, w0] : [w0, h0]
  // Never enlarge: only sizes the original can fill, plus its own width if it is small.
  const widths = WIDTHS.filter((x) => x <= w)
  if (w < 2200 && w - (widths.at(-1) ?? 0) > 200) widths.push(w)
  const last = path.join(OUT, `${p.id}-${widths.at(-1)}.webp`)
  if (old[p.id] && old[p.id].file === p.file && (await mtime(last)) > (await mtime(src))) { manifest[p.id] = old[p.id]; return }
  // Decode a camera original once, then make every size from that copy.
  const { data: px, info } = await img.clone().toColourspace('srgb').resize(widths.at(-1)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const base = sharp(px, { raw: { width: info.width, height: info.height, channels: info.channels } })
  for (const x of widths) {
    const r = base.clone().resize(x)
    await r.clone().avif({ quality: 56, effort: 3 }).toFile(path.join(OUT, `${p.id}-${x}.avif`))
    await r.clone().webp({ quality: 78 }).toFile(path.join(OUT, `${p.id}-${x}.webp`))
  }
  const { data } = await base.clone().resize(1, 1).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  manifest[p.id] = { file: p.file, w, h, widths, color: `rgb(${data[0]} ${data[1]} ${data[2]})` }
  console.log(`  ${p.id} ${w}x${h}`)
}

const queue = [...photos]
sharp.concurrency(1)
const workers = Math.max(2, Math.min(6, os.cpus().length - 2)) // leave the machine usable
await Promise.all(Array.from({ length: workers }, async () => { for (let p; (p = queue.shift()); ) await build(p) }))
await fs.writeFile(MANIFEST, JSON.stringify(Object.fromEntries(photos.map((p) => [p.id, manifest[p.id]])), null, 1))
console.log(`${photos.length} photos ready`)
