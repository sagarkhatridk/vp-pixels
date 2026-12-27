// npm run share   makes public/share.jpg, the picture shown when a link is sent on WhatsApp. Needs npm run preview running.
import { chromium } from 'playwright'
const b = await chromium.launch({ channel: process.env.QA_CHANNEL || 'msedge' }), p = await b.newPage({ viewport: { width: 1200, height: 630 } })
await p.goto(process.env.QA_URL || 'http://127.0.0.1:4181')
await p.addStyleTag({ content: '.nav,.hero .actions,.hero-toggle{display:none!important}.hero-text h1{font-size:74px!important}.motion .hero-text>*{animation:none!important}' })
await p.waitForTimeout(300); await p.screenshot({ path: 'public/share.jpg', type: 'jpeg', quality: 86 }); await b.close()
