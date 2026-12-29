// Two-wheelers for traffic and the three detailed ones for the player.
import * as L from './assets-vehicles-lib.mjs'
import { place, rules, noWheels } from './assets-vehicles-specs-cars.mjs'
import { moto, scoot, MOTO, SCOOT } from './assets-vehicles-moto.mjs'
const { seg, C, M, V, col, box, xf, xform, load, tube, curve, rbox, sheet, classify, block, lathe } = L
const g3 = v => +v.toFixed(3), P3 = (x, y, z) => ({ x: g3(x), y: g3(y), z: g3(z) })
const rider = (seat, grip, peg, pillion) => ({ seat: P3(...seat), pillion: pillion && P3(...pillion), gripL: P3(-grip[0], grip[1], grip[2]), gripR: P3(...grip), pegL: P3(-peg[0], peg[1], peg[2]), pegR: P3(...peg) })
const seats = r => [{ ...r.seat, role: 'driver' }, ...(r.pillion ? [{ ...r.pillion }] : [])]
/** mirror stalks for the middle level: too thin to survive the reduction */
const stalks = (a, b) => [-1, 1].map(s => seg([a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], .007, C.black, 3))
const smallPlate = (x, y, z, w, h, tilt, cl = C.plateW) => [xform(rbox([0, 0, 0], [w, h, .006], cl, 0), M.mul(M.t(x, y, z), M.rx(tilt)))]
/** far level of a motorcycle or scooter: a handful of blocks. d = numbers in metres */
function proxy(d) { const o = [], wz = d.front, rz = d.rear, B = block
  if (d.scooter) o.push(L.warp(B([-.17, .32, wz + .06], [.17, .8, wz + .3], C.paint), ([x, y, z]) => [y > .5 ? x * .8 : x, y, y > .5 ? z + .13 : z]), B([-.15, .22, wz + .2], [.15, .3, rz - .5], C.black), L.warp(B([-.16, .3, rz - .5], [.16, .68, rz + .22], C.paint), ([x, y, z]) => [x, y < .5 && z > rz ? .5 : y, z]), B([-.13, .68, rz - .46], [.13, .76, rz + .18], C.seat), B([-.1, .2, rz - .25], [.1, .42, rz + .12], C.dark), B([-.12, .86, wz + .28], [.12, 1.0, wz + .46], C.paint))
  else o.push(B([-.11, .3, d.engine - .2], [.11, .62, d.engine + .2], C.dark), L.warp(B([-.13, .64, d.engine - .28], [.13, .9, d.engine + .2], C.paint), ([x, y, z]) => [y > .8 ? x * .7 : x, y > .8 && z > d.engine ? y - .08 : y, z]), B([-.12, .72, d.engine + .18], [.12, .82, rz + .28], d.seat || C.seat), B([-.09, .5, d.engine + .15], [.09, .72, rz + .05], d.side || C.paint), B([.1, .28, d.engine], [.17, .38, rz + .3], C.chrome), B([-.05, .6, wz - .18], [.05, .68, wz + .2], d.fender || C.paint), B([-.09, .82, d.steer - .16], [.09, 1.0, d.steer - .02], d.nose || C.black))
  for (const x of [-.07, .07]) o.push(L.seg([x, d.r, wz], [x, d.bar - .02, d.steer], .02, C.alu, 3))
  o.push(B([-.36, d.bar - .015, d.steer + .02], [.36, d.bar + .015, d.steer + .06], C.black), rbox([0, d.lamp, d.lampZ], [.14, .13, .02], C.head, 0), rbox([0, d.tail, rz + d.tailZ], [.13, .06, .03], C.tail, 0), rbox([0, d.tail - .13, rz + d.tailZ + .01], [.18, .1, .01], C.plateW, 0)); return o }
const bike = o => ({ bike: true, w: .085, ...o })
/** the classic single: undo the lean of the side stand and the steering angle of the source */
async function classicParts() {
  const ps = (await load('f246ff1a', { textures: true })), lean = -Math.atan2(.217, .976), U = M.rz(lean), rc = M.ap(U, [-.100, .362, 1.5]), fa = M.ap(U, [.886, .355, -.299]), fc0 = M.ap(U, [-.122, .383, .018])
  const axis = V.norm([0, fa[2], -fa[1]].map(v => -v)), th = Math.atan2(V.dot(V.cross(fa, [1, 0, 0]), axis), fa[0]), A = V.norm(axis[1] < 0 ? V.mul(axis, -1) : axis), t = axis[1] < 0 ? -th : th
  const rake = Math.atan2(A[2], A[1]), off = (rc[0] - fc0[0]) / Math.sin(Math.abs(th)), q = [rc[0], fc0[1] + 0, fc0[2] + off]
  // rotation about axis A through q
  const k = Math.cos(t), s = Math.sin(t), [x, y, z] = A, R = [k + x * x * (1 - k), x * y * (1 - k) - z * s, x * z * (1 - k) + y * s, 0, y * x * (1 - k) + z * s, k + y * y * (1 - k), y * z * (1 - k) - x * s, 0, z * x * (1 - k) - y * s, z * y * (1 - k) + x * s, k + z * z * (1 - k), 0]
  const F = M.mul(M.t(...q), R, M.t(...V.mul(q, -1)), U), fc = M.ap(F, [-.122, .383, .018]), sc = .966, rf = .359 * sc, cz = (1.852 - .345) / 2 // same tyre size front and rear
  const G = M.mul(M.s(sc, sc, sc), M.t(-rc[0], 0, -cz)), tyre = .353 * sc, dyR = tyre / sc - rc[1], G2 = M.mul(M.s(sc, sc, sc), M.t(-rc[0], dyR, -cz))
  const front = ps.filter(p => /763/.test(p.name)).map(p => xform(p, M.mul(G2, F))), body = ps.filter(p => !/763|Clutch/.test(p.name)).map(p => xform(p, M.mul(G2, U)))
  const wf = M.ap(G2, fc), wr = M.ap(G2, rc); return { front, body, wf, wr, r: tyre, A, q: M.ap(G2, q), rake } }
export { classicParts }

export default {
  // Own models, built from numbers (assets-vehicles-moto.mjs): the sources used before fell to pieces from close by.
  bike_commuter: { kind: 'motorcycle', paint: ['#0f1115', '#7d0f12', '#12305f', '#0f1115', '#5a5d60', '#c04a10'], lods: [8200, 1700, 250], snap: [.01, .06], src: [], own: true, async build() {
    const { r, zf, zr, plate: p } = MOTO, w = [{ x: 0, y: r, z: zf, r, steer: true }, { x: 0, y: r, z: zr, r }], rd = rider([0, .805, .24], [.285, 1.02, -.3], [.185, .325, -.02], [0, .85, .56])
    return { body: moto(.3), near: () => moto(1), keep: smallPlate(0, p.y, p.z, p.w, p.h, p.tilt), lodParts: [null, stalks([.205, 1.035, -.335], [.292, 1.15, -.352]), proxy({ front: zf, rear: zr, r, engine: -.05, steer: -.36, bar: 1.02, lamp: .89, lampZ: -.51, tail: .795, tailZ: .26, nose: C.paint, fender: C.paint })], exact: 2, wheels: w, wheelOpt: bike({ w: .085, rim: r * .78, style: 'cast', n: 5, rimC: col('#1b1b1d', .4, .3), disc: 0 }), rider: rd, seats: seats(rd), plate: { rear: { x: 0, y: p.y, z: p.z, w: p.w, h: p.h, tilt: p.tilt }, colour: 'white' } } } },
  scooter: { kind: 'scooter', paint: ['#e4e4e0', '#6f7377', '#0f1115', '#7d0f12', '#16407c', '#c9b48e'], lods: [7600, 1600, 250], snap: [.01, .06], src: [], own: true, async build() {
    const { r, zf, zr, plate: p } = SCOOT, w = [{ x: 0, y: r, z: zf, r, steer: true }, { x: 0, y: r, z: zr, r }], rd = rider([0, .748, .2], [.26, .966, -.353], [.12, .312, -.2], [0, .765, .46])
    return { body: scoot(.3), near: () => scoot(1), keep: smallPlate(0, p.y, p.z, p.w, p.h, p.tilt), lodParts: [null, stalks([.15, .985, -.39], [.262, 1.11, -.41]), proxy({ scooter: true, front: zf, rear: zr, r, steer: -.4, bar: .96, lamp: .947, lampZ: -.4, tail: .614, tailZ: .25 })], exact: 2, wheels: w, wheelOpt: bike({ w: .095, rim: r * .64, style: 'cast', n: 5, rimC: col('#1b1b1d', .4, .3), drum: r * .28 }), rider: rd, seats: seats(rd), plate: { rear: { x: 0, y: p.y, z: p.z, w: p.w, h: p.h, tilt: p.tilt }, colour: 'white' } } } },
  bicycle: { kind: 'bicycle', paint: ['#16301f', '#101214', '#1f3358', '#5b1a17', '#16301f'], lods: [5200, 1300, 200], snap: [.008, .06], simp: { err: .02 }, src: [{ uid: '08d23d38', changes: 'Scaled to a 28 inch roadster, rust textures replaced by flat colours, new wheels, reduced to three levels of detail.' }], async build() {
    const s = .237, m = M.mul(M.s(s, s, s), M.t(0, 0, -.09)); const ps = (await load('08d23d38', { textures: true })).filter(p => box(p).size[2] > 4).map(p => xform(p, m)), all = box(ps), body = [], r = .352, zf = -4.21 * s - .0213 + 1.495 * s, w0 = { x: 0, y: r, r }
    const zr = all.max[2] - .02 - r, w = [{ ...w0, z: zf, steer: true }, { ...w0, z: zr }]
    for (const p of ps) for (const q of L.pieces(p)) { const b = box(q), t = q.idx.length / 3, near = (z, k) => Math.hypot(b.c[1] - r, b.c[2] - z) < k; if (Math.abs(b.c[0]) < .05 && (near(zf, .2) || near(zr, .2)) && b.min[1] > -.01 && b.max[1] < r * 2.02 && b.size[0] < .06) continue
      const [R, G, B] = L.partColour({ ...p, idx: q.idx }).col; let c = G > R * 1.02 ? C.paint : C.steel; if (b.c[1] > .9 && b.c[2] > .05 && b.size[0] > .09) c = C.tan; if (b.c[2] > zr + .25 && b.size[1] < .12) c = C.tail; if (b.c[2] < zf + .25 && b.c[1] > .75 && b.size[0] < .12 && b.size[1] < .12) c = C.chrome; body.push({ ...p, idx: q.idx, c }) }
    const rd = rider([0, 1.0, .28], [.24, 1.0, -.28], [.1, .2, .06])
    const B = block, l2 = [seg([0, .84, zf + .26], [0, .84, .2], .02, C.paint, 3), seg([0, .8, zf + .27], [0, .3, .03], .02, C.paint, 3), seg([0, .95, .24], [0, .3, .03], .02, C.paint, 3), seg([0, .3, .03], [0, r, zr], .015, C.paint, 3), seg([0, .82, .2], [0, r, zr], .015, C.paint, 3), seg([0, 1.0, zf + .22], [0, r, zf], .018, C.paint, 3), B([-.27, .98, zf + .2], [.27, 1.01, zf + .24], C.steel), B([-.08, .95, .16], [.08, 1.0, .4], C.tan), B([-.05, .74, zr - .15], [.05, .76, zr + .3], C.steel), B([-.012, r * 2 + .01, zr - .1], [.012, r * 2 + .03, zr + .25], C.paint)]
    return { body, wheels: w, wheelOpt: { bike: true, w: .04, rim: r * .9, style: 'wire', drum: .025, hubW: .08, rimC: C.chrome }, rider: rd, seats: seats(rd), exact: 2, lodParts: [null, null, l2] } } },
  bike_classic: { kind: 'motorcycle', paint: ['#0d0e10', '#0d0e10', '#5b0f12', '#1d2f27', '#7a7d80', '#1b2c4d'], lods: [8200, 1600, 250], snap: [.01, .06], src: [{ uid: 'f246ff1a', changes: 'Side-stand lean and steering angle undone, scaled to 2.14 m, lettering, plate and cables removed, textures replaced by flat colours, new wheels, reduced to three levels of detail.' }], async build() {
    const k = await classicParts(), c = classicClasses(k), r = k.r, w = [{ x: 0, y: r, z: k.wf[2], r, steer: true }, { x: 0, y: r, z: k.wr[2], r }], rd = CLASSIC_RIDER
    return { body: noWheels([...c.front, ...c.body.filter(p => !p.stand)], w, 1.12), keep: c.keep, lodParts: [null, null, proxy({ front: w[0].z, rear: w[1].z, r, engine: -.1, steer: -.42, bar: 1.08, lamp: .93, lampZ: -.6, tail: .68, tailZ: .33, seat: C.tan, side: C.paint })], exact: 2, wheels: w, wheelOpt: bike({ w: .095, style: 'wire', rimC: C.chrome, disc: 0 }), rider: rd, seats: seats(rd), plate: { rear: { x: 0, y: .56, z: .98, w: .2, h: .11 }, colour: 'white' } } } },
}
export const CLASSIC_RIDER = rider([0, .8, .2], [.36, 1.06, -.24], [.2, .33, .02], [0, .86, .56])
export function classicClasses(k) {
  const cls = (p, front) => { const n = +p.name.match(/polySurface(\d+)/)?.[1], b = box(p)
    if (/Stingray/.test(p.name)) return [{ ...p, c: C.head }]
    if (n === 811) return classify(p, (q, m, uv) => { const s = L.sample(p.tex, ...uv); return s[0] > .4 && s[1] < .2 ? C.tail : null })
    const tb = t => ({ ...t }), white = front ? C.chrome : C.alu
    if (n === 972) return [{ ...p, c: C.paint }]; if (n === 776 || n === 971) return [{ ...p, c: C.tan }]; if (n === 903 || n === 899) return [{ ...p, c: C.paint }]; if (n === 867) return [{ ...p, c: C.paint }]
    if (n === 744 || n === 748) return [{ ...p, c: C.alu }]; if (n === 777 || n === 812 || n === 863) return [{ ...p, c: C.alu }]; if (n === 752) return [{ ...p, c: C.chrome }]
    if (front) return L.pieces(p).flatMap(q => { const a = box(q), [R, G, B] = L.partColour(q).col; const t = q.idx.length / 3
      if (t === 1208) return [{ ...q, c: C.paint }]; if (t === 3040) return [{ ...q, c: C.chrome }]; if (R > .35 && G < .5 * R + .05 && B < .1) return [{ ...q, c: G > .08 ? C.ind : C.black }]; return [{ ...q, c: R > .3 ? C.chrome : t > 1000 && t < 1700 ? C.black : C.dark }] })
    return classify(p, (q, m, uv) => { const s = L.sample(p.tex, ...uv), mx = Math.max(s[0], s[1], s[2]), sat = mx - Math.min(s[0], s[1], s[2]); if (sat > .28) return s[1] > s[0] * .38 && s[2] < .2 ? C.ind : C.tail; return mx > .45 ? white : mx > .2 ? C.steel : C.dark }) }
  const body = k.body.flatMap(p => cls(p, false).map(q => ({ ...q, stand: /polySurface695_/.test(p.name) }))), front = k.front.flatMap(p => cls(p, true)); return { body, front, keep: smallPlate(0, .56, .98, .2, .11, -.45) } }
