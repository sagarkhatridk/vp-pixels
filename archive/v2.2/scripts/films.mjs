// npm run films            builds every missing film, preview, still and the clips on the camera display
// npm run films -- <id>    rebuilds one (or "hero-wedding" and so on)
// Needs ffmpeg: on PATH, or point FFMPEG at it. Originals in assets-src/instagram are never modified.
// Sound is left out on purpose: the reels use commercial songs that are cleared for Instagram, not for a website.
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { films, hero } from '../src/data/films.js'

const FF = process.env.FFMPEG || 'ffmpeg', SRC = 'assets-src/instagram', OUT = 'public/films', STILLS = 'assets-src/photos'
const only = process.argv[2]
const run = (args) => new Promise((ok, no) => {
  const p = spawn(FF, ['-v', 'error', '-y', ...args]); let err = ''
  p.stderr.on('data', (d) => (err += d)); p.on('error', no); p.on('close', (c) => (c ? no(new Error(err.slice(-600))) : ok()))
})
const byCode = Object.fromEntries(films.map((f) => [f.code, f]))
const upright = (code) => { const f = byCode[code]; return [f?.turn && 'transpose=2', f?.crop && `crop=${f.crop}`, 'crop=iw-14:ih-10' /* hairline borders */].filter(Boolean) }

// Joins [code, start, length] shots into one silent file of exactly w × h.
async function join(shots, w, h, out, { crf, max, fps = 25 }) {
  const inputs = shots.flatMap(([code, at, len]) => ['-ss', at, '-t', len, '-i', `${SRC}/${code}.mp4`])
  const parts = shots.map(([code], i) => `[${i}:v]${[...upright(code), `scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos`, `crop=${w}:${h}:(iw-ow)/2:(ih-oh)/2`, 'setsar=1', `fps=${fps}`, 'format=yuv420p'].join(',')}[v${i}]`)
  await run([...inputs, '-filter_complex', `${parts.join(';')};${shots.map((_, i) => `[v${i}]`).join('')}concat=n=${shots.length}:v=1[v]`, '-map', '[v]', '-an',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', crf, '-maxrate', max, '-bufsize', parseInt(max) * 2 + 'k', '-g', 50, '-movflags', '+faststart', '-threads', 3, out])
}
const still = (code, at, out) => run(['-ss', at, '-i', `${SRC}/${code}.mp4`, '-frames:v', 1, ...(upright(code).length ? ['-vf', upright(code).join(',')] : []), '-q:v', 2, out])

await fs.mkdir(OUT, { recursive: true })
const jobs = [], want = (id, file) => (only ? only === id : !existsSync(file))
for (const h of hero) {
  const id = `hero-${h.word}`, { code } = films.find((f) => f.id === h.film)
  if (want(id, `${OUT}/${id}.mp4`)) jobs.push(
    () => join(h.shots.map(([a, b]) => [code, a, b]), 1280, 720, `${OUT}/${id}.mp4`, { crf: 25, max: '2000k' }),
    () => still(code, h.shots[0][0] + 0.1, `${STILLS}/${id}.jpg`))
}
for (const f of films) if (want(f.id, `${OUT}/${f.id}.mp4`)) {
  const shots = f.shots.map(([a, b]) => [f.code, a, b])
  jobs.push(async () => { await join(shots, 1280, 720, `${OUT}/${f.id}.mp4`, { crf: 25, max: '1900k' }); console.log(' ', f.id) })
  jobs.push(() => join(shots.slice(0, 4).map(([c, a, b]) => [c, a, Math.min(b, 1.5)]), 640, 360, `${OUT}/${f.id}-loop.mp4`, { crf: 28, max: '700k' }))
  jobs.push(() => still(f.code, f.still ?? f.shots[0][0] + f.shots[0][1] / 2, `${STILLS}/film-${f.id}.jpg`))
}
const n = jobs.length
await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift()); ) await j() }))
console.log(`${n} files built`)
