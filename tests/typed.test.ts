// Firefox refuses a shader with `smoothstep` or `mix` of bare numbers (src/core/typed.ts). Here such shaders are written as text, without a browser.
import { registerHooks } from 'node:module'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { typed, typedNumbers } from '../src/core/typed.ts'
registerHooks({ resolve: (s, c, next) => next(/^\.\.?\//.test(s) && !/\.\w+$/.test(s) && c.parentURL?.includes('/src/') ? s + '.ts' : s, c) })
;(globalThis as any).self ??= globalThis
test('only a call of nothing but numbers gets a type', () => {
  assert.equal(typed('smoothstep( 0.5, 1.0, 1.0 )', 'smoothstep'), 'smoothstep( f32( 0.5 ), 1.0, 1.0 )'); assert.equal(typed('vec3<f32>( mix( 1.0, 1e-7, 0.0 ) )', 'mix'), 'vec3<f32>( mix( f32( 1.0 ), 1e-7, 0.0 ) )')
  assert.equal(typed('smoothstep( ( 1.0 - 0.5 ), 1.0, max( 0.0, 1.0 ) )', 'smoothstep'), 'smoothstep( f32( ( 1.0 - 0.5 ) ), 1.0, max( 0.0, 1.0 ) )')
  for (const s of ['smoothstep( 8.0, 40.0, nodeVar3.y )', 'smoothstep( 0.2, 0.1, ( 1.0 - max( u, 0.0 ) ) )', 'mix( vec3<f32>( 1.0 ), vec3<f32>( 0.0 ), 0.5 )']) assert.equal(typed(s, s.slice(0, s.indexOf('('))), s)
})
test('matt surfaces under the light from around have no bare smoothstep any more', async () => {
  typedNumbers(); const T = await import('three/webgpu') as any, { vec3 } = await import('three/tsl') as any, { around } = await import('../src/core/around.ts'), { Env } = await import('../src/core/env.ts')
  const canvas = { width: 64, height: 64, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => null }, write = () => {
    const r = new T.WebGPURenderer({ canvas, antialias: true }), scene = new T.Scene(), sun = new T.DirectionalLight(0xffffff, 3), camera = new T.PerspectiveCamera(68, 1.6, 0.1, 7000); r._initialized = true; r.backend.renderer = r; r.backend.hasFeature = () => false; r.backend.compatibilityMode = false; r._bindings = { getSharedBindGroup: (g: any) => g }
    scene.add(sun); const env = new (Env as any)(scene, sun); around(scene, env, null); scene.environmentNode = vec3(0.5)
    const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)).setAttribute('normal', new T.BufferAttribute(new Float32Array(9), 3)), m = new T.MeshStandardNodeMaterial(); m.colorNode = vec3((T.TSL as any).smoothstep(110, 150, 0)); const mesh = new T.Mesh(g, m)
    const b = r.backend.createNodeBuilder(mesh, r), lights = r.lighting.getNode(scene, camera); lights.setLights([sun]); Object.assign(b, { scene, material: m, camera, lightsNode: lights, environmentNode: scene.environmentNode, fogNode: null, clippingContext: null }); b.context.material = m; b.build(); return b.vertexShader + b.fragmentShader as string
  }
  const s = write(); assert.match(s, /smoothstep\( f32\( 0\.5 \), 1\.0, 1\.0 \)/, 'the light from around on a matt surface'); assert.match(s, /smoothstep\( f32\( 110\.0 \), 150\.0, 0\.0 \)/)
  assert.doesNotMatch(s, /\b(smoothstep|mix)\( -?[\d.]+, -?[\d.]+, -?[\d.]+ \)/)
})
