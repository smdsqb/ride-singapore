// A test street for judging light, loaded only with ?stage=1: asphalt, walls, posts, trees of cards, a flyover, spheres of
// known materials (18% grey, white, chrome, gloss) and towers from 300 m to 5 km. Not part of the game.
import { BoxGeometry, BufferAttribute, CylinderGeometry, DoubleSide, InstancedMesh, Matrix4, Mesh, MeshStandardNodeMaterial, PlaneGeometry, SphereGeometry, type Object3D } from 'three/webgpu'
import { fract, positionWorld, sin, dot, vec2, vec3, floor, mix, smoothstep, uv, float } from 'three/tsl'
import { LAYER, type Ctx } from '../core/types'
export function stage(ctx: Ctx) {
  const p = ctx.player, x0 = p.x, z0 = p.z, y0 = ctx.ground.base(x0, z0) + 0.02, S = ctx.scene
  const mat = (c: number, rough = 0.85, metal = 0) => { const m = new MeshStandardNodeMaterial(); m.color.set(c); m.roughness = rough; m.metalness = metal; return m }
  const add = (m: Mesh, x: number, y: number, z: number, far = true) => { m.position.set(x0 + x, y0 + y, z0 + z); m.castShadow = m.receiveShadow = true; m.layers.enable(LAYER.SHADOW_NEAR); if (far) m.layers.enable(LAYER.SHADOW_FAR); S.add(m); m.updateMatrixWorld(true); return m }
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, m: any) => add(new Mesh(new BoxGeometry(w, h, d), m), x, y + h / 2, z)
  const g = mat(0xffffff, 0.92), n = (s: number) => fract((sin as any)((dot as any)(floor((positionWorld as any).xz.mul(s)), vec2(127.1, 311.7))).mul(43758.5453)) as any, X: any = (positionWorld as any).x.sub(x0).abs()
  g.colorNode = (mix as any)((mix as any)(vec3(0.105, 0.103, 0.10), vec3(0.23, 0.17, 0.115), (smoothstep as any)(7, 7.2, X)), vec3(0.62), (smoothstep as any)(0.08, 0.06, X.sub(3.5).abs()).mul((fract as any)((positionWorld as any).z.div(6)).step(0.5))).mul(n(40).mul(0.12).add(n(3).mul(0.08)).add(0.9))
  const gr = add(new Mesh(new PlaneGeometry(14000, 14000), g), 0, 0, 0); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; gr.updateMatrixWorld(true)
  const wall = mat(0xd9cdb6), pale = mat(0xe9e6df), brick = mat(0xa9573c), grey = mat(0x9b9a96), conc = mat(0xb4afa5)
  box(14, 13, 18, -19, 0, -22, wall); box(14, 22, 16, -19, 0, -42, brick); box(12, 9, 14, 18, 0, -18, pale); box(16, 30, 20, 20, 0, -44, grey); box(0.25, 2.4, 30, 10.5, 0, -2, pale)
  for (let i = 0; i < 9; i++) { box(0.16, 7, 0.16, -8.2, 0, 12 - i * 11, conc); box(1.6, 0.1, 0.3, -7.5, 6.9, 12 - i * 11, conc) }
  // Flyover crossing the road 45 m ahead, 7 m up.
  box(120, 1.4, 16, 0, 7, -62, conc); for (const x of [-30, -11, 11, 30]) box(1.8, 7, 2.4, x, 0, -62, conc)
  const M = [mat(0x777777, 1), mat(0xf2f2f2, 0.9), mat(0xffffff, 0.04, 1), mat(0x8a1512, 0.15), mat(0x20262c, 0.08), mat(0xc9a227, 0.35, 1)]
  M.forEach((m, i) => add(new Mesh(new SphereGeometry(0.45, 48, 32), m), -2.6 + i * 1.05, 0.45, -5.2, false)); box(0.6, 1.72, 0.35, 2.9, 0, -8, mat(0x3b5fa8)); box(1.75, 1.45, 4.2, -5.2, 0, -14, mat(0xe8e8e8, 0.25)); box(1.4, 1.7, 2.6, 4.6, 0, -19, mat(0xe0b400, 0.5))
  // Leaf cards: soft shade under a tree.
  const leaf = mat(0x4d7026, 0.7); leaf.side = DoubleSide; const uvn = uv() as any; leaf.opacityNode = float(0.5).sub(uvn.sub(0.5).length()).mul(4); leaf.alphaTest = 0.5
  for (const [tx, tz] of [[-10.5, -6], [9.2, -30], [-10, -33]]) { add(new Mesh(new CylinderGeometry(0.12, 0.2, 3.4, 8), mat(0x6d5a45)), tx, 1.7, tz); const im = new InstancedMesh(new PlaneGeometry(0.34, 0.26), leaf, 2600), m = new Matrix4(), e = new Mesh(); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647
    for (let i = 0; i < 2600; i++) { const a = r() * 6.28, b = Math.acos(r() * 2 - 1), q = 2.5 * Math.cbrt(r()); e.position.set(Math.sin(b) * Math.cos(a) * q, 4.9 + Math.cos(b) * q * 0.72, Math.sin(b) * Math.sin(a) * q); e.rotation.set(r() * 6, r() * 6, r() * 6); e.updateMatrix(); im.setMatrixAt(i, m.copy(e.matrix)) } im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; add(im as unknown as Mesh, tx, 0, tz) }
  const tower = [mat(0xb9c2c8, 0.3), mat(0xcfc6b4), mat(0x8fa0ab, 0.2), mat(0xe2ddd2)]; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647
  for (let i = 0; i < 150; i++) { const d = 280 + 4900 * (i / 150) ** 1.3, a = (r() - 0.5) * 5.4 - Math.PI / 2, h = 30 + 130 * r() * r() * (d > 900 ? 1.3 : 0.6); box(24 + 22 * r(), h, 22 + 18 * r(), Math.cos(a) * d, 0, Math.sin(a) * d, tower[i % 4]) }
  void (null as unknown as Object3D); void BufferAttribute
}
