import { AddEquation, AdditiveBlending, CustomBlending, DoubleSide, MeshBasicNodeMaterial, MeshStandardNodeMaterial, OneMinusSrcAlphaFactor, SrcAlphaFactor, Vector4 } from 'three/webgpu'
import { Fn, abs, atan, attribute, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, clamp, color, cos, cross, diffuseColor, dot, exp, float, floor, fract, fwidth, isolate, length, max as max0, min, mix, normalWorld, normalize, positionGeometry, positionLocal, positionWorld, sin, smoothstep, sqrt, step, uniform, uv, varying, vec2, vec3, vec4, viewportSize } from 'three/tsl'
import type { Ctx } from '../../core/types'
import { S0, CODE, COLLAR, LENS, PY, type Frame } from './frame'
// Paint, LED screens, LED lines and floodlight of the bridge. Colours of the light shows are read from the night photos; their order and timing
// are guesses, because no source gives them (dossier, "unknown").
type N = any
const max = max0 as (...a: N[]) => N
const hue = (h: N): N => clamp(abs(fract(vec3(h, h, h).add(vec3(0, 2 / 3, 1 / 3))).mul(6).sub(3)).sub(1), 0, 1), cov = (d: N, w: N): N => clamp(d.div(w).add(0.5), 0, 1)
/** Lines of half width h every p metres along x, melting into their average before they get thinner than a pixel. */
const line = (x: N, p: N, h: N, w: N = fwidth(x).max(1e-5)): N => { const d = abs(fract(x.div(p).add(0.5)).sub(0.5)).mul(p); return mix(cov(float(h).sub(d), w).mul(min(1, float(h).mul(2).div(w))), float(h).mul(2).div(p), smoothstep(0.35, 0.8, w.div(p))) }
/** Paint of the ripple rail, the same for the modelled lenses and for the cards that stand in for them further off. */
export const TUBE = 0x5c5b58, BARS = 0x827f78, PLATE = 0x50504e, METAL = [0.5, 0.62] as const, /** metres from the eye between which the cards fade in */ CARD = [17, 23] as const
const PINK = 0xff2a9a, ROYAL = 0x2a3cf0, RED = 0xff1c10, SAFFRON = 0xff4a08, GREEN = 0x08c838, SKY = 0x2aa8ff, NAVY = 0x1420ff, VIOLET = 0x5a3cff, WARM = 0xffbd68, EMBER = 0xe8742c
/** Ashoka wheel: rim, 24 spokes, hub. Drawn soft, as the lamps do. */
const wheel = (x: N, y: N, r: number): N => { const d = length(vec2(x, y)), a = atan(y, x).mul(24 / 6.28318); return max(smoothstep(0.16, 0.08, abs(d.div(r).sub(0.9))), max(smoothstep(0.2, 0.12, d.div(r)), step(d, r * 0.9).mul(smoothstep(0.24, 0.1, abs(fract(a).sub(0.5)).mul(1).sub(0).oneMinus().sub(0.5).abs())))) }
export class Lights {
  /** x: fixed theme or -1; y: seconds a theme lasts; z: share of it spent fading */ readonly set = new Vector4(-1, 48, 0.09, 0); private t: N; private w: N[]; night: N
  constructor(ctx: Ctx) {
    // Share of each theme now, worked out once a frame here: as interpolated values they would push the paint over the limit of 16.
    const S = this.set, time = ctx.env.u.time as N, share = (k: number) => { const q = time.value / S.y, a = S.x < 0 ? Math.floor(q) % 6 : S.x, g = S.x < 0 ? Math.max(0, (q - Math.floor(q) - 1 + S.z) / S.z) : 0, f = g * g * (3 - 2 * g); return (a === k ? 1 - f : 0) + ((a + 1) % 6 === k ? f : 0) }
    const pack = (o: number): N => { const v = new Vector4(); return (uniform(v) as N).onFrameUpdate(() => v.set(share(o), share(o + 1), share(o + 2), share(o + 3))) }, A = pack(0), B = pack(4)
    this.t = ctx.env.u.time; this.night = ctx.env.u.night; this.w = [A.x, A.y, A.z, A.w, B.x, B.y]
  }
  private mix(l: N[]): N { return l.map((c, i) => c.mul(this.w[i])).reduce((p, c) => p.add(c)) }
  /** Colour of a stay's lamps. x: metres from its pylon, u: above the road, a: metres along the stay, i: 0..12. */
  stay(x: N, u: N, a: N, i: N): N {
    const t = this.t, flag = mix(mix(color(GREEN), vec3(0.9, 0.92, 1), smoothstep(9.9, 10.1, u)), color(SAFFRON), smoothstep(17.2, 17.4, u)), run = fract(a.div(17).sub(t.mul(0.16)).add(i.mul(0.12))), piece = smoothstep(0, 0.03, run).mul(smoothstep(0.24, 0.2, run))
    const cell = abs(fract(x.div(17).sub(t.mul(0.03))).sub(0.5)).mul(17).add(abs(u.sub(12)).mul(1.1)), tw = step(0.8, fract(sin(floor(a.mul(1.4)).add(i.mul(37)).add(floor(t.mul(3)).mul(7.1))).mul(4375.5)))
    const near = smoothstep(30, 9, x), white = step(0.55, fract(sin(floor(a.div(2.6).sub(t.mul(1.1))).mul(12.7).add(i.mul(31.3))).mul(4375.5))).mul(near), ax = x.sub(t.mul(1.6).mod(70).oneMinus().add(69)), au = abs(u.sub(15.6)), arrow = step(-1.5, ax).mul(step(ax, 0.5)).mul(step(au, 3.4)).add(step(0, ax.negate()).mul(step(ax.negate(), 11)).mul(step(au, ax.add(11).mul(0.16))))
    return this.mix([
      mix(color(SKY).mul(1.05), vec3(1, 1, 1.05), piece), // blue wave, the common evening: white pieces run down the stays
      mix(flag, color(0x1018c8), wheel(x.sub(11.5), u.sub(13.6), 3.4).mul(step(10, u)).mul(step(u, 17.3))), // tricolour with the wheel in the white band
      mix(color(NAVY), vec3(0.85, 0.9, 1), smoothstep(5.4, 5, cell).mul(smoothstep(3.2, 3.6, cell))), // blue with white diamonds
      mix(color(VIOLET), color(SKY), smoothstep(2, 22, u).mul(0.7).add(sin(x.mul(0.12).add(t.mul(0.5))).mul(0.2))), // dusk, 2026: blue violet
      flag.mul(tw.mul(0.8).add(0.75)), // opening show
      mix(mix(color(ROYAL), vec3(0.95, 0.97, 1.1), max(piece, white.mul(0.85))), color(RED).mul(1.4), arrow), // blue: white pieces run down the stays, a red arrow points at the pylon
    ])
  }
  /** Colour of the leaf screens. x: metres from the middle, u: above the road. */
  leaf(x: N, u: N): N {
    const t = this.t, v = u.sub(19.3).div(18.6), r = length(vec2(x, u.sub(29.8)))
    return this.mix([
      mix(color(0xb9b9ff), vec3(1, 1, 1.05), sin(u.mul(0.55).sub(t.mul(0.9))).mul(0.5).add(0.5)),
      mix(mix(mix(color(GREEN), vec3(1, 1, 1), smoothstep(26.0, 26.1, u)), color(SAFFRON), smoothstep(33.2, 33.3, u)), color(0x1018c8), wheel(x, u.sub(29.8), 2.4)),
      mix(color(NAVY), vec3(0.85, 0.9, 1), smoothstep(0.25, 0, abs(fract(r.mul(0.24).sub(t.mul(0.12))).sub(0.5)))),
      mix(color(0x3a2cff), color(0x9a5cff), v),
      mix(mix(color(GREEN), vec3(1, 1, 1), smoothstep(0.22, 0.3, v)), color(SAFFRON), smoothstep(0.62, 0.7, v)),
      mix(color(0x8f90ff), vec3(1, 1, 1.05), smoothstep(23, 27, u)),
    ])
  }
  /** Outer ripple rails: one rainbow over nine lenses, walking; the colours run into each other (long_exposure_of_cable_bridge_on_durgam_cheruvu.jpg). */
  rail(s: N): N { const t = this.t, bow = hue(s.div(LENS * 9).sub(t.mul(0.05))).mul(0.95).add(0.05); return this.mix([bow, bow, bow, color(0xff9a28), color(0xe86ae0), color(0x2030ff)]) }
  /** Floodlight on ribs and soffit. x: metres from the pylon, u: above the road, side: 1 on the main span. Blue show with shapes: only the soffit of the main span, dying away from the pier. */
  under(x: N, u: N, side: N): N { const pier = exp(abs(x).div(-26)), low = smoothstep(-2.2, -4.2, u); return this.mix([color(EMBER).mul(pier.mul(1.9).sub(0.12).max(0)).mul(low.mul(0.8).add(0.2)).mul(side.mul(0.7).add(0.3)), color(0x9a1408).mul(pier.mul(0.5)), color(ROYAL).mul(pier.mul(0.5).add(0.12)), color(0x7a40e0).mul(pier.mul(0.6).add(0.2)), color(PINK).mul(pier.mul(0.5).add(0.9)), color(0xe8702a).mul(pier.mul(2.2)).mul(low).mul(side.mul(0.9).add(0.1))]) }
}
/** The sky light of the game is cut to what a street between houses gets (`ambient`). Up here the sky is open: a share `k` of the missing part, by day; at night the city's glow reaches a street as well as a bridge. */
const openSky = (ctx: Ctx, n: N, k = 0.2): N => { const e = ctx.scene?.environmentNode as N; return e ? (isolate as N)(e.context({ getUV: () => n, getTextureLevel: () => float(1) })).rgb.mul(float(1).div(ctx.env.u.ambient as N).sub(1)).mul(float(1).sub((ctx.env.u.night as N).mul(0.85))).mul(k) : vec3(0) }
const un = (a: N): N => a.mul(0.5).add(0.5)
/** The shared city paint with the bridge's own patterns and light on top. `glow` of the mesher carries a CODE here, not a brightness. */
export function structure(ctx: Ctx, f: Frame, L: Lights) {
  const m = ctx.mats.solid.clone() as unknown as MeshStandardNodeMaterial; m.name = 'cable-bridge paint'; const old: N = m.colorNode, tint: N = varying(un(attribute<'vec4'>('tint', 'vec4') as N)), c: N = floor(tint.w.mul(20).add(0.5)), is = (k: number): N => step(abs(c.sub(k)), 0.4)
  const rel = positionWorld.xz.sub(vec2(f.x, f.z)), s: N = rel.x.mul(f.dx).add(rel.y.mul(f.dz)), t: N = rel.y.mul(f.dx).sub(rel.x.mul(f.dz)), u: N = positionWorld.y.sub(f.poly.reduceRight<N>((a, k) => a === null ? float(k) : a.mul(s.sub(117).div(213)).add(k), null)), x: N = s.sub(mix(float(PY[0]), float(PY[1]), step(PY[1] / 2, s))), base = tint.rgb.mul(tint.rgb)
  const row = u.sub(19.3), lap = line(row, 1.329, 0.04), mid = line(x, 40, 0.03), pane = fract(sin(floor(row.div(1.329)).mul(12.9).add(step(0, x).mul(78.2)).add(step(0, t).mul(37.7))).mul(43758.5)), strips = line(abs(t).sub(0.52), 40, 0.07)
  const kerb = line(s, 1, 0.25), ws: N = fwidth(s).max(1e-5), bay = fract(s.div(2)).mul(2), box = step(bay, 1.14), lamp = line(bay.sub(0.2), 0.37, 0.14, ws).mul(box) // three whole lamps to a bay of 2 m between two posts
  const side = abs(t), up: N = smoothstep(0.7, 0.95, normalWorld.y), worn = old.rgb.div(base.add(0.001)), nut = length(vec2(abs(bay.sub(1)).sub(0.11), abs(side.sub(mix(float(1.17), float(10.93), step(6, side)))).sub(0.085))), wn: N = fwidth(side).add(ws).max(1e-5), plate = up.mul(step(abs(u.sub(0.36)), 0.07))
  const pale = exp(abs(bay.sub(fract(sin(floor(s.div(2)).mul(12.7)).mul(437.5)).mul(0.5).add(0.2))).mul(-24)).mul(fract(sin(floor(s.div(2)).mul(7.3)).mul(917.3)).mul(0.5).add(0.15)), seam = line(s.sub(1), 6, 0.006).mul(up.oneMinus())
  const shaft = step(abs(x), 2.5).mul(step(side, 1.45)).mul(step(-0.3, u)).mul(is(CODE.plain)), form = line(u.sub(0.7), 2.4, 0.008).mul(step(u, 19.3))
  const roofed = smoothstep(-0.7, -0.8, u).mul(smoothstep(-9.5, -6.5, u)).mul(step(abs(t), 12.45))
  m.colorNode = Fn(() => {
    const col = (old.rgb as N).toVar()
    col.mulAssign(mix(1, mix(1, 0.34, max(lap, mid.mul(0.4))).mul(pane.mul(0.09).add(0.94)).mul(exp(fract(row.div(1.329)).oneMinus().mul(-4)).mul(0.3).oneMinus()), is(CODE.leaf))); col.mulAssign(mix(1, mix(1, 0.72, max(lap.mul(0.7), strips)), is(CODE.sheet)))
    // kerb paint, worn and dusty: (192,130,42) against (48,46,44) in kv_3322917_164. Dust lies on top and along the foot.
    const dust = max(up.mul(0.42), smoothstep(0.13, 0.0, u).mul(0.6)).mul(worn.r.mul(0.6).add(0.4)).clamp(0, 0.8); col.assign(mix(col, mix(mix(vec3(0.017, 0.0155, 0.014), color(0xb67e26), kerb).mul(worn.clamp(0.6, 1.3)), vec3(0.082, 0.068, 0.051), dust), is(CODE.kerb)))
    // guard rail: pale smears and a joint now and then on the beams, four nuts on every base plate (kv_3277305_100, _120)
    const g = is(CODE.guard); col.mulAssign(mix(vec3(1), mix(vec3(1), vec3(1.7), pale.mul(up.oneMinus())).mul(seam.mul(0.55).oneMinus()), g)); col.mulAssign(mix(float(1), cov(float(0.024).sub(nut), wn).mul(0.6).oneMinus().add(cov(float(0.013).sub(nut), wn).mul(0.9)), g.mul(plate)))
    col.assign(mix(col, vec3(0.13, 0.085, 0.052).mul(worn.r), exp(u.sub(0.34).max(0).mul(-11)).mul(0.62).mul(g).add(exp(u.max(0).mul(-7)).mul(0.6).mul(is(CODE.rail))).mul(worn.g).clamp(0, 0.85))) // rust and road dirt at the feet of posts and bars
    // weathered steel: blotches a hand wide and runs of dirty water, on rails and beams (kv_3277305_100)
    const blot = sin(s.mul(7.3).add(sin(u.mul(9.1).add(s.mul(2.7))).mul(1.9))).mul(sin(u.mul(17).add(s.mul(3.1)).add(t.mul(11)))).mul(0.5).add(0.5), wash = sin(s.mul(61).add(sin(s.mul(13)).mul(4))).mul(sin(s.mul(23.7))).mul(0.5).add(0.5); col.mulAssign(mix(float(1), blot.mul(0.38).add(wash.mul(up.oneMinus()).mul(0.24)).add(0.68), g.max(is(CODE.rail)).mul(smoothstep(0.05, 0.02, fwidth(s)))))
    // rain has washed dirt down from every anchor box, and in thin runs down the arms: kv_3277305_100
    const down: N = float(23.8).sub(u), box1 = fract(down.sub(down.sub(5.5).max(0).pow(2).mul(0.022))).oneMinus(), run = exp(abs(side.sub(sin(u.mul(2.3)).mul(0.05).add(0.12))).mul(-9)).mul(box1.mul(0.8).add(0.2)).mul(smoothstep(10, 10.6, u)).mul(smoothstep(25.2, 24.6, u)), thinRun = smoothstep(0.62, 0.95, sin(t.mul(19).add(x.mul(6.1))).mul(sin(t.mul(7.7).sub(x.mul(3.3)))).mul(0.5).add(0.5)).mul(smoothstep(24, 6, u).mul(0.5).add(0.5))
    col.mulAssign(mix(vec3(1), vec3(0.62, 0.59, 0.54), max(run.mul(0.8), thinRun.mul(0.3)).mul(worn.r).mul(shaft).clamp(0, 1)))
    // foot of the pylons: splashed dirt, a tar joint where the asphalt ends, faint joints of the formwork
    col.assign(mix(col, col.mul(mix(vec3(1), vec3(0.5, 0.44, 0.36), exp(u.max(0).mul(-1.9)).mul(worn.r.mul(0.5).add(0.35)).clamp(0, 0.85))).mul(form.mul(0.2).oneMinus()).mul(smoothstep(0.02, 0.035, u).mul(0.8).add(0.2)), shaft)); col.mulAssign(mix(1, mix(exp(bay.sub(1.14).max(0).mul(-22)).add(exp(bay.oneMinus().add(1).mul(-22))).mul(1.1).add(0.8), lamp.mul(0.05).add(0.09), box), is(CODE.slit))) // lamps that are off are dark glass; between the groups a grey cover with a pale end: kv_3277305_100
    // little light gets under the slab: darkest in the corner where it meets the web, open again lower down
    col.mulAssign(mix(float(1), mix(float(0.42), float(0.92), smoothstep(-1, -7, u).mul(0.6).add(smoothstep(6, 12.4, abs(t)).mul(0.55))), roofed))
    return vec4(col, 1)
  })()
  m.emissiveNode = Fn(() => {
    const from = ctx.env.u.lightDir as N, lit = smoothstep(0.46, 0.36, from.y).mul(step(from.x, 0)), n = L.night, alb: N = diffuseColor.rgb, warm = color(WARM), level = abs(normalWorld.y).oneMinus(), e = vec3(0).toVar()
    // warm lamps at the foot of each pylon and along the guard rails
    const column = step(abs(x), 7.5).mul(step(abs(t), 2.4)).mul(step(-0.4, u)); e.addAssign(alb.mul(mix(vec3(0.62, 0.6, 0.78), warm, exp(u.max(0).div(-3)))).mul(column).mul(exp(u.max(0).div(-2.4)).mul(0.42).add(0.02)).mul(level)) // dim grey above the reach of the rail lamps: durgam_cheruvu_bridge_at_night.png
    const inward: N = normalWorld.x.mul(f.dz).sub(normalWorld.z.mul(f.dx)).mul(t.sign()) // 1 where a face looks at the walkers
    e.addAssign(alb.mul(warm).mul(step(-0.2, u)).mul(exp(abs(u.sub(0.84)).mul(-1.7))).mul(smoothstep(12.6, 11.3, abs(t))).mul(smoothstep(0, 0.6, inward).mul(step(11.12, abs(t))).mul(0.7).oneMinus()).mul(max(step(11.12, abs(t)), step(abs(t), 1.02)).mul(0.5).oneMinus()).mul(0.2).mul(normalWorld.y.mul(0.35).add(0.65)).mul(cos(s.mul(Math.PI)).mul(0.22).add(0.78)))
    // the ripple rail's own lamps shine on its bars and on the edge of the deck
    e.addAssign(alb.mul(L.rail(s)).mul(smoothstep(12.2, 12.6, abs(t))).mul(smoothstep(-0.9, 0.1, u)).mul(smoothstep(2, 1.5, u)).mul(is(CODE.rail).oneMinus()).mul(mix(mix(float(1.0), float(0.4), step(0, inward)), exp(abs(abs(u.sub(0.85)).sub(abs(sin(s.sub(S0).mul(Math.PI / LENS))).mul(0.6))).mul(-6)).mul(inward.mul(0.35).add(0.65)), smoothstep(0.12, 0.3, u))))
    // floodlights under the edge and at the piers
    const main = step(0, s).mul(step(s, PY[1])), low = smoothstep(-0.55, -0.9, u), flood = L.under(x, u, main); e.addAssign(alb.mul(flood).mul(low).mul(exp(u.add(9).min(0).mul(0.11))).mul(abs(normalWorld.x.mul(f.dz).sub(normalWorld.z.mul(f.dx))).mul(0.45).add(0.55)))
    // light of the screens on the arms beside them
    e.addAssign(alb.mul(L.leaf(x, float(30))).mul(smoothstep(17, 26, u)).mul(step(u, 28.2)).mul(0.1).mul(is(CODE.plain)))
    const scan = mix(float(1), line(u, 0.062, 0.02).mul(1.35).add(0.35), smoothstep(0.05, 0.02, fwidth(u)))
    e.addAssign(L.leaf(x, u).mul(max(lap, mid).mul(0.85).oneMinus()).mul(scan).mul(pane.mul(0.15).add(0.9)).mul(1.35).mul(is(CODE.leaf)))
    e.addAssign(L.leaf(float(6), u).mul(max(lap, strips).mul(0.85).oneMinus()).mul(0.55).mul(is(CODE.sheet)))
    e.addAssign(L.rail(s).mul(is(CODE.rail)).mul(step(12, abs(t))).mul(smoothstep(0.9, 0.98, inward).mul(1.5).add(smoothstep(-0.2, 1, inward).mul(0.12)))) // a strip along the wave, on the side of the walkers
    e.addAssign(warm.mul(is(CODE.lamp)).mul(0.5)); e.addAssign(flood.mul(is(CODE.under)).mul(0.9)); e.addAssign(vec3(3, 0.12, 0.05).mul(is(CODE.red)).mul(smoothstep(-0.2, 0.6, sin(ctx.env.u.time.mul(2.4)))))
    // LED bars in the guard rail: off in the morning photographs (kv_3277305_100, _120), on in those of the late afternoon (kv_3322917_164)
    // Low sun lights the ends of the bars (kv_3322917_164). The shadow map is too coarse for bars of 24 mm that stand 15 cm apart and shades them all, so three quarters of it are given back here.
    const low5 = is(CODE.bar).mul(smoothstep(0.36, 0.2, from.y)).mul(n.oneMinus()), sunny = color(BARS).mul(ctx.env.u.sunColor as N).mul(max(dot(normalWorld, from), 0)).mul(0.75 / Math.PI).mul(low5)
    return e.mul(n).add(sunny).add(alb.mul(openSky(ctx, normalWorld)).mul(roofed.oneMinus())).add(vec3(1, 0.84, 0.62).mul(lamp).mul(is(CODE.slit)).mul(max(lit.mul(1.9), n.mul(3.2))))
  })()
  return m
}
const blend = (m: MeshStandardNodeMaterial) => { m.transparent = false; m.blending = CustomBlending; m.blendEquation = AddEquation; m.blendSrc = SrcAlphaFactor; m.blendDst = OneMinusSrcAlphaFactor; m.side = DoubleSide; return m } // in the opaque list on purpose: the lake's mirror draws only that list
/** Stays: flat ribbons that turn to the eye and are shaded as round pipes. Each is one pixel wider than it is and fades out over that rim by the exact share it covers, so it stays a steady line a kilometre away. */
export function stay(ctx: Ctx, L: Lights, origin: [number, number, number]) {
  const m = blend(new MeshStandardNodeMaterial()); m.name = 'cable-bridge stays'; m.alphaTest = 0.01; const P: N = positionGeometry; const dir: N = attribute<'vec3'>('cdir', 'vec3'), q: N = attribute<'vec4'>('cprm', 'vec4'), w: N = attribute<'vec4'>('cpos', 'vec4'), o = vec3(...origin)
  const eye: N = (cameraPosition as N).sub(o).sub(P), side: N = normalize(cross(dir, eye)), depth: N = (cameraViewMatrix as N).mul(vec4(P.add(o), 1)).z.negate().max(0.05), px: N = depth.mul(2).div((cameraProjectionMatrix as N).element(1).element(1).mul(viewportSize.y)), full: N = q.y.add(smoothstep(0.55, 0.95, abs(dot(vec3(w.z, 0, w.w), side))).mul(0.034)), r: N = full.add(px)
  // Only what runs straight along the ribbon may be handed over to the pixels: metres across and the depth. (Their quotient, handed over ready made, differs between the two triangles of a piece that passes the rider: a notch.)
  m.positionNode = P.add(side.mul(q.x).mul(r)); const sun: N = normalize(cross(dir, ctx.env.u.lightDir as N)); m.castShadowPositionNode = P.add(sun.mul(q.x).mul(q.y)).sub((ctx.env.u.lightDir as N).mul(0.45))
  const vs: N = varying(side), vm: N = varying(vec3(q.x.mul(r), full, (cameraViewMatrix as N).mul(vec4(P.add(o), 1)).z.negate().mul(2).div((cameraProjectionMatrix as N).element(1).element(1).mul(viewportSize.y)))), a: N = varying(q.z), i: N = q.w, vw: N = varying(w), vi: N = varying(i), dn: N = varying(dir)
  const S: N = normalize(vs), F: N = normalize(cross(S, normalize(dn) as N)), pw: N = vm.z.max(1e-5), H: N = vm.y.div(pw), k: N = clamp(vm.x.div(vm.y), -1, 1), thin: N = min(1, H.mul(2)), far: N = clamp(max(H, 0.5).sub(abs(vm.x).div(pw)).add(0.5), 0, 1).mul(thin) // H: half width in pixels; far: share of the pixel that is covered, summing to the same across a line wherever it falls between pixels; S across, F towards the eye
  const face: N = F.mul(dot(F, normalize((cameraPosition as N).sub(positionWorld))).sign()), kn: N = k.mul(smoothstep(0.6, 2, H)), nrm: N = normalize(S.mul(kn).add(face.mul(sqrt(kn.mul(kn).oneMinus().max(0.0))))), T: N = vec3(vw.z, 0, vw.w) // T: across the road
  m.normalNode = (cameraViewMatrix as N).mul(vec4(nrm, 0)).xyz
  const lampAt: N = dot(T, S), facing: N = abs(dot(T, face)), sgn: N = dot(T, face).sign(), str: N = abs(k.sub(lampAt.mul(sgn))) // the strip on the side that is seen
  // Pattern of the pipes, read off kv_3277305_100.jpg with a camera fitted to the stays: 0.22 m thick; along each side a white channel with round lamps, six to the metre; a bracket every metre, dark bands at 0.36 and 0.76 between;
  // a faint rib winding round. The ribbon is flat, so the bands are bent to where the line of sight meets the pipe.
  const n: N = normalize(dn), E: N = normalize((cameraPosition as N).sub(positionWorld)), lean: N = dot(n, E).div(dot(F, E).abs().max(0.2)).clamp(-4, 4), sa: N = a.add(vm.y.mul(sqrt(k.mul(k).oneMinus().max(0.0))).mul(lean)), wa: N = fwidth(sa).max(1e-5), body: N = step(COLLAR + 0.07, a), seen: N = smoothstep(0.8, 2.5, H).mul(body) // body: beyond the smooth collar at the pylon, which has neither lamps nor bands (kv_3322917_164)
  const lane: N = smoothstep(0.05, 0.25, facing), strip: N = smoothstep(0.27, 0.23, str).mul(lane), rim: N = smoothstep(0.07, 0.0, abs(str.sub(0.29))).mul(lane), bead: N = cov(float(0.021).sub(length(vec2(fract(sa.mul(6)).sub(0.5).div(6), str.mul(vm.y)))), wa.max(pw)).mul(lane)
  const bands: N = max(line(sa.sub(0.36), 1, 0.008, wa), line(sa.sub(0.76), 1, 0.008, wa)).mul(strip.oneMinus()), clip: N = line(sa, 1, 0.011, wa), turn: N = atan(dot(nrm, T), dot(nrm, cross(n, T))).div(Math.PI * 2), rib: N = line(sa.sub(turn.mul(0.6)), 0.3, 0.009, wa) // guess: the rib winds once in 0.6 m, with two starts
  m.colorNode = Fn(() => { const c = mix(color(0xf8f3e8), color(0x8d8a83), smoothstep(-0.3, -0.62, nrm.y).mul(0.85)).toVar(); c.mulAssign(rib.mul(0.07).mul(seen).oneMinus()); c.mulAssign(max(bands.mul(0.72), clip.mul(0.75)).mul(seen).oneMinus()); c.mulAssign(rim.mul(0.55).mul(seen).oneMinus())
    c.assign(mix(c, color(0x4a4843), bead.mul(seen).mul(0.85))); return c })()
  // Cover belongs here and not in the alpha of the colour: that alpha also counts in the shadow pass, where the eye is the sun 800 m away and a stay covers a hundredth of a pixel (found by the shadow agent).
  m.opacityNode = far.mul(mix(float(1), sqrt(thin).reciprocal().min(2.5), L.night)).min(1)
  m.roughnessNode = float(0.55); m.metalnessNode = float(0)
  const sky: N = openSky(ctx, nrm, 0.45)
  const dots: N = mix(float(1), line(a.sub(1 / 12), 1 / 6, 0.03).mul(2.35).add(0.15), smoothstep(0.06, 0.02, fwidth(a)))
  m.emissiveNode = Fn(() => { const c = L.stay(vw.x, vw.y, a, vi).toVar(), wide = H.mul(2), core = smoothstep(0.2, 0.1, str).mul(smoothstep(0.0, 0.2, facing)).mul(dots).mul(2.6), halo = smoothstep(1.2, 0.1, str).mul(0.22); return c.mul(mix(float(1.5), core.add(halo), smoothstep(3, 9, wide))).mul(body.mul(0.85).add(0.15)).mul(L.night).add(color(WARM).mul(0.05).mul(exp(vw.y.mul(-0.22))).mul(L.night)).add(sky.mul(0.8)) })()
  return m
}
/** Ripple rail from a distance: one card a lens, everything on it drawn from its true shape with exact cover, so it never sparkles. Fades in from CARD[0] to CARD[1] metres over the modelled lenses. */
export function railCard(ctx: Ctx, f: Frame, L: Lights, origin: [number, number, number]) {
  const m = blend(new MeshStandardNodeMaterial()); m.name = 'cable-bridge rail far'; m.depthWrite = false; m.positionNode = (positionLocal as N).add(normalize((cameraPosition as N).sub(vec3(...origin)).sub(positionLocal)).mul(0.3)); // a hand towards the eye: same place in the picture, but in front of the modelled lens over which it fades in
  const p: N = varying(positionGeometry), x: N = p.x, y: N = p.y, wy: N = fwidth(y).max(1e-4), wx: N = fwidth(x).max(1e-4)
  const arc: N = cos(x.mul(Math.PI / LENS)), sl: N = sqrt(sin(x.mul(Math.PI / LENS)).mul(0.6 * Math.PI / LENS).pow(2).add(1)), h: N = sl.mul(0.056), V: N = normalize(positionWorld.sub(cameraPosition)), D = vec3(f.dx, 0, f.dz), T = vec3(-f.dz, 0, f.dx)
  const beam = (c: N): N => cov(h.sub(abs(y.sub(c))), wy).mul(min(1, h.mul(2).div(wy))), up = beam(arc.mul(0.6).add(0.85)), dn = beam(arc.mul(-0.6).add(0.85)), graze: N = abs(dot(V, D)).div(abs(dot(V, T)).max(0.03)), P = LENS / 32, eff: N = min(P, graze.mul(0.03).add(0.024)), thick = (q: number): N => cov(float(0.03).add(graze.mul(0.025)).sub(abs(abs(x).sub(P * q))), wx), bars: N = max(line(x, P, eff.mul(0.5)), max(thick(5.5), thick(10.5))).mul(step(y, arc.mul(0.6).add(0.85)))
  const ex: N = float(LENS / 2).sub(abs(x)), plate: N = cov(float(0.038).sub(abs(y.sub(1.462))), wy).mul(min(1, float(0.076).div(wy))).mul(step(ex, 1.7)), post = (q: number): N => cov(float(0.035).add(graze.mul(0.03)).sub(abs(ex.sub(q))), wx).mul(step(y, 1.45)).mul(min(1, float(0.07).div(wx))), posts: N = post(0.58), beams: N = max(up, dn)
  m.colorNode = (vec4 as N)(mix(mix(color(BARS), color(TUBE), beams), color(PLATE), plate), max(max(beams, plate), max(bars, posts)).clamp(0, 1).mul(smoothstep(CARD[0], CARD[1], length((positionWorld as N).sub(cameraPosition))))) as N; m.roughnessNode = float(0.45); m.metalnessNode = mix(float(METAL[1]), float(METAL[0]), max(beams, plate))
  // round pipes: their upper half looks at the sky, as long as they are thicker than a pixel or two
  const kU: N = y.sub(arc.mul(0.6).add(0.85)).div(h), kD: N = y.sub(arc.mul(-0.6).add(0.85)).div(h), kk: N = mix(kD, kU, step(abs(kU), abs(kD))).clamp(-1, 1).mul(smoothstep(1, 0.3, wy.div(h))), out: N = T.mul(dot(V, T).sign().negate())
  m.normalNode = (cameraViewMatrix as N).mul(vec4(normalize(out.add((vec3(0, 1, 0) as N).mul(kk.mul(1.1).mul(beams).add(plate.mul(0.8))))) as N, 0)).xyz
  const rel = positionWorld.xz.sub(vec2(f.x, f.z)), s: N = rel.x.mul(f.dx).add(rel.y.mul(f.dz)), t: N = rel.y.mul(f.dx).sub(rel.x.mul(f.dz)); const inside: N = smoothstep(-0.03, 0.03, dot(V, T).mul(t.sign())); m.emissiveNode = L.rail(s).mul(mix(mix(float(1.5), float(0.25), inside), mix(float(0.05), float(1.2), inside), beams)).mul(plate.mul(0.8).oneMinus()).mul(step(12, abs(t))).add(color(WARM).mul(mix(float(0.025), float(0.012), step(12, abs(t))))).mul(L.night).add((diffuseColor.rgb as N).mul(openSky(ctx, out)).mul(mix(float(2.4), float(1), inside))) // seen from the lake the rail has the whole sky in front of it: durgam_cheruvu_97127.jpg
  return m
}
/** Colour of the wave on the paving beside it, added on top of the footway and only drawn at night: long_exposure_of_cable_bridge_on_durgam_cheruvu.jpg. uv: metres along, metres in from the rail. */
export function floorGlow(ctx: Ctx, L: Lights) {
  const m = new MeshBasicNodeMaterial(); m.name = 'cable-bridge floor glow'; m.transparent = true; m.blending = AdditiveBlending; m.depthWrite = false; m.fog = false; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; m.side = DoubleSide
  const q: N = uv(), d: N = q.y, low = cos(q.x.sub(S0).mul(Math.PI * 2 / LENS)).mul(-0.3).add(0.7) // the wave comes down to a hand above the paving in the middle of every lens
  m.colorNode = L.rail(q.x).mul(float(0.09).div(d.mul(d).mul(3).add(0.35)).mul(smoothstep(1.6, 0.9, d))).mul(low).mul(L.night).mul(smoothstep(110, 50, length((positionWorld as N).sub(cameraPosition)))) as N
  return m
}
