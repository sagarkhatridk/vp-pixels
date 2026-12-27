// Draws the camera for the homepage and tells the page where its display is, so an ordinary <video> can sit exactly
// behind it. The camera is drawn as if inside a square frame of `size` px; that frame can be anywhere on the canvas
// without changing the picture, so it always matches the still image it replaces.
import * as THREE from 'three'
import { createCamera, DIAL, DISPLAY } from './camera.js'

const HALF = Math.tan(THREE.MathUtils.degToRad(13))
export const START = { rx: 0.1, ry: -0.4, dist: 35 }
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t) }

export function createStage(canvas, { light = false, preserve = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: preserve })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  const scene = new THREE.Scene(), view = new THREE.PerspectiveCamera(26, 1, 0.05, 200)
  const cam = createCamera(renderer, { light }); scene.add(cam.root)
  const key = new THREE.DirectionalLight('#fff1de', 1.7); key.position.set(-8, 12, 18); scene.add(key)
  let W = 1, H = 1
  const v = new THREE.Vector3(), { x: X, y: Y, z: Z, w, h } = DISPLAY

  // p: 0 the camera as it stands, 1 the display filling the window. frame: { x, y, size } in px.
  function render(p, frame, { x: sx = 0, y: sy = 0 } = {}, dial = { turn: 0, press: 0 }) {
    const a = ease(p / 0.62), b = ease((p - 0.08) / 0.82), calm = 1 - a
    // Distance at which the display just covers the window, whatever its shape.
    const end = frame.size / (2 * HALF * Math.max(H / h, W / w))
    const dist = Math.exp(mix(Math.log(START.dist), Math.log(end), b))
    cam.root.rotation.set((START.rx + sy * 0.1) * calm, (START.ry + sx * 0.2) * calm, 0)
    v.set(mix(-0.35, -X, a), -mix(0.75, Y, a), -Z).applyEuler(cam.root.rotation); cam.root.position.copy(v)
    cam.setDial(dial.turn, dial.press); cam.glass.opacity = 0.5 * (1 - b)
    view.position.set(0, 0, dist)
    const cx = mix(frame.x, W / 2, a), cy = mix(frame.y, H / 2, a), S = frame.size
    view.setViewOffset(S, S, S / 2 - cx, S / 2 - cy, W, H)
    view.updateMatrixWorld(); cam.root.updateMatrixWorld()
    renderer.render(scene, view)
    const at = (x, y, z) => { v.set(x, y, z); cam.root.localToWorld(v).project(view); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H] }
    return {
      corners: [at(X - w / 2, Y + h / 2, Z), at(X + w / 2, Y + h / 2, Z), at(X + w / 2, Y - h / 2, Z), at(X - w / 2, Y - h / 2, Z)],
      dial: at(DIAL.x, DIAL.y, DIAL.z), full: b >= 0.999,
    }
  }
  function resize(nw, nh, dpr) { W = nw; H = nh; renderer.setPixelRatio(Math.min(dpr, light ? 1.75 : 2)); renderer.setSize(W, H, false) }
  function dispose() {
    scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.bumpMap?.dispose(); o.material.dispose() } })
    cam.envMap.dispose(); renderer.dispose()
  }
  return { render, resize, dispose }
}
