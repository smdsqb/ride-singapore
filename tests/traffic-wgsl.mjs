// Builds the shaders of the traffic as text (WGSL) on the CPU alone, no browser, no device: finds mistakes in the node graph before a picture is taken.
//   node tests/traffic-wgsl.mjs [another draw.ts to compare with] [folder to write the shaders to]
import { registerHooks } from 'node:module'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const [other = '', out = ''] = process.argv.slice(2), HERE = pathToFileURL(resolve('src/traffic/draw.ts')).href, OTHER = other ? pathToFileURL(resolve(other)).href : ''
registerHooks({ resolve: (s, c, next) => { const from = c.parentURL === OTHER ? HERE : c.parentURL; if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s) && from) { const u = new URL(s + '.ts', from); if (existsSync(fileURLToPath(u))) return next(u.href, c) } return next(s, { ...c, parentURL: from }) } })
globalThis.self ??= globalThis
const pen = new Proxy({ measureText: () => ({ width: 20 }) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true }); globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) }
const T = await import('three/webgpu'), { Env } = await import('../src/core/env.ts'), { MeshoptDecoder } = await import('meshoptimizer'), { loadLibrary } = await import('../src/traffic/library.ts')
const canvas = { width: 64, height: 64, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => null }, errs = []; for (const k of ['error', 'warn']) console[k] = (...a) => { errs.push(a.map(String).join(' ').slice(0, 300)) }
const get = { json: async p => JSON.parse(readFileSync('public/' + p, 'utf8')), bin: async p => { const b = readFileSync('public/' + p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) } }, lib = await loadLibrary(get, MeshoptDecoder)
async function build(url) {
  const { TrafficDraw } = await import(url), r = new T.WebGPURenderer({ canvas, antialias: true }); r._initialized = true; r.backend.renderer = r; r.backend.hasFeature = () => false; r.backend.compatibilityMode = false; r._bindings = { getSharedBindGroup: g => g }
  const scene = new T.Scene(), sun = new T.DirectionalLight(0xffffff, 3), camera = new T.PerspectiveCamera(68, 1.6, 0.1, 7000), env = new Env(scene, sun); scene.add(sun, new T.HemisphereLight(0xffffff, 0x444444, 1)); const d = new TrafficDraw({ scene, env, renderer: r }, lib, 40, null), res = {}
  for (const [name, mesh] of [['all', d.main], ['glass', d.glass], ['light', d.quads]]) { const b = r.backend.createNodeBuilder(mesh, r), lights = r.lighting.getNode(scene, camera); lights.setLights(scene.children.filter(o => o.isLight)); Object.assign(b, { scene, material: mesh.material, camera, lightsNode: lights, environmentNode: null, fogNode: null, clippingContext: null }); b.context.material = mesh.material; b.build(); res[name] = { v: b.vertexShader, f: b.fragmentShader } }
  return res
}
const a = await build(HERE), b = other ? await build(OTHER) : a, reads = s => (s.match(/textureLoad/g) ?? []).length
for (const k in a) { console.log(`${k.padEnd(6)} vertex ${a[k].v.length} (${b[k].v.length}) letters, ${reads(a[k].v)} (${reads(b[k].v)}) reads; fragment ${a[k].f.length} (${b[k].f.length}), ${reads(a[k].f)} (${reads(b[k].f)}) reads`); if (out) for (const [n, r] of [['', a], ['other-', b]]) { writeFileSync(`${out}/${n}${k}.vert.wgsl`, r[k].v); writeFileSync(`${out}/${n}${k}.frag.wgsl`, r[k].f) } }
console.log(errs.length ? [...new Set(errs)].slice(0, 12).join('\n') : 'no warnings', '\nboxes', lib.shapes.filter(s => s.box).map(s => `${s.id}: ${lib.shapes[s.box.shape].id} ${s.box.x} ${s.box.y} ${s.box.z}`).join(', '), 'missing', lib.missing.join(' ') || 'none')
