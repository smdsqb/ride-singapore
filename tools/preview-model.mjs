#!/usr/bin/env node
// Renders GLB files from several angles into one PNG, with the same renderer the game uses (three.js WebGPU, AgX).
//   node tools/heavy.mjs gpu -- node tools/preview-model.mjs a.glb [b.glb ...] --out sheet.png
//     --views 4        how many of: front-left, rear-right, left side, front, rear, top   (default 4)
//     --size 480       width of one view in pixels
//     --node lod0      show only root nodes whose name matches this (regular expression)
//     --rot 90         turn the model about y first (degrees); --up z  source is z-up
//     --paint ffcc00   colour for the material called `paint`
//     --explode        list nodes and materials on stdout as well
//     --fit            ignore true size, make every model fill its cell (default); --true-scale shares one scale
//     --cam az,el,zoom one custom camera instead of the presets (repeatable)
//     --env dusk|day   lighting (default day)
// No server is started: every request is answered by page.route. The browser always closes.
import { chromium } from 'playwright'
import sharp from 'sharp'
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve, join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const argv = process.argv.slice(2), files = [], o = { out: 'preview.png', views: 4, size: 480, cam: [], env: 'day' }
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  if (!a.startsWith('--')) { files.push(a); continue }
  const k = a.slice(2)
  if (k === 'explode' || k === 'row' || k === 'fit' || k === 'true-scale' || k === 'webgl') o[k] = true
  else if (k === 'cam') o.cam.push(argv[++i].split(',').map(Number))
  else o[k] = argv[++i]
}
if (!files.length) { console.error('no input files'); process.exit(2) }
const W = +o.size, H = Math.round(W * 0.66)
// azimuth (0 = looking at the front from -z), elevation, zoom
const PRESET = [[-38, 14, 1.3], [142, 20, 1.3], [-90, 3, 1], [0, 4, 1.15], [180, 4, 1.15], [-60, 60, 1]]
const cams = o.cam.length ? o.cam : PRESET.slice(0, +o.views)
const html = `<!doctype html><style>body{margin:0;background:#888}</style><canvas id=c width=${W} height=${H}></canvas>
<script type="importmap">{"imports":{"three":"/three/build/three.webgpu.js","three/webgpu":"/three/build/three.webgpu.js","three/tsl":"/three/build/three.tsl.js","three/addons/":"/three/examples/jsm/"}}</script>
<script type="module">
import * as T from 'three/webgpu'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
const o = ${JSON.stringify({ node: o.node, rot: +(o.rot || 0), up: o.up, paint: o.paint, env: o.env, webgl: !!o.webgl })}
try {
  const r = new T.WebGPURenderer({ canvas: document.getElementById('c'), antialias: true, forceWebGL: o.webgl })
  r.setSize(${W}, ${H}, false); r.toneMapping = T.AgXToneMapping; r.toneMappingExposure = o.env === 'dusk' ? .8 : 1.15
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
  await r.init()
  const pm = new T.PMREMGenerator(r)
  // sky-like environment: bright dome above, warm ground below, so paint and glass read as they do outdoors
  const es = new T.Scene(), dome = new T.SphereGeometry(50, 32, 24), dc = new Float32Array(dome.attributes.position.count * 3)
  for (let i = 0; i < dc.length / 3; i++) { const y = dome.attributes.position.getY(i) / 50, c = new T.Color()
    if (y > 0) c.setRGB(.95, 1.0, 1.08).lerp(new T.Color(.28, .5, .95), Math.pow(y, .55)).multiplyScalar(1.25); else c.setRGB(.34, .31, .28).lerp(new T.Color(.2, .18, .16), -y)
    dc.set([c.r, c.g, c.b], i * 3) }
  dome.setAttribute('color', new T.BufferAttribute(dc, 3)); es.add(new T.Mesh(dome, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })))
  const box = (x, y, z, w, h, d, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); es.add(m) }
  box(-34, 5, -8, 8, 14, 30, 0x8a8078); box(34, 7, 6, 8, 18, 24, 0xa89c8c); box(0, 4, 36, 40, 10, 6, 0x6a7466); box(6, 4, -38, 30, 12, 6, 0x9a938a)
  const env = (await pm.fromScene(es, 0.01)).texture
  window.load = async (url, name) => {
    const s = new T.Scene(); s.background = new T.Color(o.env === 'dusk' ? 0x3a4252 : 0xb9c2cc); s.environment = env; s.environmentIntensity = o.env === 'dusk' ? .35 : .8
    const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder)
    const D = new DRACOLoader(); D.setDecoderPath('/three/examples/jsm/libs/draco/gltf/'); L.setDRACOLoader(D)
    const g = await L.loadAsync(url), root = new T.Group(); root.add(g.scene)
    if (o.up === 'z') g.scene.rotation.x = -Math.PI / 2
    root.rotation.y = o.rot * Math.PI / 180
    if (o.node) { const re = new RegExp(o.node); for (const c of [...g.scene.children]) if (!re.test(c.name)) g.scene.remove(c) }
    let tris = 0; const mats = new Map(), nodes = []
    g.scene.traverse(n => { if (n.isMesh || n.isSkinnedMesh) { n.castShadow = n.receiveShadow = true; n.frustumCulled = false
      const t = (n.geometry.index ? n.geometry.index.count : n.geometry.attributes.position.count) / 3; tris += t
      for (const m of [].concat(n.material)) { mats.set(m.name, (mats.get(m.name) || 0) + t); if (o.paint && /^paint/.test(m.name)) m.color.set('#' + o.paint) } }
      if (n.name && nodes.length < 400) nodes.push(n.name) })
    root.updateMatrixWorld(true)
    const b = new T.Box3().setFromObject(root, true), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3())
    s.add(root); const R = z.length() / 2
    const sun = new T.DirectionalLight(0xfff1dc, o.env === 'dusk' ? .4 : 3.4); sun.position.copy(c).add(new T.Vector3(-1.1, 1.7, -.9).multiplyScalar(R * 2)); sun.target.position.copy(c); s.add(sun, sun.target)
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -R * 1.2; sc.right = sc.top = R * 1.2; sc.near = .01; sc.far = R * 6; sun.shadow.normalBias = R * .004; sun.shadow.bias = -.0004; sun.shadow.radius = 2
    const fl = new T.Mesh(new T.CircleGeometry(R * 8, 64), new T.MeshStandardMaterial({ color: 0x77736e, roughness: .95 })); fl.rotation.x = -Math.PI / 2; fl.position.set(c.x, b.min.y - R * .001, c.z); fl.receiveShadow = true; s.add(fl)
    window.cur = { s, c, z, R, b }
    return { tris: Math.round(tris), size: z.toArray().map(v => +v.toFixed(3)), min: b.min.toArray().map(v => +v.toFixed(3)), mats: [...mats].map(([k, v]) => k + ':' + Math.round(v)), nodes }
  }
  window.view = async (az, el, zoom, scaleR) => {
    const { s, c, z } = window.cur, cam = new T.PerspectiveCamera(24, ${W / H}, .01, 1e5), a = az * Math.PI / 180, e = el * Math.PI / 180
    const d = new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e))
    const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), d).normalize(), up = new T.Vector3().crossVectors(d, right)
    const ext = v => Math.abs(v.x) * z.x / 2 + Math.abs(v.y) * z.y / 2 + Math.abs(v.z) * z.z / 2, t = Math.tan(12 * Math.PI / 180)
    const dist = scaleR ? scaleR : Math.max(ext(up) / t, ext(right) / t / ${W / H}) * 1.06 / zoom + ext(d) * .9
    cam.position.copy(c).addScaledVector(d, dist); cam.lookAt(c); cam.near = dist * .02; cam.far = dist * 20; cam.updateProjectionMatrix()
    await r.renderAsync(s, cam)
  }
  window.ok = r.backend.isWebGPUBackend ? 'webgpu' : 'webgl'
} catch (e) { window.ok = 'ERR ' + (e.stack || e) }
</script>`
const MIME = { js: 'text/javascript', wasm: 'application/wasm', glb: 'model/gltf-binary', html: 'text/html' }
const abs = files.map(f => resolve(f))
const br = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
let code = 0
try {
  const pg = await br.newPage({ viewport: { width: W, height: H } })
  pg.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text().slice(0, 300)) })
  pg.on('pageerror', e => console.error('[page]', String(e).slice(0, 300)))
  await pg.route('**/*', r => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname)
    if (p === '/') return r.fulfill({ contentType: 'text/html', body: html })
    const f = p.startsWith('/m/') ? abs[+p.slice(3).split('.')[0]] : p.startsWith('/three/') ? join(ROOT, 'node_modules', p) : null
    if (!f || !existsSync(f)) return r.fulfill({ status: 404, body: '' })
    return r.fulfill({ contentType: MIME[f.split('.').pop()] || 'application/octet-stream', body: readFileSync(f) })
  })
  await pg.goto('http://localhost/'  /* secure context, needed for WebGPU; nothing listens there, page.route answers */)
  await pg.waitForFunction(() => window.ok, null, { timeout: 30000 })
  const ok = await pg.evaluate(() => window.ok); if (ok.startsWith('ERR')) throw new Error(ok)
  const cells = [], pad = 20, RW = W, RH = H + pad, cols = cams.length, wrap = files.length > 1 && !o.row && cols <= 2 ? Math.max(1, Math.floor(1920 / (cols * W))) : 1, per = files.length === 1 && !o.row ? Math.min(3, cols) : cols
  for (let i = 0; i < files.length; i++) {
    const cx = (i % wrap) * cols * RW, cy = Math.floor(i / wrap) * RH; let info
    try { info = await pg.evaluate(([u, n]) => window.load(u, n), [`/m/${i}.glb`, files[i]]) }
    catch (e) { console.error(files[i], 'FAILED', String(e).slice(0, 200)); code = 1; continue }
    const label = `${basename(files[i]) === 'model.glb' ? basename(dirname(abs[i])) : basename(files[i])}  ${info.tris} tris  ${info.size.join(' x ')}`
    console.log(label, o.explode ? '\n  min ' + info.min + '\n  mats ' + info.mats.join(' ') + '\n  nodes ' + info.nodes.join(' ') : '')
    for (let v = 0; v < cols; v++) {
      await pg.evaluate(([a, e, z]) => window.view(a, e, z), cams[v])
      cells.push({ input: await pg.locator('#c').screenshot({ type: 'png' }), left: cx + (v % per) * RW, top: cy + pad + Math.floor(v / per) * H })
    }
    const esc = label.replace(/[<&>]/g, '')
    cells.push({ input: Buffer.from(`<svg width="${per * RW}" height="${pad}"><rect width="100%" height="100%" fill="#222"/><text x="6" y="14" font-family="Menlo" font-size="12" fill="#fff">${esc}</text></svg>`), left: cx, top: cy })
  }
  mkdirSync(dirname(resolve(o.out)), { recursive: true })
  await sharp({ create: { width: wrap * per * RW, height: Math.ceil(files.length / wrap) * RH + (Math.ceil(cols / per) - 1) * H, channels: 3, background: '#333' } }).composite(cells).png().toFile(o.out)
  console.log(ok, '->', o.out)
} catch (e) { console.error(String(e.stack || e).slice(0, 800)); code = 1 } finally { await br.close() }
process.exit(code)
