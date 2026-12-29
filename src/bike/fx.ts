// What the wheels leave behind and throw up: tyre marks, dust, smoke, and the dark patch where rubber meets road. (Water: src/ground/spray.ts.) Three draws at most,
// each hidden while there is nothing to show. A particle is written once when it is born; the vertex shader flies it, so nothing is updated later.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, Sphere, Vector3, Vector4 } from 'three/webgpu'
import { Fn, attribute, cameraViewMatrix, cameraProjectionMatrix, exp, float, fract, mix, renderGroup, sin, smoothstep, uniform, uv, varying, vec2, vec3, vec4 } from 'three/tsl'
import { LAYER, type Ctx } from '../core/types'
import { SURF } from '../core/surfaces'
import type { BikeOut } from './physics.ts'
import type { Pose } from './view.ts'
const MARKS = 384, DOTS = 144, big = () => new Sphere(new Vector3(), 1e9), G = (v: any): any => (uniform(v) as any).setGroup(renderGroup)
const SOFT = new Set<number>(['dirt', 'shoulder', 'soil', 'plot', 'grass', 'scrub', 'sand', 'gravel', 'construction'].map(k => (SURF as any)[k]).filter((v: any) => v !== undefined))
export const DOT = { dust: 0, smoke: 2 } as const
export class Fx {
  private marks: Mesh; private mp = new Float32Array(MARKS * 12); private ma = new Float32Array(MARKS * 8); private mPos: BufferAttribute; private mAge: BufferAttribute; private mi = 0; private last = [{ x: 0, y: 0, z: 0, on: false, ex: 0, ez: 0, a: 0 }, { x: 0, y: 0, z: 0, on: false, ex: 0, ez: 0, a: 0 }]; private markT = -99
  private dots: Mesh; private da = new Float32Array(DOTS * 4); private db = new Float32Array(DOTS * 4); private A: InstancedBufferAttribute; private Bb: InstancedBufferAttribute; private di = 0; private due = 0; private dotT = -99; private seed = 1
  private blob: Mesh; private time = G(0); private wheels = [G(new Vector4()), G(new Vector4())]; private ctx: Ctx; draws = 0
  constructor(ctx: Ctx) {
    this.ctx = ctx; const E = ctx.env.u as any
    // ---- marks: loose quads in a ring, darker rubber on tar, a faint rut in soil; they fade over a minute
    const g = new BufferGeometry(); this.mPos = new BufferAttribute(this.mp, 3); this.mAge = new BufferAttribute(this.ma, 2); this.mPos.setUsage(DynamicDrawUsage); this.mAge.setUsage(DynamicDrawUsage); g.setAttribute('position', this.mPos); g.setAttribute('age', this.mAge)
    const side = new Uint8Array(MARKS * 16), ix = new Uint16Array(MARKS * 6); for (let i = 0; i < MARKS; i++) { side.set([0, 0, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 255, 0, 0, 0], i * 16); ix.set([0, 1, 2, 1, 3, 2].map(v => v + i * 4), i * 6) } g.setAttribute('side', new BufferAttribute(side, 4, true)); g.setIndex(new BufferAttribute(ix, 1)); g.boundingSphere = big()
    const m = new MeshBasicNodeMaterial(); m.name = 'bike-marks'; m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -3; m.polygonOffsetUnits = -3; const ag = varying(attribute('age', 'vec2') as any) as any, sd = varying((attribute('side', 'vec4') as any).x) as any
    m.colorNode = vec4(vec3(.012, .011, .010), ag.x.mul(smoothstep(75, 20, this.time.sub(ag.y))).mul(smoothstep(0, .16, sd)).mul(smoothstep(1, .84, sd))) as any; this.marks = this.put(new Mesh(g, m), 'bike-marks', 1)
    // ---- dust, smoke
    const d = new InstancedBufferGeometry(); d.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); d.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); d.setIndex([0, 1, 2, 0, 2, 3]); this.A = new InstancedBufferAttribute(this.da, 4); this.Bb = new InstancedBufferAttribute(this.db, 4); this.A.setUsage(DynamicDrawUsage); this.Bb.setUsage(DynamicDrawUsage); d.setAttribute('born', this.A); d.setAttribute('fly', this.Bb); d.instanceCount = DOTS; d.boundingSphere = big()
    const n = new MeshBasicNodeMaterial(); n.name = 'bike-dust'; n.transparent = true; n.depthWrite = false; const fade: any = varying(vec4(0), 'v_dust')
    // born: x y z time; fly: velocity x y z, kind + strength (0..0.99)
    ;(n as any).vertexNode = Fn(() => {
      const a: any = attribute('born', 'vec4'), f: any = attribute('fly', 'vec4'), kind = f.w.floor(), power = f.w.fract(), age = this.time.sub(a.w).max(0).toVar(), life = kind.equal(2).select(2.6, 2.2), t = age.div(life).toVar(), k = float(2.6), go = float(1).sub(exp(age.mul(k).negate())).div(k)
      const drift = vec3(E.wind.x, 0, E.wind.y).mul(age.mul(age).mul(.28).min(age.mul(.8))), p = a.xyz.add(f.xyz.mul(go)).add(drift).add(vec3(0, kind.equal(2).select(age.mul(.35), age.mul(.06)), 0)), size = (mix(.09, .62, t.sqrt()) as any).mul(mix(.7, 1.25, fract(a.w.mul(91.7))))
      const v: any = (cameraViewMatrix as any).mul(vec4(p, 1)).toVar(); const q = (attribute('position', 'vec3') as any).xy.mul(size); v.xy.addAssign(q); fade.assign(vec4(t, kind, power, fract(a.w.mul(37.1)))); return t.greaterThan(1).select(vec4(0, 0, -5, 1), (cameraProjectionMatrix as any).mul(v))
    })()
    const c = (uv() as any).sub(.5).mul(2), r = c.length(), puff = smoothstep(1, .15, (r as any).add((sin(c.x.mul(5).add(fade.w.mul(40))) as any).mul(sin(c.y.mul(4.3).add(fade.w.mul(23)))).mul(.16))), alb = fade.y.equal(2).select(vec3(.62, .62, .63), vec3(.50, .38, .26))
    n.colorNode = vec4(alb.mul(E.ground.mul(.62).add(vec3(.02, .018, .015).mul(E.night))), puff.mul(fade.z).mul(smoothstep(1, .25, fade.x)).mul(smoothstep(0, .06, fade.x)).mul(.42)) as any; this.dots = this.put(new Mesh(d, n), 'bike-dust', 6)
    // ---- contact: two soft patches, thinner when a wheel leaves the ground, and a wide faint one between them for machine and rider
    const b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1, -1, 1, -1, 1, 1, -1, 1, 1, 1, -1, 1, 1, -1, 2, -1, 1, 2, -1, 1, 2, 1, -1, 2, 1]), 3)); b.setIndex([0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6, 8, 10, 9, 8, 11, 10]); b.boundingSphere = big(); const h = new MeshBasicNodeMaterial(); h.name = 'bike-contact'; h.transparent = true; h.depthWrite = false; h.polygonOffset = true; h.polygonOffsetFactor = -2; h.polygonOffsetUnits = -2
    const at: any = attribute('position', 'vec3'), pc: any = varying(vec3(0), 'v_cont'); h.positionNode = Fn(() => { const body = at.y.greaterThan(1.5), both: any = (this.wheels[0] as any).add(this.wheels[1]).mul(.5), w = body.select(vec4(both.xyz, both.w.mul(.62)), at.y.lessThan(.5).select(this.wheels[0], this.wheels[1])), H = this.head, x = at.x.mul(body.select(.52, .16)), z = at.z.mul(body.select(1.15, .42)); pc.assign(vec3(at.x, at.z, w.w)); return vec3(w.x.add(x.mul(H.y)).sub(z.mul(H.x).negate()), w.y.add(.012).add(z.mul(H.z)), w.z.add(x.mul(H.x)).sub(z.mul(H.y))) })() as any
    h.colorNode = vec4(0, 0, 0, (smoothstep(1, .0, (vec2(pc.x, pc.y) as any).length()) as any).mul(pc.z)) as any; this.blob = this.put(new Mesh(b, h), 'bike-contact', 0); this.blob.visible = true
  }
  /** sin, cos of the heading and the slope along it */ private head = G(new Vector3(0, 1, 0))
  private put(m: Mesh, name: string, order: number) { m.name = name; m.frustumCulled = false; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = false; m.layers.set(LAYER.MAIN); m.renderOrder = order; m.visible = false; this.ctx.scene.add(m); return m }
  private rnd() { let h = this.seed = (this.seed * 48271) % 2147483647; h ^= h >> 7; return (h & 65535) / 32768 - 1 }
  dot(kind: number, power: number, x: number, y: number, z: number, vx: number, vy: number, vz: number) {
    const i = this.di; this.di = (i + 1) % DOTS; const a = this.da, b = this.db, o = i * 4; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = this.ctx.time - Math.abs(this.rnd()) * .012; b[o] = vx; b[o + 1] = vy; b[o + 2] = vz; b[o + 3] = kind + Math.min(.98, Math.max(.02, power)); this.dotT = this.ctx.time; this.A.needsUpdate = this.Bb.needsUpdate = true
  }
  private mark(w: 0 | 1, x: number, y: number, z: number, sh: number, ch: number, a: number) {
    const L = this.last[w], d = Math.hypot(x - L.x, z - L.z); if (a < .03 || d > 1.5) { L.on = false; if (a < .03) return }
    const hw = .024, ex = ch * hw, ez = sh * hw; if (!L.on) { Object.assign(L, { x, y, z, ex, ez, a, on: true }); return } if (d < .09) return
    const i = this.mi; this.mi = (i + 1) % MARKS; const p = this.mp, o = i * 12, q = i * 8, t = this.ctx.time, up = .008
    p[o] = L.x - L.ex; p[o + 1] = L.y + up; p[o + 2] = L.z - L.ez; p[o + 3] = L.x + L.ex; p[o + 4] = L.y + up; p[o + 5] = L.z + L.ez; p[o + 6] = x - ex; p[o + 7] = y + up; p[o + 8] = z - ez; p[o + 9] = x + ex; p[o + 10] = y + up; p[o + 11] = z + ez
    for (let k = 0; k < 4; k++) { this.ma[q + k * 2] = k < 2 ? L.a : a; this.ma[q + k * 2 + 1] = t } this.mPos.addUpdateRange(o, 12); this.mAge.addUpdateRange(q, 8); this.mPos.needsUpdate = this.mAge.needsUpdate = true; Object.assign(L, { x, y, z, ex, ez, a }); this.markT = t
  }
  update(dt: number, p: Pose, o: BikeOut, L: number, rF: number, rR: number) {
    const t = this.ctx.time, sh = Math.sin(p.heading), ch = Math.cos(p.heading), v = Math.abs(o.speed), wet = this.ctx.env.wet, ride = o.mode === 0; this.time.value = t; this.head.value.set(sh, ch, Math.tan(Math.max(-.8, Math.min(.8, p.pitch))))
    const fx = p.x + sh * L / 2, fz = p.z - ch * L / 2, rx = p.x - sh * L / 2, rz = p.z + ch * L / 2, fy = p.wheelFy - rF, ry = p.wheelRy - rR; this.wheels[0].value.set(fx, fy, fz, ride ? (o.groundF ? .62 : .15) : 0); this.wheels[1].value.set(rx, ry, rz, ride ? (o.groundR ? .62 : .15) : 0); this.blob.visible = ride
    if (dt > 0 && ride) {
      const sF = SOFT.has(o.surfF), sR = SOFT.has(o.surfR); this.mark(0, fx, fy, fz, sh, ch, !o.groundF ? 0 : Math.max(o.skidF * .75, sF ? .16 : 0)); this.mark(1, rx, ry, rz, sh, ch, !o.groundR ? 0 : Math.max(o.skidR * .8, sR ? .2 : 0))
      // how much flies up a second, by what the rear wheel runs on
      const dust = sR && o.groundR ? Math.min(26, v * 2.2 + o.skidR * 30) * (1 - wet) : 0, smoke = !sR && wet < .3 && o.vehicle !== 'cycle' ? o.skidR * 26 : 0; this.due += (dust + smoke) * dt; let n = 0
      while (this.due >= 1 && n++ < 6) { this.due--; const k = this.rnd() * .5 + .5, kind = k * (dust + smoke) < dust ? DOT.dust : DOT.smoke, a = this.rnd(), b = this.rnd()
        this.dot(kind, kind === DOT.dust ? .25 + v * .035 : .35 + o.skidR * .4, rx + ch * a * .05 - sh * .12, ry + .05, rz + sh * a * .05 + ch * .12, o.vx * .26 + ch * a * .9, .35 * (1 + b * .5), o.vz * .26 + sh * a * .9) }
    } else this.last[0].on = this.last[1].on = false
    this.marks.visible = t - this.markT < 75; this.dots.visible = t - this.dotT < 3 && t >= this.dotT; this.draws = +this.marks.visible + +this.dots.visible + +this.blob.visible
  }
  /** A fall or a landing: a handful at once. */
  /** Machine and rider hit the ground: a cloud on earth, a little grit on tarmac, nothing on a wet road. guess: amounts */
  thud(surf: number, x: number, y: number, z: number, vx: number, vz: number) { const s = SOFT.has(surf), dry = 1 - Math.min(1, this.ctx.env.wet * 2), n = Math.round((s ? 8 : 3) * dry); if (n) this.burst(DOT.dust, n, x, y, z, vx, vz, s ? .7 : .35, s ? .5 : .1) }
  private burst(kind: number, n: number, x: number, y: number, z: number, vx: number, vz: number, up: number, power: number) { for (let i = 0; i < n; i++) this.dot(kind, power * (1 + this.rnd() * .4), x + this.rnd() * .25, y + .05, z + this.rnd() * .25, vx * .4 + this.rnd() * 1.4, up * (.6 + Math.abs(this.rnd())), vz * .4 + this.rnd() * 1.4) }
  hide() { this.marks.visible = this.dots.visible = this.blob.visible = false; this.last[0].on = this.last[1].on = false }
}
