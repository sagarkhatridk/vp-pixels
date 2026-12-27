// npm run films            builds every missing film, preview and still
// npm run films -- <id>    rebuilds one
// Needs ffmpeg: on PATH, or point FFMPEG at it. Originals in assets-src are never modified.
// Sound is left out on purpose: the reels use commercial songs that are cleared for Instagram, not for a website.
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { films } from '../src/data/films.js'

const FF = process.env.FFMPEG || 'ffmpeg', SRC = 'assets-src/instagram', OUT = 'public/films', STILLS = 'assets-src/photos'
const only = process.argv[2]
const run = (args) => new Promise((ok, no) => {
  const p = spawn(FF, ['-v', 'error', '-y', ...args]); let err = ''
  p.stderr.on('data', (d) => (err += d)); p.on('error', no); p.on('close', (c) => (c ? no(new Error(err.slice(-600))) : ok()))
})
const source = (f) => (f.file ? `assets-src/originals/videos/${f.file}` : `${SRC}/${f.code}.mp4`)
// Some exports carry no colour label. They are HD (bt709) like the rest; without this, reds turn pink.
const HD = 'setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709'
const upright = (f) => [HD, f.turn && 'transpose=2', f.crop && `crop=${f.crop}`, !f.file && 'crop=iw-14:ih-10' /* hairline borders */].filter(Boolean)

// Joins [start, length] shots of one film into a silent file of exactly w × h.
async function join(f, shots, w, h, out, { crf, max, fps = 25 }) {
  const inputs = shots.flatMap(([at, len]) => ['-ss', at, '-t', len, '-i', source(f)])
  const parts = shots.map((_, i) => `[${i}:v]${[...upright(f), `scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos`, `crop=${w}:${h}:(iw-ow)/2:(ih-oh)/2`, 'setsar=1', `fps=${fps}`, 'format=yuv420p'].join(',')}[v${i}]`)
  await run([...inputs, '-filter_complex', `${parts.join(';')};${shots.map((_, i) => `[v${i}]`).join('')}concat=n=${shots.length}:v=1[v]`, '-map', '[v]', '-an',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', crf, '-maxrate', max, '-bufsize', parseInt(max) * 2 + 'k', '-g', 50, '-movflags', '+faststart', '-threads', 3, out])
}
const still = (f, at, out) => run(['-ss', at, '-i', source(f), '-frames:v', 1, '-vf', [...upright(f), 'scale=out_color_matrix=bt601:out_range=pc', 'format=yuvj420p'].join(','), '-q:v', 2, out])

await fs.mkdir(OUT, { recursive: true })
const jobs = [], want = (id, file) => (only ? only === id : !existsSync(file))
for (const f of films) if (want(f.id, `${OUT}/${f.id}.mp4`)) {
  jobs.push(async () => { await join(f, f.shots, 1280, 720, `${OUT}/${f.id}.mp4`, { crf: 25, max: '1900k' }); console.log(' ', f.id) })
  if (f.file) jobs.push(() => join(f, f.shots, 1920, 1080, `${OUT}/${f.id}-hd.mp4`, { crf: 23, max: '5000k' }))
  jobs.push(() => join(f, f.shots.slice(0, 4).map(([a, b]) => [a, Math.min(b, 1.5)]), 640, 360, `${OUT}/${f.id}-loop.mp4`, { crf: 28, max: '700k' }))
  jobs.push(() => still(f, f.still ?? f.shots[0][0] + f.shots[0][1] / 2, `${STILLS}/film-${f.id}.jpg`))
}
// The upright announcement made for phones. The words are part of the client's own design.
if (want('jenish-note', `${OUT}/jenish-note.mp4`)) {
  const f = { file: 'jenish_reel_1.mp4' }
  jobs.push(() => join(f, [[0, 9]], 540, 960, `${OUT}/jenish-note.mp4`, { crf: 28, max: '600k' }), () => still(f, 7, `${STILLS}/film-jenish-note.jpg`))
}
const n = jobs.length
await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift()); ) await j() }))
console.log(`${n} files built`)
