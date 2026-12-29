// Everything the game layer draws in the street that is not a thing: rings, signs, light gates, sparkles. One instanced draw for all of it.
import { BufferAttribute, CanvasTexture, DoubleSide, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicNodeMaterial, NoColorSpace } from 'three/webgpu'
import { Fn, abs, attribute, cameraPosition, cos, cross, exp, float, floor, fract, fwidth, length, max, min, mix, normalize, select, sin, smoothstep, texture, varying, vec2, vec3, vec4 } from 'three/tsl'
import type { Ctx } from '../core/types'
import { drawIcons } from './icons'
export type RGB = readonly [number, number, number]
/** Linear colours. Marigold for people, a cool white for the clock, green for the way. */
export const TINT = { job: [1.0, 0.56, 0.05], trial: [0.25, 0.8, 1.0], goal: [1.0, 0.56, 0.05], next: [0.8, 0.86, 0.9], find: [1.0, 0.86, 0.5], done: [0.35, 0.95, 0.45] } as const satisfies Record<string, RGB>
const KIND = { RING: 0, LINE: 1, SIGN: 2, GLINT: 3, BEAM: 4, POST: 5 } as const
const F = 16, MAX = 48
/** 1 below a, 0 above b */ const fall = (a: any, b: any, x: any): any => smoothstep(a, b, x).oneMinus()
export class Marks {
  readonly mesh: Mesh; n = 0; private d = new Float32Array(F * MAX); private buf: InstancedInterleavedBuffer; private g: InstancedBufferGeometry
  constructor(ctx: Ctx) {
    const g = this.g = new InstancedBufferGeometry(), b = this.buf = new InstancedInterleavedBuffer(this.d, F); b.setUsage(DynamicDrawUsage)
    g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0
    g.setAttribute('iA', new InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('iB', new InterleavedBufferAttribute(b, 4, 4)); g.setAttribute('iC', new InterleavedBufferAttribute(b, 4, 8)); g.setAttribute('iD', new InterleavedBufferAttribute(b, 4, 12))
    const t = new CanvasTexture(drawIcons()); t.colorSpace = NoColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4
    const at = (n: string) => attribute<'vec4'>(n, 'vec4') as any, A = at('iA'), B = at('iB'), C = at('iC'), D = at('iD'), P = attribute<'vec3'>('position', 'vec3') as any, U = ctx.env.u as any
    const m = new MeshBasicNodeMaterial(); m.name = 'game-marks'; m.transparent = true; m.depthWrite = false; m.fog = false; m.side = DoubleSide
    m.positionNode = Fn(() => {
      const c = A.xyz, k = A.w, to = (cameraPosition as any).sub(c).toVar(), d = to.length().toVar(), right = normalize(vec3(to.z, 0.0001, to.x.negate())).toVar(), up = (cross as any)(normalize(to), right)
      const cs = cos(B.z), sn = sin(B.z), gx = P.x.mul(B.x), gz = P.y.mul(B.y), rx = gx.mul(cs).sub(gz.mul(sn)), rz = gx.mul(sn).add(gz.mul(cs)), flat = c.add(vec3(rx, D.x.mul(rx).add(D.y.mul(rz)).add(0.05), rz))
      // Signs keep a readable size on the screen from afar and grow upwards, so they do not sink into the road.
      const s = min(max(B.x, d.mul(0.0155)), B.x.mul(4)), sign = c.add(right.mul(P.x.mul(s))).add((up as any).mul(P.y.mul(s))).add(vec3(0, s.sub(B.x), 0))
      const w = max(B.x, d.mul(0.0022)), post = c.add(right.mul(P.x.mul(w))).add(vec3(0, P.y.mul(0.5).add(0.5).mul(B.y), 0))
      return select(k.lessThan(1.5), flat, select(k.lessThan(3.5), sign, post))
    })() as any
    m.colorNode = Fn(() => {
      const q = (varying(P.xy) as any).toVar(), k = varying(A.w) as any, col = varying(C) as any, X = varying(D) as any, ph = X.z, T = U.time, away = varying((cameraPosition as any).sub(A.xyz).length()) as any, r = length(q).toVar(), e = fwidth(r).mul(1.2).add(0.002).toVar()
      const band = (v: any, mid: any, half: any) => fall(float(half).sub(e.mul(0.2)).max(0), float(half).add(e), abs(v.sub(mid)))
      const f = fract(T.mul(0.45).add(ph)), inside = fall(float(0.95).sub(e), 0.95, r)
      const ring = max(band(r, 0.92, 0.035), max(band(r, f.oneMinus().mul(0.88), 0.02).mul(f.mul(0.55)), inside.mul(r.mul(r).mul(0.16).add(0.05))))
      // A bar on the ground; X.w = 1 gives it the squares of a finish line.
      const sq = floor(q.x.mul(9)).add(floor(q.y.mul(2).add(2))).mod(2), bar = fall(0.94, 1, abs(q.x)).mul(fall(0.5, 1, abs(q.y))).mul(mix(float(1), sq.mul(0.85).add(0.1), X.w))
      const disc = fall(float(0.93).sub(e), 0.93, r), rim = band(r, 0.88, 0.05), id = X.x, uv = q.div(0.62).mul(0.5).add(0.5), cell = vec2(id.mod(4), floor(id.div(4))), a = (texture(t, cell.add(vec2(uv.x, uv.y.oneMinus()).clamp(0.01, 0.99)).div(4)) as any).a, ic = a.mul(fall(0.6, 0.62, max(abs(q.x), abs(q.y))))
      const ax = abs(q.x), ay = abs(q.y), tw = (sin(T.mul(2.1).add(ph.mul(6.28))) as any).max(0).pow(6), glint = exp(ax.mul(-22)).mul(exp(ay.mul(-3.2))).add(exp(ay.mul(-22)).mul(exp(ax.mul(-3.2)))).mul(fall(0.4, 1, r)).mul(tw)
      const h = q.y.mul(0.5).add(0.5), beam = exp(q.x.mul(q.x).mul(-9)).mul(h.oneMinus().pow(1.6)).mul(0.6), post = fall(0.22, 0.34, ax).add(exp(ax.mul(-4.5)).mul(0.35).mul(fall(0.6, 1, ax))).min(1).mul(fall(0.86, 1, h))
      const lum = mix(float(1.05), float(0.8), U.night).div(U.exposure), ink = vec3(0.012, 0.02, 0.017), signCol = mix(mix(ink, col.rgb, rim), vec3(0.95, 0.93, 0.85), ic.mul(rim.oneMinus())), isSign = k.greaterThan(1.5).and(k.lessThan(2.5))
      const alpha = select(k.lessThan(0.5), ring, select(k.lessThan(1.5), bar, select(k.lessThan(2.5), max(disc.mul(0.86), max(rim, ic)), select(k.lessThan(3.5), glint, select(k.lessThan(4.5), beam, post)))))
      const lit = select(k.greaterThan(4.5), fall(0.05, 0.3, ax).mul(0.8).add(1), float(1))
      return (vec4 as any)((select as any)(isSign, signCol, col.rgb).mul(lum).mul(lit), alpha.mul(col.a).mul((select as any)(k.lessThan(1.5), float(1), smoothstep(1.6, 5, away))))
    })() as any
    const mesh = this.mesh = new Mesh(g, m); mesh.name = 'game-marks'; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.visible = false; mesh.renderOrder = 1500; mesh.castShadow = mesh.receiveShadow = false; ctx.scene.add(mesh)
  }
  begin() { this.n = 0 }
  private put(k: number, x: number, y: number, z: number, w: number, h: number, yaw: number, c: RGB, a: number, p: number, q: number, r: number, s: number) {
    if (this.n >= MAX || a <= 0.01) return; const d = this.d, o = this.n++ * F
    d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = k; d[o + 4] = w; d[o + 5] = h; d[o + 6] = yaw; d[o + 7] = 0; d[o + 8] = c[0]; d[o + 9] = c[1]; d[o + 10] = c[2]; d[o + 11] = a; d[o + 12] = p; d[o + 13] = q; d[o + 14] = r; d[o + 15] = s
  }
  /** Ring lying on ground that rises by gx, gz per metre. */
  ring(x: number, y: number, z: number, r: number, c: RGB, a: number, gx = 0, gz = 0, phase = 0) { this.put(KIND.RING, x, y, z, r, r, 0, c, a, gx, gz, phase, 0) }
  /** Bar across a road of heading `yaw` (radians). */
  line(x: number, y: number, z: number, hw: number, yaw: number, c: RGB, a: number, gx = 0, gz = 0, finish = false) { this.put(KIND.LINE, x, y, z, hw, finish ? 0.5 : 0.11, yaw, c, a, gx, gz, 0, finish ? 1 : 0) }
  sign(x: number, y: number, z: number, r: number, icon: number, c: RGB, a: number) { this.put(KIND.SIGN, x, y, z, r, r, 0, c, a, icon, 0, 0, 0) }
  glint(x: number, y: number, z: number, r: number, c: RGB, a: number, phase = 0) { this.put(KIND.GLINT, x, y, z, r, r, 0, c, a, 0, 0, phase, 0) }
  beam(x: number, y: number, z: number, w: number, h: number, c: RGB, a: number) { this.put(KIND.BEAM, x, y, z, w, h, 0, c, a, 0, 0, 0, 0) }
  post(x: number, y: number, z: number, h: number, c: RGB, a: number) { this.put(KIND.POST, x, y, z, 0.055, h, 0, c, a, 0, 0, 0, 0) }
  end() { const n = this.n; this.mesh.visible = n > 0; this.g.instanceCount = n; if (n) { this.buf.clearUpdateRanges(); this.buf.addUpdateRange(0, n * F); this.buf.needsUpdate = true } }
}
