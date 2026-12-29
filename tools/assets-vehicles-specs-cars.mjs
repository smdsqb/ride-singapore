// Cars. Each build() returns { body, wheels, wheelOpt, seats, plate } in the final frame: metres, front -z, y up, ground y = 0.
import * as L from './assets-vehicles-lib.mjs'
const { C, M, V, col, box, xf, load, classify, partColour, sample } = L
export const PAINTS = ['#e9e9e6', '#e9e9e6', '#b9bcbe', '#85898c', '#33363a', '#101113', '#8a1518', '#1b3a6b', '#5b2a22', '#c8b99a']
const CAB = ['#efefec', '#efefec', '#e8e8e4']
/** put a source into the final frame. front: which way it faces now; len: real length in metres; flip: mirror left/right */
export function place(ps, { front = '+z', up = 'y', len, flip = false, by }) {
  if (up === 'z') ps = xf(ps, M.rx(-Math.PI / 2))
  ps = xf(ps, M.ry({ '-z': 0, '+z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[front]))
  const b = box(by ? ps.filter(by) : ps), g = box(ps), s = len / b.size[2]
  ps = xf(ps, M.mul(M.s(flip ? -s : s, s, s), M.t(-b.c[0], -g.min[1], -b.c[2]))); return ps }
/** find wheels among parts by name/material: 4 clusters by side and axle */
export function findWheels(ps, re, { r, dy = 0 } = {}) { const w = ps.filter(p => re.test(p.name + '|' + p.mat)), pc = w.flatMap(p => L.split(p, q => (q[0] < 0 ? 'l' : 'r') + (q[2] < 0 ? 'f' : 'b')) ), g = {}
  for (const m of pc) for (const [k, p] of m) (g[k] ||= []).push(p)
  return ['lf', 'rf', 'lb', 'rb'].map(k => { const b = box(g[k]), R = r || b.size[1] / 2; return { x: b.c[0], y: R, z: b.c[2], r: R, w: b.size[0], steer: k[1] === 'f' } }) }
/** map materials with a rule table: [regex on "name|material", class | null | (p) => parts] */
export const rules = (ps, tab) => ps.flatMap(p => { const k = p.name + '|' + p.mat; for (const [re, c] of tab) if (re.test(k)) return c === null ? [] : typeof c === 'function' ? c(p) : [{ ...p, c }]; console.warn('   unmapped', k, p.idx.length / 3); return [{ ...p, c: C.black }] })
/** classify triangles by the texture under them */
export const byTex = (o = {}) => p => classify(p, (q, n, uv) => { const s = sample(p.tex, ...uv), mx = Math.max(s[0], s[1], s[2]), mn = Math.min(s[0], s[1], s[2]), sat = mx - mn
  if (sat > .28 && s[0] === mx) return s[1] > s[0] * .38 && s[1] - s[2] > .12 ? (o.ind ?? C.ind) : (o.tail ?? C.tail); if (mx < .1) return o.dark ?? C.black; if (mx < .3) return o.mid ?? C.matte; if (mx < .55) return o.grey ?? C.alu; return o.light ?? C.head })
/** Lamps are tagged whole: the cover glass is the lamp (glass is drawn opaque in traffic) and what lies behind it is left out. */
export const cover = (test, rest = C.glass) => p => classify(p, q => test(q) ? C.head : rest)
export const behind = (test, rest) => p => { const b = classify(p, q => test(q) ? null : C.black); return b.flatMap(typeof rest === 'function' ? rest : k => rest ? [{ ...k, c: rest }] : []) }
/** drop small separate pieces close to the centre line at the very front or back: badges and maker names */
export const noBadge = (ps, { re = /chrome|metal|alu|plastic|black/i, x = .16, size = .2, y0 = .5, y1 = 1.25, end = .45 } = {}) => { const g = box(ps); return ps.flatMap(p => { if (!re.test(p.name + '|' + p.mat)) return [p]; const b = box(p); if (b.max[2] < g.min[2] + end || b.min[2] > g.max[2] - end || b.size[2] > 1) { const q = L.pieces(p).filter(k => { const c = box(k); return !(Math.abs(c.c[0]) < x && c.size[0] < size && c.size[1] < size && c.c[1] > y0 && c.c[1] < y1 && (c.max[2] < g.min[2] + end || c.min[2] > g.max[2] - end)) }); return q.length ? [join(q, p)] : [] } return [p] }) }
const join = (q, p) => ({ ...p, idx: Uint32Array.from(q.flatMap(k => [...k.idx])) })
/** drop everything inside the wheel cylinders */
export const noWheels = (ps, ws, k = 1.04) => ps.flatMap(p => { const q = L.pieces(p).filter(e => { const b = box(e); return !ws.some(w => Math.abs(b.c[2] - w.z) < w.r * .5 && Math.abs(b.c[1] - w.y) < w.r * .5 && Math.abs(b.c[0] - w.x) < .16 && b.size[2] < w.r * 2 * k && b.size[1] < w.r * 2 * k) }); return q.length ? [join(q, p)] : [] })
export const plated = (body, yf, yr, o) => { const q = L.platesOn(body, yf, yr, o); body.keep = (body.keep || []).concat(q.parts); return q.plate }
const seatsCar = (b, { x = .36, y = .62, zf = .1, zr = .95, rows = 2 } = {}) => { const o = [{ x: x, y, z: zf, role: 'driver' }, { x: -x, y, z: zf }, { x: x, y, z: zr }, { x: -x, y, z: zr }]; if (rows > 2) o.push({ x: x * .9, y, z: zr + .8 }, { x: -x * .9, y, z: zr + .8 }); return o }
const plate = (zf, yf, zr, yr, w = .5, h = .12) => ({ front: { x: 0, y: yf, z: zf, w, h }, rear: { x: 0, y: yr, z: zr, w, h } })
export const plates = (p, cl = C.plateW) => [xf(L.rbox([0, 0, 0], [p.front.w, p.front.h, .012], cl, 0), M.t(p.front.x, p.front.y, p.front.z)), xf(L.rbox([0, 0, 0], [p.rear.w, p.rear.h, .012], cl, 0), M.t(p.rear.x, p.rear.y, p.rear.z))].flat()
/** door mirrors: x, y, z of the foot on the door */
export const mirrors = (x, y, z, cl = C.paint) => [-1, 1].flatMap(s => [...xf(L.lathe([[.052, -.045], [.058, -.02], [.055, .015], [.04, .045], [.02, .06], [0, .064]], 14, cl), M.mul(M.t(s * (x + .12), y + .045, z), M.s(1.75, 1.1, 1), M.ry(Math.PI / 2))), ...xf(L.fan(.052, -.04, 14, C.mirror, true), M.mul(M.t(s * (x + .12), y + .045, z), M.s(1.7, 1.06, 1), M.ry(Math.PI / 2))), L.rbox([s * (x + .02), y - .005, z], [.09, .03, .05], C.black, .008)])
/** pull handles with a hollow behind them, at [z, y] */
export const HOLLOW = { ...C.black, hollow: true } // the finest level puts a soft shadow there instead
export const handles = (body, list) => { const ps = body.filter(p => p.c.kind === 'paint'); return [-1, 1].flatMap(s => list.flatMap(([z, y]) => { const f = L.sidePatch(ps, y, z, .05, .028, HOLLOW, s, { seg: 12, rows: 1 }), b = box(f), x = s > 0 ? b.max[0] : b.min[0]; return [f, L.rbox([x + s * .02, y + .004, z], [.017, .03, .2], C.paint, .008), ...[-1, 1].map(k => L.rbox([x + s * .008, y + .004, z + k * .084], [.03, .026, .03], C.paint, .008))] })) }
/** windscreen of suv_ladder: the source has a coarse fan of triangles there that shades like a tent; this is a smooth sheet through the same outline */
const sheet = (nu = 12, nv = 8) => { const pos = [], idx = []
  const lo = x => [1.273 - .07 * x * x, -1.013 + .22 * x * x], hi = x => [1.788 - .03 * x * x, -.44 + .175 * x * x] // curves through the points of the source outline, within 2 cm
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const t = j / nv, u = i / nu * 2 - 1, a = lo(u * .75), b = hi(u * .709), k = 4 * t * (1 - t); pos.push([u * (.75 + (.709 - .75) * t + .037 * k), a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + .06 * k * u * u - .012 * k * (1 - u * u)]); if (i < nu && j < nv) { const p = j * (nu + 1) + i; idx.push(p, p + nu + 1, p + 1, p + 1, p + nu + 1, p + nu + 2) } }
  return L.mesh(pos, idx, C.glass, 60) }
const CH = 'Re-scaled, turned to face -z, mirrored to right-hand drive, badges and plates removed, textures replaced by flat colours, new wheels, reduced to three levels of detail.'
const DARKREAR = { ...C.black };
export { plate, seatsCar, CH, CAB }

/**
 * Clearance between road and lowest part (m), the figure of the real car nearest to each shape (sources: docs/research/vehicles.md). Bumpers and sills that
 * hang lower than that are pressed upwards, and what the sources lack is added: sump guard, front arms, floor, rear axle, exhaust with its silencer (the lowest part).
 */
const CLEAR = { sedan_mid: .165, sedan_city: .165, hatch_modern: .17, hatch_micro: .16, saloon_old: .16, suv_box: .19, suv_soft: .19, mpv: .185, suv_ladder: .2 }
const PLAIN = /^(sedan_city|sedan_cab|hatch_modern|hatch_micro|saloon_old|mpv|suv_soft|suv_ladder)$/ // here the simplifier drops every low part of the middle level: a plain box inside the silencer stays in all levels
function stance(v, low, plain) {
  const w = v.wheels, keep = v.body.keep; const ty0 = w[0].w || v.wheelOpt.w, lined = (q, n) => Math.abs(n[0]) < .6 && w.some(k => q[0] * k.x > 0 && Math.hypot(q[1] - k.y, q[2] - k.z) < k.r + .13)
  v.body = Object.assign(clear(v.body, w, ty0).flatMap(p => p.c === C.black || p.c === C.gloss ? classify(p, (q, n) => lined(q, n) ? ARCH : p.c) : [p]), { keep }); const f = w[0], b = w[2], min = box(v.body).min[1], y0 = .4, to = low + .012, seen = new Map()
  if (min < to) for (const p of v.body) { if (!seen.has(p.pos)) { const q = Float32Array.from(p.pos); for (let i = 1; i < q.length; i += 3) if (q[i] < y0) q[i] = to + (q[i] - min) * (y0 - to) / (y0 - min); seen.set(p.pos, q) } p.pos = seen.get(p.pos) }
  const ty = f.w || v.wheelOpt.w, tr = Math.abs(f.x) - ty / 2, B = (x0, x1, a, h, z0, z1, c = C.matte) => L.rbox([(x0 + x1) / 2, low + a + h / 2, (z0 + z1) / 2], [x1 - x0, h, z1 - z0], c, 0), zs = Math.min(b.z + b.r + .14, box(v.body).max[2] - .2), PIPE = { ...C.grey, col: [.045, .044, .043] }
  v.fine = [...(v.fine || []), B(-.36, .36, .012, .08, f.z - .34, f.z + .34), B(-tr, tr, f.y - low - .05, .05, b.z - .05, b.z + .05), B(-.5, .5, .07, .02, f.z + .34, b.z - .2), ...[-1, 1].map(s => B(Math.min(s * .36, s * tr), Math.max(s * .36, s * tr), .05, .035, f.z - .05, f.z + .07)), ...[-1, 1].map(s => B(s * .46 - .04, s * .46 + .04, .025, .08, f.z + .4, b.z - .35)),
    ...w.map(q => house(q, q.w || ty, low, skin(v.body))), L.rbox([-.3, low + .065, zs], [.42, .13, .2], PIPE, .03), L.tube([[-.05, low + .05, f.z + .3], [-.08, low + .055, 0], [-.12, low + .06, b.z - .45], [-.2, low + .07, b.z - .25]], .024, PIPE, 6)]
  if (plain) v.body.keep = [...(keep || []), B(-.47, -.13, .002, .09, zs - .07, zs + .07, PIPE)]; return v }
const ARCH = { ...C.matte, r: .95 }
/** Dark lining behind and above a tyre, so that no daylight shows through the arch: a wall on the inner side and a shell down to the axle that ends
 *  4 cm inside the skin `at(y, z)`; where there is no skin outside it (an opening larger than the lining), it stays as narrow as the wall. */
function house(w, ty, low, at) {
  const s = Math.sign(w.x), R = w.r + .12, xi = Math.abs(w.x) - ty / 2 - .03, pos = [], idx = [], n = 14, a0 = Math.asin(Math.max(-1, Math.min(0, (low + .1 - w.y) / R)))
  const tri = (a, b, c) => s > 0 ? idx.push(a, b, c) : idx.push(a, c, b), ring = (a, x) => [s * x, w.y + Math.sin(a) * R, w.z - Math.cos(a) * R]
  const c = pos.push([s * xi, low + .1, w.z]) - 1; for (let i = 0; i <= n; i++) { const k = pos.push(ring(a0 + (Math.PI - 2 * a0) * i / n, xi)) - 1; if (i) tri(c, k - 1, k) }
  for (let i = 0; i <= n; i++) { const p = ring(Math.PI * i / n, xi), x = at(s, p[1], p[2]), k = pos.push(p, [s * Math.max(xi + .02, x ? x - .04 : 0), p[1], p[2]]) - 2; if (i) { tri(k - 2, k - 1, k); tri(k - 1, k + 1, k) } }
  return L.mesh(pos, idx, C.matte, 50) }
/** Outermost bodywork seen from the side: half width at (y, z), 0 where a ray finds nothing. */
const skin = body => (s, y, z) => { let best = 0; for (const p of body) for (let t = 0; t < p.idx.length; t += 3) { const [a, b, c] = [p.idx[t] * 3, p.idx[t + 1] * 3, p.idx[t + 2] * 3], P = p.pos; if (P[a] * s < .3) continue; const by = P[b + 1] - P[a + 1], bz = P[b + 2] - P[a + 2], cy = P[c + 1] - P[a + 1], cz = P[c + 2] - P[a + 2], d = bz * cy - cz * by; if (Math.abs(d) < 1e-10) continue; const u = ((z - P[a + 2]) * cy - cz * (y - P[a + 1])) / d, v = (bz * (y - P[a + 1]) - (z - P[a + 2]) * by) / d; if (u < 0 || v < 0 || u + v > 1) continue; best = Math.max(best, s * (P[a] + u * (P[b] - P[a]) + v * (P[c] - P[a]))) } return best }
/** Leftovers of the source's own wheels: everything that lies whole inside one of our wheels. */
const clear = (body, wheels, ty) => body.map(p => { const idx = []; for (let t = 0; t < p.idx.length; t += 3) if (!wheels.some(w => [0, 1, 2].every(k => { const i = p.idx[t + k] * 3; return p.pos[i] * Math.sign(w.x) > Math.abs(w.x) - ty / 2 - .02 && Math.hypot(p.pos[i + 1] - w.y, p.pos[i + 2] - w.z) < w.r * .92 }))) idx.push(p.idx[t], p.idx[t + 1], p.idx[t + 2]); return idx.length === p.idx.length ? p : Object.assign({ ...p, idx: Uint32Array.from(idx) }) }).filter(p => p.idx.length)
const stand = (id, s) => ({ ...s, build: async () => stance(await s.build(), CLEAR[id], PLAIN.test(id)) })
const CARS = {
  // Large body-on-frame SUV, the shape of the locally built seven-seaters.
  suv_ladder: { kind: 'suv', paint: ['#ecebe8', '#0f1012', '#8f9396', '#6d1416', '#ecebe8'], src: [{ uid: '4905188a', changes: CH }], async build() {
    let ps = place(await load('4905188a'), { front: '-z', len: 4.46, by: p => /Object_[4-9]$|Object_1[0-2]$/.test(p.name) })
    const w = findWheels(ps, /Material.00[2345]$/); ps = ps.filter(p => !/Object_(1[4-9]|[23]\d)$/.test(p.name))
    const body = rules(ps, [[/body_mat/, C.paint], [/glass_mat/, p => classify(L.renormal(p, 40), (q, n) => q[2] < -.3 && Math.abs(q[0]) < .77 && n[2] < -.35 ? null : C.glass)], [/backlight/, p => classify(p, q => q[1] > .8 ? C.tail : C.reflex)], [/\|dark/, p => classify(p, q => q[2] > 1.9 && q[1] > 1 && q[1] < 1.36 && Math.abs(q[0]) > .73 ? C.tail : C.black)], [/aluminum/, C.chrome], [/Material.010/, C.head], [/plasitc|dark|black/, C.black], [/Material.001/, C.paint]]); body.push(sheet()); body.push(...L.cabin({ x: .78, y0: .5, belt: 1.18, roof: 1.78, zd: -1.02, zb: 2.02, zr0: -.3 }, { rows: 3, cl: C.beige }))
    const plate = plated(body, 0.52, 0.98); return { body, plate, wheels: w, wheelOpt: { w: .235, style: 'alloy', n: 5, rim: .23 }, seats: seatsCar(0, { rows: 3, y: .85, zf: -.1, zr: .75 }) } } },
  sedan_city: { kind: 'sedan', paint: PAINTS, src: [{ uid: 'e9a70369', changes: CH }], async build() {
    let ps = place(await load('e9a70369', { textures: true }), { front: '+z', len: 4.44 }); ps = ps.filter(p => !/Toon/.test(p.mat))
    const w = [[-.722, -1.36], [.722, -1.36], [-.722, 1.24], [.722, 1.24]] /* the tyre 6 mm inside the wing */.map(([x, z], i) => ({ x, y: .305, z, r: .305, steer: i < 2 })); ps = noBadge(noWheels(ps, w, 1.15), { re: /Details/, size: .22 }).map(p => L.renormal(p, 28))
    const body = rules(ps, [[/City_Color/, C.paint], [/Headlights|City_Lights/, C.head], [/Taillights/, C.tail], [/Details/, p => classify(p, (q, n) => q[1] > .86 && Math.abs(n[1]) < .97 && q[2] > -1.2 && q[2] < 1.95 && !(q[2] > 1.75 && q[1] < .95) ? C.glass : C.black)]]); body.push(...L.cabin({ x: .72, y0: .34, belt: .9, roof: 1.36, zd: -.82, zb: 1.35, zr0: -.1, zr1: .9, shelf: 1.5 }, {}), ...mirrors(.75, .985, -.84), ...handles(body, [[1.02, .815], [.02, .79]]))
    const plate = plated(body, 0.42, 0.78); return { body, plate, wheels: w, wheelOpt: { w: .185, style: 'alloy', n: 5 }, seats: seatsCar(0) } } },
  suv_soft: { kind: 'suv', paint: PAINTS, src: [{ uid: '7674a3bd', changes: CH }], async build() {
    let ps = place(await load('7674a3bd'), { front: '+z', len: 4.3, flip: true, by: p => /exterior/.test(p.name) }); const w = findWheels(ps, /wheel_rubber/); ps = noBadge(ps.filter(p => !/_[FB][LR]_wheel/.test(p.name)), { re: /exterior/, size: .26 })
    const body = rules(ps, [[/varnish/, C.paint], [/brakelights|backlights_glass/, p => classify(p, q => q[1] > .8 && q[1] < 1.25 ? C.tail : C.reflex)], [/blinker/, C.ind], [/rearlights_white/, C.reverse], [/front_lamps/, p => classify(p, q => q[1] > .7 ? C.head : C.lens)], [/frontlights_glass/, C.head], [/glass/, C.glass], [/sits|driving/, C.seat], [/panel|interior/, C.matte], [/mirror_/, C.mirror], [/chrome/, C.chrome], [/\|metal$/, C.alu], [/black_plastic/, C.black]])
    const plate = plated(body, 0.43, 0.72); return { body, plate, wheels: w, wheelOpt: { w: .225, style: 'alloy', n: 5 }, seats: seatsCar(0) } } },
  suv_box: { kind: 'suv', paint: PAINTS, lods: [7500, 2300, 240], snap: [.014, .06], src: [{ uid: '2866efdf', changes: CH }], async build() {
    let ps = place(await load('2866efdf', { textures: true }), { front: '-x', up: 'y', len: 4.31, flip: true, by: p => /dust_body/.test(p.mat) }); const w = findWheels(ps, /WX220/); ps = noWheels(ps.filter(p => !/^wheels/.test(p.name)), w)
    const body = rules(ps, [[/dust_body/, C.paint], [/dust_glass_rim/, C.gloss], [/glass_dust_glass/, cover(q => q[2] < -1.3 && q[1] < 1.0)], [/void/, C.matte], [/headlights/, p => classify(p, q => q[2] > 0 ? (q[1] > .7 ? C.tail : C.reflex) : C.lens).flatMap(k => k.c === C.lens ? behind(q => q[1] > .6, C.lens)(k) : [k])], [/bottom/, byTex({ light: C.alu, grey: C.steel })]])
    const plate = plated(body, 0.5, 0.86); return { body, plate, wheels: w, wheelOpt: { w: .22, style: 'alloy', n: 5 }, seats: seatsCar(0) } } },
  sedan_mid: { kind: 'sedan', paint: PAINTS, src: [{ uid: '7fd6e157', changes: CH }], async build() {
    let ps = place(await load('7fd6e157', { textures: true }), { front: '-x', len: 4.4, flip: true, by: p => /solar_body/.test(p.mat) }); const w = findWheels(ps, /solar_tier/); ps = noWheels(ps.filter(p => !/^wheels/.test(p.name)), w)
    const body = rules(ps, [[/solar_body/, C.paint], [/glass_rim/, C.gloss], [/^glass_solar_glass/, C.glass], [/^stoplight.*glass/, C.tail], [/^stoplight/, p => classify(p, q => q[1] > .97 ? C.reflex : null)], [/^headlight.*glass/, cover(q => true)], [/void/, C.matte], [/headlights/, behind(q => q[1] > .45, C.lens)], [/07_-/, null], [/bottom/, byTex({ light: C.alu, grey: C.steel })]])
    const plate = plated(body, 0.5, 0.72); return { body, plate, wheels: w, wheelOpt: { w: .2, style: 'alloy', n: 5 }, seats: seatsCar(0) } } },
  hatch_modern: { kind: 'hatch', paint: PAINTS, src: [{ uid: '055ff8a2', changes: CH }], async build() {
    let ps = place(await load('055ff8a2', { textures: true }), { front: '-x', len: 3.96, flip: true, by: p => /body_0/.test(p.name) }); const w = findWheels(ps, /^wheel_/); ps = noWheels(ps.filter(p => !/^wheel_/.test(p.name)), w)
    const body = rules(ps, [[/^headlights_GLASS/, cover(q => true)], [/GLASS/, C.glass], [/INTERIOR/, byTex({ light: C.grey, grey: C.grey, mid: C.matte })], [/^headlights/, null], [/body/, p => byTex({ light: C.paint, grey: DARKREAR, mid: DARKREAR, ind: C.tail, dark: DARKREAR })(p).flatMap(k => k.c === DARKREAR ? classify(k, q => q[2] > 1.56 && q[1] > .6 && q[1] < 1.04 && Math.abs(q[0]) > .4 ? C.tail : C.black) : [k])]])
    const plate = plated(body, 0.42, 0.72); return { body, plate, wheels: w, wheelOpt: { w: .19, style: 'alloy', n: 7 }, seats: seatsCar(0) } } },
  hatch_micro: { kind: 'hatch', paint: ['#c8472a', '#e6e6e2', '#d9b21f', '#b9bcbe', '#1f4a86', '#7c1518'], src: [{ uid: 'b40695a1', changes: CH }], async build() {
    let ps = place(await load('b40695a1'), { front: '-x', len: 3.1, by: p => /carpaint/.test(p.mat) }); const w = findWheels(ps, /pneu/); ps = noBadge(noWheels(ps.filter(p => !/pneu|Matal_solid|Object_5$|Object_12$|Object_9$/.test(p.name + p.mat)), w), { re: /chrome|plastic|Matal|black/i, y0: .7, y1: 1.3, end: .6 })
    const body = rules(ps, [[/carpaint/, C.paint], [/chrome_red|red_glass|orage/, null], [/Transparent_Glass/, C.glass], [/Architectural/, p => classify(p, q => q[2] > 0 ? (q[1] > .6 ? C.tail : C.reflex) : q[1] < .5 ? C.lens : C.clear).map(k => k.c === C.clear ? { ...k, c: C.head } : k)], [/\|chrome/, p => classify(p, q => q[2] > 0 ? C.black : Math.abs(q[0]) < .12 && q[2] < -1.2 ? null : q[2] < -1 ? C.head : C.mirror).flatMap(k => k.c === C.head ? behind(q => q[1] > .6, C.lens)(k) : [k])], [/outdoor_plastic|\|plastic_mat$/, C.black], [/./, null]]); body.push(...L.cabin({ x: .62, y0: .34, belt: .98, roof: 1.5, zd: -.82, zb: 1.2, zr0: -.2, zr1: .9 }, { cl: C.beige }))
    const plate = plated(body, 0.49, 0.62); return { body, plate, wheels: w, wheelOpt: { w: .145, style: 'cover', rimC: C.steel }, seats: seatsCar(0, { x: .33, y: .68 }) } } },
  // three-row people carrier: the source is lengthened between and behind the axles
  mpv: { kind: 'mpv', paint: ['#ecebe8', '#ecebe8', '#b9bcbe', '#7b2323', '#3c4044', '#c8c2b4'], lods: [7800, 1700, 240], snap0: .003, src: [{ uid: '2fbf653e', changes: CH + ' Lengthened to 4.4 m; cabin with three rows added.' }], async build() {
    let ps = place(await load('2fbf653e'), { front: '-x', len: 3.95, by: p => /^Object_33$/.test(p.name) }); const w = findWheels(ps, /tires/)
    ps = ps.filter(p => !/^Object_(12|17|18|21|24|25|26|27|28|35)$/.test(p.name)); const zf = w[0].z, zr = w[2].z, st = z => z + .2 * Math.max(0, Math.min(1, (z - zf - .5) / (zr - zf - 1))) + .2 * Math.max(0, Math.min(1, (z - zr - .4) / .3)) - .2, sh = p => ({ ...p, pos: p.pos.map((v, i) => i % 3 === 2 ? st(v) : v) }); ps = ps.map(sh); for (const q of w) { q.z = st(q.z); q.r *= .96; q.y = q.r }
    ps = noBadge(ps, { re: /./, x: .2, size: .3, y0: .6, y1: 1.3, end: .5 })
    const body = rules(ps, [[/\|Light$/, behind(q => q[2] < -1.2, C.ind)], [/inox/, C.black], [/HL_mirror/, null], [/HL_rear/, p => classify(p, q => q[2] < 0 ? C.lens : C.tail)], [/Default/, C.paint], [/\|glass|\|material/, cover(q => q[2] < -1.35 && q[1] < 1.06)], [/black|rubber|bevel/, C.black]]); body.push(...L.cabin({ x: .7, y0: .36, belt: 1.02, roof: 1.6, zd: -.85, zb: 1.85, zr0: -.2, zr1: 1.7 }, { rows: 3, cl: C.beige }))
    const plate = plated(body, .52, .74); body.keep.push(...[-1, 1].map(s => L.rbox([s * .84, .943, -1.256], [.018, .035, .075], C.ind, .006))) /* side repeaters, exact: the simplifier would drop them */; return { body, plate, wheels: w, wheelOpt: { w: .185, style: 'alloy', n: 5 }, seats: seatsCar(0, { rows: 3, y: .68, zf: 0, zr: .8 }) } } },
  // the round-shouldered saloon of old government fleets: rare, now and then parked or driven slowly
  saloon_old: { kind: 'sedan', paint: ['#e9e7df', '#e9e7df', '#e9e7df', '#16301f', '#101214'], lods: [7000, 1500, 240], snap: [.014, .06], note: 'Use rarely (under one in three hundred cars).', src: [{ uid: 'a84ef712', changes: 'Scaled, colours assigned by region instead of textures, new wheels, plates and cabin, reduced to three levels of detail.' }], async build() {
    let ps = place(await load('a84ef712', { textures: true }), { front: '+x', len: 4.31 }); const wb = ps.filter(p => /Wheel/.test(p.name)).map(p => box(p)).sort((a, b) => a.c[2] - b.c[2] || a.c[0] - b.c[0]), w = wb.map((b, i) => ({ x: Math.sign(b.c[0]) * .72, y: .33, z: (i < 2 ? wb[0] : wb[3]).c[2], r: .33, steer: i < 2 }))
    ps = ps.filter(p => !/Wheel/.test(p.name)); const body = [], L0 = box(ps)
    for (const p of ps) { if (/blinn2/.test(p.mat)) { body.push({ ...p, c: C.glass }); continue }
      for (const q of L.pieces(p)) { const b = box(q), t = q.idx.length / 3, [R, G, B] = L.partColour({ ...p, idx: q.idx }).col, f = b.c[2] < 0, e = { ...p, idx: q.idx }; let c = C.black
        if (t > 4000) { body.push(...classify(e, (m, n) => m[2] < L0.min[2] + .22 && Math.abs(m[0]) < .46 && m[1] > .5 && m[1] < .86 && n[2] < -.5 ? C.chrome : C.paint)); continue }
        if (t === 624 || t === 332 || t === 206 || t === 50) continue // seats, dashboard and shelf come with the new cabin
        if (R > .9 && G > .9 && t === 180) c = C.head; else if (R > .9 && G < .3) c = C.tail; else if (R > .4 && G < .3) c = C.ind; else if (R > .9) c = C.chrome; else if (t === 156) c = C.chrome; else if (t === 240) c = C.chrome; else if (t === 200 && R > .3) continue; else if (t === 44) c = C.hole; body.push({ ...e, c }) } }
    body.push(...L.cabin({ x: .66, y0: .4, belt: 1.02, roof: 1.5, zd: -.72, zb: 1.05, zr0: -.2, zr1: .8, shelf: 1.2 }, { cl: C.beige }))
    const plate = plated(body, .47, .78, { w: .42, wr: .34, hr: .16 }); return { body, plate, wheels: w, wheelOpt: { w: .16, style: 'cover', rimC: C.chrome }, seats: seatsCar(0) } } },
}
export default Object.fromEntries(Object.entries(CARS).map(([id, s]) => [id, CLEAR[id] ? stand(id, s) : s]))
