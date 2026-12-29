// Uses the installed Edge, because Playwright's own browser cannot play H.264 films (QA_CHANNEL=chrome to change).
// npm run qa            all parts, two at a time  (serve the build first: npm run preview)
// npm run qa -- layout  one part: layout | a11y | flows | fallback
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
const U = process.env.QA_URL || 'http://127.0.0.1:4181', part = process.argv[2]
if (!part) {
  // Two at a time, so the browsers do not starve each other.
  const run = (p) => new Promise((r) => spawn(process.execPath, ['scripts/qa.mjs', p], { stdio: 'inherit' }).on('exit', r)), codes = []
  for (const pair of [['layout', 'a11y'], ['fallback', 'flows']]) codes.push(...await Promise.all(pair.map(run)))
  process.exit(codes.some(Boolean) ? 1 : 0)
}
const routes = ['/', '/services', '/approach', '/work', '/contact', ...['weddings', 'pre-wedding', 'engagements', 'haldi-sangeet', 'maternity-baby', 'portraits'].map((s) => `/services/${s}`), ...['sumeet-riya', 'rahul-daksha', 'hours-before', 'jenish-maully', 'bhuvan-nisha', 'vijay-minakshi', 'khushi-gaurav', 'harshita-dhiraj'].map((s) => `/work/${s}`), '/nothing-here']
let pass = 0; const fails = []
const ok = (c, m) => { c ? pass++ : fails.push(m) }
const b = await chromium.launch({ channel: process.env.QA_CHANNEL || 'msedge' })
const watch = (p, name) => { p.on('pageerror', (e) => fails.push(`${name}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) fails.push(`${name}: ${m.text()}`) }) }

if (part === 'layout') {
  await Promise.all([[360, 375, 390, 430], [768, 1024], [1280, 1440, 1920]].map(async (ws) => {
    const p = await b.newPage(); watch(p, `width ${ws}`)
    for (const r of routes) {
      await p.setViewportSize({ width: ws[0], height: 820 }); await p.goto(U + r)
      for (const w of ws) {
        await p.setViewportSize({ width: w, height: 820 })
        const m = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, wide: [...document.querySelectorAll('main h1,main h2,main p,main button,main a')].filter((e) => !e.closest('.album-pages,.lenses,dialog') && e.getBoundingClientRect().right > innerWidth + 1).length,
          small: innerWidth < 760 ? [...document.querySelectorAll('a,button,input,select')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && !e.closest('p,.choices') && e.type !== 'hidden' && x.height < 39.5 }).map((e) => e.textContent) : [], tiny: [...document.querySelectorAll('p,a,button,span,li,dd')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14.5).length, h1: document.querySelectorAll('h1').length }))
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
    await p.goto(`${U}/services/weddings?photo=wedding-gaze`); await p.waitForSelector('.viewer[open]'); await run('viewer')
    await p.goto(`${U}/work/bhuvan-nisha?film=bhuvan-nisha`); await p.waitForSelector('.player[open]'); await run('player')
    await p.goto(`${U}/contact`); await p.click('.enquiry .button'); await run('form errors')
    if (w === 390) { await p.goto(U); await p.click('.header > .menu-button'); await run('menu') }
  }))
}
const soon = (p, f, arg, timeout = 8000) => p.waitForFunction(f, arg, { timeout }).then(() => true, () => false)
if (part === 'flows') {
  const film = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); watch(p, 'film')
    await p.goto(`${U}/work/vijay-minakshi`); const card = p.locator('.film-card').first(), title = await card.locator('strong').textContent()
    await card.hover(); ok(await soon(p, () => !document.querySelector('.film-card video').paused), 'preview does not play on hover')
    await card.click(); ok(await p.waitForSelector('.player[open]', { timeout: 15000 }).then(() => 1, () => 0), 'film does not open'); ok(await p.textContent('.player-bar strong') === title, 'another film opened')
    ok(await soon(p, () => { const v = document.querySelector('.player video'); return !v.paused && v.currentTime > 0.2 }, null, 15000), 'film does not play')
    await p.click('.player-bar button:has-text("Next film")'); ok(await soon(p, (t) => document.querySelector('.player-bar strong').textContent !== t, title), 'Next film did nothing')
    await p.keyboard.press('Escape'); ok(await soon(p, () => !document.querySelector('.player') && !location.search), 'player did not close')
    ok(await soon(p, () => document.activeElement.className === 'film-card'), 'focus not returned to the film')
  }
  const photos = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); watch(p, 'photos')
    await p.goto(`${U}/services/weddings`); ok(await p.locator('.print').count() === 6, 'weddings does not start with six photographs')
    await p.click('.more'); ok(await soon(p, () => document.querySelectorAll('.print').length === +document.querySelector('.print').closest('section').dataset.count), 'Show all does not show all')
    const thumb = p.locator('.print').nth(1); await thumb.focus(); await p.keyboard.press('Enter'); await p.waitForSelector('.viewer[open]')
    const at = (n) => soon(p, (n) => document.querySelector('.viewer-bar p span')?.textContent === n, n)
    const n = await p.locator('.print').count(); ok(await at(`2 of ${n}`), 'viewer opened on the wrong photograph'); await p.waitForTimeout(500)
    await p.keyboard.press('ArrowRight'); ok(await at(`3 of ${n}`), 'right arrow'); await p.keyboard.press('ArrowLeft'); ok(await at(`2 of ${n}`), 'left arrow')
    await p.keyboard.press('Escape'); ok(await soon(p, () => !document.querySelector('.viewer') && !location.search), 'Escape did not close'); ok(await soon(p, () => document.activeElement === document.querySelectorAll('.print')[1]), 'focus not returned to the photograph')
    await p.goto(`${U}/services/weddings?photo=wedding-umbrella`); ok(await p.waitForSelector('.viewer[open]', { timeout: 8000 }).then(() => 1, () => 0), 'a shared link to a later photograph does not open')
    await p.goto(`${U}/services/weddings`); await p.click('.onward a'); await p.waitForURL('**/services/pre-wedding'); ok(await soon(p, () => scrollY === 0 && document.querySelector('h1').textContent === 'Pre-wedding'), 'next service not at the top'); ok(/^Pre-wedding/.test(await p.title()), 'title not updated')
  }
  const form = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await c.newPage(); watch(p, 'form')
    await c.route('**://wa.me/**', (r) => r.fulfill({ body: 'stub' }))
    await p.goto(`${U}/contact`); ok(await p.isVisible('.choices-buttons') && !(await p.isVisible('.choices-menu')), 'computer does not show the buttons'); await p.click('.enquiry .button'); ok(await p.locator('.error').count() === 3, 'errors for occasion, place and name'); ok(await p.evaluate(() => document.activeElement.name) === 'type', 'focus on first error')
    await p.goto(`${U}/contact?for=engagements`); ok(await p.isChecked('input[value="Engagement or roka"]'), 'occasion not prefilled')
    await p.fill('#name', 'Test Person'); await p.fill('#place', 'Vastrapur & Bopal'); await p.fill('#date', '2020-01-01'); await p.click('.enquiry .button'); ok(await p.locator('#date-error').count() === 1, 'past date accepted')
    await p.fill('#date', '2099-02-10'); await p.fill('#message', 'Line one\nLine two?'); await p.getByLabel('Film', { exact: true }).check(); await p.getByLabel('Album', { exact: true }).check()
    ok(await p.textContent('h1') === 'Is 10 February free?', `headline: ${await p.textContent('h1')}`)
    const [pop] = await Promise.all([c.waitForEvent('page'), p.click('.enquiry .button')]); await pop.waitForURL('**wa.me**')
    const u = new URL(pop.url()), t = u.searchParams.get('text'); ok(u.pathname === '/917046344161', 'wrong number')
    ok(['Test Person', 'Engagement or roka', '10 February 2099', 'Vastrapur & Bopal', 'Needed: Film, Album', 'Line one\nLine two?'].every((x) => t.includes(x)), `message: ${t}`)
    ok(!/thank|received|sent!/i.test(await p.textContent('.handover')), 'claims to be sent')
    await p.goto(`${U}/services/maternity-baby`); await p.fill('#ask-date', '2099-12-05'); await p.click('.ask-date .button'); await p.waitForURL('**/contact?**')
    ok(await soon(p, () => document.querySelector('#date').value === '2099-12-05' && document.querySelector('input[value="Maternity or baby shoot"]').checked), 'date and service do not carry over')
    await p.goto(`${U}/services`); ok(await p.locator('.packages > li').count() === 5, 'not five packages'); await p.click('.packages a[href*="package=baby-shower"]'); await p.waitForURL('**/contact?**')
    ok(await p.isChecked('input[value="Maternity or baby shoot"]') && /Baby shower, ₹15,000/.test(await p.innerText('.chosen')), 'package not carried to the form')
    await p.fill('#place', 'Ahmedabad'); await p.fill('#name', 'Test Person'); await p.click('.enquiry .button'); ok(/Package: Baby shower, ₹15,000/.test(await p.innerText('.handover pre')), 'package missing from the message')
    await p.click('.choices-buttons label:has-text("Portrait session")'); ok(!(await p.$('.chosen')), 'package stays after changing the occasion')
    await p.goto(`${U}/contact?package=custom`); await p.click('.choices-buttons label:has-text("Birthday")'); ok(/Custom/.test(await p.innerText('.chosen')), 'custom package lost'); await p.click('.chosen button'); ok(!(await p.$('.chosen')), 'package cannot be removed')
    await p.goto(`${U}/contact?date=nonsense`); ok(await p.inputValue('#date') === '', 'a bad date in the address is accepted')
    await p.goto(`${U}/services/haldi-sangeet`); ok(/haldi or sangeet/.test(decodeURIComponent(await p.getAttribute('.ask-date a', 'href'))), 'WhatsApp message does not name the service')
  }
  const small = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); watch(p, 'small things')
    await p.goto(`${U}/approach`); await p.locator('.questions summary').first().click(); ok(await p.locator('.questions details').first().locator('p').isVisible(), 'question does not open')
    await p.goto(`${U}/approach`); for (const i of [0, 1, 2]) { await p.hover(`.annotated li:nth-child(${i + 1})`); ok(await soon(p, (i) => { const x = [...document.querySelectorAll('.point')]; return x[i].classList.contains('is-on') && x.filter((e) => e.classList.contains('is-on')).length === 1 }, i), `note ${i + 1} does not mark its place`) }
    await p.evaluate(() => scrollTo(0, 0)); for (let i = 0; i < 4; i++) await p.mouse.wheel(0, 400); ok(await soon(p, () => document.querySelector('.header.is-away')), 'header does not step aside'); await p.mouse.wheel(0, -200); ok(await soon(p, () => !document.querySelector('.header.is-away')), 'header does not return')
  }
  const hero = async () => { // the opening film: starts by itself, can be stopped, stays stopped, right cut for the screen
    await Promise.all([[1280, 800, 'hero.mp4'], [390, 844, 'hero-phone.mp4']].map(async ([w, h, file]) => {
      const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); watch(p, `hero ${w}`); await p.goto(U)
      const v = () => p.evaluate(() => { const v = document.querySelector('.hero video'); return { on: !v.paused, src: v.currentSrc } })
      ok(await soon(p, () => { const v = document.querySelector('.hero video'); return !v.paused && v.currentTime > 0.1 }, null, 15000), `opening film does not start at ${w}`)
      ok((await v()).src.endsWith(`/${file}`), `wrong opening film at ${w}: ${(await v()).src}`)
      await p.click('.hero-toggle'); ok(await soon(p, () => document.querySelector('.hero video').paused && document.querySelector('.hero-toggle').textContent === 'Play film'), 'opening film cannot be paused')
      await p.evaluate(() => scrollTo(0, 2500)); await p.waitForTimeout(300); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500); ok(!(await v()).on, 'opening film restarts after being paused')
      ok(await soon(p, () => document.querySelector('.header.is-over')), 'header not clear over the film'); await p.evaluate(() => scrollTo(0, 1800)); ok(await soon(p, () => !document.querySelector('.header.is-over')), 'header stays clear over white')
    }))
  }
  const story = async () => { // the hours before: covered until reached, uncovered once, never left covered
    await Promise.all([[1280, 800], [390, 844]].map(async ([width, height]) => {
      const c = await b.newContext({ viewport: { width, height } }), p = await c.newPage(); watch(p, `story ${width}`)
      const done = () => soon(p, () => [...document.querySelectorAll('.hours .frame')].every((f) => !f.matches('.is-waiting') && getComputedStyle(f.querySelector('figcaption')).opacity === '1'))
      await p.goto(U); ok(await soon(p, () => document.querySelectorAll('.hours .is-waiting').length === 4), `story not ready to reveal at ${width}`)
      const end = await p.evaluate(() => document.querySelector('.hours').getBoundingClientRect().bottom + scrollY)
      for (let y = 0; y < end; y += 300) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(60) } ok(await done(), `story stays covered at ${width}`)
      await p.goto(`${U}/work`); await p.goto(U); await soon(p, () => document.querySelector('.hours .is-waiting')); await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); ok(await done(), `story stays covered when jumped past at ${width}`)
      for (let y = end; y > 0; y -= 300) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(60) } ok(await done(), `story stays covered when reached from below at ${width}`)
    }))
    const c = await b.newContext({ reducedMotion: 'reduce' }), p = await c.newPage(); await p.goto(U); await p.waitForTimeout(500); ok(!(await p.$('.hours .is-waiting')), 'story covered with reduced motion')
  }
  const home = async () => { // the picture cards, the wall and the questions
    await Promise.all([[1280, 800, 11], [390, 844, 7]].map(async ([width, height, n]) => {
      const c = await b.newContext({ viewport: { width, height } }), p = await c.newPage(); watch(p, `home ${width}`); await p.goto(U)
      ok(await p.locator('.booked a').count() === 5 && await p.locator('.booked-more a').count() === 6, `services on the homepage at ${width}`)
      const prints = p.locator('.row--wall .print:visible'); ok(await prints.count() === n, `wall shows ${await prints.count()} at ${width}`)
      ok(await prints.evaluateAll((e) => { const rows = {}; e.forEach((x) => { const r = x.getBoundingClientRect(); (rows[Math.round(r.top)] ??= []).push(r) }); const w = e[0].parentElement.getBoundingClientRect(); return Object.values(rows).every((r) => Math.abs(r[0].left - w.left) < 2 && Math.abs(r.at(-1).right - w.right) < 2 && r.every((x) => Math.abs(x.height - r[0].height) < 2 && x.height < innerHeight * .8)) }), `wall rows do not line up at ${width}`)
      const y = await prints.nth(1).evaluate((e) => { e.scrollIntoView({ block: 'center' }); return scrollY }); await prints.nth(1).click(); ok(await soon(p, () => document.querySelector('.viewer[open]')), `wall photo does not open at ${width}`)
      await p.goBack(); ok(await soon(p, () => !document.querySelector('.viewer')), `Back does not close the wall photo at ${width}`); ok(Math.abs(await p.evaluate(() => scrollY) - y) < 60, `closing a wall photo moves the page at ${width}`)
      await p.locator('.questions summary').nth(1).click(); ok(await p.locator('.questions details').nth(1).locator('p').isVisible(), `homepage question does not open at ${width}`)
      await p.locator('.booked a').first().click(); ok(await soon(p, () => location.pathname.startsWith('/services/weddings')), `wedding card at ${width}`)
    }))
  }
  const slide = async () => { // the enquiry card that slides in after the photo wall, once per visit
    await Promise.all([[1280, 800], [390, 844]].map(async ([width, height]) => {
      const c = await b.newContext({ viewport: { width, height } }), p = await c.newPage(); watch(p, `slide-in ${width}`); await c.route('**://wa.me/**', (r) => r.fulfill({ body: 'stub' }))
      const at = (id) => p.evaluate((id) => scrollTo(0, document.getElementById(id).getBoundingClientRect().top + scrollY - innerHeight * .3), id), card = () => soon(p, () => document.querySelector('.slide-in')), gone = async () => { await p.waitForTimeout(400); return !(await p.$('.slide-in')) }
      await p.goto(U); await at('one'); ok(await gone(), `card shows too early at ${width}`)
      await at('how'); ok(await card(), `card does not slide in at ${width}`); await p.waitForTimeout(600)
      ok(await p.evaluate(() => { const r = document.querySelector('.slide-in').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && r.height < innerHeight * .4 && !document.activeElement.closest('.slide-in') }), `card too large, off screen or takes the focus at ${width}`)
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); ok(await gone(), `card covers the footer at ${width}`); await at('how'); await card()
      await p.click('.slide-in .choices-menu'); await p.click('.sheet button:has-text("Birthday")'); await p.fill('#slide-date', '2020-01-01'); await p.click('.slide-in .button'); ok(await p.$('.slide-in') && c.pages().length === 1, `card accepts a past date at ${width}`)
      await p.fill('#slide-date', '2030-02-14'); const [pop] = await Promise.all([c.waitForEvent('page'), p.click('.slide-in .button')]); await pop.waitForURL('**wa.me**'); const text = new URL(pop.url()).searchParams.get('text'); ok(/For: Birthday/.test(text) && /14 February 2030/.test(text), `card message at ${width}: ${text}`); await pop.close()
      ok(await gone(), `card stays after asking at ${width}`); await p.reload(); await at('how'); ok(await gone(), `card returns after asking at ${width}`)
      const d = await b.newContext({ viewport: { width, height } }), k = await d.newPage(); await k.goto(U); const how = () => k.evaluate(() => scrollTo(0, document.getElementById('how').getBoundingClientRect().top + scrollY - 200))
      await how(); await k.click('[aria-label="Close this question"]'); await k.reload(); await how(); await k.waitForTimeout(400); ok(!(await k.$('.slide-in')), `card returns after being closed at ${width}`)
      const e = await b.newContext({ viewport: { width, height } }), m = await e.newPage(); await m.goto(`${U}/contact`); await m.waitForTimeout(300); await m.goto(U); await m.evaluate(() => scrollTo(0, document.getElementById('how').getBoundingClientRect().top + scrollY - 200)); await m.waitForTimeout(400); ok(!(await m.$('.slide-in')), `card shows after the enquiry page at ${width}`)
    }))
  }
  const share = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 }, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(); watch(p, 'share')
    for (const r of ['/work/jenish-maully', '/services/weddings']) { await p.goto(U + r); await p.click('.share'); ok(await soon(p, () => document.querySelector('.share').textContent === 'Link copied'), `share on ${r}`); ok((await p.evaluate(() => navigator.clipboard.readText())).endsWith(r), `wrong link copied on ${r}`) }
    await p.goto(`${U}/work/rahul-daksha`); await p.locator('.album-pages .print').first().click(); await p.waitForSelector('.viewer[open]')
    await p.click('.viewer-bar button:has-text("Zoom")'); ok(await soon(p, () => { const s = document.querySelector('.viewer-stage'); return s.classList.contains('is-zoomed') && s.scrollHeight > s.clientHeight + 50 }), 'zoom does not enlarge')
  }
  const phone = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); watch(p, 'phone')
    await p.goto(U); ok(await soon(p, () => document.querySelector('.hero .button').getBoundingClientRect().bottom < innerHeight - 8), 'no enquiry button on the first screen')
    ok(await p.evaluate(() => { const m = document.querySelector('.header > .menu-button'), r = m.getBoundingClientRect(); return m.getAttribute('aria-label') === 'Menu' && r.width >= 44 && r.height >= 44 }), 'menu icon has no name or is too small'); await p.tap('.header > .menu-button'); await p.tap('.menu [aria-label="Close menu"]'); ok(!(await p.$('.menu[open]')), 'cross does not close the menu'); await p.tap('.header > .menu-button'); await p.tap('.menu a:has-text("Services")'); await p.waitForURL('**/services'); ok(!(await p.$('.menu[open]')), 'menu stayed open')
    await p.goto(`${U}/services/pre-wedding`); await p.locator('.print').first().scrollIntoViewIfNeeded(); await p.locator('.print').first().tap(); await p.waitForSelector('.viewer[open]'); await p.waitForTimeout(300); await soon(p, () => !document.getAnimations().some((a) => a.effect.pseudoElement?.startsWith('::view-transition'))) // a swipe during the opening zoom may be ignored
    const cdp = await c.newCDPSession(p), touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y: 380 }] })
    await touch('touchStart', 320); for (const x of [280, 220, 150]) await touch('touchMove', x); await touch('touchEnd')
    ok(await soon(p, () => document.querySelector('.viewer-bar p span').textContent.startsWith('2 of')), 'swipe did not advance')
    await p.goto(`${U}/work/jenish-maully?film=jenish-maully`); await p.waitForSelector('.player[open]'); await p.waitForTimeout(500)
    ok(await p.isVisible('.player-fill'), 'no full screen button on a phone'); ok(!/-hd/.test(await p.getAttribute('.player video', 'src')), 'phone gets the large film')
    const was = await p.textContent('.player-bar strong'); await touch('touchStart', 320); for (const x of [260, 200, 130]) await touch('touchMove', x); await touch('touchEnd')
    ok(await soon(p, (t) => document.querySelector('.player-bar strong').textContent !== t, was), 'swipe does not change the film')
    await p.goto(`${U}/services/pre-wedding`); await p.locator('.print').first().tap(); await p.waitForSelector('.viewer[open]')
    await p.goBack(); ok(await soon(p, () => !document.querySelector('.viewer') && !location.search && document.querySelector('h1')), 'Back did not close the viewer')
    const bar = (on) => soon(p, (on) => (document.querySelector('.actionbar').getBoundingClientRect().bottom <= innerHeight + 1) === on, on)
    // the occasion is a dropdown on phones
    await c.route('**://wa.me/**', (r) => r.fulfill({ body: 'stub' })); await p.goto(`${U}/contact?for=weddings`)
    ok(await p.isVisible('.choices-menu') && !(await p.isVisible('.choices-buttons')), 'phone does not show the dropdown'); ok(await soon(p, () => document.querySelector('.choices-menu').textContent === 'Wedding'), 'dropdown not prefilled')
    await p.goto(`${U}/contact`); await p.tap('.enquiry .button'); ok(await p.evaluate(() => document.activeElement.className === 'choices-menu'), 'first error does not focus the dropdown')
    await p.tap('.choices-menu'); ok(await p.isVisible('.sheet[open]'), 'occasion panel does not open'); await p.waitForTimeout(400)
    ok(await p.evaluate(() => { const s = document.querySelector('.sheet'), r = s.getBoundingClientRect(); return s.scrollHeight <= s.clientHeight && Math.abs(r.bottom - innerHeight) < 1 && [...s.querySelectorAll('button')].every((x) => x.offsetHeight >= 44) }), 'occasions do not all fit, or are too small to tap')
    await p.tap('.sheet-top button'); ok(!(await p.$('.sheet[open]')), 'occasion panel does not close'); await p.tap('.choices-menu'); await p.waitForTimeout(400); await p.touchscreen.tap(195, 20); ok(!(await p.$('.sheet[open]')), 'tapping outside does not close the panel')
    await p.tap('.choices-menu'); await p.tap('.sheet button:has-text("Corporate event")'); ok(!(await p.$('.sheet[open]')) && await soon(p, () => document.querySelector('.choices-menu').textContent === 'Corporate event' && !document.querySelector('#type-error')), 'choosing an occasion does not work'); await p.fill('#place', 'Vastrapur'); await p.fill('#name', 'Test Person')
    const [pop] = await Promise.all([c.waitForEvent('page'), p.tap('.enquiry .button')]); await pop.waitForURL('**wa.me**'); ok(/For: Corporate event/.test(new URL(pop.url()).searchParams.get('text')), 'dropdown choice missing from the message'); await pop.close(); await p.bringToFront()
    ok(await p.getAttribute('.credit a', 'href') === 'https://www.actoelevate.com', 'credit link'); await p.goto(`${U}/services/pre-wedding`)
    await p.evaluate(() => scrollTo(0, 1200)); ok(await bar(true), 'action bar hidden'); ok(/for=pre-wedding/.test(await p.getAttribute('.actionbar a', 'href')), 'action bar forgets the service')
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); ok(await bar(false), 'action bar covers the footer')
  }
  await Promise.all([film(), photos(), form()]); await Promise.all([small(), phone(), hero(), share()]); await Promise.all([story(), home()]); await slide()
}
if (part === 'fallback') {
  const noJs = async () => { const c = await b.newContext({ javaScriptEnabled: false }), p = await c.newPage(); for (const r of routes.slice(0, -1)) { await p.goto(U + r); ok((await p.innerText('main')).length > 80, `${r} empty without JavaScript`) } }
  const still = async () => {
    const c = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }), p = await c.newPage(); watch(p, 'reduced motion'); const got = []; p.on('request', (r) => got.push(r.url()))
    await p.goto(U); for (let y = 0; y < 7000; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(80) }
    ok(!got.some((u) => /\.mp4/.test(u)), 'reduced motion still loads films')
    await p.locator('.film-card').first().click(); await p.waitForSelector('.player[open]'); ok(await p.evaluate(() => document.querySelector('.player video').paused), 'player starts by itself under reduced motion')
  }
  const links = async () => {
    const p = await b.newPage(), seen = new Set()
    for (const r of routes.slice(0, -1)) { await p.goto(U + r); for (const h of await p.$$eval('a[href^="/"]', (a) => a.map((x) => x.getAttribute('href')))) seen.add(h) }
    for (const h of seen) { const f = `dist${h.split(/[?#]/)[0].replace(/\/$/, '')}/index.html`; ok(fs.existsSync(f), `link to missing page ${h}`); const id = h.split('#')[1]; if (id) ok(fs.readFileSync(f, 'utf8').includes(`id="${id}"`), `link to missing place ${h}`) }
  }
  const opening = async () => { // the first screen always holds the headline and the enquiry button
    const p = await b.newPage()
    for (const [w, h] of [[360, 640], [375, 667], [390, 664], [412, 915], [844, 390], [768, 1024], [1024, 768], [1366, 657], [1440, 900], [1920, 940]]) {
      await p.setViewportSize({ width: w, height: h }); await p.goto(U)
      const m = await p.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(), h = r('.hero h1'), t = r('.hero-toggle'), a = r('.hero .actions a:last-child'), l = r('.hero .lede'); return { foot: innerHeight - r('.hero .button').bottom, clear: h.top - r('.header').bottom, gap: l.top - h.bottom, apart: t.bottom <= h.top || t.left > Math.max(a.right, h.right * 0) } })
      ok((m.foot >= 0 || h < 500) && (m.clear >= 0 || h < 500) && m.gap >= 8 && m.apart, `opening at ${w}x${h}: ${JSON.stringify(m)}`)
    }
  }
  await Promise.all([noJs(), still(), links(), opening()])
}
await b.close()
console.log(`${part}: ${pass} passed, ${fails.length} failed`); [...new Set(fails)].slice(0, 25).forEach((f) => console.log('  -', f.slice(0, 400)))
process.exit(fails.length ? 1 : 0)
