// npm run hero   cuts the silent black and white film behind the homepage headline, from the client's full-size originals.
// hero.mp4 is for wide screens, hero-phone.mp4 is a separate upright cut: each shot is framed again around the people.
// Needs ffmpeg: on PATH, or point FFMPEG at it. Originals are never modified.
import { spawn } from 'node:child_process'
const FF = process.env.FFMPEG || 'ffmpeg', DIR = 'assets-src/originals/videos'
const VM = 'VM_PRE_WED.mp4', GD = 'god_dhana_final.mp4'
// [file, start, length, where the people are from left (0) to right (1), gamma, speed]
// gamma below 1 darkens a bright scene so white lettering stays readable. Half speed stays smooth: the originals run at 50 frames a second.
const shots = [
  [VM, 38.0, 1.7, .52, .8, 1],
  [GD, 40.75, 2.2, .66, .7, 1],
  [VM, 129.56, 1.15, .55, .5, .5],
  [VM, 151.95, 1.85, .54, 1.05, 1],
  [VM, 122.2, 1.35, .82, .5, .5],
  [GD, 115.45, .95, .5, .65, .5],
  [VM, 133.55, 1.6, .47, .95, 1],
  [GD, 31.1, 3, .8, 1, 1],
]
const run = (args) => new Promise((ok, no) => { const p = spawn(FF, ['-v', 'error', '-y', ...args], { stdio: 'inherit' }); p.on('error', no); p.on('close', (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok())) })
const cut = (w, h, out, crf, max) => {
  const parts = shots.map(([f, , , x, g, speed], i) => `[${i}:v]${[
    f === GD && 'crop=iw*.88:ih*.88:0:0', // leaves out the watermark in the corner
    `crop=min(iw\\,ih*${w}/${h}):ih:(iw-ow)*${x}:0`, `scale=${w}:${h}:flags=lanczos`, 'setsar=1', `setpts=PTS/${speed}`, 'fps=25', 'hue=s=0', `eq=gamma=${g}:contrast=1.08`, 'format=yuv420p',
  ].filter(Boolean).join(',')}[v${i}]`)
  return run([...shots.flatMap(([f, at, len]) => ['-ss', at, '-t', len, '-i', `${DIR}/${f}`]), '-filter_complex', `${parts.join(';')};${shots.map((_, i) => `[v${i}]`).join('')}concat=n=${shots.length}:v=1[v]`,
    '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', crf, '-maxrate', `${max}k`, '-bufsize', `${max * 2}k`, '-g', 50, '-movflags', '+faststart', '-threads', 3, out].map(String))
}
await Promise.all([cut(1920, 1080, 'public/films/hero.mp4', 26, 2600), cut(608, 1080, 'public/films/hero-phone.mp4', 28, 800)])
