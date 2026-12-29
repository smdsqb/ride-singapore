import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicNodeMaterial, Sphere, Vector3 } from 'three/webgpu'
import { Fn, attribute, cameraPosition, cross, exp, float, floor, fract, max, mix, normalize, sin, smoothstep, uniform, varying, vec3, vec4 } from 'three/tsl'
import type { Ctx } from '../../core/types'
import { type P, rnd } from './kit'
/**
 * The water of the evening fountain, one draw, after durgam_cheruvu_cable_bridge.jpg (January 2026). What the photo shows: thin threads, closed and bright yellow
 * at the lamp, grainy further up; the two tall ones never come down again but dissolve into a feather with a faint veil beside the stem; the bent ones fall as a
 * slim chain of drops and end in a small bright splash; one low bunch stands in its own yellow mist; one tall jet has no light of its own.
 * guess: order and beat of the show, metres of the smaller jets.
 */
type N = any
/** `H` top over the water, `dx`/`dz` where it would come down, `n` share of the flight one sees, `lamp` 1 yellow .. 0 unlit, `w` half width at the foot, `mist` strength of the veil. */
interface Jet { foot: P; H: number; dx: number; dz: number; n: number; lamp: number; group: 0 | 1 | 2; w: number; mist: number }
type Line = { p: [number, number, number]; w: number; t: number; up?: boolean }[]
const FOOT = 0.75, /** metres from the eye where the water starts to fade and where it is no longer drawn */ FADE = 380
export const GONE = 460
export function show(feet: readonly P[]): Jet[] {
  return [
    { foot: feet[0], H: 20, dx: 1.6, dz: 1, n: 0.49, lamp: 0.1, group: 0, w: 0.05, mist: 1 }, { foot: feet[1], H: 17, dx: -5, dz: 4, n: 0.49, lamp: 1, group: 0, w: 0.075, mist: 0.8 },
    { foot: feet[2], H: 9.5, dx: -5.5, dz: 5, n: 1, lamp: 1, group: 1, w: 0.065, mist: 0 }, { foot: feet[4], H: 10.5, dx: 4, dz: 15, n: 0.86, lamp: 0.85, group: 1, w: 0.055, mist: 0 },
    ...Array.from({ length: 20 }, (_, i): Jet => { const a = i * 2.4, r = 0.2 + 1.3 * rnd(i); return { foot: [feet[3][0] + Math.cos(a) * r * 0.4, feet[3][1] + Math.sin(a) * r * 0.4], H: 2 + 3 * rnd(i + 30), dx: Math.cos(a) * r, dz: Math.sin(a) * r, n: 0.6, lamp: 1, group: 2, w: 0.03, mist: 0 } }),
  ]
}
/** Ribbons along threads, veils and mists: position, way of flight and what the shader has to know. `turn` is the heading of the frame in radians. */
export function ribbons(jets: readonly Jet[], turn: number, wind: P = [0.8, 0.6]) {
  const pos: number[] = [], way: number[] = [], jet: number[] = [], more: number[] = [], foot: number[] = [], idx: number[] = [], c = Math.cos(turn), s = Math.sin(turn)
  const strip = (line: Line, kind: number, j: Jet, seed: number, f: P) => {
    const o = pos.length / 3; let L = 0
    line.forEach((q, i) => {
      const a = line[Math.max(0, i - 1)].p, b = line[Math.min(line.length - 1, i + 1)].p, d = q.up ? [0, 1, 0] : [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1; if (i) L += Math.hypot(q.p[0] - a[0], q.p[1] - a[1], q.p[2] - a[2])
      for (const u of [-1, 1]) { pos.push(...q.p); way.push(d[0] / l, d[1] / l, d[2] / l); jet.push(u, q.t, q.w, kind); more.push(j.group, j.lamp, seed, L); foot.push(...f) }
      if (i) idx.push(o + i * 2 - 2, o + i * 2 - 1, o + i * 2 + 1, o + i * 2 - 2, o + i * 2 + 1, o + i * 2)
    })
  }
  const mist = (x: number, z: number, y0: number, H: number, w0: number, w1: number, j: Jet, seed: number, f: P, k = 6) => strip(Array.from({ length: k + 1 }, (_, i) => { const t = i / k; return { p: [x + wind[0] * t * H * 0.12, y0 + H * t, z + wind[1] * t * H * 0.12], w: w0 + (w1 - w0) * t ** 0.7, t, up: true } }), 2, j, seed, f)
  jets.forEach((j, k) => {
    const at = (t: number): [number, number, number] => { const x = j.foot[0] + j.dx * t, z = j.foot[1] + j.dz * t; return [x * c - z * s, Math.max(0, FOOT + 4 * (j.H - FOOT) * t * (1 - t) - (t > 0.5 ? FOOT * (2 * t - 1) ** 2 : 0)), x * s + z * c] }, [fx, , fz] = at(0), f: P = [fx, fz], K = j.group === 2 ? 7 : j.group === 0 ? 14 : 26, tall = j.group === 0
    strip(Array.from({ length: K + 1 }, (_, i) => { const t = i / K * j.n, r = Math.min(1, t / 0.5); return { p: at(t), w: j.w * (1 + (tall ? 4.2 : 1.6) * r ** 3) + (t > 0.5 ? (t - 0.5) * 0.07 : 0), t, up: tall && t > 0.44 } }), 0, j, k * 7.13, f)
    if (j.mist) { // the feather over the top and the veil that sinks beside the stem
      const top = at(0.47), fall = top[1] * 0.7, M = 12, S = j.H / 18; strip(Array.from({ length: M + 1 }, (_, i) => { const t = i / M; return { p: [top[0] + wind[0] * (0.25 + 1.9 * t ** 0.8) * S, top[1] + (1.7 - fall * t) , top[2] + wind[1] * (0.25 + 1.9 * t ** 0.8) * S], w: (0.22 + 1.75 * t ** 0.75) * S, t, up: true } }), 1, { ...j, lamp: j.lamp * j.mist }, k * 3.7, f)
    }
    if (j.group === 1) { const e = at(1); mist(e[0], e[2], 0, 1.1, 0.22, 0.6, { ...j, lamp: j.lamp * 0.9 }, k * 5.1, f, 3) }
  })
  const b = jets.find(j => j.group === 2)!, B: P = [jets[4].foot[0] * c - jets[4].foot[1] * s, jets[4].foot[0] * s + jets[4].foot[1] * c]; mist(B[0], B[1], 0.4, 6, 0.6, 1.6, b, 11.3, B); mist(B[0], B[1], 0.1, 2.4, 0.9, 1.7, b, 17.9, B, 3)
  return { pos, way, jet, more, foot, idx }
}
export class Jets {
  readonly mesh: Mesh; private press = uniform(new Vector3()); private home = uniform(new Vector3())
  constructor(ctx: Ctx, feet: readonly P[], turn: number) {
    const r = ribbons(show(feet), turn), g = new BufferGeometry(), put = (n: string, a: number[], k: number) => g.setAttribute(n, new BufferAttribute(new Float32Array(a), k)); put('position', r.pos, 3); put('way', r.way, 3); put('jet', r.jet, 4); put('more', r.more, 4); put('foot', r.foot, 2); g.setIndex(r.idx); g.boundingSphere = new Sphere(new Vector3(0, 9, 0), 42)
    const m = new MeshBasicNodeMaterial(); m.name = 'fountain water'; m.transparent = true; m.depthWrite = false; m.side = DoubleSide; const e = ctx.env.u as N, a: N = varying(vec4(0), 'vJtA'), b: N = varying(vec4(0), 'vJtB'), h: N = varying(vec4(0), 'vJtH')
    const ramp = (lo: number, hi: number, x: N): N => (smoothstep as N)(lo, hi, x), down = (lo: number, hi: number, x: N): N => ramp(lo, hi, x).oneMinus()
    m.positionNode = Fn(() => {
      const p: N = attribute('position', 'vec3'), d: N = attribute('way', 'vec3'), j: N = attribute('jet', 'vec4'), q: N = attribute('more', 'vec4'), f: N = attribute('foot', 'vec2'), P0: N = this.press
      // Height and reach both go with the square of the speed at the nozzle: a jet with less pressure is the same curve, smaller.
      const k: N = mix(mix(P0.x, P0.y, ramp(0.4, 0.6, q.x)), P0.z, ramp(1.4, 1.6, q.x)).toVar(), low: N = float(FOOT).mul(k.oneMinus()), at: N = vec3(f.x.add(p.x.sub(f.x).mul(k)), p.y.mul(k).add(low.mul(ramp(0, 0.75, p.y))), f.y.add(p.z.sub(f.y).mul(k))).toVar()
      const eye: N = at.add(this.home).sub(cameraPosition).toVar(), far: N = eye.length().toVar(), side: N = normalize(cross(d, eye).add(vec3(0.0001, 0, 0)))
      // A thread is never drawn thinner than about a pixel; it gets paler instead, so it does not flicker from far away.
      const w: N = j.z.mul(mix(k.max(0.3), float(1), ramp(0.5, 0.7, j.w).oneMinus())).toVar(), wide: N = max(w, far.mul(0.00062)).toVar()
      a.assign(vec4(j.x, j.y, w, j.w)); b.assign(q); h.assign(vec4(at.y, far, w.div(wide), ramp(0.05, 0.3, k))); return at.add(side.mul(j.x.mul(wide)))
    })()
    const hash = (x: N, y: N): N => fract(sin(x.mod(211).mul(127.1).add(y.mod(293).mul(311.7))).mul(4375.85))
    const soft = (x: N, y: N): N => { const i: N = floor(x).toVar(), k: N = floor(y).toVar(), u: N = fract(x), v: N = fract(y), U: N = u.mul(u).mul(u.mul(-2).add(3)).toVar(), V: N = v.mul(v).mul(v.mul(-2).add(3)); return mix(mix(hash(i, k), hash(i.add(1), k), U), mix(hash(i, k.add(1)), hash(i.add(1), k.add(1)), U), V) }
    m.colorNode = Fn(() => {
      const t: N = a.y, kind: N = a.w, T: N = e.time, seed: N = b.z, across: N = float(1).sub(a.x.mul(a.x)).max(0).toVar(), x: N = a.x.mul(a.z).toVar(), near: N = down(45, 170, h.y).toVar()
      // Thread: closed at the foot, grains that fly up with the water (11 m/s), dots once it falls. Far away the grains average out.
      const run: N = b.w.sub(T.mul(11)).toVar(), grain: N = mix(float(0.5), soft(x.mul(16).add(seed), run.mul(2.4)).mul(0.6).add(soft(x.mul(37).sub(seed), run.mul(7.3)).mul(0.4)), near.mul(0.85).add(0.15)).toVar(), dots: N = mix(float(0.34), ramp(0.5, 0.64, soft(x.mul(13).add(seed), b.w.sub(T.mul(7)).mul(3.4)).mul(0.6).add(soft(x.mul(31).sub(seed), b.w.sub(T.mul(7)).mul(11)).mul(0.4))), near), torn: N = ramp(0.02, 0.34, t), bent: N = ramp(0.8, 1.2, b.x).mul(down(1.4, 1.6, b.x))
      const rise: N = mix(float(0.95), grain.mul(1.5).sub(0.12).clamp(0.08, 1), torn).mul(mix(float(1), float(0.62), torn)), end: N = mix(down(0.36, 0.49, t).mul(0.85).add(0.15).mul(down(0.47, 0.49, t)), float(1), bent), thin: N = mix(end, down(0.4, 0.6, t), ramp(1.4, 1.6, b.x)), fall: N = dots.mul(0.8).add(0.03), thread: N = across.sqrt().mul(mix(rise, mix(rise, fall, bent), ramp(0.48, 0.56, t))).mul(thin)
      // Veil: fine streaks that sink slowly, thick only at the feather. Mist: the same, rising round the bunch and over the splashes.
      const sink: N = soft(x.mul(2.6).add(seed), b.w.mul(0.45).sub(T.mul(0.5))).mul(0.55).add(soft(x.mul(7).sub(seed), b.w.mul(1.1).sub(T.mul(1.1))).mul(0.45)), body: N = across.mul(across.sqrt()).toVar(), veil: N = body.mul(sink.mul(1.15)).mul(ramp(0, 0.14, t)).mul(t.oneMinus().max(0).pow(1.35)).mul(0.42), mistA: N = body.mul(sink.mul(0.9).add(0.3)).mul(t.oneMinus().max(0).pow(0.85)).mul(ramp(-0.06, 0.16, t)).mul(0.86)
      const alpha: N = mix(mix(thread, veil, ramp(0.4, 0.6, kind)), mistA, ramp(1.4, 1.6, kind))
      const low: N = max(ramp(1.4, 1.6, kind), ramp(1.4, 1.6, b.x)).toVar(), lamp: N = vec3(1.05, 0.74, 0.012).mul(b.y).mul(exp(h.x.mul(-0.05)).mul(0.72).add(exp(h.x.mul(-0.7)).mul(0.9))).mul(mix(float(1), float(0.42), low)).mul(e.night.mul(0.7).add(0.3)), sky: N = e.ground.mul(0.5).add(vec3(0.085, 0.08, 0.078).mul(e.night)).mul(mix(float(1), float(0.16), low.mul(b.y)))
      return vec4(sky.add(lamp), alpha.mul(ramp(0.02, 0.3, h.x)).mul(h.z).mul(h.w).mul(down(FADE, GONE, h.y)))
    })()
    this.mesh = new Mesh(g, m); this.mesh.name = 'durgam-lake:fountain'; this.mesh.renderOrder = 5; this.mesh.castShadow = false
  }
  /** World place of the middle of the frame, for the eye line. */
  set at(p: Vector3) { this.home.value.copy(p) }
  /** Pressure of the three groups; `far` is the way from the eye to the frame in metres: beyond `GONE` nothing is drawn. */
  set(a: number, b: number, c: number, far = 0) { this.press.value.set(a, b, c); this.mesh.visible = far < GONE && a + b + c > 0.03 }
}
