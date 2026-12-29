// Vehicles derived from the car specs: a cab with commercial plates, and the staff van of the office parks.
import * as L from './assets-vehicles-lib.mjs'
import cars, { place, findWheels, rules, byTex, plated, cover, behind } from './assets-vehicles-specs-cars.mjs'
import { look, sides } from './assets-vehicles-near.mjs'
const { rbox, tube, C, M, V, box, xf, xform, load, classify, col } = L
const YTAPE = { ...C.matte, col: [.85, .36, .01], r: .35 }, WTAPE = { ...C.matte, col: [.62, .63, .64], r: .3 }, RTAPE = { ...C.matte, col: [.36, .01, .012], r: .35 }
/**
 * What makes a private saloon a cab here, after two cabs in photographs of this area (wc_Near_Hitec_City_Road__70522_, wc_Bicycle_lane): a short piece of
 * yellow reflecting tape under the front window, white tape on the bumper below the headlamps, toll tag at the top of the windscreen, label in its lower
 * kerb corner, bare steel wheels, mudflaps. guess: tape on the rear doors, red tape at the back. lift < 0 lays the labels behind clear glass.
 */
export function cabMarks(body, { n = 3, glass = .003 } = {}) {
  const paint = body.filter(p => /paint|trim/.test(p.c.kind)), win = body.filter(p => p.c.kind === 'glass'), F = look(paint, 'f'), B = look(paint, 'b'), G = look(win.length ? win : body, 'f')
  const tape = (at, u, v, w, h, cl, lift = .003) => { const row = q => Array.from({ length: n + 1 }, (_, i) => at(u + (i / n - .5) * w, v + q * h)), a = row(-.5), b = row(.5); if (![...a, ...b].every(Boolean)) return []; const up = q => V.add(q.p, V.mul(q.n, lift)), m = L.sheet([a.map(up), b.map(up)], cl, { deg: 60 }), d = a[0].n; return [m.nrm[0] * d[0] + m.nrm[1] * d[1] + m.nrm[2] * d[2] < 0 ? L.flipped(m) : m] }
  const card = c => ({ ...C.matte, col: glass > 0 ? c.map(q => q * .45) : c }) // in the plainer levels the glass is solid and the labels lie on it: as dark as behind it
  return [...sides((s, k) => { const S = look(paint, k); return [...tape(S, .0, .868, .1, .045, YTAPE), ...tape(S, .98, .885, .1, .045, YTAPE), ...tape(F, s * .6, .6, .2, .028, WTAPE), ...tape(B, s * .56, .585, .2, .03, RTAPE)] }),
    ...tape(G, 0, 1.335, .1, .055, card([.5, .56, .5]), glass), ...tape(G, 0, 1.352, .1, .016, card([.06, .3, .1]), glass * 1.4), ...tape(G, -.5, 1.075, .075, .06, card([.5, .5, .47]), glass), ...tape(G, -.5, 1.09, .075, .018, card([.03, .2, .06]), glass * 1.4)]
}
/** Phone in its holder in the middle of the dash and a towel over the driver's seat (docs/research/street/traffic.md, cabs); d = cabin measures. */
export const cabInside = d => { const H = d.belt - d.y0, sy = d.y0 + H * .42, w = d.x * .78, T = (c, s) => ({ ...C.matte, col: c, r: .95 })
  return [xform(rbox([0, 0, 0], [.078, .158, .01], { ...C.gloss, col: [.012, .012, .013] }, .004), M.mul(M.t(.07, d.belt + .085, d.zd + .3), M.rx(-.25))), xform(rbox([0, 0, .0056], [.07, .148, .002], { ...C.gloss, col: [.1, .16, .2] }, 0), M.mul(M.t(.07, d.belt + .085, d.zd + .3), M.rx(-.25))), tube([[.07, d.belt - .01, d.zd + .24], [.07, d.belt + .04, d.zd + .27], [.07, d.belt + .08, d.zd + .292]], .009, C.black, 6),
    ...[[.385, .43, [.5, .52, .54]], [.23, .05, [.06, .12, .3]], [.3, .03, [.06, .12, .3]]].map(([y, h, c], i) => xform(rbox([0, y + .02, 0], [w * .94 + .012 + i * .002, h, .122 + i * .002], T(c), i ? 0 : .045), M.mul(M.t(d.x * .5, sy + .02, d.zd + 1.06), M.rx(.24))))] }
export default {
  sedan_cab: { ...cars.sedan_city, commercial: true, paint: ['#efefec', '#efefec', '#efefec', '#b9bcbe'], src: cars.sedan_city.src.map(s => ({ ...s, changes: s.changes + ' Commercial plates.' })), async build() {
    const v = await cars.sedan_city.build(L); v.body.keep = plateYellow(v.body.keep); v.plate = { ...v.plate, colour: 'yellow' }
    const w = v.wheels[2]; v.body.keep.push(...[-1, 1].map(s => rbox([s * Math.abs(w.x), .29, w.z + w.r + .045], [.2, .22, .008], C.rubber, 0))); v.wheelOpt = { ...v.wheelOpt, style: 'steel', rimC: { ...C.steel, col: [.075, .075, .078], r: .5 } }
    v.lodParts = [cabMarks(v.body), cabMarks(v.body, { n: 1 })]; return v } },
  van_staff: { kind: 'van', commercial: true, paint: ['#e9e9e6', '#e9e9e6', '#e9e9e6', '#b9bcbe', '#c8b99a'], lods: [8800, 1800, 240], snap0: .003, snap: [.018, .06], src: [{ uid: 'f69de131', changes: 'Scaled, mirrored to right-hand drive, badges, plates and tow bar removed, side and rear windows, wheels and plates added, textures replaced by flat colours, reduced to three levels of detail.' }], async build() {
    let ps = place(await load('f69de131', { textures: true }), { front: '+z', flip: true, len: 5.85, by: p => /^Carrosserie_Carrosserie/.test(p.name) }); const w = findWheels(ps, /^Cylinder/).map(q => ({ ...q, x: Math.sign(q.x) * .83 }))
    ps = ps.filter(p => !/^Cylinder|^Porte_[12]__0/.test(p.name)).flatMap(p => { const q = L.pieces(p).filter(e => { const b = box(e), t = e.idx.length / 3; if (b.max[2] > 3.02 || /^Interieur|^Porte_.*Interrieur/.test(p.name) || /^Autre/.test(p.name) && b.min[2] > -1.4 && Math.abs(b.c[0]) < .85 && b.max[2] < 2) return false
      if (/^Autre/.test(p.name) && b.max[2] < -2.55 && b.min[1] > .7 && b.max[1] < 1.1) return false; if (Math.abs(b.c[0]) < .16 && b.size[0] < .3 && (b.max[2] < -2.6 && b.c[1] > .6 || b.min[2] > 2.8 && b.min[1] > 1.2 && b.max[1] < 1.6)) return false; return !(t === 88 && b.min[1] > 2.4) }); return q.length ? [{ ...p, idx: Uint32Array.from(q.flatMap(e => [...e.idx])) }] : [] })
    const body = rules(ps, [[/^Phare/, behind(q => q[2] < 0, byTex({ light: C.head, grey: C.head, mid: C.head, dark: C.black }))], [/Vitre/, cover(q => q[2] < -2 && q[1] < 1.2)], [/Carrosserie/, C.paint], [/^Chassis_Chassis/, byTex({ light: C.tail, grey: C.black, mid: C.black, dark: C.black, ind: C.reflex })], [/Chassis/, C.black], [/Interrieur/, C.matte], [/Autre/, p => L.pieces(p).flatMap(q => q.idx.length / 3 === 86 ? [{ ...p, idx: q.idx, c: C.black }] : byTex({ light: C.alu, grey: C.alu, mid: C.matte, dark: C.black, ind: C.black, tail: C.tail })({ ...p, idx: q.idx }))], [/./, C.black]]).flatMap(p => p.c === C.tail ? classify(p, q => q[1] > 2 ? C.reflex : C.tail) : [p])
    const shell = body.filter(p => p.c === C.paint), win = []; for (const s of [-1, 1]) for (const [z, rz] of [[-.02, .43], [.95, .47], [1.98, .5]]) win.push(L.sidePatch(shell, 1.72, z, rz, .33, C.window, s, { n: 6, seg: 32, rows: 1, lift: .022 }))
    for (const x of [-.4, .4]) win.push(L.patch(shell, x, 1.74, .3, .32, C.window, 1, { n: 6, seg: 32, rows: 1, lift: .03 }))
    { const X = Array.from({ length: 9 }, (_, i) => -.58 + i * .145), at = (y, x) => (L.hitZ(body, x, y, -1) ?? -2.7) + .03, lo = X.map(x => [x, .76, at(.75, x)]), hi = X.map(x => [x * .96, 1.08, at(1.09, x * .96)]), row = f => X.map((_, i) => V.lerp(lo[i], hi[i], f)) // grille between bumper and bonnet
      win.push(L.sheet([row(0), row(.5), row(1)], C.black)); for (const f of [.35, .68]) win.push(tube(row(f).map(q => [q[0], q[1], q[2] - .015]), .014, C.alu, 5)) }
    body.push(...win, ...L.cabin({ x: .84, y0: .62, belt: 1.32, roof: 2.1, zd: -1.35, zb: -.35, zr0: -.6 }, { rows: 1 }), rbox([0, 1.45, -.3], [1.7, 1.7, .03], C.matte, 0)); const plate = plated(body, .5, .72, { cl: C.plateY, w: .5, h: .12, wr: .34, hr: .2 })
    return { body, plate, wheels: w, wheelOpt: { w: .22, style: 'steel', rimC: C.steel }, seats: [{ x: .42, y: 1.05, z: -.95, role: 'driver' }, { x: -.42, y: 1.05, z: -.95 }] } } },
}
function plateYellow(ps) { return ps.flatMap(p => { if (p.c !== C.plateW) return [p]; const b = box(p); return [{ ...p, c: C.plateY }, L.rbox([b.c[0], b.c[1], b.c[2] - Math.sign(b.c[2]) * .003], [b.size[0] + .022, b.size[1] + .022, .014], C.black, 0)] }) }
