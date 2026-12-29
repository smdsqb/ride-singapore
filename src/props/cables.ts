// Hanging cables: one instanced ribbon, 10 spans each, always at least about a pixel wide (thinner ones fade instead of flickering).
import { BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, MeshBasicNodeMaterial } from 'three/webgpu'
import { Fn, attribute, cameraPosition, cross, float, length, max, mix, normalize, sin, uniform, varyingProperty, vec3 } from 'three/tsl'
import type { Ctx } from '../core/types'
const SEG = 10, W = 12, MAX = 3200, CELL = 64
interface Wire { d: Float32Array; x: number; z: number; r: number }
export class Cables {
  mesh: Mesh; n = 0; private arr = new Float32Array(MAX * W); private buf = new InstancedInterleavedBuffer(this.arr, W, 1); private g = new InstancedBufferGeometry(); private cells = new Map<number, Wire[]>(); private owners = new Map<string, Wire[]>(); private px = uniform(0.001); dirty = true
  constructor(ctx: Ctx) {
    const g = this.g, p = new Float32Array((SEG + 1) * 6), ix: number[] = []; for (let i = 0; i <= SEG; i++) { p.set([i / SEG, -1, 0, i / SEG, 1, 0], i * 6); if (i < SEG) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2) }
    this.buf.setUsage(DynamicDrawUsage); g.setIndex(ix); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('wP', new InterleavedBufferAttribute(this.buf, 4, 0)); g.setAttribute('wD', new InterleavedBufferAttribute(this.buf, 4, 4)); g.setAttribute('wS', new InterleavedBufferAttribute(this.buf, 4, 8)); g.instanceCount = 0
    const m = new MeshBasicNodeMaterial(), e = ctx.env.u, fade: any = varyingProperty('float', 'wFade'); m.name = 'props cables'; m.transparent = true; m.depthWrite = false; m.side = DoubleSide
    m.positionNode = Fn(() => {
      const P: any = attribute('wP', 'vec4'), D: any = attribute('wD', 'vec4'), S: any = attribute('wS', 'vec4'), q: any = attribute('position', 'vec3'), t = q.x, b = t.mul(t.oneMinus()).mul(4)
      const wd: any = e.wind, sway = sin((e.time as any).mul(S.y).add(S.x)).mul(0.5).add(0.35).mul(b).mul(P.w).mul(0.13), at: any = P.xyz.add(D.xyz.mul(t)).add(vec3(wd.x.mul(sway), P.w.mul(b).negate(), wd.y.mul(sway))).toVar()
      const T = normalize(D.xyz.add(vec3(0, P.w.mul(-4).mul(t.mul(-2).add(1)), 0))), V = (cameraPosition as any).sub(at), dist = length(V), half = max(D.w, dist.mul(this.px)); fade.assign(D.w.div(half)); return at.add(normalize((cross as any)(T, V)).mul(half).mul(q.y))
    })()
    m.colorNode = mix(vec3(0.022, 0.021, 0.02), vec3(0.004), e.night as any); m.opacityNode = (float as any)(fade).clamp(0, 1).mul(0.95)
    this.mesh = new Mesh(g as any, m); this.mesh.name = 'props cables'; this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.visible = false; this.mesh.renderOrder = 3; ctx.scene.add(this.mesh)
  }
  /** rows: [id, x, y, z, heading, length, seed, rise, cables in the bundle] */
  add(owner: string, rows: number[][]) {
    const l: Wire[] = []
    for (const r of rows) {
      const h = r[4] * Math.PI / 180, L = r[5], n = r[8] ?? 1, dx = Math.sin(h) * L, dz = -Math.cos(h) * L, fat = L > 90
      for (let i = 0; i < n; i++) {
        const u = Math.abs(Math.sin(r[6] * 12.9 + i * 78.2) * 43758.5) % 1, v = Math.abs(Math.sin(r[6] * 3.7 + i * 19.1) * 9631.7) % 1, sag = fat ? L * L / 9000 + 1 : n > 1 ? L * (0.012 + 0.03 * u) : L * 0.012 + 0.08, k = n > 1 ? 1 : 0
        const w: Wire = { d: new Float32Array([r[1], r[2] + (v - 0.5) * 0.28 * k, r[3], sag, dx, r[7] + (u - 0.5) * 0.3 * k, dz, n > 1 ? 0.007 + 0.011 * v * v : fat ? 0.016 : 0.006, u * 6.28 + r[1], 1.1 + v * 0.9, 0, 0]), x: r[1] + dx / 2, z: r[3] + dz / 2, r: L / 2 }
        const c = (Math.floor(w.x / CELL) + 512) * 1024 + Math.floor(w.z / CELL) + 512, a = this.cells.get(c); if (a) a.push(w); else this.cells.set(c, [w]); l.push(w)
      }
    }
    this.owners.set(owner, l); this.dirty = true
  }
  drop(owner: string) { const l = this.owners.get(owner); if (!l) return; const s = new Set(l); for (const [k, a] of this.cells) { const b = a.filter(w => !s.has(w)); if (!b.length) this.cells.delete(k); else if (b.length !== a.length) this.cells.set(k, b) } this.owners.delete(owner); this.dirty = true }
  private at = { x: 1e9, z: 1e9, fx: 0, fz: 0 }
  /** true if it sent something to the GPU */
  update(ctx: Ctx, fx: number, fz: number) {
    const c = ctx.camera, x = c.position.x, z = c.position.z, R = [75, 105, 150, 190][ctx.quality.level]; this.px.value = 0.45 * 2 * Math.tan(c.fov * Math.PI / 360) / Math.max(400, ctx.renderer.domElement.height)
    const A = this.at; if (!this.dirty && fx * A.fx + fz * A.fz > 0.94 && (x - A.x) ** 2 + (z - A.z) ** 2 < 16) return false; A.x = x; A.z = z; A.fx = fx; A.fz = fz; this.dirty = false; let n = 0
    for (const l of this.cells.values()) { const q = l[0], far = q.r > 45 ? 1500 : R + CELL * 1.5; if (Math.abs(q.x - x) > far || Math.abs(q.z - z) > far) continue; for (let i = 0; i < l.length && n < MAX; i++) { const w = l[i], X = w.x - x, Z = w.z - z, d = Math.hypot(X, Z), r = w.r; if (d - r > (r > 45 ? 1300 : w.d[7] > 0.0115 || r > 8 ? R : R * 0.6) || X * fx + Z * fz < -r - 8 - d * 0.2) continue; this.arr.set(w.d, n++ * W) } }
    this.n = n; this.g.instanceCount = n; this.mesh.visible = n > 0; if (n) { this.buf.clearUpdateRanges(); this.buf.addUpdateRange(0, n * W); this.buf.needsUpdate = true } return n > 0
  }
}
