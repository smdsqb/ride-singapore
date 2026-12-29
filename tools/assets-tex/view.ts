// Test bench for the shipped arrays: loads them through TexArrays as the game does and draws every layer on a lit square.
// ?set=solid|leaf|decal  &gl=1 for the WebGL2 fallback  &phone=1  &tile=2  Driven by view.mjs.
import { AgXToneMapping, Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardNodeMaterial, OrthographicCamera, PlaneGeometry, Scene, WebGPURenderer } from 'three/webgpu'
import { int, normalize, texture, transformNormalToView, uv, vec2, vec3, vec4 } from 'three/tsl'
import { SOLIDS, TEX_SETS, TexArrays } from '../../src/core/texindex'
const q = new URLSearchParams(location.search), kind = (q.get('set') ?? 'solid') as 'solid' | 'leaf' | 'decal', set = TEX_SETS[kind], tile = +(q.get('tile') ?? (kind === 'solid' ? 2 : 1)), out: any = (globalThis as any).__view = { log: [] }
try {
  const r = new WebGPURenderer({ canvas: document.getElementById('c') as HTMLCanvasElement, forceWebGL: q.has('gl'), antialias: true }); await r.init(); r.toneMapping = AgXToneMapping; r.toneMappingExposure = 1.3
  const cols = Math.ceil(Math.sqrt(set.count * 1.5)), rows = Math.ceil(set.count / cols); r.setSize(cols * 200, rows * 200)
  const cam = new OrthographicCamera(0, cols, 0, -rows, 0, 10); cam.position.z = 5; const sc = new Scene(); sc.background = new Color(0x8fa6bf); const sun = new DirectionalLight(0xfff1dd, 3); sun.position.set(-1, 1, 1.2); sc.add(sun, new HemisphereLight(0xbcd0ff, 0x8a7a66, 1.2))
  const t0 = performance.now(), T = await TexArrays.open(r, set, p => '/' + p, q.has('phone')); out.first = performance.now() - t0
  for (let i = 0; i < set.count; i++) { const m = new MeshStandardNodeMaterial(), st = uv().mul(tile), a: any = texture(T.a, st).depth(int(i)), b: any = texture(T.b, st).depth(int(i)), n = vec2(b.rg.mul(2).sub(1)), s = SOLIDS[i]; m.colorNode = kind === 'solid' ? vec4(a.rgb.mul(vec3(...(s.mul as [number, number, number]))), 1) : a; m.roughnessNode = b.b; m.aoNode = b.a; m.normalNode = transformNormalToView(normalize(vec3(n, 0.0).add(vec3(0, 0, n.dot(n).oneMinus().max(0.01).sqrt())))); if (kind !== 'solid') { if (kind === 'leaf') m.alphaTest = 0.5; else m.transparent = true } const g = new PlaneGeometry(0.98, 0.98), o = new Mesh(g, m); o.position.set(i % cols + 0.5, -Math.floor(i / cols) - 0.5, 0); sc.add(o) }
  const wait = () => new Promise(f => requestAnimationFrame(f)); let worst = 0, frames = 0; const t1 = performance.now(); await r.compileAsync(sc, cam); out.compile = performance.now() - t1; const t2 = performance.now(); r.render(sc, cam); out.firstRender = performance.now() - t2; for (let i = 0; i < 5; i++) await wait(); out.times = []
  await T.ready; out.all = performance.now() - t0
  while (true) { const t = performance.now(), fin = T.pump(), t3 = performance.now(); r.render(sc, cam); out.times.push([Math.round(t3 - t), Math.round(performance.now() - t3)].join('+')); worst = Math.max(worst, performance.now() - t); frames++; await wait(); if (fin) break }
  for (let i = 0; i < 3; i++) { r.render(sc, cam); await wait() }
  out.pumpFrames = frames; out.worstFrameMs = worst; out.backend = (r.backend as any).isWebGPUBackend ? 'webgpu' : 'webgl2'; out.format = (T.a as any).format; out.formatB = (T.b as any).format; out.memory = (r.info as any).memory; out.ok = true
} catch (e) { out.error = String((e as Error).stack ?? e) }
document.documentElement.dataset.done = '1'
