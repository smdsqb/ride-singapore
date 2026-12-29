// Own bodies of the two three-wheelers: the passenger rickshaw and the goods carrier. Nothing in here comes from another model.
// Drawn after photographs of rickshaws in this area (data/raw/vehicles/photos/auto_1.jpg, data/raw/photos/street: wc_Bicycle_lane…, kv_2556495001) and
// the outer measures in docs/research/vehicles.md. guess: every curve between those measures, everything inside and underneath, and the whole shape of
// the goods carrier's cab and tray (no photograph of one from here).
// Frame: metres, front -z, y up, ground y = 0. q = detail: 2 finest level, 1 the levels made from it by simplification.
import * as L from './assets-vehicles-lib.mjs'
const { C, M, V, col, tube, curve, rbox, sheet, seg, lathe, xform } = L, PI = Math.PI
const PLA = { ...C.matte, col: [.028, .028, .029], r: .72 }, MAT = { ...C.matte, col: [.05, .05, .052], r: .9 }, IRON = { ...C.dark, m: 0, r: .75, col: [.045, .044, .043] }
const lin = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n)
/** smooth line through [y, value] pairs that never swings past them */
const through = P => { const n = P.length - 1, k = i => (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]), s = P.map((_, i) => { if (i === 0) return k(0); if (i === n) return k(n - 1); const a = k(i - 1), b = k(i); return a * b <= 0 ? 0 : 2 * a * b / (a + b) })
  return y => { if (y <= P[0][0]) return P[0][1]; if (y >= P[n][0]) return P[n][1]; let i = 0; while (y > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (y - P[i][0]) / h, u = 1 - t; return P[i][1] * (1 + 2 * t) * u * u + s[i] * h * t * u * u + P[i + 1][1] * t * t * (3 - 2 * t) - s[i + 1] * h * t * t * u } }
/** marks a sheet that the simplifier must leave alone in the finest level */
const hold = p => Object.assign(p, { hold: true })
/** turns an open sheet so that it faces away from c (out = 1) or towards it (-1) */
const face = (p, c, out = 1) => { let s = 0; const P = i => [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]]; for (let t = 0; t < p.idx.length; t += 3) { const [a, b, d] = [P(p.idx[t]), P(p.idx[t + 1]), P(p.idx[t + 2])]; s += V.dot(V.cross(V.sub(b, a), V.sub(d, a)), V.sub(a, c)) } return s * out < 0 ? L.flipped(p) : p }
/**
 * The nose: for every height y a half outline seen from above, from the middle of the front (a = 0) round the corner (a = A) to the edge of the door (a = 1);
 * negative a is the left side. o: F(y) front, W(y) half width, E(y) edge of the door, D depth of the rounding, n how square the corner is. t = sheet thickness inwards.
 */
const nose = o => (a, y, t = 0) => { const s = a < 0 ? -1 : 1, b = Math.abs(a), A = .72, F = o.F(y) + t, W = o.W(y) - t, E = o.E(y), D = Math.min(o.D, E - F - .015), z0 = F + D
  if (b > A) return [s * W, y, z0 + (E - z0) * (b - A) / (1 - A)]; const g = b / A * PI / 2; return [s * W * Math.sin(g) ** (2 / o.n), y, z0 - D * Math.max(0, Math.cos(g)) ** (2 / o.n)] }
/** columns of a sheet: the given ones and more where the round corners of a hole [a0, a1] need them */
const columns = (base, ...holes) => [...base, ...holes.flatMap(([p, q]) => [1, .985, .94, .86].flatMap(k => [-k, k]).map(k => (p + q) / 2 + (q - p) / 2 * k))].sort((x, y) => x - y).filter((v, i, l) => !i || v - l[i - 1] > 1e-6)
/**
 * A sheet with a window in it: P(a, y) the surface, frame [a0, a1, y0, y1], hole [a0, a1, y0, y1] with round corners (k = how square), as = columns, the same as those of
 * the neighbours, so that the seams close. It is made of a lower and an upper half that meet beside the hole. Returns the sheet, its inside, the pane and the rubber round it.
 */
function pane(P, f, h, c, cl, { as, rows = 3, N = 48, seal = .008, glass = C.glass, k = 6, side = 6, inner = cl, t = .014 } = {}) {
  const A = as.filter(a => a >= f[0] - 1e-9 && a <= f[1] + 1e-9), am = (h[0] + h[1]) / 2, ah = (h[1] - h[0]) / 2, ym = (h[2] + h[3]) / 2, yh = (h[3] - h[2]) / 2, open = a => { const u = Math.abs(a - am) / ah; return u >= 1 - 1e-9 ? 0 : (1 - u ** k) ** (1 / k) * yh }
  const halves = (d, n, col_) => [[f[2], -1], [f[3], 1]].map(([y, s]) => face(sheet(A.map(a => lin(0, 1, n).map(i => P(a, y + (ym + s * open(a) - y) * i, d))), col_, { deg: 40 }), c, d ? -1 : 1)), n = Math.max(8, N / 5 | 0)
  const rim = lin(0, 2 * PI, N).slice(0, -1).map(g => { const u = Math.cos(g), v = Math.sin(g), i = (Math.abs(u) ** k + Math.abs(v) ** k) ** (-1 / k); return P(am + ah * u * i, ym + yh * v * i) })
  return { skin: halves(0, rows, cl), lining: halves(t, 1, inner), seal: tube(rim, seal, C.black, side, { closed: true }), pane: face(sheet(lin(-1, 1, n).map(v => { const V1 = Math.sin(v * PI / 2), w = (1 - Math.min(1, Math.abs(V1)) ** k) ** (1 / k); return lin(-1, 1, n).map(u => P(am + ah * w * u, ym + yh * V1, .004)) }), glass, { deg: 60 }), c) } }
/** cap over a wheel: [y, z] of the axle, radius, from angle to angle (0 = straight up, + = backwards), half width, how far its edges come down */
function guard([cy, cz], R, a0, a1, hw, drop, cl, { n = 16, m = 10, x = 0, t = .02, blunt = 0 } = {}) {
  const at = (i, j, d) => { const a = a0 + (a1 - a0) * i / n, k = j / m * 2 - 1, r = R + blunt * Math.max(0, -Math.sin(a)) ** 2 - drop * Math.abs(k) ** 2.4 - d; return [x + (hw - d) * Math.sign(k) * Math.abs(k) ** .85, cy + Math.cos(a) * r, cz + Math.sin(a) * r] }, g = d => lin(0, n, n).map(i => lin(0, m, m).map(j => at(i, j, d)))
  const c = [x, cy, cz], top = g(0), low = lin(0, n, n >> 1).map(i => lin(0, m, m >> 1).map(j => at(i, j, t))), rim = [...top.map(r => r[0]), ...top.at(-1).slice(1, -1), ...top.map(r => r.at(-1)).reverse(), ...top[0].slice(1, -1).reverse()]
  return [face(sheet(top, cl, { deg: 50 }), c), face(sheet(low, IRON, { deg: 50 }), c, -1), tube(rim, .005, cl, 3, { closed: true })] }
/** round lamp looking forward: bowl, bright ring, lens. p = middle of the lens */
const lamp = ([x, y, z], r, q, dir = 0) => { const n = q > 1 ? 24 : 14, m = M.mul(M.t(x, y, z), M.ry(PI / 2 + dir)), T = (pr, cl, deg = 40) => face(xform(lathe(pr, n, cl, { deg }), m), [x, y, z + .05])
  return [T([[r * 1.14, -.05], [r * 1.16, .002], [r * 1.08, .009], [r, .004]], C.chrome), T([[r, .004], [r * .8, .008], [r * .4, .0125], [0, .014]], C.head, 60)] }

// ---------------------------------------------------------------- the passenger rickshaw
const HAT = { D: .33, n: 2.7, // 1.13 m wide, windscreen leaning back by 24 degrees
  F: through([[.255, -.835], [.34, -.87], [.42, -.925], [.5, -.985], [.6, -1.03], [.75, -1.062], [.92, -1.058], [1.06, -1.03], [1.3, -.925], [1.55, -.805], [1.63, -.77]]),
  W: through([[.255, .435], [.34, .478], [.5, .535], [.7, .562], [.9, .567], [1.06, .562], [1.3, .543], [1.5, .515], [1.63, .478]]),
  E: through([[.255, -.17], [.31, -.24], [.38, -.4], [.5, -.54], [.7, -.63], [.95, -.665], [1.3, -.67], [1.63, -.66]]) }
/** Everything of the rickshaw that is not hood, bars, lamps at the back or paint on the sheet. SEAT = cloth of the seats. */
export function rickshaw(q, SEAT) {
  const o = [], add = (...p) => o.push(...p.flat(Infinity)), P = nose(HAT), hi = q > 1, mid = [0, .7, -.35], T = n => hi ? Math.round(n * 1.6) : n, IN = { ...C.paint, r: .45 }
  // nose up to the windscreen
  const as = columns([...lin(-1, -.72, 3), ...lin(-.72, .72, hi ? 18 : 12).slice(1), ...lin(.72, 1, 3).slice(1)], [-.49, .49]), ys = [.255, .272, .31, .36, .43, .5, .58, .67, .77, .87, .94, 1.0, 1.06], grid = (d, A = as, Y = ys) => A.map(a => Y.map(y => P(a, y, d)))
  add(hold(face(sheet(grid(0), C.paint, { deg: 45 }), mid)), face(sheet(grid(.014, as.filter((_, i) => i % 2 === 0 || i === as.length - 1), [.255, .31, .43, .58, .77, 1.06]), IN, { deg: 45 }), mid, -1))
  const scr = pane(P, [-1, 1, 1.06, 1.63], [-.49, .49, 1.092, 1.575], mid, C.paint, { as, N: hi ? 56 : 32, rows: hi ? 4 : 2, side: hi ? 7 : 4 }); add(scr.skin.map(hold), scr.lining, scr.pane, scr.seal)
  for (const s of [-1, 1]) add(tube([...ys, ...lin(1.06, 1.63, 5).slice(1)].map(y => P(s, y, .006)), .0125, C.paint, hi ? 7 : 4)) // rolled edge of the doorway
  // black mask with the lamps, lying on the nose; outline read off the photograph
  const top = through([[.555, .1], [.6, .15], [.66, .23], [.71, .34], [.76, .43], [.8, .462], [.9, .468], [.935, .455]]), F = (x, y) => { let a = 0, b = 1; const s = Math.sign(x) || 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; P(m, y)[0] < Math.abs(x) ? a = m : b = m } return P(s * a, y) }, my = hi ? [.555, .575, .6, .63, .66, .69, .72, .75, .78, .81, .85, .89, .92, .935] : [.555, .6, .66, .71, .76, .81, .88, .935]
  const lift = (x, y, d) => { const p = F(x, y); return [p[0] * (1 + d * .9), p[1], p[2] - d] }, mask = my.map((y, i) => { const w = top(y), e = !hi ? .02 : i === 0 || i === my.length - 1 ? 0 : .01; return [-1.012, -1, ...lin(-.93, .93, hi ? 14 : 12), 1, 1.012].map(k => lift(k * w, y, Math.abs(k) > 1 ? -.004 : Math.abs(k) === 1 ? e * .7 : e)) }); add(hold(face(sheet(mask, PLA, { deg: 35 }), mid)))
  for (const s of [-1, 1]) { const p = lift(s * .342, .8, 0); add(lamp([s * .342, .8, p[2] - .03], .058, q, 0), rbox([s * .342, .8, p[2] + .02], [.15, .15, .07], PLA, .03)) }
  if (hi) add(tube(lin(-.44, .44, 24).map(x => lift(x, .94, .003)), .006, C.chrome, 5)) // bright strip over the mask
  for (const s of [-1, 1]) add(face(sheet([1.036, 1.041, 1.082, 1.085].map((y, i) => lin(.37, .5, 5).map(x => lift(s * x, y, i % 3 ? .012 : -.003))), C.black, { deg: 30 }), mid)) // housings of the flashers
  // wiper
  { const w = (x, y) => { const p = F(x, y); return [p[0], p[1], p[2] - .016] }; add(rbox(w(0, 1.066), [.05, .035, .03], C.black, .008), tube([w(0, 1.075), w(-.1, 1.21), w(-.17, 1.32)], .004, C.black, 4), tube(lin(1.2, 1.45, 5).map((y, i) => { const p = w(-.09 - .15 * i / 5, y); return [p[0], p[1], p[2] + .007] }), .0055, C.black, 4)) }
  // front wheel: cap, fork leg, link
  add(guard([.21, -1.096], .254, -1.12, .95, .142, .05, C.paint, { n: T(12), m: hi ? 14 : 8, t: hi ? .006 : .02 })); add(seg([.085, .21, -1.096], [.085, .25, -.93], .017, C.dark, T(6)), seg([.085, .25, -.93], [.02, .5, -.93], .022, C.dark, T(6)), seg([-.06, .21, -1.096], [.1, .21, -1.096], .014, C.steel, T(6)), seg([.09, .27, -1.03], [.06, .46, -.97], .019, C.dark, T(6)))
  if (hi) add(tube(lin(-1.05, -.2, 8).map(a => [0, .21 + Math.cos(a) * .256, -1.096 + Math.sin(a) * .256]), [.003, .008], C.chrome, 5))
  // sills, floor, what is under it
  const wd = through([[-.26, .44], [-.17, .45], [0, .5], [.12, .535], [.24, .55]]); for (const s of [-1, 1]) add(face(sheet(lin(-.26, .24, 6).map(z => { const w = wd(z); return [[w - .05, .25], [w - .012, .254], [w, .268], [w, .296], [w - .01, .308], [w - .04, .31], [w - .05, .29]].map(([x, y]) => [s * x, y, z]) }), C.paint, { deg: 40 }), [0, .28, 0]))
  for (const [y, c, d] of [[.288, MAT, -1], [.25, IRON, 1]]) { const rim = [...lin(-1, 1, T(12)).map(a => P(a, .285, .012)), [.5, 0, .02], [.545, 0, .24], [.545, 0, .44], [-.545, 0, .44], [-.545, 0, .24], [-.5, 0, .02]].map(p => [p[0], y, p[2]]); add(face(L.poly(rim, c), [0, y + d, 0])) }
  add([-.2, .2].map(x => rbox([x, .225, .1], [.06, .06, 1.5], IRON, 0)), rbox([0, .3, 1.0], [.5, .22, .42], IRON, .04), rbox([.2, .21, 1.12], [.16, .13, .2], C.dark, .03), seg([-.5, .21, .887], [.5, .21, .887], .022, C.dark, T(6)), [-1, 1].map(s => seg([s * .4, .21, .887], [s * .36, .28, .45], .03, IRON, T(6))), tube(curve([[-.2, .22, 1.02], [-.3, .18, 1.1], [-.31, .175, 1.3], [-.31, .175, 1.345]], T(3)), .021, C.steel, T(7)), rbox([-.3, .19, 1.2], [.1, .1, .26], C.dark, .03))
  // tail: a tub that is open in front, with arches for the wheels and an edge that stands out like a bumper
  const X = through([[.27, .558], [.4, .565], [.8, .566]]), Z = through([[.27, 1.366], [.328, 1.37], [.338, 1.336], [.35, 1.33], [.5, 1.326], [.7, 1.314], [.81, 1.302]]), zy = [.27, .28, .328, .338, .352, .42, .5, .58, .66, .74, .79, .81], R = .275, WH = [.21, .887], n = hi ? 6 : 3
  const back = (y, d) => { const x = X(y) - d, z = Z(y) - d, w = [...lin(0, x - .06, hi ? 7 : 4).map(u => [u, z]), ...lin(0, PI / 2, n).slice(1).map(g => [x - .06 + .06 * Math.sin(g), z - .1 + .1 * Math.cos(g)]), [x, 1.2 - d]]; return [...w.slice(1).reverse().map(([u, v]) => [-u, y, v]), ...w.map(([u, v]) => [u, y, v])] }, c1 = [0, .5, .8]
  add(face(sheet(zy.map(y => back(y, 0)), C.paint, { deg: 40 }), c1))
  const FRONT = through([[.29, .2], [.5, .215], [.62, .25], [.72, .33], [.81, .43]]), low = .3, dz = Math.sqrt(R * R - (low - WH[0]) ** 2), zs = [1.2, ...lin(dz, -dz, hi ? 18 : 8).map(d => WH[1] + d), .57], arch = z => Math.max(low, WH[0] + Math.sqrt(Math.max(0, R * R - (z - WH[1]) ** 2)))
  for (const s of [-1, 1]) for (const [d, cl, sg] of [[0, C.paint, 1], [.014, IN, -1]]) { const col_ = (z, t) => (hi && !d ? [0, .05, .14, .3, .55, .8, 1] : [0, .1, .35, .7, 1]).map(k => { const y0 = t === undefined ? arch(z) : low, y = y0 + (.81 - y0) * k, zz = t === undefined ? z : .57 + (FRONT(y) - .57) * t; return [s * (X(y) - d), y, zz] }); add(face(sheet([...zs.map(z => col_(z)), ...lin(0, 1, 4).slice(1).map(t => col_(0, t))], cl, { deg: 40 }), c1, sg)) }
  for (const s of [-1, 1]) { add(tube([...lin(.3, .81, 8).map(y => [s * (X(y) - .006), y, FRONT(y)]), [s * (X(.81) - .006), .812, .7], [s * (X(.81) - .006), .812, 1.2]], .0115, C.paint, hi ? 6 : 4))
    const e = Math.asin((low - WH[0]) / R), fl = (d, k = hi ? 18 : 9) => lin(-PI / 2 + e, PI / 2 - e, k).map(a => [[.556, R + .02], [.585, R + .017], [.615, R + .006], [.632, R - .012], [.634, R - .034]].map(([x, r]) => [s * (x - d * .6), WH[0] + Math.cos(a) * (r - d), WH[1] + Math.sin(a) * (r - d)])); add(face(sheet(fl(0), C.paint, { deg: 45 }), [s * .4, .3, .887]), face(sheet(fl(hi ? .007 : .02, 9), IRON, { deg: 45 }), [s * .4, .3, .887], -1), rbox([s * .45, .4, .887], [.02, .36, .6], IRON, 0)) }
  // seats, wall behind the driver, dash and handlebar
  add(rbox([0, .43, -.35], [.46, .3, .4], C.black, .015), rbox([0, .612, -.36], [.62, .1, .4], SEAT, .035), rbox([0, .95, -.135], [.42, .24, .055], SEAT, .025), [-.15, .15].map(x => seg([x, .8, -.1], [x, .95, -.115], .011, C.black, T(5))))
  add(rbox([0, .54, -.1], [1.1, .5, .022], C.paint, .01), rbox([0, .43, .4], [1.085, .28, .02], C.paint, 0), rbox([0, .597, .6], [1.07, .1, .46], SEAT, .035), xform(rbox([0, .24, 0], [1.05, .46, .085], SEAT, .035), M.mul(M.t(0, .64, .85), M.rx(.16))))
  if (hi) for (const x of [-.27, 0, .27]) add(tube([[x, .653, .39], [x, .655, .8]], .003, C.black, 4), tube([[x, .7, .82], [x, 1.08, .885]], .003, C.black, 4)) // seams of the bench
  add(face(sheet([[.86, -.93], [.985, -.875], [1.035, -.905], [1.05, -.97]].map(([y, z]) => lin(-.5, .5, 8).map(x => [x, y, z + Math.max(0, Math.abs(x) - .2) * .55])), PLA, { deg: 40 }), [0, .95, -1.2]), rbox([0, .985, -.75], [.2, .1, .13], C.black, .03), seg([0, .3, -.86], [0, .97, -.76], .024, C.black, T(7)), [-1, 1].map(s => [seg([s * .05, .985, -.75], [s * .3, .99, -.7], .012, C.steel, T(6)), seg([s * .2, .988, -.72], [s * .32, .99, -.696], .018, C.rubber, T(7))]), rbox([.0, 1.035, -.8], [.13, .07, .05], C.gloss, .015))
  return { parts: o, P, F, lift } }

// ---------------------------------------------------------------- the goods carrier
const CAB = { D: .27, n: 3, F: through([[.27, -1.0], [.36, -1.04], [.45, -1.13], [.56, -1.2], [.7, -1.235], [.86, -1.235], [.96, -1.21], [1.2, -1.09], [1.42, -.955], [1.47, -.92]]), W: through([[.27, .5], [.4, .535], [.7, .56], [.96, .56], [1.2, .54], [1.47, .5]]), E: () => -.31 }
/** Steel cab with closed doors, load bed with drop sides, load. paint = the body colour; everything in the colours of the game's other lorries. */
export function carrier(q = 1) {
  const o = [], add = (...p) => o.push(...p.flat(Infinity)), P = nose(CAB), mid = [0, .85, -.65], IN = { ...C.paint, r: .5 }, GAP = { ...C.black, col: [.01, .01, .01], r: .9 }, eyes = []
  const F = (x, y) => { let a = 0, b = 1; const s = Math.sign(x) || 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; P(m, y)[0] < Math.abs(x) ? a = m : b = m } return P(s * a, y) }
  // sheet metal up to the waist, windscreen, side windows, roof, back wall
  const SW = [.755, .955], as = columns([...lin(-1, -.72, 3), ...lin(-.72, .72, 14).slice(1), ...lin(.72, 1, 3).slice(1)], [-.565, .565], SW, SW.map(a => -a).reverse()), ys = [.27, .29, .34, .42, .5, .58, .68, .8, .9, .96], WY = [.96, 1.47]
  add(face(sheet(as.map(a => ys.map(y => P(a, y))), C.paint, { deg: 45 }), mid))
  const scr = pane(P, [-.72, .72, ...WY], [-.565, .565, .995, 1.415], mid, C.paint, { as, N: 40, rows: 2, side: 5, inner: IN }); add(scr.skin, scr.lining, scr.pane, scr.seal)
  for (const s of [-1, 1]) { const e = [.72, 1].map(a => a * s).sort((a, b) => a - b), h = SW.map(a => a * s).sort((a, b) => a - b), w = pane(P, [...e, ...WY], [...h, 1.005, 1.405], mid, C.paint, { as, N: 24, rows: 2, side: 4, inner: IN, k: 8 }); add(w.skin, w.lining, w.pane, w.seal) }
  { const ring = [...lin(-1, 1, 24).map(a => P(a, 1.47)), ...lin(1, -1, 6).slice(1, -1).map(k => [k * CAB.W(1.47), 1.47, -.31])], c = [0, 1.47, -.6]; add(face(sheet([[1, 0], [.985, .042], [.94, .082], [.8, .112], [.45, .127], [.02, .13]].map(([k, h]) => ring.map(p => [c[0] + (p[0] - c[0]) * k, 1.47 + h, c[2] + (p[2] - c[2]) * k])), C.paint, { closeV: true, deg: 45 }), [0, 1.3, -.6])) // roof with a small gutter
    add(tube(ring, .0085, C.paint, 5, { closed: true })) }
  add(face(sheet([.27, .5, .8, 1.1, 1.3, 1.47].map(y => lin(-1, 1, 4).map(k => [k * CAB.W(y), y, -.31])), C.paint, { deg: 30 }), mid), rbox([0, 1.24, -.306], [.42, .2, .012], C.window, 0), rbox([0, .275, -.62], [.9, .02, .62], IRON, 0))
  // door: shut lines, handle, hinges; black strip along the sill
  for (const s of [-1, 1]) { const S = (z, y, d = .003) => { const z0 = CAB.F(y) + Math.min(CAB.D, CAB.E(y) - CAB.F(y) - .015); return [s * (CAB.W(y) + d), y, Math.max(z, z0)] }, L1 = pts => tube(pts, .0045, GAP, 3, { caps: false })
    add(L1([.36, .5, .7, .9, .985].map(y => S(-.86, y))), L1([.36, .5, .7, .9, .985].map(y => S(-.375, y))), L1(lin(-.86, -.375, 4).map(z => S(z, .36))), rbox(S(-.43, .88, .012), [.02, .028, .1], C.black, .006), [.5, .8].map(y => rbox(S(-.885, y, .006), [.014, .05, .03], C.paint, 0)), face(sheet(lin(-.9, -.33, 3).map(z => [.285, .33].map(y => S(z, y, .005))), PLA), mid)) }
  // front: black panel with the lamps, bumper strip, wiper, mirrors, flashers
  const on = (x, y, d) => { const p = F(x, y); return [p[0], p[1], p[2] - d] }
  add(face(sheet([.7, .72, .8, .86, .875].map((y, i) => [-.452, -.45, ...lin(-.4, .4, 8), .45, .452].map(x => on(x, y, i % 4 === 0 || Math.abs(x) > .451 ? -.004 : .016))), PLA, { deg: 35 }), mid))
  for (const s of [-1, 1]) { const p = on(s * .37, .79, .016); add(rbox([s * .37, .79, p[2] + .02], [.17, .125, .06], C.black, .012), ); eyes.push(rbox([s * .37, .79, p[2] - .016], [.15, .1, .012], C.head, 0)); const b = on(s * .47, .915, .008); add(rbox([b[0], b[1], b[2] + .015], [.07, .04, .05], C.ind, .006))
    add(tube(curve([on(s * .46, 1.0, 0), [s * .62, 1.04, -1.1], [s * .68, 1.1, -1.11]], 4), .008, C.black, 5), rbox([s * .69, 1.17, -1.11], [.1, .16, .03], C.black, .01), rbox([s * .69, 1.17, -1.094], [.082, .14, .003], C.mirror, 0)) }
  add(rbox(on(0, .975, .018), [.05, .03, .03], C.black, 0), tube([[0, .98], [-.1, 1.13], [-.2, 1.3]].map(([x, y]) => on(x, y, .018)), .005, C.black, 4))
  // front wheel
  add(guard([.235, -1.343], .283, -1.05, 1.1, .15, .055, C.paint, { n: 12, m: 9 }), seg([.095, .235, -1.343], [.095, .28, -1.17], .02, C.dark, 7), seg([.095, .28, -1.17], [.02, .56, -1.15], .026, C.dark, 7), seg([-.06, .235, -1.343], [.11, .235, -1.343], .014, C.steel, 6))
  // inside: seat, dash, handlebar; the driver sits as high over floor and bar as in the rickshaw, with room for the head under the roof (1.60 m)
  add(rbox([0, .455, -.5], [.9, .23, .34], C.black, .02), rbox([0, .615, -.52], [.92, .09, .38], C.seat, .03), rbox([0, .9, -.35], [.86, .4, .06], C.seat, .025), rbox([0, .93, -1.0], [.84, .1, .2], PLA, .03), rbox([0, .985, -.88], [.18, .09, .11], C.black, .02), [-1, 1].map(s => seg([s * .04, .985, -.88], [s * .3, .985, -.83], .014, C.rubber, 6)))
  // frame, engine, axle, exhaust, spare wheel
  add([-.3, .3].map(x => rbox([x, .5, .62], [.06, .1, 1.84], IRON, 0)), [-.2, .4, .95, 1.5].map(z => rbox([0, .5, z], [.62, .06, .06], IRON, 0)), rbox([0, .36, .62], [.4, .26, .46], IRON, .04), rbox([.02, .27, .82], [.2, .18, .26], C.dark, .04), seg([-.6, .235, .86], [.6, .235, .86], .026, C.dark, 7), [-1, 1].map(s => [seg([s * .5, .235, .86], [s * .4, .45, .42], .032, IRON, 6), seg([s * .5, .27, .9], [s * .42, .52, 1.0], .028, C.steel, 6), rbox([s * .655, .33, 1.17], [.17, .28, .01], C.rubber, 0)]), tube(curve([[-.12, .3, .9], [-.3, .28, 1.05], [-.34, .28, 1.5]], 4), .022, C.steel, 6), rbox([-.32, .29, 1.28], [.12, .12, .3], C.dark, .03))
  // bed: floor, three drop sides with pressed ribs, headboard, hooks
  const X = .705, y0 = .585, y1 = .955, z0 = -.27, z1 = 1.56, zm = (z0 + z1) / 2, side = (c, w, h, d, along) => { add(rbox(c, [w, h, d], C.paint, .006)); for (const k of [-.11, 0, .11]) add(along ? rbox([c[0] + Math.sign(c[0]) * .016, c[1] + k, c[2]], [.012, .045, d - .1], C.paint, .004) : rbox([c[0], c[1] + k, c[2] + .016], [w - .1, .045, .012], C.paint, .004)) }
  add(rbox([0, y0, zm], [X * 2, .05, z1 - z0], C.steel, 0), rbox([0, y0 - .035, zm], [X * 2 - .06, .05, z1 - z0 - .04], IRON, 0)); for (const s of [-1, 1]) side([s * (X - .012), (y0 + y1) / 2 + .01, zm], .024, y1 - y0, z1 - z0, true); side([0, (y0 + y1) / 2 + .01, z1 - .012], X * 2 - .05, y1 - y0, .024, false)
  add(rbox([0, 1.0, z0 + .012], [X * 2 - .05, .84, .02], C.paint, .006), seg([-X + .04, 1.43, z0 + .012], [X - .04, 1.43, z0 + .012], .017, C.paint, 6)); for (const s of [-1, 1]) add([.1, .6, 1.1].map(z => seg([s * (X + .004), .6, z], [s * (X + .026), .565, z], .007, C.dark, 4)), [.2, .92].map(z => rbox([s * (X + .014), .66, z], [.02, .1, .03], C.dark, 0)), rbox([s * (X - .01), .87, z1 - .02], [.05, .07, .06], C.dark, .006))
  // what it carries. guess
  const card = col('#8a6238', .9), tape = col('#a98a58', .5), sack = col('#cfc8b4', .95), T = y0 + .025, crate = (x, z, w, h, d, y = T) => add(rbox([x, y + h / 2, z], [w, h, d], card, .008), rbox([x, y + h + .0015, z], [w * .98, .002, .05], tape, 0))
  crate(-.38, .06, .52, .42, .5); crate(.24, .04, .56, .36, .44); crate(.3, .56, .5, .32, .46); crate(.22, .06, .44, .26, .38, T + .36)
  const bag = (x, y, z, w, h, d, turn) => { const p = L.warp(rbox([0, 0, 0], [w, h, d], sack, h * .3), v => v, 60), n = 7, rows = lin(0, 1, n).map(i => { const u = i * 2 - 1, k = Math.sqrt(Math.max(.02, 1 - Math.abs(u) ** 5)), f = 1 - .5 * Math.abs(u) ** 6; return lin(0, 2 * PI, 12).slice(0, -1).map(g => [Math.sign(Math.cos(g)) * Math.abs(Math.cos(g)) ** .7 * w / 2 * f, Math.sign(Math.sin(g)) * Math.abs(Math.sin(g)) ** .8 * h / 2 * k, u * d / 2]) }); return xform(face(sheet(rows, p.c, { closeV: true, capU: true, deg: 70 }), [0, 0, 0]), M.mul(M.t(x, y + h / 2, z), M.ry(turn))) }
  add(bag(-.36, T, .62, .42, .22, .62, .05), bag(-.34, T + .19, .64, .4, .2, .6, -.12), bag(.02, T, 1.2, .42, .22, .66, 1.5), bag(-.02, T + .19, 1.2, .4, .2, .6, 1.62))
  return { body: o, eyes, box: { min: [-X - .02, y0 - .03, z0], max: [X + .02, y1 + .01, z1 + .01] } } }
