// The bicycle: a gents' roadster as millions ride it in India (Hero, Atlas, Avon): lugged steel frame, swept bars with rod brakes, sprung
// leather saddle, steel mudguards with a white tail, carrier, bell, dynamo lamp, double-leg stand. Modelled here in code.
// Wheelbase, tyre radius, head angle and trail are those of physics (params.ts), so the wheels stand where the tyres push.
// guess: lengths of single parts follow the usual 22 inch roadster frame, not one measured machine.
import { Kit, KIND, add, type P3 } from './kit.ts'
import { VEHICLES } from './params.ts'
/** Moving parts, the same numbers for every machine. */
export const PART = { frame: 0, steer: 1, fork: 2, wheelF: 3, wheelR: 4, swing: 5, crank: 6, pedL: 7, pedR: 8, stand: 9, needle: 10, mirL: 11, mirR: 12 } as const
export const PARTS = 13
export interface Dial { c: P3; /** towards the rider */ n: P3; /** km/h at the end of the scale, angle of the needle there, radians clockwise from 0 km/h */ max: number; sweep: number }
export interface Model {
  kit: Kit; /** see-through parts */ glass: Kit; pivot: P3[]; /** steering axis, upwards */ axis: P3; rF: number; rR: number
  rider: { seat: P3; gripL: P3; gripR: P3; pegL: P3; pegR: P3; /** the way the bar runs outwards at the right grip */ bar: P3 }
  crank: { r: number; x: number } | null; dial: Dial | null; /** turn that folds the stand up, radians about x */ standUp: number; head: P3; tail: P3; /** pivot to rear axle, for the suspension */ arm: number
  chain: number
}
const BLACK = 0x17181a, CHROME = 0xcfd2d4, PAINT = 0x0f3d2c, GOLD = 0xb9923f

export function roadster(level = 2): Model {
  const V = VEHICLES.cycle, k = new Kit(), glass = new Kit(), R = V.Rf, zf = -V.L / 2, zr = V.L / 2, cs = Math.cos(V.caster), sn = Math.sin(V.caster), hi = level >= 1, S = (n: number) => hi ? n : Math.max(4, Math.round(n * .6))
  const axF: P3 = [0, R, zf], axR: P3 = [0, R, zr], off = R * sn - V.trail * cs, foot: P3 = [0, R - off * sn, zf + off * cs], at = (s: number, d = 0, x = 0): P3 => [x, foot[1] + s * cs - d * sn, foot[2] + s * sn + d * cs]
  const bb: P3 = [0, .285, .075], st = (l: number, x = 0): P3 => [x, bb[1] + l * .9336, bb[2] + l * .3584], seat: P3 = [0, .962, .318]
  const paint = () => k.mat(PAINT, .22, 0, KIND.paint), chrome = () => k.mat(CHROME, .16, 1), black = () => k.mat(BLACK, .45), steel = () => k.mat(0x8d9093, .4, 1)
  // ---- frame: tubes and lugs
  k.on(PART.frame); paint(); const h0 = at(.425), h1 = at(.615), top0 = at(.575), low0 = at(.46)
  k.bar(at(.405), at(.635), .0195, .0195, S(12)); k.bar(st(.0), st(.6), .0145, .0145, S(12)); k.bar(top0, st(.545), .0132, .0132, S(12)); k.bar(low0, bb, .0148, .0148, S(12))
  for (const p of [[at(.4), at(.44)], [at(.6), at(.64)]] as const) k.bar(p[0], p[1], .0235, .0235, S(12), true)
  k.bar(st(.515), st(.575), .0182, .0182, S(12), true); k.bar([-.036, bb[1], bb[2]], [.036, bb[1], bb[2]], .023, .023, S(12), true); void h0; void h1
  for (const x of [-1, 1]) {
    k.tube([[x * .018, bb[1], bb[2] + .02], [x * .032, .295, .2], [x * .056, .325, .43], [x * .058, R, zr]], [.0105, .0105, .009, .008], S(8)); k.tube([st(.55, x * .014), [x * .034, .66, .37], [x * .056, .43, .49], [x * .058, R + .012, zr]], .0074, S(8))
    k.box([x * .058, R, zr], [.007, .04, .05], .003)
  }
  // seat post, clamp, sprung leather saddle
  chrome().bar(st(.57), st(.67), .0128, .0128, S(10)); const sx = seat[2] - .01; k.bar([0, .912, sx - .02], [0, .912, sx + .06], .013, .013, 8, true)
  for (const x of [-1, 1]) { k.tube(Array.from({ length: hi ? 40 : 16 }, (_, i) => { const a = i / (hi ? 8 : 4) * Math.PI * 2, y = .895 + i / (hi ? 39 : 15) * .05; return [x * .062 + Math.cos(a) * .017, y, sx + .09 + Math.sin(a) * .017] as P3 }), .0032, 4); k.tube([[x * .02, .93, sx - .15], [x * .03, .912, sx - .05], [x * .055, .897, sx + .09]], .0045, 6) }
  k.mat(0x5a321b, .5); { const s = [[-.165, .017, .019, .955], [-.15, .024, .024, .96], [-.09, .031, .024, .957], [-.02, .05, .026, .951], [.05, .088, .03, .95], [.1, .104, .03, .955], [.125, .098, .024, .962]] as const; k.loft(s.map(([z, w, h, y]) => ({ c: [0, y, sx + z] as P3, u: [w, 0, 0] as P3, v: [0, h, 0] as P3, e: 2.6, b0: PART.frame })), S(16), .008, .012) }
  // ---- guards. The rear one ends in white, as the law wants
  const guard = [[-.03, -.012], [-.027, .004], [-.012, .0135], [.012, .0135], [.027, .004], [.03, -.012], [.026, -.011], [.022, .001], [.01, .0095], [-.01, .0095], [-.022, .001], [-.026, -.011]] as const
  const rib = (c: P3, a0: number, a1: number, n: number) => k.ring(c, R + .021, guard, n, a0, a1)
  paint(); rib(axR, -1.12, 1.62, S(30)); k.mat(0xe9e7df, .4); rib(axR, 1.62, 2.02, S(6)); k.mat(GOLD, .4, .4); k.ring(axR, R + .0352, [[-.0015, 0], [.0015, 0], [.0015, .001], [-.0015, .001]], S(30), -1.1, 1.6)
  steel(); for (const x of [-1, 1]) for (const a of [.75, 1.75]) k.bar([x * .06, R, zr], [x * .03, R + Math.cos(a) * (R + .02), zr + Math.sin(a) * (R + .02)], .0023, .0023, 5)
  // carrier with its sprung clip
  black(); const cy = .735; for (const x of [-1, 1]) { k.tube([[x * .03, .752, .4], [x * .066, cy, .47], [x * .068, cy, .78], [x * .05, cy, .83], [0, cy, .835]], .0052, S(7)); k.bar([x * .062, R + .02, zr], [x * .067, cy, .6], .0045, .0045, 6); k.bar([x * .024, cy, .45], [x * .024, cy, .83], .0036, .0036, 5) }
  for (const z of [.5, .62, .74]) k.bar([-.067, cy, z], [.067, cy, z], .0038, .0038, 5); chrome(); k.tube([[-.03, cy + .012, .5], [-.034, cy + .016, .79], [0, cy + .022, .81], [.034, cy + .016, .79], [.03, cy + .012, .5]], .0036, 6)
  // reflector, lamp and pump
  k.mat(0x9c0f12, .2, 0, KIND.tail).blob([0, .62, .875], [.026, .026, .009], 6, 12); chrome().lathe([0, .62, .866], [0, 0, 1], [[.029, -.002], [.029, .006], [.025, .008]], S(14))
  k.mat(0xb8bbbd, .35, .8).bar(add(st(.12), [0, 0, -.028]), add(st(.46), [0, 0, -.028]), .009, .009, 8, true)
  // chain guard: a long steel box over the upper run, as on every roadster with a half case
  paint(); { const x = .05, y0 = bb[1], z0 = bb[2]; const out: P3[] = [], N = S(12); for (let i = 0; i <= N; i++) { const a = -2.1 + 2.1 * i / N; out.push([x, y0 + Math.cos(a) * .112, z0 + Math.sin(a) * .112]) } out.push([x, y0 + .098, z0 + .16], [x, R + .062, zr - .1], [x, R + .05, zr + .01]); const w = .0135; const rows = [out.map(p => [x - w, p[1], p[2]] as P3), out, out.map(p => [x + w, p[1], p[2]] as P3)]; k.grid([out.map(p => [x - w, p[1] - .02, p[2]] as P3), rows[0], out.map(p => [x - w * .6, p[1] + .004, p[2]] as P3), out.map(p => [x + w * .6, p[1] + .004, p[2]] as P3), rows[2], out.map(p => [x + w, p[1] - .02, p[2]] as P3)], false, false, false) }
  // chain: two runs, links drawn by the shader
  { const rc = .094, rs = .036, x = .05; k.mat(0x6d6a63, .5, .9, KIND.chain); const run = (a: P3, b: P3, s: number) => { const i0 = k.n, w = .004, h = .0055, L = Math.hypot(b[1] - a[1], b[2] - a[2]); for (const [p, l] of [[a, 0], [b, L]] as const) for (const [dx, dy, nx, ny] of [[-w, h, 0, 1], [w, h, 0, 1], [w, h, 1, 0], [w, -h, 1, 0], [w, -h, 0, -1], [-w, -h, 0, -1], [-w, -h, -1, 0], [-w, h, -1, 0]]) k.v(x + dx, p[1] + dy, p[2], nx, ny, 0, l * s / 2 + .5, (dy > 0 ? .2 : .8)); for (let q = 0; q < 8; q += 2) { const A = i0 + q, B = A + 1, C = A + 8, D = C + 1; k.tri(A, B, C).tri(B, D, C) } }; run([0, bb[1] + rc, bb[2]], [0, R + rs, zr], 1); run([0, bb[1] - rc, bb[2]], [0, R - rs, zr], -1) }
  // ---- crank set
  k.on(PART.crank); chrome(); const cr = .17, cx = .078; k.bar([-cx, bb[1], bb[2]], [cx, bb[1], bb[2]], .009, .009, 8); for (const x of [1, -1]) { k.tube([[x * cx, bb[1], bb[2]], [x * (cx + .004), bb[1] + x * cr * .5, bb[2]], [x * (cx + .008), bb[1] + x * cr, bb[2]]], [.0125, .0095, .0105], 8, true) }
  steel(); { const N = S(44), r = .094; k.ring([.05, bb[1], bb[2]], r, [[-.0018, -.012], [.0018, -.012], [.0018, .003], [-.0018, .003]], N); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; k.bar([.05, bb[1] + Math.cos(a) * .018, bb[2] + Math.sin(a) * .018], [.05, bb[1] + Math.cos(a) * (r - .01), bb[2] + Math.sin(a) * (r - .01)], .0055, .0045, 5) } }
  for (const x of [1, -1]) { k.on(x > 0 ? PART.pedR : PART.pedL); const p: P3 = [x * (cx + .06), bb[1] + x * cr, bb[2]]; steel().bar([x * (cx + .01), p[1], p[2]], [x * (cx + .108), p[1], p[2]], .0052, .0052, 6, true); black(); for (const z of [-.034, .034]) k.box([p[0], p[1], p[2] + z], [.088, .02, .022], .004); k.mat(0xd08a1a, .3); for (const z of [-.0455, .0455]) k.box([p[0], p[1], p[2] + z], [.05, .011, .003]) }
  // ---- double-leg stand, folded: modelled down
  k.on(PART.stand); black(); for (const x of [-1, 1]) k.tube([[x * .064, R - .01, zr], [x * .085, .13, zr + .03], [x * .1, .012, zr + .04], [x * .1, .012, zr - .02]], .0055, 6); k.bar([-.09, .11, zr + .031], [.09, .11, zr + .031], .005, .005, 6)
  // ---- all that turns with the bars
  k.on(PART.steer); paint(); for (const x of [-1, 1]) k.tube([at(.385, 0, x * .052), at(.25, -.002, x * .056), at(.12, -.014, x * .056), [x * .055, R, zf]], [.0125, .0112, .0095, .0072], S(9)); k.box(at(.392), [.128, .026, .036], .01, -V.caster)
  steel(); for (const x of [-1, 1]) k.box([x * .055, R, zf], [.006, .032, .022], .002); paint(); rib(axF, -.62, 1.42, S(24)); k.mat(GOLD, .4, .4); k.ring(axF, R + .0352, [[-.0015, 0], [.0015, 0], [.0015, .001], [-.0015, .001]], S(24), -.6, 1.4); chrome().blob([0, R + Math.cos(-.62) * (R + .034), zf + Math.sin(-.62) * (R + .034)], [.008, .014, .014], 6, 8)
  steel(); for (const x of [-1, 1]) k.bar([x * .058, R, zf], [x * .03, R + Math.cos(1.25) * (R + .02), zf + Math.sin(1.25) * (R + .02)], .0023, .0023, 5)
  chrome(); const stem = at(.72); k.bar(at(.62), stem, .0112, .0112, S(10)); k.bar(stem, at(.735, -.055), .0112, .0125, S(10), true); const bar = at(.735, -.055)
  const half: P3[] = [[0, bar[1], bar[2]], [.07, bar[1] + .004, bar[2] - .004], [.15, bar[1] + .02, bar[2] + .004], [.225, bar[1] + .034, bar[2] + .045], [.262, bar[1] + .026, bar[2] + .12], [.278, bar[1] + .014, bar[2] + .21], [.288, bar[1] + .002, bar[2] + .315]]
  const grip = (s: number): P3 => [half[5][0] * s + .002 * s, half[5][1] - .004, half[5][2] + .035]
  for (const s of [1, -1]) {
    chrome().tube(half.map(p => [p[0] * s, p[1], p[2]] as P3), .0112, S(10)); k.mat(0x232425, .8).bar([half[5][0] * s - .002 * s, half[5][1] + .003, half[5][2] - .03], [half[6][0] * s, half[6][1], half[6][2]], .0165, .0168, S(12), true); k.mat(0x232425, .8).lathe([half[5][0] * s - .002 * s, half[5][1] + .003, half[5][2] - .03], [0, 0, 1], [[.0112, -.002], [.021, 0], [.021, .005], [.0165, .006]], S(12))
    // rod brake: the lever runs under the grip, its rods meet at the stem
    chrome().tube([[half[6][0] * s, half[6][1] - .035, half[6][2] - .015], [half[5][0] * s, half[5][1] - .034, half[5][2] - .02], [half[4][0] * s, half[4][1] - .026, half[4][2]], [half[3][0] * s, half[3][1] - .02, half[3][2] - .006], [half[2][0] * s, half[2][1] - .02, half[2][2]], [.03 * s, bar[1] - .02, bar[2] + .008]], .0042, 6)
  }
  k.bar([0, bar[1] - .02, bar[2] + .006], at(.41, -.034), .0036, .0036, 6); for (const x of [-1, 1]) { k.tube([at(.41, -.034), at(.36, -.03, x * .04), at(.27, -.022, x * .045)], .0036, 6); black().box(at(.262, -.006, x * .036), [.012, .014, .05], .003, -V.caster); chrome() }
  // bell on the left, lamp in front
  k.lathe([-.125, bar[1] + .034, bar[2] + .004], [0, 1, -.15], [[.012, -.014], [.027, -.005], [.0275, .002], [.024, .012], [.014, .019], [.004, .022], [.004, .026], [.0001, .027]], S(18)); k.bar([-.125, bar[1] + .024, bar[2] + .03], [-.128, bar[1] + .02, bar[2] + .052], .003, .005, 6, true)
  const lamp = at(.56, -.085); black().bar(at(.6, -.02), add(lamp, [0, .014, .03]), .006, .006, 6); k.mat(0x1a1b1d, .3).lathe(add(lamp, [0, 0, .055]), [0, -.05, -1], [[.0001, -.004], [.018, 0], [.032, .018], [.0385, .045], [.04, .058]], S(20)); chrome().lathe(add(lamp, [0, 0, .055]), [0, -.05, -1], [[.0415, .05], [.0425, .062], [.037, .066]], S(20)); k.mat(0xe8e6da, .08, 0, KIND.head).lathe(add(lamp, [0, 0, .055]), [0, -.05, -1], [[.0385, .061], [.03, .068], [.016, .073], [.0001, .0745]], S(20))
  // ---- wheels: tyre, steel rim, hub, laced spokes, and a faint disc that stands in for them at speed
  for (const f of [true, false]) {
    const c = f ? axF : axR; k.on(f ? PART.wheelF : PART.wheelR); const n = S(56); k.mat(0x1b1b1c, .92).ring(c, R - .0175, [[-.0175, -.004], [-.016, .008], [-.0095, .0155], [0, .0175], [.0095, .0155], [.016, .008], [.0175, -.004], [.012, -.014], [-.012, -.014]].map(([x, r]) => [x, r] as const), n)
    chrome().ring(c, R - .036, [[-.0135, .006], [-.0145, -.004], [-.006, -.0085], [.006, -.0085], [.0145, -.004], [.0135, .006]], n); k.mat(0x9fa3a6, .35, 1).lathe(add(c, [-.04, 0, 0]), [1, 0, 0], [[.0001, -.012], [.007, -.012], [.007, 0], [.026, 0], [.026, .004], [.013, .008], [.013, .072], [.026, .076], [.026, .08], [.007, .08], [.007, .092], [.0001, .092]], S(14))
    if (!f) steel().ring([.05, c[1], c[2]], .036, [[-.0015, -.012], [.0015, -.012], [.0015, .003], [-.0015, .003]], S(20))
    k.mat(0xc9ccce, .25, 1, KIND.spoke); const N = f ? 32 : 40; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, side = i & 1 ? 1 : -1, b = a + (i & 2 ? 1 : -1) * .95; k.bar([c[0] + side * .037, c[1] + Math.cos(b) * .023, c[2] + Math.sin(b) * .023], [c[0] + side * .003, c[1] + Math.cos(a) * (R - .043), c[2] + Math.sin(a) * (R - .043)], .0011, .0011, 3) }
    glass.on(f ? PART.wheelF : PART.wheelR).mat(0xb9bcbf, .3, .6, KIND.blur); for (const q of [1, -1]) glass.lathe(add(c, [q * .012, 0, 0]), [q, 0, 0], [[R - .046, 0], [.03, .012]], S(28))
  }
  k.on(PART.frame); const pivot: P3[] = Array.from({ length: PARTS }, () => [0, 0, 0] as P3); pivot[PART.steer] = at(.6); pivot[PART.fork] = at(.6); pivot[PART.wheelF] = axF; pivot[PART.wheelR] = axR; pivot[PART.crank] = bb; pivot[PART.pedR] = [cx + .06, bb[1] + cr, bb[2]]; pivot[PART.pedL] = [-cx - .06, bb[1] - cr, bb[2]]; pivot[PART.stand] = [0, R - .01, zr]
  return { kit: k, glass, pivot, axis: [0, cs, sn], rF: R, rR: R, rider: { seat, gripL: grip(-1), gripR: grip(1), pegL: [-cx - .06, bb[1], bb[2]], pegR: [cx + .06, bb[1], bb[2]], bar: [.12, .06, 1] }, crank: { r: cr, x: cx + .06 }, dial: null, standUp: 1.62, head: add(lamp, [0, 0, -.02]), tail: [0, .62, .89], arm: 1, chain: .094 }
}
