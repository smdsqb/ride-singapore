import { BufferAttribute, BufferGeometry, Group, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Sphere, Vector3, type Material } from 'three/webgpu'
import { Mesher, type V3 } from '../../core/mesh'
import { geometry } from '../../core/mats'
import { LAYER, type Ctx } from '../../core/types'
import { AT, CODE, COLLAR, LENS, PY, S0, S1, T, code, type Frame, stays, world } from './frame'
import { BARS, CARD, Lights, METAL, PLATE, TUBE, floorGlow, railCard, stay, structure } from './shade'
// Parts that Mesher cannot make: the stays (always there, in one draw) and the ripple rails, repeated lens by lens and drawn finer close by.
export const RIPPLES = [T.ripple[2], -T.ripple[2], T.ripple[1], -T.ripple[1], T.ripple[0], -T.ripple[0]], LENSES = 86, NEAR = 27
export class Live {
  readonly lights: Lights; readonly paint: Material; private f: Frame; private y0: number; readonly stays: Mesh; readonly far: InstancedMesh; readonly glow: Mesh; private night: { value: unknown }; near: InstancedMesh | null = null; private at = new Vector3(1e9, 0, 0); private m = new Matrix4()
  constructor(ctx: Ctx, f: Frame, y0: number) {
    this.f = f; this.y0 = y0; this.lights = new Lights(ctx); this.paint = structure(ctx, f, this.lights); const want = ctx.params.get('show'); if (want !== null) this.lights.set.x = +want
    this.stays = new Mesh(ribbons(f, y0), stay(ctx, this.lights, [AT[0], y0, AT[1]])); this.stays.name = 'cable-bridge stays'; this.stays.renderOrder = 1400; this.stays.userData.show = this.lights.set; // x: 0 to 5 fixes a light show, -1 lets them take turns
    this.stays.castShadow = true; this.stays.layers.enable(LAYER.SHADOW_NEAR); this.place(this.stays)
    const card = new PlaneGeometry(LENS, 1.56, 1, 1).translate(0, 0.78, 0); this.far = new InstancedMesh(card, railCard(ctx, f, this.lights, [AT[0], y0, AT[1]]), LENSES * 6); this.far.name = 'cable-bridge rails far'; this.far.renderOrder = 1500; this.far.boundingSphere = new Sphere(new Vector3(0, 30, 0), 225); this.place(this.far); this.sort(null)
    const at: number[] = [], uv: number[] = [], id: number[] = [], K = 44; for (const w of [1, -1]) for (let i = 0; i <= K; i++) { const s = S0 + (S1 - S0) * i / K, k = at.length / 3; for (const d of [0, 1.6]) { const p = world(f, s, w * (T.ripple[2] - d), 0.02); at.push(p[0] - AT[0], p[1] - y0, p[2] - AT[1]); uv.push(s, d) } if (i) id.push(k - 2, k - 1, k, k - 1, k + 1, k) }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(id); g.computeBoundingSphere(); this.glow = new Mesh(g, floorGlow(ctx, this.lights)); this.glow.name = 'cable-bridge floor glow'; this.place(this.glow); this.glow.receiveShadow = false; this.night = ctx.env.u.night; this.glow.visible = false
    ctx.scene.add(this.stays, this.far, this.glow)
  }
  private place(o: Mesh) { o.position.set(AT[0], this.y0, AT[1]); o.updateMatrix(); o.matrixAutoUpdate = false; o.receiveShadow = true }
  /** Paint of a landmark group that has just been added under this name. */
  dress(ctx: Ctx, name: string) { ctx.scene.getObjectByName(name)?.traverse(o => { const k = o as Mesh; if (k.isMesh && (k.material === ctx.mats.solid || k.material === ctx.mats.solidFar)) k.material = this.paint }) }
  detail(): Group {
    const g = new Group(), m = new Mesher(); lens(m); this.near = new InstancedMesh(geometry(m.out()[0]), this.paint, 140); this.near.name = 'cable-bridge rails'; this.near.castShadow = this.near.receiveShadow = true; this.near.frustumCulled = false; this.near.matrixAutoUpdate = false; this.near.count = 0; this.near.layers.enable(LAYER.SHADOW_NEAR); g.add(this.near); this.at.x = 1e9; return g
  }
  /** Deals the lenses out between the fine and the plain one; only when the rider has moved some metres. */
  update(p: { x: number; y: number; z: number }) { this.glow.visible = (this.night.value as number) > 0.05; if ((p.x - this.at.x) ** 2 + (p.z - this.at.z) ** 2 + (p.y - this.at.y) ** 2 < 16) return; this.at.set(p.x, p.y, p.z); this.sort(p) }
  private sort(p: { x: number; y: number; z: number } | null) {
    const f = this.f, m = this.m.elements; let n = 0, k = 0
    for (let r = 0; r < 6; r++) for (let i = 0; i < LENSES; i++) {
      const s = S0 + (i + 0.5) * LENS, t = RIPPLES[r], x = f.x + f.dx * s - f.dz * t, z = f.z + f.dz * s + f.dx * t, y = f.road(s), slope = (f.road(s + 2) - f.road(s - 2)) / 4, d = p ? Math.hypot(x - p.x, z - p.z, y - p.y) : 1e9; if (r > 1 && (d > 420 || r > 3 && PY.some(q => Math.abs(s - q) < 3))) continue // far away only the outer rails count; none passes through a pylon
      const q = i & 1 ? -1 : 1; m[0] = q * f.dx; m[1] = q * slope; m[2] = q * f.dz; m[4] = 0; m[5] = 1; m[6] = 0; m[8] = -q * f.dz; m[9] = 0; m[10] = q * f.dx; m[12] = x - AT[0]; m[13] = y - this.y0; m[14] = z - AT[1]
      const model = d < NEAR && this.near !== null && n < 140; if (model) this.near!.setMatrixAt(n++, this.m); if (!model || d > CARD[0] - 7) this.far.setMatrixAt(k++, this.m) // both while the card fades in; the eye may be 5 m behind the rider
    }
    this.far.count = k; this.far.instanceMatrix.needsUpdate = true; if (this.near) { this.near.count = n; this.near.instanceMatrix.needsUpdate = true }
  }
}
/** One lens of the ripple rail, crossing to crossing: two mirrored arcs, upright bars, half a thick rounded cap plate with its posts at each end. Origin on the road, x along, z across. */
export function lens(m: Mesher) {
  const H = LENS / 2, N = 10, arc = (x: number) => 0.6 * Math.cos(x * Math.PI / LENS), steel = { rough: 0.46, metal: METAL[0], age: 0.55 }
  /** Rings of points with their own normals, joined in a row: [x, y, z, nx, ny, nz]. */
  const tube = (rings: number[][][]) => { let prev: number[] = []; for (const r of rings) { const id = r.map((q, i) => m.v(q[0], q[1], q[2], q[3], q[4], q[5], i * 0.05, q[0])); if (prev.length) for (let i = 0; i < id.length; i++) { const j = (i + 1) % id.length; m.tri(prev[i], id[i], id[j]).tri(prev[i], id[j], prev[j]) } prev = id } }
  // the wave is a flat box, 0.18 m deep and 0.11 m high, with its upper edges rounded: kv_3277305_120, kv_3322917_164. Per corner: up, across, normal up, normal across
  const box = [[-0.055, 0.09, -0.18, 0.98], [0.035, 0.09, 0.1, 0.99], [0.055, 0.068, 0.96, 0.28], [0.055, -0.068, 0.96, -0.28], [0.035, -0.09, 0.1, -0.99], [-0.055, -0.09, -0.18, -0.98]]
  m.look({ ...steel, col: TUBE, glow: code(CODE.rail) }); for (const q of [1, -1]) tube(Array.from({ length: N + 1 }, (_, i) => { const x = -H + LENS * i / N, y = 0.85 + q * arc(x), sl = -q * 0.6 * Math.PI / LENS * Math.sin(x * Math.PI / LENS), l = Math.hypot(1, sl); return box.map(([e, z, n, c]) => [x - sl / l * e, y + e / l, z, -sl / l * n, n / l, c]) }))
  // 32 bars, four of them thicker: counted in the same two photographs
  for (let i = 0; i < 32; i++) { const o = Math.abs(i - 15.5), thick = o === 5.5 || o === 10.5, x = -H + (i + 0.5) * LENS / 32; m.look({ ...steel, metal: METAL[1], col: i % 5 === 1 ? 0x7a7770 : BARS, glow: code(CODE.bar) }); m.box(x, 0.03, 0, thick ? 0.06 : 0.024, 0.8 + arc(x), thick ? 0.06 : 0.034, 'tb') }
  const cap = [[0.215, 1.442, 0.99, -0.1], [0.215, 1.489, 0.97, 0.24], [0.198, 1.503, 0.2, 0.98], [-0.198, 1.503, -0.2, 0.98], [-0.215, 1.489, -0.97, 0.24], [-0.215, 1.442, -0.99, -0.1], [-0.2, 1.427, -0.1, -0.99], [0.2, 1.427, 0.1, -0.99]] // section of the plate: z, y, normal; a slab with its edges just broken
  for (const w of [1, -1]) { m.push().move(w * H, 0, 0); if (w < 0) m.turn(180) // plate runs towards -x from the crossing
    m.look({ ...steel, col: PLATE }); tube([[-1.76, 0.01, 0.5, -1.6], [-1.72, 0.3, 0.9, -1.2], [-1.52, 0.7, 1, -0.5], [-1.15, 1, 1, -0.05], [0.012, 1, 1, 0]].map(([x, kz, ky, nx]) => cap.map(([z, y, nz, ny]) => [x, 1.465 + (y - 1.465) * ky, z * kz, nx, ny, nz])))
    m.look({ ...steel, col: 0x6d6b66, glow: code(CODE.bar) }); m.box(-0.58, 0.8, 0, 0.13, 0.63, 0.07, 'tb'); m.box(-0.29, 1.27, 0, 0.62, 0.05, 0.05, 'ew'); m.box(-0.29, 1.0, 0, 0.62, 0.05, 0.05, 'ew'); if (w > 0) { m.look({ col: 0x6a6964, rough: 0.5, metal: 0.2, age: 0.5 }); m.box(0, 0.72, 0, 0.46, 0.68, 0.17, 't') } m.pop() }
}
const SEG = 6
/** All stays as ribbons: per corner the point on the axis, the direction, and (side, radius, metres along, number). */
function ribbons(f: Frame, y0: number) {
  const L = stays(), pos: number[] = [], dir: number[] = [], prm: number[] = [], cpos: number[] = [], idx: number[] = []
  for (const c of L) { const a = world(f, c.a[0], 0, 0), y = f.road(PY[c.pylon]), A = new Vector3(a[0] - AT[0], y + c.a[1] - y0, a[2] - AT[1]), b = world(f, c.b[0], 0, c.b[1]), B = new Vector3(b[0] - AT[0], b[1] - y0, b[2] - AT[1]), D = B.clone().sub(A), len = D.length(); D.divideScalar(len); const end = len - 1.95 / -D.y
    const rib = (d0: number, d1: number, r: number, n: number) => { for (let k = 0; k <= n; k++) { const d = d0 + (d1 - d0) * k / n; for (const s of [-1, 1]) { const o = pos.length / 3; pos.push(A.x + D.x * d, A.y + D.y * d, A.z + D.z * d); dir.push(D.x, D.y, D.z); prm.push(s, r, d, c.i); cpos.push(Math.abs(c.a[0] + (c.b[0] - c.a[0]) * d / len - PY[c.pylon]), c.a[1] + (c.b[1] - c.a[1]) * d / len, -f.dz, f.dx); if (k < n && s < 0) idx.push(o, o + 1, o + 3, o, o + 3, o + 2) } } }
    rib(COLLAR - 0.2, end, 0.11, SEG); rib(1.2, COLLAR, 0.158, 1); rib(COLLAR - 0.08, COLLAR + 0.06, 0.17, 1); rib(1.3, 1.46, 0.19, 1) }
  const g = new BufferGeometry(), put = (n: string, l: number[], k: number) => g.setAttribute(n, new BufferAttribute(new Float32Array(l), k)); put('position', pos, 3); put('normal', dir, 3); put('cdir', dir, 3); put('cprm', prm, 4); put('cpos', cpos, 4); g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox(); return g
}
