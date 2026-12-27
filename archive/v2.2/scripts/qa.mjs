// Uses the installed Edge, because Playwright's own browser cannot play H.264 films (QA_CHANNEL=chrome to change).
// npm run qa            all parts, two at a time  (serve the build first: npm run preview)
// npm run qa -- layout  one part: layout | a11y | flows | fallback | pages
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
const U = process.env.QA_URL || 'http://127.0.0.1:4181', part = process.argv[2]
if (!part) {
  // Two at a time, and the film-heavy part alone: browsers playing films side by side starve each other and give false alarms.
  const run = (p) => new Promise((r) => spawn(process.execPath, ['scripts/qa.mjs', p], { stdio: 'inherit' }).on('exit', r)), codes = []
  for (const pair of [['layout', 'a11y'], ['fallback', 'pages'], ['flows']]) codes.push(...await Promise.all(pair.map(run)))
  process.exit(codes.some(Boolean) ? 1 : 0)
}
const routes = ['/', '/films', '/portfolio', '/portfolio?show=portraits', '/services', '/studio', '/contact', ...['weddings', 'pre-wedding', 'engagements', 'haldi-sangeet', 'maternity-baby', 'portraits'].map((s) => `/collections/${s}`), '/nothing-here']
let pass = 0; const fails = []
const ok = (c, m) => { c ? pass++ : fails.push(m) }
const b = await chromium.launch({ channel: process.env.QA_CHANNEL || 'msedge', args: part === 'flows' || part === 'pages' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : [] })
const watch = (p, name) => { p.on('pageerror', (e) => fails.push(`${name}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) fails.push(`${name}: ${m.text()}`) }) }

if (part === 'layout') {
  await Promise.all([[360, 375, 390, 430], [768, 1024], [1280, 1440, 1920]].map(async (ws) => {
    const p = await b.newPage(); watch(p, `width ${ws}`)
    for (const r of routes) {
      await p.setViewportSize({ width: ws[0], height: 820 }); await p.goto(U + r)
      for (const w of ws) {
        await p.setViewportSize({ width: w, height: 820 })
        const m = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, wide: [...document.querySelectorAll('main h1,main h2,main p,main button,main a')].filter((e) => !e.closest('.reel-strip,.book-strip,dialog') && e.getBoundingClientRect().right > innerWidth + 1).length,
          small: innerWidth < 760 ? [...document.querySelectorAll('a,button,input,select')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && !e.closest('p') && x.height < 39.5 }).map((e) => e.textContent) : [], tiny: [...document.querySelectorAll('p,a,button,span,li,dd')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14.5).length, h1: document.querySelectorAll('h1').length }))
        ok(m.over <= 0 && !m.wide, `${r} at ${w}: sideways overflow ${JSON.stringify(m)}`); ok(!m.small.length, `${r} at ${w}: small touch targets ${m.small}`)
        ok(!m.tiny, `${r} at ${w}: tiny text`); ok(m.h1 === 1, `${r}: ${m.h1} h1`)
      }
    }
  }))
}
if (part === 'a11y') {
  const axe = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
  await Promise.all([1280, 390].map(async (w) => {
    const c = await b.newContext({ viewport: { width: w, height: 820 }, reducedMotion: 'reduce' }), p = await c.newPage(); watch(p, `axe ${w}`)
    const run = async (n) => { await p.evaluate(axe); const v = await p.evaluate(() => axe.run().then((r) => r.violations.map((x) => `${x.id} ×${x.nodes.length} ${x.nodes[0].target} ${x.nodes[0].any[0]?.message ?? ''}`))); ok(!v.length, `axe ${n} ${w}: ${v.join(' | ')}`) }
    for (const r of routes) { await p.goto(U + r); await run(r) }
    await p.goto(`${U}/collections/weddings?photo=wedding-veil`); await p.waitForSelector('.viewer[open]'); await run('viewer')
    await p.goto(`${U}/films?film=bhuvan-nisha`); await p.waitForSelector('.player[open]'); await run('player')
    await p.goto(`${U}/contact`); await p.click('.enquiry .button'); await run('form errors')
    if (w === 390) { await p.goto(U); await p.click('.header > .menu-button'); await run('menu') }
  }))
}
if (part === 'flows' || part === 'pages') {
  const desk = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); watch(p, 'desktop')
    await p.goto(U); await p.mouse.move(600, 400)
    ok(await p.waitForSelector('.hero[data-live]', { timeout: 15000 }).then(() => 1, () => 0), '3D camera did not start')
    ok(await p.waitForFunction(() => document.querySelector('.hero-film .is-on')?.currentTime > 0.4, null, { timeout: 8000 }).then(() => 1, () => 0), 'the film on the display is not moving')
    const word = () => p.textContent('.hero-word > span'), w0 = await word(); await p.click('.hero-key'); await p.waitForTimeout(150); ok(await word() !== w0, 'the dial does not change the headline at once')
    ok(await p.waitForFunction(() => document.querySelector('.hero-film .is-on')?.currentTime > 0.1, null, { timeout: 10000 }).then(() => 1, () => 0), 'no film after pressing the dial')
    await p.click('.hero-hold'); const w1 = await word(); await p.waitForTimeout(400); ok(await p.evaluate(() => [...document.querySelectorAll('.hero-film video')].every((v) => v.paused)) && await word() === w1, 'Pause clips does not pause'); await p.click('.hero-hold')
    await p.click('.hero-open', { position: { x: 200, y: 150 } }); ok(await p.waitForSelector('.player[open]', { timeout: 15000 }).then(() => 1, () => 0), 'pressing the display does not open the film'); await p.keyboard.press('Escape'); await p.waitForTimeout(300)
    await p.click('.hero-text .button'); await p.waitForSelector('.reel.is-live', { timeout: 15000 }); await p.waitForTimeout(1500)
    ok(await p.evaluate(() => Math.abs(document.querySelector('#films').getBoundingClientRect().top) < 5), 'button does not reach the films')
    ok(await p.waitForFunction(() => document.querySelector('.reel-name strong').textContent === document.querySelector('.reel-strip .film-card strong').textContent, null, { timeout: 8000 }).then(() => 1, () => 0), 'coil does not start on the first film'); const one = await p.textContent('.reel-name strong')
    await p.click('.reel-now button:has-text("Next")'); await p.waitForTimeout(1800); ok(await p.textContent('.reel-name strong') !== one, 'Next does not wind the coil')
    const title = await p.textContent('.reel-name strong')
    await p.mouse.click(600, 380); await p.waitForSelector('.player[open]'); ok(await p.textContent('.player-bar strong') === title, 'clicking the front frame opened another film'); await p.keyboard.press('Escape'); await p.waitForTimeout(300)
    await p.click('.reel-now button:has-text("Play film")'); await p.waitForSelector('.player[open]')
    ok(await p.waitForFunction(() => { const v = document.querySelector('.player video'); return !v.paused && v.currentTime > 0.2 }, null, { timeout: 10000 }).then(() => 1, () => 0), 'film does not play')
    await p.click('.player-bar button:has-text("Next film")'); await p.waitForTimeout(300); ok(await p.textContent('.player-bar strong') !== title, 'Next film did nothing')
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(!(await p.$('.player')) && !p.url().includes('film='), 'player did not close')
    ok(await p.evaluate(() => document.activeElement.textContent) === 'Play film', 'focus not returned to Play film')
    await p.evaluate(() => document.querySelector('#work').scrollIntoView()); await p.waitForTimeout(400)
    await p.click('.finder-panel button:has-text("Haldi")'); await p.waitForTimeout(300)
    ok(await p.textContent('.finder-detail .button') === 'Open Haldi & Sangeet', 'viewfinder did not change')
    await p.click('.finder-detail .button'); await p.waitForURL('**/collections/haldi-sangeet'); await p.waitForTimeout(800)
    ok(await p.evaluate(() => scrollY) === 0, 'new page not at the top'); ok(await p.title() === 'Haldi & Sangeet | VP PIXEL’S', 'title not updated')
    ok(await p.evaluate(() => getComputedStyle(document.querySelector('.shutter')).visibility) === 'hidden', 'shutter stuck')
    const thumb = p.locator('.print').nth(1); await thumb.focus(); await p.keyboard.press('Enter'); await p.waitForSelector('.viewer[open]')
    const n = () => p.textContent('.viewer-bar p span')
    ok(await n() === '2 of 11', `viewer opened on ${await n()}`); await p.waitForTimeout(600)
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100); ok(await n() === '3 of 11', 'right arrow'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100); ok(await n() === '2 of 11', 'left arrow')
    await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok(!(await p.$('.viewer')), 'Escape did not close'); ok(p.url().endsWith('haldi-sangeet'), 'address not restored')
    ok(await thumb.evaluate((e) => e === document.activeElement), 'focus not returned to the photo')
  }
  const wall = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); watch(p, 'wall')
    await p.goto(`${U}/portfolio`); await p.waitForTimeout(600)
    const x = () => p.evaluate(() => { const t = [...document.querySelectorAll('.wall-tile')].find((e) => { const r = e.getBoundingClientRect(); return e.style.visibility === 'visible' && r.left > 400 && r.left < 900 && r.top > 150 && r.top < 450 }); window.probe ||= t; return window.probe.getBoundingClientRect().left })
    const a = await x(); await p.mouse.move(700, 400); await p.mouse.down(); await p.mouse.move(600, 380, { steps: 6 }); await p.mouse.move(500, 360, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(100)
    ok(await x() < a - 120, `wall did not follow the drag (${a} → ${await x()})`); ok(p.url().endsWith('/portfolio/') || p.url().endsWith('/portfolio'), 'dragging the wall opened something')
    await p.waitForTimeout(1500); const at = await p.evaluate(() => { for (let x = 500; x < 900; x += 20) if ([-24, 0, 24].every((d) => document.elementFromPoint(x + d, 420)?.closest('.wall-tile'))) return x }) // a photograph, not the gap between two
    await p.mouse.click(at, 420); await p.waitForSelector('.viewer[open], .player[open]', { timeout: 10000 }).then(() => ok(1), () => ok(p.url().includes('/services'), 'clicking the wall opened nothing'))
    await p.goto(`${U}/portfolio`); await p.click('.filter button:has-text("Portraits")'); await p.waitForTimeout(100); ok(await p.locator('.print').count() === 10, `filter count ${await p.locator('.print').count()}`)
    await p.goto(U); await p.waitForFunction(() => { document.querySelector('.book-stage').scrollIntoView({ block: 'center' }); return document.querySelector('.book-controls > span').textContent === 'Pages 1 and 2' }, null, { polling: 400, timeout: 12000 }).catch(() => {})
    const page = () => p.textContent('.book-controls > span'); ok(await page() === 'Pages 1 and 2', `book opened on ${await page()}`)
    for (let i = 0; i < 6; i++) if (await p.isEnabled('.book-controls button:last-child')) await p.click('.book-controls button:last-child'); ok(await page() === 'Back cover', `book ended on ${await page()}`)
    await p.click('.albums li:nth-child(2) button'); ok(await page() === 'Front cover', 'second album does not start shut')
    await p.goto(`${U}/films`); await p.hover('.film-card'); await p.waitForTimeout(1200); ok(await p.evaluate(() => !document.querySelector('.film-card video').paused), 'preview does not play on hover')
  }
  const form = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await c.newPage(); watch(p, 'form')
    await c.route('**://wa.me/**', (r) => r.fulfill({ body: 'stub' }))
    await p.goto(`${U}/contact?for=engagements`); ok(await p.inputValue('#type') === 'Engagement or roka', 'type not prefilled')
    await p.click('.enquiry .button'); ok(await p.locator('.error').count() === 2, 'errors for name and place'); ok(await p.evaluate(() => document.activeElement.id) === 'name', 'focus on first error')
    await p.fill('#name', 'Test Person'); await p.fill('#place', 'Vastrapur & Bopal'); await p.fill('#date', '2020-01-01'); await p.click('.enquiry .button'); ok(await p.locator('#date-error').count() === 1, 'past date accepted')
    await p.fill('#date', '2099-02-10'); await p.fill('#message', 'Line one\nLine two?')
    ok(await p.textContent('h1') === 'Is 10 February free?', `contact headline: ${await p.textContent('h1')}`); ok(/Vastrapur/.test(await p.textContent('.contact-osd')), 'place not shown in the frame')
    await p.selectOption('#type', 'Corporate event'); ok(!(await p.$('.contact-frame .photo')), 'a service without work is shown with a photo of something else'); await p.selectOption('#type', 'Engagement or roka')
    const [pop] = await Promise.all([c.waitForEvent('page'), p.click('.enquiry .button')]); await pop.waitForURL('**wa.me**')
    const u = new URL(pop.url()), t = u.searchParams.get('text'); ok(u.pathname === '/917046344161', 'wrong number')
    ok(['Test Person', 'Engagement or roka', '10 February 2099', 'Vastrapur & Bopal', 'Line one\nLine two?'].every((x) => t.includes(x)), `message: ${t}`)
    ok(!/thank|received|sent!/i.test(await p.textContent('.handover')), 'claims to be sent')
  }
  const extras = async () => { // the frame on Services, and the drawing on the homepage
    const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(); watch(p, 'extras')
    await p.goto(`${U}/services`); await p.waitForTimeout(400)
    const names = await p.$$eval('.service', (e) => e.map((x) => x.id))
    for (const [i, id] of names.entries()) { await p.evaluate((id) => document.getElementById(id).scrollIntoView(), id); ok(await p.waitForFunction((i) => { const f = document.querySelectorAll('.services-frame > div')[i]; return f.className === 'is-on' && f.querySelector('img')?.complete }, i, { timeout: 8000 }).then(() => 1, () => 0), `services frame does not follow ${id}`) }
    await p.goto(U); ok(await p.waitForFunction(() => { document.querySelector('.finish').scrollIntoView(); return document.querySelector('.finish-figure svg path') }, null, { polling: 300, timeout: 15000 }).then(() => 1, () => 0), 'the drawing does not load') // the page grows as its 3D parts start, so keep it in view
    for (const n of [1, 2, 3, 4]) { await p.hover(`.finish li:nth-child(${n})`); await p.waitForTimeout(150); ok(await p.locator('.finish li.is-on').count() === 1 && /is-on/.test(await p.getAttribute(`.finish li:nth-child(${n})`, 'class')), `drawing does not follow row ${n}`) }
    await p.mouse.move(5, 300); await p.waitForTimeout(200); ok(await p.locator('.finish li.is-on').count() === 0, 'a row stays lit')
  }
  const home = async () => { // the calm photographs open in their collection, and the date at the end reaches the form
    const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(); watch(p, 'home')
    await p.goto(U); const to = await p.$$eval('.selected-row > a', (a) => a.map((x) => x.getAttribute('href'))); ok(to.length === 6, `${to.length} selected photographs`)
    for (const h of to) { await p.goto(U + h); ok(await p.waitForSelector('.viewer[open]', { timeout: 10000 }).then(() => 1, () => 0), `${h} does not open the photograph`) }
    await p.goto(`${U}/studio`); await p.fill('#ask-date', '2099-12-05'); await p.click('.ask-date .button'); await p.waitForURL('**/contact?date=2099-12-05')
    ok(await p.inputValue('#date') === '2099-12-05' && await p.textContent('h1') === 'Is 5 December free?', 'the date does not reach the enquiry form')
    await p.goto(`${U}/contact?date=nonsense`); ok(await p.inputValue('#date') === '', 'a bad date in the address is accepted')
  }
  const phone = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); watch(p, 'phone')
    await p.goto(U); await p.tap('.header > .menu-button'); await p.tap('.menu a:has-text("Portfolio")'); await p.waitForURL('**/portfolio'); ok(!(await p.$('.menu[open]')), 'menu stayed open')
    await p.locator('.print').first().scrollIntoViewIfNeeded(); await p.locator('.print').first().tap(); await p.waitForSelector('.viewer[open]'); await p.waitForTimeout(600)
    const cdp = await c.newCDPSession(p), touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y: 380 }] })
    await touch('touchStart', 320); for (const x of [280, 220, 150]) await touch('touchMove', x); await touch('touchEnd')
    ok(await p.waitForFunction(() => document.querySelector('.viewer-bar p span').textContent.startsWith('2 of'), null, { timeout: 5000 }).then(() => 1, () => 0), 'swipe did not advance')
    await p.goBack(); await p.waitForTimeout(300); ok(!(await p.$('.viewer')) && p.url().endsWith('/portfolio'), 'Back did not close the viewer')
    await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(500); ok(await p.evaluate(() => { const r = document.querySelector('.actionbar').getBoundingClientRect(); return r.bottom <= innerHeight + 1 }), 'action bar hidden')
    await p.goto(U); await touch('touchStart', 200); await touch('touchEnd'); ok(await p.waitForSelector('.hero[data-live]', { timeout: 15000 }).then(() => 1, () => 0), 'phone: 3D camera did not start')
    ok(await p.waitForFunction(() => document.querySelector('.hero-film .is-on')?.currentTime > 0.2, null, { timeout: 8000 }).then(() => 1, () => 0), 'phone: the display is not playing')
    await p.evaluate(() => document.querySelector('.wall').scrollIntoView()); await p.waitForTimeout(300); const y = await p.evaluate(() => scrollY)
    const pan = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y == null ? [] : [{ x: 200, y }] }); await pan('touchStart', 600); for (const v of [540, 460, 380, 300]) await pan('touchMove', v); await pan('touchEnd'); await p.waitForTimeout(400)
    ok(await p.evaluate(() => scrollY) > y + 100, 'the wall traps the page scroll on phones')
  }
  const links = async () => {
    const p = await b.newPage(); const seen = new Set()
    for (const r of routes.slice(0, -1)) { await p.goto(U + r); for (const h of await p.$$eval('a[href^="/"]', (a) => a.map((x) => x.getAttribute('href')))) seen.add(h) }
    for (const h of seen) { const f = `dist${h.split(/[?#]/)[0].replace(/\/$/, '')}/index.html`; ok(fs.existsSync(f), `link to missing page ${h}`) }
  }
  await Promise.all(part === 'pages' ? [extras(), home(), links()] : [desk(), wall(), form(), phone()])
}
if (part === 'fallback') {
  const noJs = async () => { const c = await b.newContext({ javaScriptEnabled: false }), p = await c.newPage(); for (const r of routes.slice(0, -1)) { await p.goto(U + r); ok((await p.innerText('main')).length > 80 && await p.locator('main img').count() + (r === '/contact') > 0, `${r} empty without JavaScript`) } }
  const still = async () => {
    const c = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } }), p = await c.newPage(); watch(p, 'reduced motion'); const js = []; p.on('request', (r) => js.push(r.url()))
    await p.goto(U); await p.mouse.move(300, 300); await p.waitForTimeout(2500)
    for (let y = 0; y < 9000; y += 700) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(60) }
    ok(!js.some((u) => /(stage|reel|three)[^/]*\.js/.test(u)), `reduced motion still loads 3D: ${js.find((u) => /(stage|reel|three)[^/]*\.js/.test(u))}`); ok(!js.some((u) => /\.mp4/.test(u)), 'reduced motion still loads films'); ok(await p.locator('.reel-strip .film-card').first().isVisible() && await p.locator('.book-strip').isVisible(), 'no plain strips under reduced motion')
    await p.locator('.reel-strip .film-card').first().click(); await p.waitForSelector('.player[open]'); ok(await p.evaluate(() => document.querySelector('.player video').paused), 'player starts by itself under reduced motion'); await p.keyboard.press('Escape')
    ok(await p.evaluate(() => document.querySelector('.hero').offsetHeight <= innerHeight), 'reduced motion still has the long sequence')
  }
  const noGl = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); p.on('pageerror', (e) => fails.push(`no WebGL: ${e.message}`))
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a) } })
    await p.goto(U); await p.mouse.move(300, 300); await p.waitForTimeout(1500)
    await p.evaluate(() => scrollTo(0, (document.querySelector('.hero').offsetHeight - innerHeight) * 0.55)); await p.waitForTimeout(300); await p.screenshot({ path: 'qa/nogl.png' })
    await p.evaluate(() => scrollTo(0, document.querySelector('.hero').offsetHeight - innerHeight)); await p.waitForTimeout(300)
    ok(await p.waitForFunction(() => { scrollTo(0, document.querySelector('.hero').offsetHeight - innerHeight); const r = document.querySelector('.hero-film').getBoundingClientRect(); return r.left <= 1 && r.top <= 1 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1 }, null, { timeout: 8000 }).then(() => 1, () => 0), 'film does not open without WebGL')
    await p.evaluate(() => document.querySelector('.reel').scrollIntoView()); await p.waitForTimeout(1200); ok(await p.locator('.reel-strip .film-card').first().isVisible(), 'no film strip without WebGL')
  }
  const opening = async () => { // headline, camera and buttons never touch, at real phone, tablet and laptop sizes
    const p = await b.newPage()
    for (const [w, h] of [[360, 640], [375, 667], [390, 664], [390, 844], [412, 915], [844, 390], [768, 1024], [1024, 768], [1366, 657], [1440, 900], [1901, 910]]) {
      await p.setViewportSize({ width: w, height: h }); await p.goto(U); await p.waitForTimeout(300)
      for (const word of ['moment', 'wedding', 'promise']) {
        const m = await p.evaluate((word) => {
          document.querySelector('.hero-word > span').textContent = word
          const r = (q) => document.querySelector(q).getBoundingClientRect(), cam = r('.hero-still'), side = innerWidth > innerHeight, H = cam.height
          // the drawn camera fills roughly this part of its square picture
          const c = { l: cam.left + H * 0.035, t: cam.top + H * 0.14, b: cam.top + H * 0.88 }, h1 = r('.hero-text h1'), word_ = r('.hero-word'), p = r('.hero-text p'), btn = r('.hero-text .button')
          return { head: side ? c.l - Math.max(word_.right, 0) : c.t - h1.bottom, text: side ? 0 : p.top - c.b, foot: innerHeight - btn.bottom, top: h1.top - r('.header').bottom }
        }, word)
        ok(m.head >= 0 && m.text >= -2 && m.foot >= 0 && m.top >= -14, `opening overlaps at ${w}x${h} with "${word}": ${JSON.stringify(m)}`)
      }
    }
  }
  await Promise.all([noJs(), still(), noGl(), opening()])
}
await b.close()
console.log(`${part}: ${pass} passed, ${fails.length} failed`); [...new Set(fails)].slice(0, 25).forEach((f) => console.log('  -', f.slice(0, 400)))
process.exit(fails.length ? 1 : 0)
