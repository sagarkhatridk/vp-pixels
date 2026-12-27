// Uses the installed Edge, because Playwright's own browser cannot play H.264 films.
// node scripts/shots.mjs hero|home|pages [d|m]   (needs `npm run preview`) → qa/s-*.jpg
import { chromium } from 'playwright'
const [, , part = 'home', only] = process.argv, U = process.env.QA_URL || 'http://127.0.0.1:4181'
const b = await chromium.launch({ channel: process.env.QA_CHANNEL || 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] })
const vp = { d: { viewport: { width: 1440, height: 900 } }, m: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } }
await Promise.all(Object.entries(vp).filter(([k]) => !only || k === only).map(async ([k, o]) => {
  const c = await b.newContext(o), p = await c.newPage(), shot = (n) => p.screenshot({ path: `qa/s-${k}-${n}.jpg`, type: 'jpeg', quality: 80 })
  p.on('pageerror', (e) => console.log(k, e.message)); p.on('console', (m) => m.type() === 'error' && console.log(k, m.text()))
  const at = async (sel, f, wait = 900) => { await p.evaluate(([sel, f]) => { const r = document.querySelector(sel); scrollTo(0, r.getBoundingClientRect().top + scrollY + f * Math.max(0, r.offsetHeight - innerHeight)) }, [sel, f]); await p.waitForTimeout(wait) }
  if (part === 'hero') {
    if (k === 'd') await p.setViewportSize({ width: 1900, height: 910 })
    await p.goto(U); await p.waitForTimeout(1500); await shot('h0-still')
    await p.keyboard.press('Shift'); await p.waitForSelector('.hero[data-live]', { timeout: 15000 }).catch(() => console.log(k, '3D did not start')); await p.waitForTimeout(300); await shot('h1-live')
    for (let i = 2; i < 5; i++) { await p.click('.hero-key'); await p.waitForTimeout(1300); await shot(`h${i}-word`) }
    for (const f of [0.15, 0.35, 0.6, 0.8, 1]) { await at('.hero', f, 450); await shot(`h5-${String(f * 100).padStart(3, '0')}`) }
  } else if (part === 'home') {
    await p.goto(U); await p.waitForTimeout(1300); await shot('a0-still')
    await p.keyboard.press('Shift'); await p.waitForSelector('.hero[data-live]', { timeout: 15000 }).catch(() => console.log(k, '3D did not start')); await p.waitForTimeout(400)
    for (const f of [0, 0.2, 0.33, 0.5, 0.65, 0.76, 1]) { await at('.hero', f, 450); await shot(`a${String(f * 100).padStart(3, '0')}`) }
    await at('.reel', 0, 3000); await shot('b00'); await at('.reel', 0.28, 2500); await shot('b28'); await at('.reel', 0.38, 120); await shot('b38'); await at('.reel', 1, 2500); await shot('b99')
    await at('.finder', 0, 1800); await shot('c0'); await p.click('.finder-panel li:nth-child(4) button'); await p.waitForTimeout(1800); await shot('c1')
    await at('.wall', 0, 2500); await shot('d0')
    await at('.albums', 0.5, 2200); await shot('e0')
    await at('.reasons', 0, 500); await shot('f0'); await at('.footer', 1, 500); await shot('g0')
  } else for (const [n, r] of Object.entries({ films: '/films', port: '/portfolio', coll: '/collections/haldi-sangeet', serv: '/services', studio: '/studio', contact: '/contact' })) {
    await p.goto(U + r); await p.waitForTimeout(1200); await shot(`${n}-0`)
    for (let i = 1; i < 4; i++) { await p.evaluate(() => scrollBy(0, innerHeight * 0.95)); await p.waitForTimeout(650); await shot(`${n}-${i}`) }
  }
}))
await b.close()
