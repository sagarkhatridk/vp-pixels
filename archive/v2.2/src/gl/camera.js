// The VP PIXEL'S camera, built entirely in code: no downloaded model, no licence, no other maker's branding.
// Seen from behind, the side a photographer sees. Units are roughly centimetres; the back faces +z.
import * as THREE from 'three'

const rand = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) >>> 0) / 4294967296

function canvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// Pebbled leatherette: overlapping soft bumps, tileable.
function leatherBump() {
  const r = rand(7)
  const t = canvasTexture(256, 256, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 1500; i++) {
      const x = r() * 256, y = r() * 256, s = 3.5 + r() * 4.5
      for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) {
        if (x + dx < -9 || x + dx > 265 || y + dy < -9 || y + dy > 265) continue
        const v = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, s)
        v.addColorStop(0, 'rgba(255,255,255,.55)'); v.addColorStop(0.7, 'rgba(160,160,160,.35)'); v.addColorStop(1, 'rgba(0,0,0,.35)')
        g.fillStyle = v; g.beginPath(); g.arc(x + dx, y + dy, s, 0, 7); g.fill()
      }
    }
  }, false)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

// A studio around the camera: large softboxes seen only as reflections.
function studioEnvironment(renderer) {
  const s = new THREE.Scene()
  const panel = (w, h, x, y, z, color, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m)
  }
  s.add(new THREE.Mesh(new THREE.SphereGeometry(60), new THREE.MeshBasicMaterial({ color: '#1c1c1f', side: THREE.BackSide })))
  panel(26, 9, 0, 26, 8, '#fff7ec', 7)       // overhead softbox
  panel(5, 26, -26, 4, 10, '#eef3ff', 5)     // tall strip, left
  panel(3, 22, 26, 2, 6, '#ffd9ab', 5)       // warm strip, right
  panel(12, 8, 12, 12, 26, '#ffffff', 0.8)   // front window for the glass
  panel(44, 16, 4, 20, 44, '#f4efe8', 0.95)  // broad front light, keeps the metal from going black head-on
  panel(30, 6, 0, -20, 10, '#8c8f96', 0.5)   // floor bounce
  const p = new THREE.PMREMGenerator(renderer)
  const env = p.fromScene(s, 0.012).texture
  p.dispose()
  return env
}

const roundedRect = (w, h, r, cx = 0, cy = 0) => {
  const s = new THREE.Shape(), x = cx - w / 2, y = cy - h / 2
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}
const hole = (shape, r) => { const p = new THREE.Path(); p.absarc(0, 0, r, 0, Math.PI * 2, true); shape.holes.push(p); return shape }
const extrude = (shape, depth, bevel, seg = 4, curve = 32) => new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: curve }).translate(0, 0, bevel)

// A ring with ribs cut into it, axis along z. Used for the focus ring and the dials.
function ribbed(rOuter, rInner, depth, ribs, cut, bevel = 0.05) {
  const s = new THREE.Shape(), step = (Math.PI * 2) / ribs
  for (let i = 0; i < ribs; i++) {
    const a = i * step
    for (const [f, r] of [[0, rOuter], [0.56, rOuter], [0.66, rOuter - cut], [0.9, rOuter - cut]]) {
      const x = Math.cos(a + f * step) * r, y = Math.sin(a + f * step) * r
      i || f ? s.lineTo(x, y) : s.moveTo(x, y)
    }
  }
  s.closePath()
  if (rInner) hole(s, rInner)
  return extrude(s, depth, bevel, 1, 48)
}

// Lathe around the lens axis from [radius, z] pairs.
const lathe = (pts, seg) => new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg).rotateX(Math.PI / 2)

// The display: its middle, its size, and how far it stands off the back.
export const DISPLAY = { x: -1.75, y: -0.45, z: 0.42, w: 9.6, h: 5.4 }
// The dial the visitor presses to change film.
export const DIAL = { x: 5.35, y: -1.25, z: 0.5, r: 1.28 }

export function createCamera(renderer, { light = false } = {}) {
  const seg = light ? 56 : 96
  const root = new THREE.Group()
  const env = studioEnvironment(renderer)
  const bump = leatherBump(); bump.repeat.set(0.42, 0.42)

  const std = (o) => new THREE.MeshStandardMaterial({ envMap: env, ...o })
  const silver = std({ color: '#c9c6c0', metalness: 1, roughness: 0.34 })
  const silverDark = std({ color: '#8b8986', metalness: 1, roughness: 0.42 })
  const black = std({ color: '#161617', metalness: 0.75, roughness: 0.42 })
  const satin = std({ color: '#0e0e0f', metalness: 0.35, roughness: 0.55 })
  const rubber = std({ color: '#131313', metalness: 0, roughness: 0.8 })
  const red = std({ color: '#d3162f', metalness: 0.1, roughness: 0.35 })
  const leather = std({ color: '#17171a', metalness: 0, roughness: 0.62, bumpMap: bump, bumpScale: 2.2 })
  const add = (geo, mat, parent = root, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m }

  // --- Body: a leather block between a silver base and a silver top with the viewfinder housing.
  const W = 14.4, H0 = -4.1, Y0 = 2.75, Y1 = 4.35
  add(extrude(roundedRect(W, Y0 - H0 + 0.5, 0.9, 0, (Y0 + H0) / 2), 3.4, 0.18), leather, root, 0, 0, -3.4)
  add(extrude(roundedRect(W + 0.1, 0.72, 0.32, 0, H0 - 0.05), 3.6, 0.12), silver, root, 0, 0, -3.5)
  const L = -W / 2 - 0.05, R = W / 2 + 0.05, B = 1.05
  const top = new THREE.Shape()
  top.moveTo(L, Y0); top.lineTo(R, Y0); top.lineTo(R, Y1 - B); top.quadraticCurveTo(R, Y1, R - B, Y1)
  top.lineTo(3.0, Y1); top.bezierCurveTo(2.55, Y1, 2.45, Y1 + 0.35, 2.1, Y1 + 0.95)
  top.quadraticCurveTo(1.85, Y1 + 1.42, 1.2, Y1 + 1.44); top.lineTo(-1.2, Y1 + 1.44)
  top.quadraticCurveTo(-1.85, Y1 + 1.42, -2.1, Y1 + 0.95); top.bezierCurveTo(-2.45, Y1 + 0.35, -2.55, Y1, -3.0, Y1)
  top.lineTo(L + B, Y1); top.quadraticCurveTo(L, Y1, L, Y1 - B); top.closePath()
  add(extrude(top, 3.6, 0.2, 5), silver, root, 0, 0, -3.5)

  // Eyepiece: rubber cup around dark glass.
  add(extrude(roundedRect(3.3, 1.72, 0.6, 0, 4.72), 0.55, 0.16, 5), rubber, root, 0, 0, 0.05)
  add(extrude(roundedRect(2.2, 1.0, 0.34, 0, 4.72), 0.1, 0.03), std({ color: '#050507', metalness: 0.2, roughness: 0.06, envMapIntensity: 1.6 }), root, 0, 0, 0.56)

  // --- Top controls, seen edge-on.
  const upright = (g) => g.rotateX(-Math.PI / 2)
  const knob = (r, h, x, z, mat, ribs) => {
    const g = new THREE.Group(); g.position.set(x, Y1, z); root.add(g)
    add(new THREE.CylinderGeometry(r * 1.08, r * 1.08, 0.12, 48), black, g, 0, 0.06, 0)
    add(upright(ribbed(r, 0, h, ribs, r * 0.05, 0.05)), mat, g, 0, 0.12, 0)
    add(new THREE.CylinderGeometry(r * 0.78, r * 0.78, 0.04, 40), silverDark, g, 0, h + 0.13, 0)
  }
  knob(1.0, 0.74, -5.1, -1.75, silver, 48); knob(0.84, 0.62, 4.2, -1.6, silver, 40)
  add(new THREE.CylinderGeometry(0.62, 0.66, 0.24, 40), silverDark, root, 6.0, Y1 + 0.12, -2.2)
  add(new THREE.CylinderGeometry(0.38, 0.4, 0.24, 36), silver, root, 6.0, Y1 + 0.32, -2.2)
  add(new THREE.BoxGeometry(1.9, 0.1, 1.8), black, root, 0, 5.84, -1.9)
  for (const x of [-0.86, 0.86]) add(new THREE.BoxGeometry(0.18, 0.26, 1.8), silverDark, root, x, 5.98, -1.9)
  for (const x of [L - 0.02, R + 0.02]) add(new THREE.TorusGeometry(0.27, 0.065, 10, 28).rotateY(Math.PI / 2), silver, root, x, 3.3, -1.6)
  // The lens, pointing away: only its flank shows when the camera is turned.
  add(new THREE.CylinderGeometry(3.4, 3.4, 5.5, seg).rotateX(Math.PI / 2), black, root, 0, -0.4, -6.2)

  // --- Display. The panel is a hole cut into the picture this scene draws, so the page's own film shows through.
  const D = DISPLAY
  add(extrude(roundedRect(D.w + 0.8, D.h + 0.8, 0.42, D.x, D.y), 0.42, 0.1, 5), satin, root, 0, 0, 0)
  const punch = new THREE.MeshBasicMaterial({ color: '#000', opacity: 0, blending: THREE.NoBlending })
  add(new THREE.PlaneGeometry(D.w, D.h), punch, root, D.x, D.y, D.z + 0.004)
  // A soft window reflection on the glass. Adds light without closing the hole.
  const sheen = canvasTexture(256, 144, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, w * 0.75, h); v.addColorStop(0, '#5a5a5a'); v.addColorStop(0.34, '#1b1b1b'); v.addColorStop(0.345, '#000'); v.addColorStop(1, '#000')
    g.fillStyle = v; g.fillRect(0, 0, w, h)
  })
  const glass = new THREE.MeshBasicMaterial({ map: sheen, transparent: true, depthWrite: false, opacity: 0.5, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })
  add(new THREE.PlaneGeometry(D.w, D.h), glass, root, D.x, D.y, D.z + 0.012)

  // --- Controls beside the display.
  const print = (w, h, px, draw, x, y, z, parent = root, color = '#e9e6df') => {
    const map = canvasTexture(px, Math.round((px * h) / w), (g, cw, ch) => { g.fillStyle = g.strokeStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, cw, ch) })
    return add(new THREE.PlaneGeometry(w, h), std({ map, transparent: true, roughness: 0.6, metalness: 0, depthWrite: false }), parent, x, y, z)
  }
  const dial = new THREE.Group(); dial.position.set(DIAL.x, DIAL.y, 0); root.add(dial)
  add(new THREE.CylinderGeometry(1.5, 1.56, 0.2, seg).rotateX(Math.PI / 2), satin, dial, 0, 0, 0.06)
  const wheel = new THREE.Group(); dial.add(wheel)
  add(ribbed(DIAL.r, 0.96, 0.4, 60, 0.05, 0.05), silver, wheel, 0, 0, 0.12)
  add(new THREE.CylinderGeometry(0.98, 0.98, 0.3, seg).rotateX(Math.PI / 2), black, dial, 0, 0, 0.26)
  const button = new THREE.Group(); dial.add(button)
  add(lathe([[0.5, 0.3], [0.5, 0.55], [0.42, 0.61], [0.001, 0.62]], seg), silver, button)
  print(1.9, 1.9, 256, (g, w) => { // arrows on the pad
    const t = (a) => { g.save(); g.translate(w / 2, w / 2); g.rotate(a); g.beginPath(); g.moveTo(w * 0.45, 0); g.lineTo(w * 0.36, -w * 0.05); g.lineTo(w * 0.36, w * 0.05); g.fill(); g.restore() }
    for (let i = 0; i < 4; i++) t((i * Math.PI) / 2)
  }, 0, 0, 0.415, dial)
  const cap = (x, y, r = 0.42, mat = black) => { add(new THREE.CylinderGeometry(r + 0.09, r + 0.09, 0.1, 40).rotateX(Math.PI / 2), silverDark, root, x, y, 0.03); add(lathe([[r, 0], [r, 0.2], [r * 0.8, 0.28], [0.001, 0.3]], 40), mat, root, x, y, 0) }
  cap(4.55, 1.75); cap(6.15, 1.75, 0.42, red); cap(4.55, -3.15, 0.3); cap(6.15, -3.15, 0.3)
  const label = (t, x, y) => print(1.3, 0.3, 256, (g, w, h) => { g.font = `700 ${h * 0.7}px "Archivo Variable", Arial, sans-serif`; g.fillText(t, w / 2, h * 0.55) }, x, y, 0.02)
  label('MENU', 4.55, 1.08); label('REC', 6.15, 1.08)
  const name = (g, w, h) => { g.font = `700 ${h * 0.62}px "Archivo Variable", Arial, sans-serif`; if ('letterSpacing' in g) g.letterSpacing = '9px'; if ('fontStretch' in g) g.fontStretch = 'expanded'; g.fillText('VP PIXEL’S', w / 2 + 4, h * 0.54) }
  print(2.6, 0.5, 768, name, -5.05, 3.45, 0.105, root, '#17171a')

  // turn: how far the wheel has clicked round. press: 0 to 1, the button going in.
  const setDial = (turn, press) => { wheel.rotation.z = -turn; button.position.z = -0.16 * press }
  return { root, setDial, glass, envMap: env }
}
