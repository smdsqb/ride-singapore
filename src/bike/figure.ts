// The stand-in rider, built in code on the 32 bones of the people assets: shirt, jeans, shoes, hands closed round a bar, office backpack,
// full-face helmet for the motor machines and an open one for the bicycle. Used until (or unless) public/assets/people/rider.glb exists.
import { Kit, KIND, add, cross, unit, type P3, type Ring } from './kit.ts'
import { ARM, B, LEG, NB, standRest, Rig } from './rig.ts'
import { PARTS } from './cycle.ts'
/** height, half width, half depth, middle, bones and share, looseness */
const SHIRT = [[.865, .186, .136, .010, 0, 0, 0, .9], [.92, .184, .134, .010, 0, 0, 0, .7], [.98, .176, .126, .008, 0, 1, .4, .45], [1.05, .168, .118, .006, 1, 2, .3, .35], [1.13, .167, .115, .006, 2, 1, .3, .3], [1.21, .172, .117, .006, 2, 3, .35, .22], [1.29, .180, .121, .008, 3, 2, .3, .15], [1.36, .183, .118, .011, 3, 3, 0, .1], [1.41, .165, .104, .014, 3, 3, 0, 0], [1.442, .122, .086, .018, 3, 3, 0, 0], [1.462, .078, .068, .020, 3, 4, .3, 0], [1.482, .060, .060, .020, 4, 3, .4, 0]] as const
export interface Wear { shirt: number; trousers: number; shoes: number; helmet: number; bag: number; skin: number; open: boolean }
export function figure(w: Wear, level = 2): Kit {
  const k = new Kit(), R = standRest(), rig = new Rig(R), b = (i: number) => PARTS + i, J = (i: number): P3 => [R[i * 3], R[i * 3 + 1], R[i * 3 + 2]], hi = level >= 1, S = hi ? 16 : 8, X: P3 = [1, 0, 0]
  const ring = (y: number, hw: number, hd: number, z: number, b0: number, b1 = 0, w1 = 0, loose = 0, x = 0, e = 2.3): Ring => ({ c: [x, y, z], u: [hw, 0, 0], v: [0, 0, hd], e, b0: b(b0), b1: b(b1), w1, loose })
  // ---- jeans: seat, then two legs. Everything runs upwards so that the skin faces out
  k.mat(w.trousers, .88); k.loft([ring(.80, .10, .098, .012, 0, 0, 0, 0, 0, 2.2), ring(.845, .158, .116, .014, 0, 0, 0, 0, 0, 2.5), ring(.90, .172, .122, .012, 0), ring(.96, .166, .114, .008, 0), ring(1.02, .152, .104, .006, 1, 0, .4)], S + 4, .02)
  for (const s of [-1, 1]) {
    const l = s > 0 ? LEG : 0, H = J(B.thigh + l), K = J(B.shin + l), F = J(B.foot + l), P = (t: number): P3 => t < 1 ? [H[0] + (K[0] - H[0]) * t, H[1] + (K[1] - H[1]) * t, H[2]] : [K[0] + (F[0] - K[0]) * (t - 1), K[1] + (F[1] - K[1]) * (t - 1), K[2] + (F[2] - .012 - K[2]) * (t - 1)]
    const rg = (t: number, rx: number, rz: number, b0: number, b1: number, w1: number, loose = .1, dz = 0): Ring => { const c = P(t); return { c: [c[0], c[1], c[2] + dz], u: [rx, 0, 0], v: [0, 0, rz], e: 2.15, b0: b(b0 + l), b1: b(b1 + l), w1, loose } }, T = B.thigh, N = B.shin
    k.mat(w.trousers, .88); k.loft([rg(1.93, .052, .060, N, N, 0, .5), rg(1.75, .051, .058, N, N, 0, .35, .004), rg(1.45, .056, .062, N, N, 0, .15, .010), rg(1.22, .058, .064, N, N, 0, .1, .010), rg(1.08, .058, .064, N, T, .22, .1, .002), rg(1, .060, .066, N, T, .5, 0, -.004), rg(.92, .063, .068, T, N, .22, 0, -.002), rg(.75, .070, .075, T, T, 0, .12), rg(.5, .078, .083, T, T, 0, .12), rg(.25, .086, .092, T, T, 0, .08, .003), { ...rg(.02, .084, .100, T, T, 0, 0, .008), b1: b(0), w1: .25 }, { ...rg(-.13, .072, .096, T, T, 0, 0, .010), b1: b(0), w1: .7 }], S)
    // ---- shoe: upper and a pale sole; the front third belongs to the toes
    const ft = F, foot = b(B.foot + l), toe = b(B.toe + l), q = (z: number, hw: number, y0: number, y1: number, tw: number): Ring => ({ c: [ft[0] + s * .006 * Math.min(1, Math.max(0, -z * 6)), (y0 + y1) / 2, ft[2] + z], u: [hw, 0, 0], v: [0, (y1 - y0) / 2, 0], e: 2.7, b0: foot, b1: toe, w1: tw })
    k.mat(w.shoes, .7); k.loft([q(.062, .026, .022, .088, 0), q(.045, .034, .018, .102, 0), q(.0, .037, .016, .108, 0), q(-.045, .039, .016, .092, 0), q(-.09, .044, .016, .072, 0), q(-.13, .047, .016, .058, .5), q(-.17, .044, .016, .050, 1), q(-.196, .030, .018, .040, 1)], S, .008, .008)
    k.mat(0xd9d6cd, .75); k.loft([q(.066, .029, .0, .026, 0), q(.045, .037, .0, .024, 0), q(-.045, .040, .0, .022, 0), q(-.09, .046, .0, .021, 0), q(-.13, .049, .0, .021, .5), q(-.17, .046, .001, .022, 1), q(-.200, .030, .005, .026, 1)], S, .005, .005)
  }
  // ---- arms: sleeve to the wrist, then the fist
  for (const s of [-1, 1]) {
    const a = s > 0 ? ARM : 0, U = J(B.uparm + a), H = J(B.hand + a), E = J(B.fore + a), d = unit([H[0] - U[0], H[1] - U[1], H[2] - U[2]]), side = unit(cross(d, [0, 0, 1])), fwd = cross(side, d)
    const at = (t: number): P3 => t < 1 ? [U[0] + (E[0] - U[0]) * t, U[1] + (E[1] - U[1]) * t, U[2] + (E[2] - U[2]) * t] : [E[0] + (H[0] - E[0]) * (t - 1), E[1] + (H[1] - E[1]) * (t - 1), E[2] + (H[2] - E[2]) * (t - 1)]
    const rg = (t: number, r: number, r2: number, b0: number, b1: number, w1: number, loose: number): Ring => ({ c: at(t), u: [side[0] * r, side[1] * r, side[2] * r], v: [fwd[0] * r2, fwd[1] * r2, fwd[2] * r2], e: 2.1, b0: b(b0), b1: b(b1), w1, loose })
    const u = B.uparm + a, t = B.uptwist + a, f = B.fore + a, ft = B.fortwist + a, h = B.hand + a, cl = B.clavi + a
    k.mat(w.shirt, .85); k.loft([rg(1.9, .034, .036, ft, h, .3, .15), rg(1.82, .040, .042, ft, ft, 0, .4), rg(1.55, .043, .046, ft, f, .4, .5), rg(1.25, .047, .050, f, f, 0, .5), rg(1.08, .048, .051, f, t, .25, .35), rg(1, .049, .053, f, t, .5, .25), rg(.9, .050, .055, t, f, .25, .4), rg(.65, .053, .058, t, t, 0, .5), rg(.35, .058, .062, u, t, .4, .4), rg(.12, .063, .066, u, u, 0, .2), rg(.0, .066, .068, u, cl, .5, 0)], S - 2)
    // the ball of the shoulder closes the sleeve and sits half inside the shirt
    k.on(b(u), b(cl), .5).blob([U[0] + s * -.004, U[1] - .010, U[2]], [.064, .062, .066], hi ? 9 : 5, hi ? 14 : 8)
    // hand round the bar: palm, four fingers, thumb. K runs from the little finger to the forefinger, N from the palm to the bar
    const g: P3 = [H[0] + rig.grip[s > 0 ? 3 : 0], H[1] + rig.grip[s > 0 ? 4 : 1], H[2] + rig.grip[s > 0 ? 5 : 2]], K: P3 = [rig.knuckle[s > 0 ? 3 : 0], rig.knuckle[s > 0 ? 4 : 1], rig.knuckle[s > 0 ? 5 : 2]], D = unit([R[(B.fing + a) * 3] - H[0], R[(B.fing + a) * 3 + 1] - H[1], R[(B.fing + a) * 3 + 2] - H[2]]), N = unit([g[0] - H[0] - D[0] * .082, g[1] - H[1] - D[1] * .082, g[2] - H[2] - D[2] * .082])
    const pt = (dd: number, n: number, q: number): P3 => [H[0] + D[0] * dd + N[0] * n + K[0] * q, H[1] + D[1] * dd + N[1] * n + K[1] * q, H[2] + D[2] * dd + N[2] * n + K[2] * q], v3 = (v: P3, m: number): P3 => [v[0] * m, v[1] * m, v[2] * m]
    k.mat(w.skin, .55); k.on(b(h)); const pr = (dd: number, wK: number, th: number, n = 0): Ring => ({ c: pt(dd, n, 0), u: v3(K, wK), v: v3(N, th), e: 2.5, b0: b(h) })
    k.loft([pr(-.035, .026, .022, .002), pr(.0, .029, .021), pr(.03, .038, .019, -.002), pr(.062, .044, .0175, -.004), pr(.085, .043, .015, -.004)], S, .004, .008)
    const rb = .0185 + .0095 // bar plus half a finger
    for (let i = 0; i < 4; i++) { const q = -.033 + i * .0215, pts: P3[] = [], M = hi ? 9 : 5; for (let j = 0; j <= M; j++) { const an = -.55 + j / M * 3.5, L = .082; pts.push(pt(L + Math.sin(an) * rb * 1.05, .03 - Math.cos(an) * rb, q)) } k.on(b(h)).tube(pts, pts.map((_, j) => (.0104 - .0018 * j / M) * (i === 0 ? .88 : 1)), hi ? 8 : 5, true) }
    k.tube([pt(.012, .004, .026), pt(.034, .018, .044), pt(.056, .036, .052), pt(.080, .056, .044), pt(.092, .062, .030)], [.0135, .0125, .0112, .0102, .0082], hi ? 8 : 5, true)
  }
  // the belly alone, for the view from the saddle: there everything after this point is left out
  k.mat(w.shirt, .85); k.loft(SHIRT.filter(q => q[0] < 1.2).map(([y, hw, hd, z, a, c, t, l]) => ring(y, hw, hd, z, a, c, t, l, 0, 2.5)), S + 8, 0, .03); k.cut = k.idx.length
  // ---- shirt, worn loose over the belt
  k.mat(w.shirt, .85); k.loft(SHIRT.map(([y, hw, hd, z, a, c, t, l]) => ring(y, hw, hd, z, a, c, t, l, 0, y > 1.4 ? 2 : 2.5)), S + 8)
  k.mat(w.shirt, .8); k.loft([ring(1.462, .066, .066, .016, 4, 3, .4, 0, 0, 2), ring(1.492, .061, .064, .020, 4, 3, .2, 0, 0, 2)], S) // collar
  // ---- neck and head
  k.mat(w.skin, .55); k.loft([ring(1.44, .056, .058, .020, 3, 4, .4, 0, 0, 2), ring(1.49, .053, .056, .016, 4, 3, .2, 0, 0, 2), ring(1.54, .055, .060, .008, 4, 5, .6, 0, 0, 2)], S)
  const hd = b(B.head); k.on(hd); const c: P3 = [0, 1.632, -.004]
  if (w.open) {
    k.mat(w.skin, .52).blob(add(c, [0, -.002, 0]), [.076, .112, .096], hi ? 14 : 8, S + 4, 2.25); k.blob(add(c, [0, -.066, -.045]), [.052, .046, .048], 8, S, 2.3) // face and jaw
    k.blob(add(c, [0, -.012, -.100]), [.0125, .024, .016], 6, 8); for (const s of [-1, 1]) { k.mat(w.skin, .55).blob(add(c, [s * .078, -.008, .008]), [.010, .030, .018], 6, 8); k.mat(0x15110f, .5).blob(add(c, [s * .031, .010, -.090]), [.014, .0065, .006], 5, 8); k.mat(0x120e0c, .9).blob(add(c, [s * .032, .031, -.092]), [.019, .0045, .006], 4, 8) }
    k.mat(0x120e0c, .8).blob(add(c, [0, .022, .018]), [.0815, .102, .096], hi ? 12 : 8, S + 4, 2.2); k.mat(0x7a3f33, .55).blob(add(c, [0, -.056, -.090]), [.020, .0055, .008], 4, 8) // hair, mouth
    // bicycle helmet: shell with a rim, ribs along it leave the vents dark
    k.mat(0x16181a, .7); dome(k, add(c, [0, .040, .006]), [.100, .098, .132], .0, S, 0); k.mat(w.helmet, .3); for (const x of [-.074, -.044, -.0145, .0145, .044, .074]) { const pts: P3[] = [], q = Math.sqrt(Math.max(0, 1 - (x / .104) ** 2)); for (let i = 0; i <= 12; i++) { const a = -.02 + i / 12 * (Math.PI + .04); pts.push([x * 1.02, c[1] + .038 + Math.sin(a) * .106 * q, c[2] + .006 - Math.cos(a) * .142 * q]) } k.tube(pts, .0105, 6, true) }
    k.tube(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [Math.cos(a) * .101, c[1] + .036 + .012 * Math.cos(a * 2), c[2] + .006 + Math.sin(a) * .134] as P3 }), .0095, 6, false, true)
    k.mat(0x1a1a1a, .8); for (const s of [-1, 1]) k.tube([add(c, [s * .094, .03, .0]), add(c, [s * .084, -.03, -.006]), add(c, [s * .050, -.095, -.018]), add(c, [0, -.112, -.026])], .003, 4)
  } else {
    // full-face helmet: shell, chin bar, dark visor, rubber edge
    const o = add(c, [0, .012, .004]); k.mat(w.helmet, .16, 0, KIND.paint); shell(k, o, [.128, .142, .152], S * 2, hi ? 22 : 12); k.mat(0x0c0d0f, .06, .1); visor(k, o, [.1305, .1445, .155], S, 8)
    k.mat(0x101112, .75).tube(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return [Math.cos(a) * .098, o[1] - .118 - .012 * Math.sin(a), o[2] + .008 + Math.sin(a) * .112] as P3 }), .010, 6, false, true); k.mat(0xb9bcbd, .4, .3); for (const s of [-1, 1]) k.lathe([s * .1265, o[1] + .012, o[2] - .028], [s, 0, 0], [[.019, 0], [.019, .005], [.012, .009], [.0001, .009]], 14)
    k.mat(0xd9dcda, .35); const z0 = .0095; for (const s of [-1, 1]) { const pts: P3[] = []; for (let i = 0; i <= 10; i++) { const a = .25 + i / 10 * 1.15; pts.push([s * (.030 + z0), o[1] + Math.sin(a + .35) * .1395, o[2] + Math.cos(a + .35) * .149]) } k.tube(pts, .0024, 4) }
  }
  // ---- backpack with its straps
  k.mat(w.bag, .8); const bag = (y: number, hw: number, hdp: number, z: number): Ring => ({ c: [0, y, z], u: [hw, 0, 0], v: [0, 0, hdp], e: 3.4, b0: b(3), b1: b(2), w1: Math.max(0, Math.min(.7, (1.25 - y) * 2.6)) }); k.loft([bag(.985, .128, .058, .182), bag(1.03, .140, .072, .194), bag(1.15, .146, .080, .206), bag(1.30, .142, .074, .200), bag(1.39, .120, .054, .180)], S + 4, .012, .022)
  k.mat(0x2b2d31, .85); k.loft([bag(1.005, .098, .020, .272), bag(1.05, .108, .026, .282), bag(1.15, .108, .024, .284), bag(1.20, .100, .016, .278)], S, .008, .008); k.mat(0xc9ced0, .5).on(b(3), b(2), .25); k.tube([[-.08, 1.236, .280], [.08, 1.236, .280]], .0022, 4)
  k.mat(w.bag, .8); for (const s of [-1, 1]) { const st: [P3, number, number][] = [[[s * .062, 1.375, .150], 3, 0], [[s * .082, 1.452, .085], 3, 0], [[s * .094, 1.462, .022], 3, 0], [[s * .108, 1.418, -.078], 3, 0], [[s * .118, 1.33, -.113], 3, 0], [[s * .128, 1.22, -.108], 3, .4], [[s * .158, 1.12, -.050], 2, 0], [[s * .160, 1.04, .080], 2, 0], [[s * .118, 1.02, .160], 2, 0]]; k.loft(st.map(([p, bn, w1], i) => { const n = st[Math.min(st.length - 1, i + 1)][0], m = st[Math.max(0, i - 1)][0], dir = unit([n[0] - m[0], n[1] - m[1], n[2] - m[2]]), wd = unit([X[0] - dir[0] * dir[0], -dir[0] * dir[1], -dir[0] * dir[2]]), th = cross(dir, wd), q = i > 5 ? .012 : .024; return { c: p, u: v2(wd, q), v: v2(th, .006), e: 3, b0: b(bn), b1: b(2), w1 } as Ring }), 8) }
  void NB; void ring; return k
}
const v2 = (v: P3, m: number): P3 => [v[0] * m, v[1] * m, v[2] * m]
/** Upper part of an ellipsoid, open below. */
function dome(k: Kit, c: P3, r: P3, low: number, seg: number, _p: number) { const rows: P3[][] = [], n = 8; for (let i = 0; i <= n; i++) { const a = low + (Math.PI / 2 - low) * Math.min(.999, i / n), C = Math.cos(a), S = Math.sin(a); rows.push(Array.from({ length: seg }, (_, j) => { const b = j / seg * Math.PI * 2; return [c[0] + r[0] * C * Math.cos(b), c[1] + r[1] * S, c[2] + r[2] * C * Math.sin(b)] as P3 })) } k.grid(rows, true, false, true) }
/** Helmet: an egg, squared a little, its chin pushed forward, cut off below, with an opening for the visor pressed in. */
function shell(k: Kit, c: P3, r: P3, seg: number, n: number) {
  const rows: P3[][] = []; for (let i = 0; i <= n; i++) { const a = -1.02 + (Math.PI / 2 + 1.02) * Math.min(.9995, i / n), C = Math.cos(a), S = Math.sin(a); rows.push(Array.from({ length: seg }, (_, j) => { const b = j / seg * Math.PI * 2, x = Math.cos(b), z = Math.sin(b), front = Math.max(0, -z), chin = front ** 2 * Math.max(0, -S) * .035, open = front > .35 && S > -.24 && S < .44 ? -.006 : 0; return [c[0] + (r[0] + open) * C ** .94 * x, c[1] + r[1] * S, c[2] + (r[2] + open) * C ** .94 * z - chin] as P3 })) } k.grid(rows, true, false, true)
}
function visor(k: Kit, c: P3, r: P3, seg: number, n: number) { const rows: P3[][] = []; for (let i = 0; i <= n; i++) { const S = -.25 + .70 * i / n, C = Math.sqrt(1 - S * S); rows.push(Array.from({ length: seg + 1 }, (_, j) => { const b = Math.PI + .26 + (Math.PI - .52) * j / seg, x = Math.cos(b), z = Math.sin(b), chin = Math.max(0, -z) ** 2 * Math.max(0, -S) * .035; return [c[0] + r[0] * C ** .94 * x, c[1] + r[1] * S, c[2] + r[2] * C ** .94 * z - chin] as P3 })) } k.grid(rows, false, false, true) }
