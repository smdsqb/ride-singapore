// Builds the shaders of the plants as text (WGSL), on the CPU alone: no browser, no device. Finds mistakes in the node graph before a picture is taken, and shows whether a trial flag leaves the default untouched.
//   node tests/veg-wgsl.mjs [flags, e.g. paint] [another material.ts to compare with] [folder to write the shaders to]
import { registerHooks } from 'node:module'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const [flags = '', other = '', out = ''] = process.argv.slice(2), HERE = pathToFileURL(resolve('src/veg/material.ts')).href, OTHER = other ? pathToFileURL(resolve(other)).href : ''
registerHooks({ resolve: (s, c, next) => { const from = c.parentURL === OTHER ? HERE : c.parentURL; if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s) && from) { const u = new URL(s + '.ts', from); if (existsSync(fileURLToPath(u))) return next(u.href, c) } return next(s, { ...c, parentURL: from }) } })
globalThis.self ??= globalThis
const T = await import('three/webgpu'), { Env } = await import('../src/core/env.ts'), meta = JSON.parse(readFileSync('public/assets/veg/veg.json', 'utf8'))
const canvas = { width: 64, height: 64, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => null }
async function build(url, trial) {
  const { vegMaterials } = await import(url), r = new T.WebGPURenderer({ canvas, antialias: true }); r._initialized = true; r.backend.renderer = r; r.backend.hasFeature = () => false; r.backend.compatibilityMode = false; r._bindings = { getSharedBindGroup: g => g }
  const scene = new T.Scene(), sun = new T.DirectionalLight(0xffffff, 3), camera = new T.PerspectiveCamera(68, 1.6, 0.1, 7000); scene.add(sun, new T.HemisphereLight(0xffffff, 0x444444, 1))
  const env = new Env(scene, sun), px = n => new Uint8Array(n), d = { meta, col: px(4), dat: px(4), impCol: px(4), impDat: px(4), verts: new Uint32Array(16), texW: 4, texH: 1 }
  const m = vegMaterials(d, env, new Float32Array(16), 4, true, true, trial), res = {}
  for (const [name, mat, stride] of [['near', m.leaves, 'chunk'], ['far', m.far, 'far'], ['grass', m.grass, 'grass'], ['shadow', m.leavesShadow, 'chunk'], ['far shadow', m.farShadow, 'far']]) {
    const g = new T.InstancedBufferGeometry(); void stride
    const want = new Set(); mat.traverse?.(() => {}); const seen = new Set(), walk = n => { if (!n || typeof n !== 'object' || seen.has(n)) return; seen.add(n); if (n._attributeName) want.add(n); for (const c of n.getChildren?.() ?? []) walk(c) }
    for (const k in mat) if (mat[k]?.isNode) walk(mat[k]); for (const a of ['cA', 'cB', 'gA', 'gB', 'gC', 'iA', 'iB', 'plant', 'q']) want.add({ _attributeName: a, nodeType: 'vec4' })
    for (const a of want) g.setAttribute(a._attributeName, new T.InstancedBufferAttribute(new Float32Array(16), { float: 1, vec2: 2, vec3: 3, vec4: 4 }[a.nodeType] ?? 4)); g.setAttribute('position', g.getAttribute('position') ?? new T.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2])
    const mesh = new T.Mesh(g, mat), b = r.backend.createNodeBuilder(mesh, r), lights = r.lighting.getNode(scene, camera); lights.setLights(scene.children.filter(o => o.isLight)); Object.assign(b, { scene, material: mat, camera, lightsNode: lights, environmentNode: null, fogNode: null, clippingContext: null }); b.context.material = mat; b.build(); res[name] = { v: b.vertexShader, f: b.fragmentShader }
  }
  return res
}
const errs = []; for (const k of ['error', 'warn']) { const f = console[k]; console[k] = (...a) => { errs.push(a.map(String).join(' ').slice(0, 300)); void f } }
const inter = s => Math.max(-1, ...[...s.matchAll(/@location\( ?(\d+) ?\)/g)].map(m => +m[1])) + 1, a = await build(HERE, new Set(flags.split(','))), b = await build(OTHER || HERE, new Set())
for (const k in a) { const same = a[k].v === b[k].v && a[k].f === b[k].f; console.log(`${k.padEnd(11)} vertex ${a[k].v.length} (${b[k].v.length}) letters, fragment ${a[k].f.length} (${b[k].f.length}), ${same ? 'the same as' : 'differs from'} ${other || 'without flags'}; varyings ${inter(a[k].f.slice(0, a[k].f.indexOf('->')))}`); if (out) for (const [n, r] of [['', a], ['other-', b]]) { writeFileSync(`${out}/${n}${k.replace(' ', '-')}.vert.wgsl`, r[k].v); writeFileSync(`${out}/${n}${k.replace(' ', '-')}.frag.wgsl`, r[k].f) } }
console.log(errs.length ? [...new Set(errs)].slice(0, 12).join('\n') : 'no warnings')
