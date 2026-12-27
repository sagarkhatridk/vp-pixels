// A strip of 35 mm film wound into a tall coil. Frames nearest the viewer run as moving pictures; the rest are
// stills. The strip is bent on the graphics card: each frame is one mesh that only knows its place on the strip.
import * as THREE from 'three'

const FRAME = 3.44, HEIGHT = 2.62, RADIUS = 4.7, PITCH = 3.2
const TURN = FRAME / RADIUS, RISE = (PITCH * TURN) / (Math.PI * 2)

const vertex = `
  uniform float at; varying vec2 vUv; varying float vFace; varying vec3 vPos;
  void main() {
    vUv = uv;
    float s = at + position.x / ${FRAME.toFixed(3)};
    float a = s * ${TURN.toFixed(5)};
    vec3 p = vec3(sin(a) * ${RADIUS.toFixed(2)}, position.y - s * ${RISE.toFixed(5)}, cos(a) * ${RADIUS.toFixed(2)});
    vec3 n = normalize(normalMatrix * vec3(sin(a), 0.0, cos(a)));
    vec4 v = modelViewMatrix * vec4(p, 1.0);
    vFace = dot(n, normalize(-v.xyz)); vPos = v.xyz;
    gl_Position = projectionMatrix * v;
  }`
const fragment = `
  uniform sampler2D still; uniform sampler2D film; uniform sampler2D marks;
  uniform float moving; uniform float glow; uniform float zoom; varying vec2 vUv; varying float vFace; varying vec3 vPos;
  float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  // Video frames arrive as display colours; the stills are already converted by the graphics card.
  vec3 decode(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
  void main() {
    vec2 size = vec2(${FRAME.toFixed(3)}, ${HEIGHT.toFixed(3)});
    vec2 p = vUv * size;
    float edge = min(p.y, size.y - p.y);
    // Sprocket holes, eight to a frame
    float cell = size.x / 8.0;
    vec2 h = vec2(mod(p.x, cell) - cell * 0.5, edge - 0.17);
    float hole = box(h, vec2(0.105, 0.078), 0.03), aa = fwidth(hole);
    float keep = smoothstep(-aa, aa, hole);
    if (keep < 0.02) discard;
    // The picture
    vec2 q = (p - size * 0.5) / vec2(3.28, 1.845);
    float d = box(p - size * 0.5, vec2(1.64, 0.9225), 0.05), ad = fwidth(d), inside = 1.0 - smoothstep(-ad, ad, d);
    vec2 t = q * (1.0 - zoom * 0.06) + 0.5;
    vec3 pic = mix(texture2D(still, t).rgb, decode(texture2D(film, t).rgb), moving);
    vec3 base = vec3(0.055, 0.012, 0.012);
    float m = texture2D(marks, vec2(vUv.x, (p.y < size.y * 0.5 ? (p.y - 0.265) / 0.115 : 2.0))).a;
    base += vec3(0.95, 0.42, 0.16) * m * step(0.265, p.y) * step(p.y, 0.38) * 0.8;
    vec3 c = mix(base, pic, inside);
    if (gl_FrontFacing) {
      c *= mix(0.16, 1.0, glow);
      c += vec3(1.0, 0.86, 0.8) * pow(1.0 - clamp(vFace, 0.0, 1.0), 3.0) * 0.22;     // light catching the curve
    } else {
      c = mix(vec3(0.09, 0.012, 0.016), pic * vec3(0.5, 0.1, 0.1), inside * 0.75);     // the back, seen through red base
      c *= 0.75;
    }
    c *= smoothstep(-34.0, -9.0, vPos.z);
    gl_FragColor = vec4(c, keep);
    #include <colorspace_fragment>
  }`

function edgeMarks(n) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 34
  const g = c.getContext('2d')
  g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = '700 27px "Archivo Variable", Arial, sans-serif'
  g.fillText('VP PIXEL’S', 40, 18); g.fillText(String(n + 1), 520, 18); g.fillText('▸', 566, 18); g.fillText(`${n + 1}A`, 930, 18)
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4
  return t
}

// films: [{ still, clip }] as addresses. One or two <video> elements are shared by whichever frames are in front.
export function createReel(canvas, films, { light = false, videos = 2 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  const scene = new THREE.Scene(), view = new THREE.PerspectiveCamera(34, 1, 0.1, 80)
  const coil = new THREE.Group(); scene.add(coil)
  const N = films.length, AROUND = 11, loader = new THREE.TextureLoader()
  const geo = new THREE.PlaneGeometry(FRAME, HEIGHT, light ? 14 : 24, 1)
  const blank = new THREE.DataTexture(new Uint8Array([20, 8, 9, 255]), 1, 1); blank.needsUpdate = true
  const stills = films.map(() => blank), marks = films.map((_, i) => edgeMarks(i))
  const frames = []
  for (let k = -AROUND; k < N + AROUND; k++) {
    const i = ((k % N) + N) % N
    const mat = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, side: THREE.DoubleSide, transparent: true,
      uniforms: { at: { value: k }, still: { value: blank }, film: { value: blank }, marks: { value: marks[i] }, moving: { value: 0 }, glow: { value: 0 }, zoom: { value: 0 } } })
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; coil.add(m)
    frames.push({ k, i, m, u: mat.uniforms })
  }
  let onLoad = () => {}
  films.forEach((f, i) => loader.load(f.still, (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; stills[i] = t
    for (const x of frames) if (x.i === i) x.u.still.value = t
    onLoad()
  }))
  const players = Array.from({ length: videos }, () => {
    const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' })
    const t = new THREE.VideoTexture(v)
    return { v, t, i: -1 }
  })

  let W = 1, H = 1, tall = false
  function resize(w, h, dpr) {
    W = w; H = h; tall = h > w
    renderer.setPixelRatio(Math.min(dpr, light ? 1.6 : 2)); renderer.setSize(w, h, false)
    view.aspect = w / h
    // Far enough back for the front frame to fill the width on phones, and just over half of it on wide screens.
    const share = tall ? 0.94 : Math.min(0.56, 0.5 * (1.7 / Math.max(1.2, view.aspect)) + 0.06)
    view.position.set(0, 0, RADIUS + FRAME / share / (2 * Math.tan(THREE.MathUtils.degToRad(17)) * view.aspect))
    view.updateProjectionMatrix()
  }
  // Points the shared videos at the frames nearest the front.
  function cast(front, run) {
    const near = [Math.round(front), front > Math.round(front) ? Math.round(front) + 1 : Math.round(front) - 1].slice(0, videos).filter((i) => i >= 0 && i < N)
    for (const p of players) if (!run || !near.includes(p.i)) { if (p.i !== -1) { p.v.pause(); p.i = -1 } }
    if (!run) return
    for (const i of near) {
      if (players.some((p) => p.i === i)) continue
      const p = players.find((x) => x.i === -1); if (!p) break
      p.i = i; p.v.src = films[i].clip; p.v.play().catch(() => { p.i = -2 })
    }
  }
  const stop = () => players.forEach((p) => p.v.pause())
  const resume = () => players.forEach((p) => { if (p.i >= 0) p.v.play().catch(() => {}) })

  // front: which frame faces the viewer, with fractions in between. lean: how the pointer or speed tips the coil.
  function render(front, lean, hover) {
    coil.rotation.set(0, -front * TURN, 0)
    coil.position.set(0, front * RISE + (tall ? 0.5 : 0.24), 0)
    scene.rotation.set(0.05 + lean.y, lean.x, tall ? 0.05 : 0.12)
    let busy = false
    for (const f of frames) {
      const d = Math.abs(f.k - front)
      f.m.visible = d < AROUND
      const p = players.find((x) => x.i === f.i && x.v.readyState > 2 && !x.v.paused)
      if (p) { f.u.film.value = p.t; busy = true }
      f.u.moving.value = p ? 1 : 0
      f.u.glow.value = Math.max(0.3, 1 - Math.max(0, d - 0.35) * 0.62)
      const z = f.k === hover ? 1 : 0; f.u.zoom.value += (z - f.u.zoom.value) * 0.14
      if (Math.abs(z - f.u.zoom.value) > 0.01) busy = true
    }
    renderer.render(scene, view)
    return busy
  }
  // Which frame is under the pointer? The front of the coil is a cylinder, so a ray and some arithmetic will do.
  const ray = new THREE.Raycaster(), inv = new THREE.Matrix4(), o = new THREE.Vector3(), dir = new THREE.Vector3()
  function pick(x, y) {
    ray.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, view)
    inv.copy(coil.matrixWorld).invert(); o.copy(ray.ray.origin).applyMatrix4(inv); dir.copy(ray.ray.direction).transformDirection(inv)
    const A = dir.x ** 2 + dir.z ** 2, B = o.x * dir.x + o.z * dir.z, C = o.x ** 2 + o.z ** 2 - RADIUS ** 2, D = B * B - A * C
    if (D < 0) return null
    const t = (-B - Math.sqrt(D)) / A, py = o.y + dir.y * t, ang = Math.atan2(o.x + dir.x * t, o.z + dir.z * t)
    for (let n = -8; n < 9; n++) {
      const s = (ang + n * Math.PI * 2) / TURN
      if (Math.abs(py + s * RISE) < HEIGHT / 2) { const k = Math.round(s); return { k, i: ((k % N) + N) % N } }
    }
    return null
  }
  function dispose() {
    players.forEach((p) => { p.v.pause(); p.v.removeAttribute('src'); p.v.load(); p.t.dispose() })
    stills.forEach((t) => t.dispose()); marks.forEach((t) => t.dispose()); frames.forEach((f) => f.m.material.dispose()); geo.dispose(); renderer.dispose()
  }
  return { render, resize, cast, stop, resume, pick, dispose, set onLoad(f) { onLoad = f } }
}
