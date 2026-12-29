// What traffic throws up: dust from soil and shoulders when dry, a low mist from wet roads, and now and then a splash out of a puddle that
// catches whoever stands next to it (people and sound listen to the bus). The player's wheels throw up the same water; their dust is src/bike/fx.ts.
// One draw. A particle is written once, at birth; the vertex shader flies it.
import { DynamicDrawUsage, BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, Sphere, Vector3 } from 'three/webgpu'
import { Fn, attribute, cameraWorldMatrix, dot, exp, float, floor, fract, mix, select, sin, smoothstep, uniform, varying, vec2, vec3, vec4 } from 'three/tsl'
import { LAYER, type Ctx } from '../core/types'
import { MOVER } from '../core/movers'
import { SURF } from '../core/surfaces'
import { Puddles } from './puddle'
const N = 512, DUST = 0, MIST = 1, DROP = 2, REACH = 48, T = (v: any): any => v
const LOOSE = new Uint8Array(256), HARD = new Uint8Array(256); for (const k of ['dirt', 'shoulder', 'soil', 'plot']) LOOSE[SURF[k]] = 1; for (const k of ['asphalt', 'asphalt_old', 'concrete']) HARD[SURF[k]] = 1
/** For tests: does water stand here? The rule itself is in puddle.ts. */
export let puddleAt = (_x: number, _z: number, _wet: number, _y?: number): boolean => false
export class Spray {
  private mesh: Mesh; private a = new Float32Array(N * 4); private b = new Float32Array(N * 4); private A = new InstancedBufferAttribute(this.a, 4); private B = new InstancedBufferAttribute(this.b, 4); private i = 0; private last = -99; private seed = 7; private now = uniform(0); private hit = -9; private own = -9; private told = -9; private mine = false; private puddles: Puddles; born = 0; splashes = 0
  constructor(ctx: Ctx, noise: Uint8Array) {
    this.puddles = new Puddles(ctx, noise); puddleAt = (x, z, wet, y) => this.puddles.at(x, y ?? ctx.ground.base(x, z), z, wet); ctx.bus.on('splash', e => { if (!this.mine) this.burst(ctx.time, e.x, e.y, e.z, Math.min(1.6, e.force)) }) // a fall into the lake
    const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.a.fill(-99); this.A.setUsage(DynamicDrawUsage); this.B.setUsage(DynamicDrawUsage); g.setAttribute('born', this.A); g.setAttribute('fly', this.B); g.instanceCount = N; g.boundingSphere = new Sphere(new Vector3(), 1e9); g.userData.keep = true
    const m = new MeshBasicNodeMaterial(); m.name = 'road-spray'; m.transparent = true; m.depthWrite = false; const e = ctx.env.u as any, fade = T(varying(vec4(0), 'vSpF')), quad = T(varying(vec3(0), 'vSpQ'))
    m.positionNode = Fn(() => {
      const o = T(attribute('born', 'vec4')), f = T(attribute('fly', 'vec4')), kind = f.w.floor(), power = f.w.fract(), age = T(this.now).sub(o.w).max(0).toVar(), drop = kind.equal(DROP), life = select(drop, float(0.75), select(kind.equal(MIST), float(0.85), float(3.2))), t = age.div(life).toVar(), drag = select(drop, float(0.7), float(2.2)), go = float(1).sub(exp(age.mul(drag).negate())).div(drag)
      const wind = vec3(T(e.wind).x, 0, T(e.wind).y).mul(age.mul(select(drop, float(0.05), float(0.45)))), fall = select(drop, age.mul(age).mul(-4.9), age.mul(select(kind.equal(MIST), float(0.05), float(0.12)))), size = select(drop, mix(float(0.12), float(0.55), t), mix(select(kind.equal(MIST), float(0.16), float(0.22)), select(kind.equal(MIST), float(0.52), float(1.7)), t.sqrt())).mul(power.mul(0.7).add(0.5))
      const p = o.xyz.add(f.xyz.mul(go)).add(wind).add(vec3(0, fall, 0)), q = T(attribute('position', 'vec3')), w = T(cameraWorldMatrix); fade.assign(vec4(t, kind, power, fract(o.w.mul(37.7))))
      // Drops are drawn out along their flight as the eye sees it; mist and dust are round.
      const R = T(w.element(0)).xyz, U = T(w.element(1)).xyz, vel = f.xyz.mul(exp(age.mul(drag).negate())).add(vec3(0, age.mul(-9.8), 0)).toVar(), e2 = T(vec2(T(dot(vel, R)), T(dot(vel, U))).add(vec2(0.001, 0.002))).toVar(), h = T(e2.div(e2.length())).toVar(), along = T(select(drop, h, vec2(1, 0))).mul(size.mul(select(drop, float(1.25), float(1)))), up = T(select(drop, vec2(h.y.negate(), h.x), vec2(0, 1))).mul(size.mul(select(drop, float(0.7), float(1)))), o2 = T(along.mul(q.x).add(up.mul(q.y))).toVar()
      const at = T(p.add(R.mul(o2.x)).add(U.mul(o2.y))).toVar(); quad.assign(vec3(q.x, q.y, at.y.sub(o.y).add(0.12))) // z: metres above the road
      return select(t.greaterThan(1), vec3(0, -9999, 0), at)
    })()
    const c = quad.xy, r = T(c.length()).add(T(sin(c.x.mul(4.7).add(fade.w.mul(41)))).mul(T(sin(c.y.mul(4.1).add(fade.w.mul(19))))).mul(0.17)), puff = smoothstep(1, 0.1, r as any), cell = T(c.add(1).mul(vec2(1.5, 3))), id = T(floor(cell)), hash = (k: number) => T(fract(T(sin(id.x.mul(127.1).add(id.y.mul(311.7)).add(fade.w.mul(74.7)).add(k))).mul(43758.5))), beads = smoothstep(1, 0.55, T(cell.sub(id).sub(0.5).sub(vec2(hash(1), hash(2)).sub(0.5).mul(0.5))).length().div(hash(3).mul(0.13).add(0.05))).mul(smoothstep(1, 0.5, c.length())).mul(hash(4).mul(0.75).add(0.25)), dust = fade.y.lessThan(0.5), alb = select(dust, vec3(0.46, 0.35, 0.24), vec3(0.62, 0.63, 0.63))
    m.colorNode = (vec4 as any)(T(alb).mul(T(e.ground).mul(0.6).add(vec3(0.05, 0.045, 0.038).mul(T(e.night)))), select(fade.y.lessThan(1.5), puff.mul(smoothstep(0, 0.3, quad.z)), beads).mul(smoothstep(1, 0.3, fade.x)).mul(smoothstep(0, 0.07, fade.x)).mul(select(dust, float(0.3), select(fade.y.lessThan(1.5), float(0.085), float(0.6)))).mul(fade.z.mul(0.6).add(0.4)))
    this.mesh = new Mesh(g, m); this.mesh.name = 'road spray'; this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.renderOrder = 6; this.mesh.layers.set(LAYER.MAIN); this.mesh.visible = false; ctx.scene.add(this.mesh)
  }
  private r() { this.seed = (this.seed * 48271) % 2147483647; return this.seed / 2147483647 }
  private put(t: number, kind: number, power: number, x: number, y: number, z: number, vx: number, vy: number, vz: number) {
    const o = this.i * 4; this.i = (this.i + 1) % N; this.a[o] = x; this.a[o + 1] = y; this.a[o + 2] = z; this.a[o + 3] = t - this.r() * 0.02; this.b[o] = vx; this.b[o + 1] = vy; this.b[o + 2] = vz; this.b[o + 3] = kind + Math.min(0.98, Math.max(0.02, power))
    this.A.addUpdateRange(o, 4); this.B.addUpdateRange(o, 4); this.A.needsUpdate = this.B.needsUpdate = true; this.last = t; this.born++
  }
  /** Water thrown up all round. */
  private burst(t: number, x: number, y: number, z: number, f: number) { for (let q = 0; q < 16; q++) { const a = this.r() * 6.283, s = (0.4 + this.r()) * 1.6 * f; this.put(t, DROP, 0.5 + this.r() * 0.5, x + Math.cos(a) * 0.2, y + 0.05, z + Math.sin(a) * 0.2, Math.cos(a) * s, (1.4 + this.r() * 2.4) * Math.min(1.3, 0.5 + f), Math.sin(a) * s) } }
  /** A wheel runs through standing water: a flat fan to one side of it, `n` handfuls. */
  private fan(t: number, n: number, x: number, y: number, z: number, nx: number, nz: number, vx: number, vz: number, v: number) { const f = Math.min(1, v / 10); for (let q = 0; q < n; q++) { const s = (0.4 + this.r() * 1.2) * v * 0.28, along = 0.15 + this.r() * 0.55, back = this.r() * 0.04; this.put(t, DROP, 0.25 + this.r() * 0.7, x + nx * 0.08 - vx * back, y + 0.05, z + nz * 0.08 - vz * back, nx * s + vx * along, 0.5 + this.r() * 2.1 * f, nz * s + vz * along) } }
  /** The player's two wheels on a wet road: a low mist, and a fan to both sides out of a puddle. */
  private rider(dt: number, ctx: Ctx) {
    const p = ctx.player, wet = ctx.env.wet, t = ctx.time, v = Math.abs(p.speed); if (p.mode !== 'ride' || wet < 0.3 || v < 2.5) return; const G = ctx.ground, a = p.heading * Math.PI / 180 /* degrees; the movers' headings are radians */, sx = Math.sin(a), cz = -Math.cos(a)
    if (!(p.y > G.base(p.x, p.z) + 1) && !HARD[G.surfaceAt(p.x, p.z)]) return
    for (let q = Math.min(4, dt * (v - 3) * 5 * wet); q > this.r(); q--) { const b = this.r() < 0.6 ? -0.8 : 0.55, back = this.r() * dt; this.put(t, MIST, 0.35 * Math.min(1, v / 14), p.x + sx * b - p.vx * back, p.y + 0.12, p.z + cz * b - p.vz * back, p.vx * 0.55 + (this.r() - 0.5) * 0.7, 0.25 + this.r() * 0.45, p.vz * 0.55 + (this.r() - 0.5) * 0.7) }
    if (t - this.own < 0.2) return; const x = p.x + sx * 0.62, z = p.z + cz * 0.62; if (!this.puddles.at(x, p.y, z, wet)) return
    this.own = t; this.splashes++; this.fan(t, 15, x, p.y, z, -cz, sx, p.vx, p.vz, v); this.fan(t, 15, x, p.y, z, cz, -sx, p.vx, p.vz, v); for (let q = 0; q < 4; q++) this.put(t, MIST, 0.55, x, p.y + 0.12, z, p.vx * 0.5 + (this.r() - 0.5) * 2, 0.5 + this.r() * 0.6, p.vz * 0.5 + (this.r() - 0.5) * 2); this.mine = true; ctx.bus.emit('splash', { x, y: p.y, z, force: Math.min(1, v / 10) }); this.mine = false
  }
  update(dt: number, ctx: Ctx) {
    if (dt > 0) this.rider(dt, ctx)
    const t = ctx.time, p = ctx.player, wet = ctx.env.wet, M = ctx.movers, d = M.d, G = ctx.ground; this.now.value = t; let room = 6
    if (dt > 0) M.each(p.x, p.z, REACH, k => {
      const o = k * M.stride; if (d[o + 9] !== MOVER.VEHICLE || room <= 0) return; const vx = d[o + 7], vz = d[o + 8], v = Math.hypot(vx, vz); if (v < 2.5) return
      const sx = Math.sin(d[o + 3]), cz = -Math.cos(d[o + 3]), hl = d[o + 4], hw = d[o + 5], side = this.r() < 0.7 ? -1 : 1 /* mostly the left side, where the kerb and the water are */, x = d[o] - sx * hl * 0.75 - cz * hw * 0.8 * side, z = d[o + 2] - cz * hl * 0.75 + sx * hw * 0.8 * side, y = d[o + 1], up = y > G.base(d[o], d[o + 2]) + 1, id = up ? SURF.asphalt : G.surfaceAt(x, z), big = Math.min(1, hw)
      if (LOOSE[id] && wet < 0.3) { if (this.r() < dt * (v - 1.5) * 1.7) { room--; this.put(t, DUST, big * Math.min(1, v / 11), x, y + 0.12, z, vx * 0.22 + (this.r() - 0.5) * 0.9, 0.35 + this.r() * 0.5, vz * 0.22 + (this.r() - 0.5) * 0.9) } return }
      if (!HARD[id] || wet < 0.3) return
      if (v > 5) for (let q = Math.min(3, dt * (v - 4) * 4.5 * wet); q > this.r() && room > 0; q--) { room--; const back = this.r() * dt; this.put(t, MIST, big * Math.min(1, v / 14), x - vx * back, y + 0.12, z - vz * back, vx * 0.5 + (this.r() - 0.5), 0.3 + this.r() * 0.6, vz * 0.5 + (this.r() - 0.5)) }
      // A puddle: a fan of drops to the side of the wheel. Told to the others only when somebody is there to mind.
      if (v > 3.5 && ((k + ctx.frame) & 3) === 0 && t - this.hit > 0.15 && this.puddles.at(x, y, z, wet)) {
        this.hit = t; const f = Math.min(1, v / 10); this.fan(t, 9, x, y, z, -cz * side, sx * side, vx, vz, v)
        let near = Math.hypot(p.x - x, p.z - z) < 3.5; if (t - this.told < 0.4) return; if (!near) M.each(x, z, 3, w => { if (d[w * M.stride + 9] === MOVER.PERSON && Math.hypot(d[w * M.stride] - x, d[w * M.stride + 2] - z) < 3) near = true }); if (near) { this.told = t; this.splashes++; this.mine = true; ctx.bus.emit('splash', { x, y, z, force: f }); this.mine = false }
      }
    })
    this.mesh.visible = t - this.last < 3.4
  }
}
