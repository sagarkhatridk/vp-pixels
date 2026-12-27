// npm run preview: serves dist the way GitHub Pages does (folder redirects, gzip, byte ranges, 404.html), on port 4181.
import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import zlib from 'node:zlib'
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' }
const root = path.resolve('dist'), port = +(process.env.PORT || 4181)
http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x'); let f = path.join(root, decodeURIComponent(u.pathname)), code = 200
  if (!f.startsWith(root)) { r.writeHead(403).end(); return }
  const st = await fs.stat(f).catch(() => null)
  if (st?.isDirectory()) { if (!u.pathname.endsWith('/')) { r.writeHead(301, { location: u.pathname + '/' + u.search }).end(); return } f = path.join(f, 'index.html') }
  let body = await fs.readFile(f).catch(() => null)
  if (!body) { code = 404; f = path.join(root, '404.html'); body = await fs.readFile(f) }
  const ext = path.extname(f), h = { 'content-type': types[ext] || 'application/octet-stream', 'cache-control': 'max-age=600' }
  if (/html|js|css|svg/.test(ext)) { body = zlib.gzipSync(body); h['content-encoding'] = 'gzip' }
  const m = ext === '.mp4' && /^bytes=(\d+)-(\d*)/.exec(q.headers.range || '') // browsers ask for films in pieces
  if (ext === '.mp4') h['accept-ranges'] = 'bytes'
  if (m) {
    const a = +m[1], b = Math.min(m[2] ? +m[2] : Infinity, body.length - 1)
    r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${body.length}`, 'content-length': b - a + 1 }).end(body.subarray(a, b + 1)); return
  }
  r.writeHead(code, h).end(body)
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`))
