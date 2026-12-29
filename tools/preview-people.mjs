#!/usr/bin/env node
// Contact sheets of the packed people and animals, drawn with the reference shader (WebGPU, dual quaternions from the animation texture).
//   node tools/heavy.mjs gpu -- node tools/preview-people.mjs --out sheet.png [--set people|animals] [--ids a,b] [--clips walk,idle]
//   --set rider --clips idle,walk,ride_scooter: public/assets/people/rider.glb through three's own loader, with a 32 mm bar in each fist
//   --dist 3: a view from that many metres with a 50 degree lens, all ids side by side as in the street
//     [--phase .1] [--lod 0] [--yaw 30] [--size 260] [--pal 0] [--face 1] [--webgl 1] [--grid ids|clips|lods|pals]
// ids: one column for each person, one row for each clip. clips: one person per row, phases of a clip across. No server is started.
import { chromium } from 'playwright'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), o = { out: 'people.png', set: 'people', clips: 'walk', phase: 0.1, lod: 0, yaw: 30, size: 260, pal: 0, grid: 'ids' }
for (let i = 2; i < process.argv.length; i += 2) o[process.argv[i].slice(2)] = process.argv[i + 1]
const html = `<!doctype html><style>body{margin:0;background:#999}</style><canvas id=c></canvas>
<script type="importmap">{"imports":{"three":"/three/build/three.webgpu.js","three/webgpu":"/three/build/three.webgpu.js","three/tsl":"/three/build/three.tsl.js","three/addons/":"/three/examples/jsm/"}}</script>
<script type="module">
import * as T from 'three/webgpu'
import { load, person } from '/reader.js'
const o = ${JSON.stringify(o)}
try {
  if (o.set === 'rider') await rider(); else await sheet()
} catch (e) { document.title = 'fail ' + (e.stack || e) }
function light(s, w) { const sun = new T.DirectionalLight(0xfff1dd, 3.6); sun.position.set(-2.2, 3.4, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -w, right: w, top: 2.4, bottom: -2, near: .1, far: 14 }); sun.shadow.normalBias = .01; s.add(sun, new T.HemisphereLight(0xc4d8f0, 0x8a7a66, 1.5)) }
async function start(W, H) { const r = new T.WebGPURenderer({ canvas: document.getElementById('c'), antialias: true, forceWebGL: !!o.webgl }); r.setSize(W, H, false); r.toneMapping = T.AgXToneMapping; r.toneMappingExposure = 1.1; r.shadowMap.enabled = true; await r.init(); r.setClearColor(0x9aa3a8); r.autoClear = false; return r }
async function rider() {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'), g = await new GLTFLoader().loadAsync('/assets/people/rider.glb'), clips = o.clips.split(','), views = [30, 100, 200], cw = +o.size, ch = cw * 1.5, r = await start(cw * clips.length, ch * views.length), s = new T.Scene(), mix = new T.AnimationMixer(g.scene), info = {}
  light(s, 1.4); s.add(g.scene); g.scene.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = m.name !== 'visor'; m.frustumCulled = false; info[m.name] = [m.geometry.index.count / 3, Object.keys(m.geometry.attributes).join(' '), m.material.name] } })
  const bars = ['handL', 'handR'].map(n => { const h = g.scene.getObjectByName(n), u = h.userData, b = new T.Mesh(new T.CylinderGeometry(.016, .016, .14, 16), new T.MeshStandardNodeMaterial({ color: 0x222222 })); b.position.fromArray(u.grip); b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3().fromArray(u.gripAxis).normalize()); h.add(b); info[n] = u; return b })
  clips.forEach((c, i) => { r._nodes.nodeFrame.frameId++; /* bones are uploaded once a frame, and this draws them all in one */ mix.stopAllAction(); const a = mix.clipAction(T.AnimationClip.findByName(g.animations, c)); a.play(); mix.setTime(+o.phase * a.getClip().duration); bars.forEach(b => { b.visible = c.startsWith('ride') }); const seat = c.startsWith('ride'), hand = +o.face === 2, mid = o.face ? (seat ? .82 : 1.6) : seat ? .28 : .9
    views.forEach((y, k) => { const cam = new T.PerspectiveCamera(22, cw / ch, .05, 60), q = y * Math.PI / 180, d = o.face ? 1.3 : 5.2, at = new T.Vector3(0, mid, seat ? -.15 : 0); if (hand) { g.scene.updateMatrixWorld(true); bars[1].getWorldPosition(at) } cam.position.set(at.x - Math.sin(q) * d * -1, at.y + d * .12, at.z - Math.cos(q) * d); cam.lookAt(at); r.setViewport(i * cw, k * ch, cw, ch); r.setScissor(i * cw, k * ch, cw, ch); r.setScissorTest(true); r.render(s, cam) }) })
  document.title = 'done ' + JSON.stringify({ backend: r.backend.isWebGPUBackend ? 'webgpu' : 'webgl2', info, clips: g.animations.map(a => a.name + ' ' + a.duration.toFixed(2)) })
}
async function sheet() {
  const P = await load('/assets/people/', o.set), ids = o.ids ? o.ids.split(',') : P.js.meshes.map(m => m.id), clips = o.clips.split(','), cells = []
  const M = id => P.all.find(m => m.id === id), pal = (m, k) => P.js.palettes[m.palettes[(+o.pal + k) % Math.max(1, m.palettes.length)]]
  if (o.grid === 'ids') clips.forEach((c, r) => ids.forEach((id, k) => cells.push([r, k, id, c, +o.phase, +o.lod, r])))
  if (o.grid === 'clips') ids.forEach((id, i) => clips.forEach((c, r) => { for (let k = 0; k < 6; k++) cells.push([i * clips.length + r, k, id, c, k / 6, +o.lod, i]) }))
  if (o.grid === 'lods') clips.forEach((c, r) => ids.forEach((id, i) => { for (let k = 0; k < 4; k++) cells.push([r, i * 4 + k, id, c, +o.phase, k, 0]) }))
  if (o.grid === 'pals') ids.forEach((id, i) => { for (let k = 0; k < 6; k++) cells.push([i, k, id, clips[0], +o.phase, +o.lod, k]) })
  if (o.dist) {
    const r = await start(1500, 860), s = new T.Scene(), n = ids.length, floor = new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new T.MeshStandardNodeMaterial({ color: 0x9a948a, roughness: 1 })); light(s, 4); floor.receiveShadow = true; s.add(floor)
    ids.forEach((id, i) => { const m = M(id), me = person(P, m, +o.lod, pal(m, 0)); me.userData.pose(clips[i % clips.length], (+o.phase + i * .23) % 1); const g = new T.Group(); g.add(me); g.position.set((i - (n - 1) / 2) * .82, 0, (i % 2) * .5); g.rotation.y = (+o.yaw + i * 50 - 60) * Math.PI / 180; s.add(g) })
    const cam = new T.PerspectiveCamera(50, 1500 / 860, .05, 100); cam.position.set(0, 1.55, -o.dist); cam.lookAt(0, 1.0, 0); r.render(s, cam); document.title = 'done ' + JSON.stringify({ n, dist: o.dist }); return
  }
  const R = Math.max(...cells.map(c => c[0])) + 1, C = Math.max(...cells.map(c => c[1])) + 1, small = o.set === 'animals', W = +o.size * C, H = +o.size * (o.face ? 1 : small ? .8 : 1.75) * R, r = new T.WebGPURenderer({ canvas: document.getElementById('c'), antialias: true, forceWebGL: !!o.webgl })
  r.setSize(W, H, false); r.toneMapping = T.AgXToneMapping; r.toneMappingExposure = 1.1; r.shadowMap.enabled = true; await r.init(); r.setClearColor(0x9aa3a8); r.autoClear = false
  const s = new T.Scene(), sun = new T.DirectionalLight(0xfff1dd, 3.6); sun.position.set(-2.2, 3.4, -3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -1.4, right: 1.4, top: 2, bottom: -1.2, near: .1, far: 12 }); sun.shadow.normalBias = .01; s.add(sun, new T.HemisphereLight(0xcfe0f2, 0x8a7a66, 1.9))
  const floor = new T.Mesh(new T.CircleGeometry(3, 40).rotateX(-Math.PI / 2), new T.MeshStandardNodeMaterial({ color: 0x9a948a, roughness: 1 })); floor.receiveShadow = true; s.add(floor); const cw = W / C, ch = H / R, t0 = performance.now(); let tris = 0
  for (const [row, col, id, clip, ph, lod, pk] of cells) {
    const m = M(id), me = person(P, m, lod, pal(m, pk)), c = me.userData.pose(clip, ph), top = m.height, k = m.lods[Math.min(lod, m.lods.length - 1)].ni / 3; tris += k; s.add(me); const seat = c.origin === 'seat'; floor.position.y = seat ? -.62 : 0; floor.visible = !o.face
    const cam = new T.PerspectiveCamera(22, cw / ch, .05, 60), a = +o.yaw * Math.PI / 180, box = m.box, tall = small ? Math.max(box.size[1], box.size[2] * .85, box.size[0] * .6) : 1.95, mid = o.face ? top - .13 : small ? box.min[1] + box.size[1] / 2 : seat ? .28 : .9, d = (o.face ? .42 : tall * 1.12) / 2 / Math.tan(11 * Math.PI / 180)
    cam.position.set(Math.sin(a) * d * -1, mid + d * .10, -Math.cos(a) * d); cam.lookAt(0, mid, 0); r.setViewport(col * cw, row * ch, cw, ch); r.setScissor(col * cw, row * ch, cw, ch); r.setScissorTest(true); r.render(s, cam); s.remove(me)
  }
  document.title = 'done ' + JSON.stringify({ backend: r.backend.isWebGPUBackend ? 'webgpu' : 'webgl2', W, H, cells: cells.length, tris, ms: Math.round(performance.now() - t0) })
}
</script>`
const b = await chromium.launch({ channel: 'chromium', headless: true, args: ['--enable-unsafe-webgpu', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage({ viewport: { width: 1000, height: 800 } }), log = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') log.push(m.text().slice(0, 400)) }); p.on('pageerror', e => log.push(String(e).slice(0, 400)))
  await p.route('**/*', r => { const u = new URL(r.request().url()).pathname; if (u === '/') return r.fulfill({ contentType: 'text/html', body: html }); const f = u === '/reader.js' ? join(ROOT, 'tools/assets-people/preview/reader.js') : u.startsWith('/three/') ? join(ROOT, 'node_modules', u) : join(ROOT, 'public', u); return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: f.endsWith('js') ? 'text/javascript' : f.endsWith('json') ? 'application/json' : 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }) })
  await p.goto('http://localhost:1/'); await p.waitForFunction(() => /^(done|fail)/.test(document.title), null, { timeout: 90000 }); const t = await p.title(); console.log(t.slice(0, 900)); if (log.length) console.log([...new Set(log)].slice(0, 6).join('\n'))
  if (t.startsWith('done')) { await p.waitForTimeout(300); await p.locator('#c').screenshot({ path: o.out }) } else process.exitCode = 1
} finally { await b.close() }
