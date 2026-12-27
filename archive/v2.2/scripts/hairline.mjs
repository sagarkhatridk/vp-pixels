// npm run figure: joins the Hairline drawing engine (MIT, Lucas Marques) and our figure into one module for the site.
// The engine and the figure stay as the /hairline-create skill writes them, so the skill can still check and edit them.
import fs from 'node:fs'
const D = 'assets-src/hairline', read = (f) => fs.readFileSync(`${D}/${f}`, 'utf8')
fs.writeFileSync('src/gl/figure.generated.js', `/* Built by scripts/hairline.mjs. Engine: Hairline, (c) 2026 Lucas Marques, MIT licence. */
${read('kernel.js')}
let figure
const hairline = (f) => { figure = f }
{
${read('start-to-finish.js')}
}
export { HL, figure }
`)
