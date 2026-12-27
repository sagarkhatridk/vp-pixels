// Writes real HTML for every route after `vite build`, so pages show content before any script runs.
import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { site } from '../src/data/site.js'

const { render, allRoutes, metaFor } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')))
const shell = await fs.readFile('dist/index.html', 'utf8')
const fonts = (await fs.readdir('dist/assets')).filter((f) => /^(archivo-latin-wdth)-normal/.test(f))
const base = shell.match(/src="([^"]*)assets\//)[1]
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const business = {
  '@context': 'https://schema.org', '@type': 'ProfessionalService', name: site.name, telephone: site.phone,
  address: { '@type': 'PostalAddress', addressLocality: site.city, addressRegion: 'Gujarat', addressCountry: 'IN' },
  sameAs: [site.instagram], ...(site.url ? { url: site.url } : {}),
}
function head(route) {
  const m = metaFor(route)
  return [
    ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="${base}assets/${f}" crossorigin />`),
    `<title>${esc(m.title)}</title>`,
    m.description && `<meta name="description" content="${esc(m.description)}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    m.description && `<meta property="og:description" content="${esc(m.description)}" />`,
    '<meta property="og:type" content="website" />',
    site.url && `<meta property="og:image" content="${site.url}/share.jpg" /><link rel="canonical" href="${site.url}${route}" />`,
    site.noindex && '<meta name="robots" content="noindex, nofollow" />',
    route === '/' && `<script type="application/ld+json">${JSON.stringify(business)}</script>`,
  ].filter(Boolean).join('\n    ')
}
for (const route of [...allRoutes, '/404']) {
  const html = shell.replace('<!--head-->', () => head(route)).replace('<!--app-->', () => render(route))
  const file = route === '/' ? 'dist/index.html' : route === '/404' ? 'dist/404.html' : `dist${route}/index.html`
  await fs.mkdir(path.dirname(file), { recursive: true })
  await fs.writeFile(file, html)
}
await fs.rm('dist-ssr', { recursive: true })
console.log(`${allRoutes.length + 1} pages written`)
