// npm run poster: renders the still of the camera from the same 3D scene as the homepage, and records where its
// display and dial sit so the page can place the film there. Needed only after changing src/gl/camera.js or START.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import fs from 'node:fs/promises'
import sharp from 'sharp'
const v = await createServer({ server: { port: 5198 }, logLevel: 'error' }); await v.listen()
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] })
await fs.mkdir('public/camera', { recursive: true })
const p = await b.newPage({ viewport: { width: 1600, height: 1600 } })
await p.goto('http://localhost:5198/lab.html'); await p.waitForFunction('window.ready', null, { timeout: 30000 })
const a = await p.evaluate(() => { document.body.style.background = 'transparent'; return shot() })
const cam = await p.screenshot({ omitBackground: true }), f = (pt) => pt.map((n) => +(n / 1600).toFixed(4))
await fs.writeFile('src/data/display.generated.json', JSON.stringify({ corners: a.corners.map(f), dial: f(a.dial) }))
for (const w of [800, 1600]) await sharp(cam).resize(w).webp({ quality: 84, alphaQuality: 90 }).toFile(`public/camera/back-${w}.webp`)
// Share image for WhatsApp and social previews
const S = 860, X = 380, Y = -105, xs = a.corners.map((c) => (c[0] / 1600) * S), ys = a.corners.map((c) => (c[1] / 1600) * S)
const bx = Math.floor(Math.min(...xs)), by = Math.floor(Math.min(...ys)), bw = Math.ceil(Math.max(...xs)) - bx, bh = Math.ceil(Math.max(...ys)) - by
const poly = Buffer.from(`<svg width="${bw}" height="${bh}"><polygon points="${xs.map((x, i) => `${x - bx},${ys[i] - by}`).join(' ')}"/></svg>`)
const film = await sharp('assets-src/photos/wedding-veil.jpg').resize(bw, bh).composite([{ input: poly, blend: 'dest-in' }]).png().toBuffer()
const mark = await sharp('public/assets/brand/vp-pixels-mark.svg').resize(400).negate({ alpha: false }).png().toBuffer()
const camera = await sharp(cam).resize(S).extract({ left: 0, top: -Y, width: Math.min(S, 1200 - X), height: 630 }).png().toBuffer()
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#b30f2a' } })
  .composite([{ input: film, left: X + bx, top: Y + by }, { input: camera, left: X, top: 0 }, { input: mark, left: 44, top: 60 }]).jpeg({ quality: 86 }).toFile('public/share.jpg')
if (process.env.LOOK) await sharp(cam).flatten({ background: '#b30f2a' }).resize(1000).jpeg().toFile('qa/cam.jpg')
await b.close(); await v.close(); process.exit(0)
