// What the machine looks like: one mesh per vehicle, its moving parts turned by the vertex shader (a dual quaternion each), so the whole
// machine is one draw and its rider another, in one material. Lamps, dial, mirrors, chain, dust and spoke blur live in the fragment part.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardNodeMaterial, SRGBColorSpace, Vector2, Vector3, Vector4, type BufferGeometry } from 'three/webgpu'
import { Fn, If, attribute, cameraPosition, cross, dot, float, floor, fract, highpModelViewMatrix, int, max, min, mix, modelNormalMatrix, normalView, positionLocal, positionWorld, reflect, renderGroup, select, sin, smoothstep, texture, transformNormalToView, uniform, uniformArray, uv, varying, vec2, vec3, vec4 } from 'three/tsl'
import { LAYER, type Ctx } from '../core/types'
import { lampLight } from '../props/lightgrid'
import { ART, KIND } from './kit.ts'
import { PART, PARTS, type Model } from './cycle.ts'
import { NB } from './rig.ts'
import type { BikeOut } from './physics.ts'
export interface Pose { x: number; y: number; z: number; heading: number; pitch: number; roll: number; steer: number; spinF: number; spinR: number; suspF: number; suspR: number; wheelFy: number; wheelRy: number; crank: number; bob: number; qx: number; qy: number; qz: number; qw: number }
export const newPose = (): Pose => ({ x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0, steer: 0, spinF: 0, spinR: 0, suspF: 0, suspR: 0, wheelFy: 0, wheelRy: 0, crank: 0, bob: 0, qx: 0, qy: 0, qz: 0, qw: 1 })
const G = (v: any): any => (uniform(v) as any).setGroup(renderGroup)

/** The numbers every part of machine and rider reads. */
export class Look {
  /** real and dual quaternion of each part, then of each bone */ readonly dq: Vector4[] = Array.from({ length: (PARTS + NB) * 2 }, (_, i) => new Vector4(0, 0, 0, i & 1 ? 0 : 1))
  readonly bones = (uniformArray(this.dq as any, 'vec4') as any).setGroup(renderGroup)
  /** brightness of head lamp, tail lamp, left and right indicator */ readonly lamp = G(new Vector4(0, 0, 0, 0))
  /** chain travel m, blur of front and rear wheel 0..1, dust 0..1 */ readonly move = G(new Vector4(0, 0, 0, .25))
  /** air speed m/s, gust phase, 1 = seen from the saddle, light of the dial */ readonly air = G(new Vector4(0, 0, 0, 0))
  /** vehicles behind, for the mirrors: across, half width, top above the mirror (all per metre of distance), lamp */ readonly behind: Vector4[] = Array.from({ length: 4 }, () => new Vector4(0, 0, -9, 0)); readonly behindU = (uniformArray(this.behind as any, 'vec4') as any).setGroup(renderGroup)
  /** centres of the mirrors in the world, w = side the glass is aimed to */ readonly mirror: Vector4[] = [new Vector4(), new Vector4()]; readonly mirrorU = (uniformArray(this.mirror as any, 'vec4') as any).setGroup(renderGroup)
  /** where the left and the right sleeve begin when seen from the saddle, 0 shoulder .. 1 elbow */ readonly arms = G(new Vector2(.86, .86))
  /** forward direction of the bike */ readonly ahead = G(new Vector3(0, 0, -1))
  /** dial and number plate */ readonly art = blank(); readonly ctx: Ctx
  constructor(ctx: Ctx) { this.ctx = ctx }
  paint(plate: string, max: number) { picture(this.art, plate, max) }
  /** Vertex position and normal after the parts have moved. */
  skin(nor: any, four = false) {
    const B = this.bones, id = attribute('bone', 'vec4') as any, wg = attribute('wgt', 'vec4') as any, p: any = positionLocal.toVar(), n: any = (attribute('normal', 'vec4') as any).xyz.toVar(), k = (attribute('look', 'vec4') as any).toVar()
    const i0 = int(id.x.mul(255).add(.5)).mul(2).toVar(), i1 = int(id.y.mul(255).add(.5)).mul(2).toVar(), a = B.element(i0).toVar(), d = B.element(i0.add(1)).toVar()
    if (four) If(wg.y.greaterThan(.002), () => { // up to four bones a vertex: the rider from the people assets
      const r = a.toVar(); a.mulAssign(wg.x); d.mulAssign(wg.x); for (const [i, w] of [[id.y, wg.y], [id.z, wg.z], [id.w, wg.w]]) { const e = int(i.mul(255).add(.5)).mul(2).toVar(), b = B.element(e).toVar(), s = w.mul(select((dot(r, b) as any).lessThan(0), -1, 1)).toVar(); a.addAssign(b.mul(s)); d.addAssign(B.element(e.add(1)).mul(s)) }
      const l = (float(1) as any).div((a as any).length()).toVar(); a.mulAssign(l); d.mulAssign(l)
    })
    else If(wg.y.greaterThan(.004), () => { const b = B.element(i1).toVar(), s = wg.y.mul(select((dot(a, b) as any).lessThan(0), -1, 1)).toVar(); a.assign(a.mul(wg.x).add(b.mul(s))); d.assign(d.mul(wg.x).add(B.element(i1.add(1)).mul(s))); const l = (float(1) as any).div((a as any).length()).toVar(); a.mulAssign(l); d.mulAssign(l) })
    // cloth: the wind lifts what is loose and shakes it, more at the back
    If(k.w.greaterThan(.01), () => { const v = (this.air as any).x.toVar(), w = v.mul(.0011).min(.02), t = (this.air as any).y, f = (sin(p.y.mul(31).add(p.x.mul(17)).add(t)) as any).mul(.6).add(sin(p.y.mul(57).sub(p.x.mul(41)).add(t.mul(1.73))).mul(.4)); p.addAssign(n.mul(k.w).mul(w.mul(f.add(.55)))) })
    const turn = (v: any): any => v.add(cross(a.xyz, cross(a.xyz, v).add(v.mul(a.w))).mul(2)), t = d.xyz.mul(a.w).sub(a.xyz.mul(d.w)).add(cross(a.xyz, d.xyz)).mul(2)
    p.assign(turn(p).add(t)); if (nor) nor.assign(turn(n))
    const kind = k.z.mul(255), blur = select(i0.equal(PART.wheelF * 2), (this.move as any).y, (this.move as any).z) // spokes shrink to nothing when they are a haze anyway
    If(kind.greaterThan(KIND.spoke - .5).and(kind.lessThan(KIND.spoke + .5)).and(blur.greaterThan(.96)), () => { p.assign(vec3(0, -50, 0)) })
    return p
  }
  /** What a mirror shows: the reflection cube of the city and up to four vehicles that follow. Not a second rendering. */
  private reflection(side: any) {
    const E = this.ctx.env.u as any, A = this.ahead as any, M = this.mirrorU.element(side), view = positionWorld.sub(cameraPosition).normalize() as any
    // convex glass aimed so that the rider's eye sees the road behind; bent outwards from its middle
    const back = A.negate(), out = cross(A, vec3(0, 1, 0)).normalize(), aim = back.sub(view).add(out.mul(M.w)).normalize(), n = aim.add((positionWorld as any).sub(M.xyz).mul(1.9)).normalize(), r = reflect(view, n).toVar(), b = dot(r, back).max(.05), x = dot(r, out).div(b).toVar(), y = r.y.div(b).toVar()
    // the reflection cube of the city glass (sky, houses near by, ground), drawn anyway: no pass of its own. Trees and people are not in it.
    const M9 = this.ctx.mats as any, c: any = (M9.nearSky ? M9.nearSky(positionWorld, r, n, float(0)).rgb : mix(E.ground.mul(.06), E.hazeColor.mul(.6), smoothstep(-.01, .01, y))).toVar()
    for (let i = 0; i < 4; i++) { const v = this.behindU.element(i), in1 = smoothstep(v.y, v.y.mul(.9), x.sub(v.x).abs()).mul(smoothstep(v.z, v.z.mul(.92).sub(.002), y)).mul(smoothstep(v.w.abs().mul(-1), v.w.abs().mul(-.9), y)), up = y.add(v.w.abs()).div(v.z.add(v.w.abs()).max(.001)), wide = x.sub(v.x).abs().div(v.y.max(.001)), glass = smoothstep(.5, .54, up).mul(smoothstep(.9, .86, up)).mul(smoothstep(.86, .8, wide)), foot = smoothstep(.2, .14, up), paint = E.ground.mul(mix(select(v.w.lessThan(0), vec3(.07, .08, .10), vec3(.34, .31, .28)), vec3(.035, .04, .05), glass.max(foot).mul(.92))); c.assign(mix(c, paint, in1)); const dx = x.sub(v.x).abs().sub(v.y.mul(.7)), dy = y.add(v.w.abs().mul(.45)); c.addAssign(vec3(1, .9, .7).mul(smoothstep(v.y.mul(.34), 0, vec2(dx, dy).length())).mul(E.night).mul(select(v.z.greaterThan(-8), 2.4, 0))) }
    return c
  }
  material(blur = false) {
    const m = new MeshStandardNodeMaterial(); m.name = blur ? 'bike-blur' : 'bike'; const E = this.ctx.env.u as any, nor: any = varying(vec3(0, 1, 0), blur ? 'v_bnG' : 'v_bn'); (m as any).setupPositionView = () => (highpModelViewMatrix as any).mul(positionLocal).xyz
    m.positionNode = Fn(() => this.skin(nor))() as any; (m as any).castShadowPositionNode = Fn(() => this.skin(null))()
    const tint = varying(attribute('tint', 'vec4') as any) as any, look = varying(attribute('look', 'vec4') as any) as any, kind = floor(look.z.mul(255).add(.5)).toVar(), is = (k: number): any => kind.equal(k), part = floor((varying(attribute('bone', 'vec4') as any) as any).x.mul(255).add(.5)), move = this.move as any, lamp = this.lamp as any
    m.normalNode = transformNormalToView(nor.normalize()) as any; void normalView
    if (blur) { m.transparent = true; m.depthWrite = false; const f = select(part.equal(PART.wheelF), move.y, move.z), r = positionLocal; void r; m.colorNode = vec4(tint.rgb.mul(tint.rgb).mul(.6), f.mul(.2)) as any; m.roughnessNode = float(.45) as any; m.metalnessNode = float(.35) as any; m.envMapIntensity = .6; return m }
    const low = varying(attribute('position', 'vec3') as any) as any, art = (texture(this.art, uv()) as any), pw = positionWorld as any, wn: any = (modelNormalMatrix as any).mul(nor.normalize()).normalize(), ao = tint.a, wet = E.wet as any, mirror = is(KIND.mirror)
    const links = smoothstep(0, .12, fract(uv().x.sub(.5).mul(2).add(move.x).div(.0254)).sub(.5).abs().sub(.12)), paint: any = tint.rgb.mul(tint.rgb).mul(select(is(KIND.chain), mix(.35, 1.15, links), float(1))), plain: any = select(is(KIND.dial).or(is(KIND.plate)), art.rgb, paint)
    // town dust: low down and on what faces up; wet roads wash and darken instead
    const soft = (float(1) as any).sub(look.y.mul(.5)), dust = smoothstep(.75, .05, low.y).mul(.55).add(wn.y.max(0).mul(.12)).mul(move.w).mul((float(1) as any).sub(wet.mul(.7))).mul(select(kind.greaterThan(.5).and(kind.lessThan(6.5)), .25, 1)).toVar(), grain = fract((sin(dot(floor(low.mul(260)) as any, vec3(12.9, 78.2, 37.7))) as any).mul(43758.5)).mul(.3).add(.85)
    const base: any = select(mirror, vec3(0), mix(plain, vec3(.29, .216, .144), dust.mul(grain).mul(soft).min(.8))).toVar(), dry = mix(look.x, .92, dust.mul(1.1).min(.85)), rough: any = select(mirror, float(.25), mix(dry, dry.mul(.55), wet.mul(.6))), metal: any = select(mirror, float(0), look.y.mul((float(1) as any).sub(dust.mul(.9).min(.9))))
    const glow: any = Fn(() => {
      const g: any = vec3(0).toVar()
      If(is(KIND.dial), () => { g.assign(art.rgb.mul((this.air as any).w)) }).ElseIf(is(KIND.head), () => { g.assign(vec3(1, .93, .8).mul(lamp.x)) }).ElseIf(is(KIND.tail), () => { g.assign(vec3(1, .03, .015).mul(lamp.y)) }).ElseIf(is(KIND.left), () => { g.assign(vec3(1, .36, .02).mul(lamp.z)) }).ElseIf(is(KIND.right), () => { g.assign(vec3(1, .36, .02).mul(lamp.w)) })
        .ElseIf(mirror, () => { g.assign(this.reflection(select(part.equal(PART.mirL), int(0), int(1))).mul(.86)) })
      return g
    })()
    m.colorNode = vec4(base, 1) as any; m.roughnessNode = max(rough, .06) as any; m.metalnessNode = metal; m.aoNode = ao; m.emissiveNode = glow.add(base.mul(lampLight(pw, wn, E.night)).mul(ao)); void min; return m
  }
}

/** Sets a part or bone: turned about the axis (unit) by an angle through a pivot, then moved. */
export function setPart(dq: Vector4[], k: number, x: number, y: number, z: number, angle: number, px: number, py: number, pz: number, tx = 0, ty = 0, tz = 0) {
  const s = Math.sin(angle / 2), w = Math.cos(angle / 2), a = dq[k * 2], d = dq[k * 2 + 1], qx = x * s, qy = y * s, qz = z * s; a.set(qx, qy, qz, w)
  // t = pivot + move - R pivot
  const ux = 2 * (qy * pz - qz * py), uy = 2 * (qz * px - qx * pz), uz = 2 * (qx * py - qy * px), rx = px + w * ux + qy * uz - qz * uy, ry = py + w * uy + qz * ux - qx * uz, rz = pz + w * uz + qx * uy - qy * ux; tx += px - rx; ty += py - ry; tz += pz - rz
  d.set(.5 * (tx * w + ty * qz - tz * qy), .5 * (ty * w + tz * qx - tx * qz), .5 * (tz * w + tx * qy - ty * qx), -.5 * (tx * qx + ty * qy + tz * qz))
}
const A = new Vector4(), D = new Vector4()
/** Part k = first `to`, then what k already holds: k = to * k (both dual quaternions). */
export function chainPart(dq: Vector4[], to: number, k: number) {
  const p = dq[to * 2], q = dq[to * 2 + 1], a = dq[k * 2], d = dq[k * 2 + 1]; A.copy(a); D.copy(d)
  const mul = (o: Vector4, x: Vector4, y: Vector4) => o.set(x.w * y.x + x.x * y.w + x.y * y.z - x.z * y.y, x.w * y.y - x.x * y.z + x.y * y.w + x.z * y.x, x.w * y.z + x.x * y.y - x.y * y.x + x.z * y.w, x.w * y.w - x.x * y.x - x.y * y.y - x.z * y.z)
  mul(a, p, A); mul(d, p, D); const dx = d.x, dy = d.y, dz = d.z, dw = d.w; mul(d, q, A); d.x += dx; d.y += dy; d.z += dz; d.w += dw
}
/** A point carried by part k. */
export function carry(dq: Vector4[], k: number, p: readonly number[], o: Vector3) {
  const a = dq[k * 2], d = dq[k * 2 + 1], x = p[0], y = p[1], z = p[2], ux = 2 * (a.y * z - a.z * y), uy = 2 * (a.z * x - a.x * z), uz = 2 * (a.x * y - a.y * x)
  return o.set(x + a.w * ux + a.y * uz - a.z * uy + 2 * (d.x * a.w - a.x * d.w + a.y * d.z - a.z * d.y), y + a.w * uy + a.z * ux - a.x * uz + 2 * (d.y * a.w - a.y * d.w + a.z * d.x - a.x * d.z), z + a.w * uz + a.x * uy - a.y * ux + 2 * (d.z * a.w - a.z * d.w + a.x * d.y - a.y * d.x))
}

export class Machine {
  readonly model: Model; readonly mesh: Mesh; readonly haze: Mesh; tris: number; /** middle of the left and the right glass, machine frame */ readonly glassAt: (readonly [number, number, number] | null)[] = [null, null]
  constructor(model: Model, mat: any, matBlur: any) {
    this.model = model; const g = model.kit.geometry(); this.tris = model.kit.tris; this.mesh = body(g, mat, 'bike-machine'); this.haze = body(model.glass.geometry(), matBlur, 'bike-haze'); this.haze.castShadow = false; this.haze.receiveShadow = false; this.haze.renderOrder = 3
    const K = model.kit, sum = [[0, 0, 0, 0], [0, 0, 0, 0]]; for (let i = 0; i < K.n; i++) if (K.look[i * 4 + 2] === KIND.mirror) { const s = sum[K.pos[i * 3] > 0 ? 1 : 0]; for (let k = 0; k < 3; k++) s[k] += K.pos[i * 3 + k]; s[3]++ }
    sum.forEach((s, k) => { if (s[3]) this.glassAt[k] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]] })
  }
  /** Moves the parts. Everything is in the frame of the machine. */
  pose(dq: Vector4[], p: Pose, o: BikeOut, standDown: number) {
    const m = this.model, P = m.pivot, ax = m.axis, st = P[PART.steer]; setPart(dq, PART.frame, 0, 1, 0, 0, 0, 0, 0); setPart(dq, PART.steer, ax[0], ax[1], ax[2], -p.steer, st[0], st[1], st[2])
    // the lower legs slide up the steering axis as the spring gives
    setPart(dq, PART.fork, 0, 1, 0, 0, 0, 0, 0, 0, ax[1] * p.suspF, ax[2] * p.suspF); chainPart(dq, PART.steer, PART.fork)
    const f = P[PART.wheelF], r = P[PART.wheelR]; setPart(dq, PART.wheelF, 1, 0, 0, -p.spinF, f[0], f[1], f[2]); chainPart(dq, PART.fork, PART.wheelF)
    const s = P[PART.swing]; setPart(dq, PART.swing, 1, 0, 0, m.arm < 1 ? -Math.asin(Math.max(-.5, Math.min(.5, p.suspR / m.arm))) : 0, s[0], s[1], s[2]); setPart(dq, PART.wheelR, 1, 0, 0, -p.spinR, r[0], r[1], r[2]); chainPart(dq, PART.swing, PART.wheelR)
    if (m.crank) { const c = P[PART.crank]; setPart(dq, PART.crank, 1, 0, 0, -p.crank, c[0], c[1], c[2]); for (const k of [PART.pedL, PART.pedR]) { const q = P[k], y = q[1] - c[1], cs = Math.cos(p.crank), sn = Math.sin(p.crank); setPart(dq, k, 0, 1, 0, 0, 0, 0, 0, 0, y * cs - y, -y * sn) } }
    const b = P[PART.stand]; setPart(dq, PART.stand, 1, 0, 0, (1 - standDown) * m.standUp, b[0], b[1], b[2])
    if (m.dial) { const d = m.dial, k = Math.min(1.04, Math.abs(o.speed) * 3.6 / d.max); setPart(dq, PART.needle, d.n[0], d.n[1], d.n[2], -d.sweep * this.needle(k), d.c[0], d.c[1], d.c[2]); chainPart(dq, PART.steer, PART.needle) }
    for (const k of [PART.mirL, PART.mirR]) { setPart(dq, k, 0, 1, 0, 0, 0, 0, 0); chainPart(dq, PART.steer, k) }
  }
  private nd = 0; dt = 0
  /** The needle hangs in oil: it follows within a fifth of a second. */
  private needle(k: number) { this.nd += (k - this.nd) * (1 - Math.exp(-this.dt * 9)); return this.nd }
  show(on: boolean) { this.mesh.visible = on; this.haze.visible = on }
}
export function body(g: BufferGeometry, mat: any, name: string) { const m = new Mesh(g, mat); m.name = name; m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.layers.set(LAYER.MAIN); m.layers.enable(LAYER.SHADOW_NEAR); m.visible = false; return m }

/** Dial and number plate, drawn once. */
function blank() { const c = document.createElement('canvas'); c.width = ART.w * 2; c.height = ART.h * 2; const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.name = 'dial and plate'; return t }
function picture(t: CanvasTexture, plate: string, max: number) {
  const g = (t.image as HTMLCanvasElement).getContext('2d')!; g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, ART.w, ART.h)
  // speedometer: 0 at the lower left, clockwise over 260 degrees
  g.fillStyle = '#08090a'; g.fillRect(0, 0, 128, 128); g.translate(64, 64); g.strokeStyle = g.fillStyle = '#e9ece6'; g.textAlign = 'center'; g.textBaseline = 'middle'
  for (let v = 0; v <= max; v += 5) { const a = (-130 + 260 * v / max) * Math.PI / 180, s = Math.sin(a), k = -Math.cos(a), big = v % 20 === 0, r = big ? 45 : v % 10 === 0 ? 49 : 53; g.lineWidth = big ? 2.2 : 1.1; g.beginPath(); g.moveTo(s * r, k * r); g.lineTo(s * 58, k * 58); g.stroke(); if (big) { g.font = '600 13px "Helvetica Neue", Arial, sans-serif'; g.fillText(String(v), s * 34, k * 34) } }
  g.font = '500 8px "Helvetica Neue", Arial, sans-serif'; g.fillText('km/h', 0, 20); g.fillStyle = '#1b1d1f'; g.fillRect(-15, 32, 30, 10); g.fillStyle = '#dfe3dc'; g.font = '600 8px Menlo, monospace'; g.fillText('024163', 0, 37.5); g.setTransform(2, 0, 0, 2, 0, 0)
  // private vehicle: black on white, two lines, IND in blue at the left edge as on the newer plates
  const [x, y, w, h] = ART.plate; g.fillStyle = '#f3f3ef'; g.fillRect(x, y, w, h); g.strokeStyle = '#111'; g.lineWidth = 1.6; g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = '#16307c'; g.font = '700 7px Arial, sans-serif'; g.fillText('IND', x + 11, y + h / 2 + 8); g.fillStyle = '#5c79c2'; g.beginPath(); g.arc(x + 11, y + h / 2 - 5, 4.5, 0, 7); g.fill()
  g.fillStyle = '#101112'; const [a, b] = plate.split('|'); g.font = '700 25px "DIN Alternate", "Arial Narrow", Arial, sans-serif'; g.fillText(a, x + w / 2 + 7, y + 18, w - 26); g.fillText(b, x + w / 2 + 7, y + 45, w - 26)
  t.needsUpdate = true
}
