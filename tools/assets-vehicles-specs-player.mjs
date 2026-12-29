// The machines the player rides: more detail, moving parts as separate nodes. Node names are agreed with src/bike:
// body, steer, fork, wheel_f, wheel_r, swing, stand, needle, mirror_l, mirror_r, crank, pedal_l, pedal_r.
import * as L from './assets-vehicles-lib.mjs'
import { place } from './assets-vehicles-specs-cars.mjs'
import { classicParts, classicClasses } from './assets-vehicles-specs-bikes.mjs'
const { C, M, V, col, box, xf, xform, load, tube, curve, rbox, lathe, seg, fan, bikeWheel, fitWheels, flatAxis, xTo, classify } = L
const g3 = v => +v.toFixed(3), P3 = v => ({ x: g3(v[0]), y: g3(v[1]), z: g3(v[2]) }), at = (m, v) => M.ap(m, v)
const rider = r => ({ seat: P3(r.seat), ...(r.pillion ? { pillion: P3(r.pillion) } : {}), gripL: P3([-r.grip[0], r.grip[1], r.grip[2]]), gripR: P3(r.grip), pegL: P3([-r.peg[0], r.peg[1], r.peg[2]]), pegR: P3(r.peg) })
const inWheel = (b, w, r) => Math.hypot(b.c[1] - w[1], b.c[2] - w[2]) < r * .5 && Math.abs(b.c[0]) < .12 && b.size[1] < r * 2.2 && b.size[2] < r * 2.2 && Math.max(Math.abs(b.max[1] - w[1]), Math.abs(b.min[1] - w[1]), Math.abs(b.max[2] - w[2]), Math.abs(b.min[2] - w[2])) < r * 1.12
const pick = (p, q) => ({ ...p, pos: q.pos, nrm: q.nrm, idx: q.idx, uv: q.uv })
/** round instrument: black face with white marks from 0 to `max` km/h, and a needle standing at 0 */
function dial(c, n, r, { max = 120, step = 10, a0 = -130, a1 = 130 } = {}) { // angles clockwise from the top as the rider sees it
  const X = xTo(n), base = M.mul(M.t(...c), X); const up = [0, 1, 0], parts = [xform(fan(r, 0, 28, C.gloss), base)]
  // local frame of xTo: x = normal, y = up on the face, z = n x up side; the rider sees +z of the local frame on the left or right depending on n
  const right = V.norm(V.cross(up, n)), f = V.norm(V.cross(n, right)), pt = (deg, q, h = 0) => { const a = deg * Math.PI / 180; return V.add(c, V.add(V.mul(n, h), V.add(V.mul(right, Math.sin(a) * q), V.mul(f, Math.cos(a) * q)))) }
  const bar = (deg, q0, q1, w, h, cl) => { const a = pt(deg, q0, h), b = pt(deg, q1, h), t = V.norm(V.cross(V.norm(V.sub(b, a)), n)), k = V.mul(t, w / 2), Q = [V.sub(a, k), V.sub(b, k), V.add(b, k), V.add(a, k)]; const m = L.mesh(Q, [0, 1, 2, 0, 2, 3], cl, 20), nn = [m.nrm[0], m.nrm[1], m.nrm[2]]; return V.dot(nn, n) > 0 ? m : L.flipped(m) }
  for (let v = 0; v <= max; v += step) parts.push(bar(a0 + (a1 - a0) * v / max, r * (v % (step * 2) ? .8 : .7), r * .92, r * .05, .0012, C.white))
  const needle = [bar(a0, -r * .16, r * .78, r * .045, .003, col('#d8401a', .5)), xform(lathe([[0, .005], [r * .09, .005], [r * .09, 0]].reverse(), 10, C.black), base)]
  return { parts, needle, info: { ...P3(c), r: g3(r), axis: n.map(g3), min: 0, max, a0, a1 } } }
const mirrorNode = (name, c, n, r, parent = 'steer') => ({ name, t: c, parent, axis: n, max: 200, parts: [xform(fan(r, 0, 24, C.mirror), M.mul(M.t(...c), xTo(n)))] })
const wheelNode = (name, p, o, parent) => ({ name, t: p, parent, max: 6000, err: .002, parts: xf(bikeWheel({ hi: true, ...o }), M.t(...p)) })
const smallPlate = (c, w, h, tilt) => xform(rbox([0, 0, 0], [w, h, .004], C.plateW, 0), M.mul(M.t(...c), M.rx(tilt)))
const lampsOf = nodes => L.lamps(L.merge(nodes.flatMap(n => n.parts)))

export default {
  player_bullet: { player: true, kind: 'motorcycle', paint: ['#0d0e10', '#5b0f12', '#1d2f27', '#7a7d80'], src: [{ uid: 'f246ff1a', changes: 'Side-stand lean and steering angle undone, fitted to a wheelbase of 1.39 m, lettering, plate and cables removed, flat colours instead of textures, new wheels, instrument and mirrors, split into moving nodes, reduced.' }], async build() {
    const k = await classicParts(), T = { L: 1.39, Rf: .331, Rr: .325 }, m = fitWheels([k.wf[1], k.wf[2]], [k.wr[1], k.wr[2]], T), c = classicClasses(k), body = c.body.map(p => xform(p, m)), front = c.front.map(p => xform(p, m))
    const wf = [0, T.Rf, -T.L / 2], wr = [0, T.Rr, T.L / 2], A = V.norm(V.sub(at(m, k.A), at(m, [0, 0, 0]))), q0 = at(m, k.q), head = V.add(q0, V.mul(A, .62))
    const num = p => +(p.name.match(/polySurface(\d+)/)?.[1] || 0), SW = new Set([784, 774, 937, 739, 813, 941, 930, 947, 918, 912, 870, 786])
    const steer = [], fork = [], glassR = []; let can = null
    for (const p of front) { const b = box(p), t = p.idx.length / 3; if (inWheel(b, wf, .36)) continue; if ((t === 240 || t === 160) && Math.abs(b.c[0]) > .42 && b.size[2] < .05 && b.size[1] > .08) { if (t === 240) glassR.push(flatAxis(p)); steer.push({ ...p, c: C.black }); continue }
      if (t === 1760) can = p; if (t === 2240) { steer.push(...classify(p, q => Math.abs(q[0]) > .3 ? C.rubber : p.c)); continue } (V.dot(V.sub(b.c, wf), A) < .33 ? fork : steer).push(p) }
    const rest = body.filter(p => !p.stand && !inWheel(box(p), wr, .36)), swing = rest.filter(p => SW.has(num(p))), fixed = rest.filter(p => !SW.has(num(p))), stand = body.filter(p => p.stand)
    // instrument: axis of the can from its smallest side view
    let best = 1e9, n = [0, .6, .8]; for (let d = 0; d < 180; d += 2) { const u = [0, Math.sin(d * Math.PI / 180), Math.cos(d * Math.PI / 180)], v = [0, u[2], -u[1]], e = w => { let lo = 9, hi = -9; for (const i of can.idx) { const h = V.dot([can.pos[i * 3], can.pos[i * 3 + 1], can.pos[i * 3 + 2]], w); lo = Math.min(lo, h); hi = Math.max(hi, h) } return hi - lo }, s = e(u) * e(v); if (s < best && Math.abs(e(v) - box(can).size[0]) < .03) { best = s; n = u } } if (n[2] < 0 && n[1] < .3) n = V.mul(n, -1); if (n[1] < 0) n = V.mul(n, -1)
    const cc = box(can).c; let top = -9; for (const i of can.idx) top = Math.max(top, V.dot(V.sub([can.pos[i * 3], can.pos[i * 3 + 1], can.pos[i * 3 + 2]], cc), n)); const D = dial(V.add(cc, V.mul(n, top + .001)), n, box(can).size[0] * .43, { max: 140, step: 10 }); steer.push(...D.parts)
    fixed.push(smallPlate([0, .54, .93], .2, .11, -.45)); const st = box(stand), pivot = [st.c[0] + .02, st.max[1] - .02, st.c[2]]
    glassR.sort((a, b) => a.c[0] - b.c[0]); const nodes = [
      { name: 'body', parts: fixed, t: [0, 0, 0], max: 15000 }, { name: 'steer', parts: steer, t: head, axis: A, max: 8000 }, { name: 'fork', parts: fork, t: head, axis: A, parent: 'steer', max: 2600 },
      wheelNode('wheel_f', wf, { r: T.Rf, w: .085, style: 'wire', rimC: C.chrome, disc: -.055, drum: .055 }, 'fork'), wheelNode('wheel_r', wr, { r: T.Rr, w: .1, style: 'wire', rimC: C.chrome, drum: .075 }),
      { name: 'swing', parts: swing, t: [0, .335, .02], max: 2600 }, { name: 'stand', parts: stand, t: pivot, max: 200 }, { name: 'needle', parts: D.needle, t: [D.info.x, D.info.y, D.info.z], axis: n, parent: 'steer', max: 100 },
      mirrorNode('mirror_l', V.add(glassR[0].c, V.mul(glassR[0].n, .014)), glassR[0].n, .044), mirrorNode('mirror_r', V.add(glassR.at(-1).c, V.mul(glassR.at(-1).n, .014)), glassR.at(-1).n, .044)]
    const rd = rider({ seat: [0, .77, .2], grip: [.39, 1.03, -.23], peg: [.185, .335, .24] })
    return { nodes, wheels: [{ x: 0, y: T.Rf, z: wf[2], r: T.Rf }, { x: 0, y: T.Rr, z: wr[2], r: T.Rr }], rider: rd, seats: [{ ...rd.seat, role: 'driver' }], dial: D.info, lights: lampsOf(nodes), plate: { rear: { x: 0, y: .54, z: .93, w: .2, h: .11 }, colour: 'white' } } } },

  player_scooter: { player: true, kind: 'scooter', paint: ['#8fb7b0', '#e6e2d6', '#b9402c', '#2d4a6b', '#d9b13b'], src: [{ uid: 'e3bfc004', changes: 'Fitted to a wheelbase of 1.26 m, names, cables and springs removed, springs, mirrors, indicators, dial and plate modelled new, split into moving nodes, reduced.' }], async build() {
    const T = { L: 1.26, Rf: .233, Rr: .217 }, src = place(await load('e3bfc004'), { front: '-z', len: 1.78 })
    const N = p => +p.name.match(/_(\d+)/)[1], id = new Map(src.map(p => [N(p), p])), wb = n => box(id.get(n)), fw = wb(5), rw = wb(71), m = fitWheels([fw.c[1], fw.c[2]], [rw.c[1], rw.c[2]], T), ps = src.map(p => xform(p, m)), by = new Map(ps.map(p => [N(p), p]))
    const wf = [0, T.Rf, -T.L / 2], wr = [0, T.Rr, T.L / 2], G = { steer: [11, 13, 15, 23, 29, 40, 42, 152, 158, 160, 161, 163, 165, 171, 173, 174, 180], fork: [7, 9, 48, 50, 52, 54, 56, 58, 60, 62, 64, 66, 68], wheel_f: [4, 5], wheel_r: [70, 71, 73, 178], swing: [126, 128, 130, 132, 134, 136, 138, 140, 142, 146, 148, 150, 176], stand: [118, 122, 189], drop: [31, 75, 76, 82, 144] }
    const where = n => Object.keys(G).find(k => G[k].includes(n)) || 'body', cls = p => ({ material: C.paint, '.014': C.paint, '.001': C.chrome, '.002': C.rubber, '.003': C.alu, '.004': C.alu, '.005': C.black, '.007': C.seat, '.008': C.black, '.009': C.black, '.010': C.tail, '.011': C.black, '.012': C.head, '.013': C.gloss, '.015': C.dark, '.017': C.rubber, '.019': C.steel, '.020': C.steel, material_0: C.white }[p.mat] || C.black)
    const P = { body: [], steer: [], fork: [], wheel_f: [], wheel_r: [], swing: [], stand: [], drop: [] }; for (const p of ps) P[where(N(p))].push({ ...p, c: cls(p) })
    // steering axis through the headset column and the front hub offset
    const top = box(by.get(163)).c, col0 = box(by.get(15)).c, A = V.norm([0, Math.cos(26 * Math.PI / 180), Math.sin(26 * Math.PI / 180)]), head = [0, col0[1], col0[2]]
    // coil springs in place of the 40k triangle ones
    const coil = (b, turns, r, th) => { const a = [b.c[0], b.min[1] + .01, 0], e = [b.c[0], b.max[1] - .01, 0], z0 = (b.min[2] + b.max[2]) / 2, dz = (b.max[2] - b.min[2]) - 2 * r, o = []; for (let i = 0; i <= turns * 10; i++) { const t = i / (turns * 10), g = i / 10 * Math.PI * 2; o.push([a[0] + Math.cos(g) * r, a[1] + (e[1] - a[1]) * t, z0 + (dz * (t - .5)) * (by.sgn || 1) + Math.sin(g) * r]) } return tube(o, th, C.chrome, 5) }
    const s1 = box(by.get(82)), s2 = box(by.get(144)); P.fork.push(coil(s1, 7, .018, .0035)); P.swing.push(coil(s2, 7, .015, .0035))
    // dial set into the headset, indicators, mirrors, plate
    const gl = flatAxis(by.get(160), [0, 1, .4]), D = dial(V.add(gl.c, V.mul(gl.n, .012)), gl.n, .034, { max: 120, step: 10 }); P.steer.push(...D.parts)
    const hb = box(by.get(180)), g0 = box(by.get(171)), mir = [-1, 1].map(s => { const c = [s * .285, hb.max[1] + .16, hb.c[2] + .03], n = V.norm([-s * .16, .08, 1]); P.steer.push(tube(curve([[s * .165, g0.c[1] - .005, g0.c[2] - .005], [s * .17, g0.c[1] + .06, g0.c[2] - .01], [s * .2, hb.max[1] + .05, hb.c[2]], [s * .27, hb.max[1] + .13, hb.c[2] + .005]], 5), .0045, C.chrome, 7), xform(lathe([[0, -.022], [.03, -.018], [.052, -.004], [.054, .003], [.048, .003]], 22, C.chrome), M.mul(M.t(...c), xTo(n)))); return { c: V.add(c, V.mul(n, .002)), n } })
    const lens = (c, n, r = .021) => [xform(lathe([[r * .8, -.02], [r, 0]], 14, C.chrome), M.mul(M.t(...c), xTo(n))), xform(lathe([[r, 0], [r * .92, .012], [r * .5, .02], [0, .022]], 14, C.ind), M.mul(M.t(...c), xTo(n)))]
    const sh = box(by.get(124)); for (const s of [-1, 1]) P.body.push(...lens([s * (sh.max[0] - .045), sh.max[1] - .13, sh.min[2] + .205], V.norm([s * .25, .1, -1])), ...lens([s * .15, .5, .8], V.norm([s * .45, 0, 1])))
    const pb = box(by.get(25)), pc = [0, pb.c[1] + .01, pb.max[2] + .004]; P.body.push(smallPlate(pc, .18, .13, -.38))
    const st = box(P.stand), nodes = [
      { name: 'body', parts: P.body, t: [0, 0, 0], max: 15000 }, { name: 'steer', parts: P.steer, t: head, axis: A, max: 8000 }, { name: 'fork', parts: P.fork, t: head, axis: A, parent: 'steer', max: 2400 },
      { name: 'wheel_f', parts: P.wheel_f, t: wf, parent: 'fork', max: 2400 }, { name: 'wheel_r', parts: P.wheel_r, t: wr, max: 2400 }, { name: 'swing', parts: P.swing, t: [0, .22, .24], max: 2600 }, { name: 'stand', parts: P.stand, t: [0, st.max[1] - .015, st.max[2] - .01], max: 700 },
      { name: 'needle', parts: D.needle, t: [D.info.x, D.info.y, D.info.z], axis: gl.n, parent: 'steer', max: 100 }, mirrorNode('mirror_l', mir[0].c, mir[0].n, .049), mirrorNode('mirror_r', mir[1].c, mir[1].n, .049)]
    const gr = box(by.get(171)), se = box(by.get(19)), rd = rider({ seat: [0, se.max[1] - .015, se.min[2] + .2], pillion: [0, se.max[1] - .005, se.max[2] - .17], grip: [gr.max[0] - .055, gr.c[1], gr.max[2] - .02], peg: [.14, .3, -.12] })
    return { nodes, wheels: [{ x: 0, y: T.Rf, z: wf[2], r: T.Rf }, { x: 0, y: T.Rr, z: wr[2], r: T.Rr }], rider: rd, seats: [{ ...rd.seat, role: 'driver' }, rd.pillion], dial: D.info, lights: lampsOf(nodes), plate: { rear: { ...P3(pc), w: .18, h: .13 }, colour: 'white' } } } },

  player_cycle: { player: true, kind: 'bicycle', paint: ['#b9402c', '#1f4a86', '#22282b', '#2c7a45'], src: [{ uid: '4saPxqRT', changes: 'Fitted to a wheelbase of 1.06 m, maker logo and hoses removed, chain and wheels modelled new, split into moving nodes, reduced.' }], async build() {
    const T = { L: 1.06, Rf: .34, Rr: .34 }, src = place(await load('4saPxqRT'), { front: '+x', len: 1.78 }), N = p => +p.name.match(/_(\d+)/)[1], id = new Map(src.map(p => [N(p), p])), f0 = box(id.get(134)), r0 = box(id.get(131)), m = fitWheels([f0.c[1], f0.c[2]], [r0.c[1], r0.c[2]], T)
    const wf = [0, T.Rf, -T.L / 2], wr = [0, T.Rr, T.L / 2], G = { body: [], steer: [], crank: [], pedal_l: [], pedal_r: [] }, pl = V.mul(V.add(box(id.get(98)).c, box(id.get(101)).c), .5), pr = V.mul(V.add(box(id.get(104)).c, box(id.get(107)).c), .5), PL = at(m, pl), PR = at(m, pr), BB = [0, (PL[1] + PR[1]) / 2, (PL[2] + PR[2]) / 2], A = V.norm([0, Math.cos(19 * Math.PI / 180), Math.sin(19 * Math.PI / 180)])
    const hd = at(m, [0, .8, -.345]), axisZ = y => hd[2] + (y - hd[1]) * A[2] / A[1], near = (b, c, r) => Math.hypot(b.c[1] - c[1], b.c[2] - c[2]) < r
    for (const p of src) { const n = N(p); if ([4, 5, 13, 14, 70, 71, 72, 110, 113, 119, 120, 131, 134, 137, 140, 141].includes(n)) continue
      const c = /KL003/.test(p.mat) ? C.paint : /Rubber/.test(p.mat) ? C.rubber : /Glanzend/.test(p.mat) ? C.alu : C.black, X = xform(p, m)
      if (n === 55 || n === 56 || n === 57) { G.body.push({ ...X, c }); continue }
      for (const q of L.pieces(X)) { const b = box(q), e = { ...pick(X, q), c }, big = V.len(b.size)
        if (inWheel(b, wf, T.Rf) && near(b, wf, .03) || inWheel(b, wr, T.Rr) && near(b, wr, .03) && b.size[0] < .03) continue // hub and disc come with the new wheels
        if (n >= 24 && n <= 27 && b.max[1] < T.Rr * 2 && Math.abs(b.c[0]) < .05 && Math.hypot(b.c[1] - wr[1], b.c[2] - wr[2]) < T.Rr * .8) continue
        if (near(b, PL, .055) && b.c[0] < -.09) { G.pedal_l.push(e); continue } if (near(b, PR, .055) && b.c[0] > .09) { G.pedal_r.push(e); continue }
        if (b.c[1] > .3 && b.c[2] < axisZ(b.c[1]) + .05 && b.max[2] < .05) { G.steer.push(e); continue }
        if (near(b, BB, .02) && b.size[1] < .22 || n === 39 && near(b, BB, .13)) { G.crank.push(e); continue } G.body.push(e) } }
    const cx = .045, R1 = .085, R2 = .042, path = []; for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + i / 10 * Math.PI; path.push([cx, BB[1] + Math.sin(a) * R1, BB[2] + Math.cos(a) * R1]) } for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI; path.push([cx, wr[1] + Math.sin(a) * R2, wr[2] + Math.cos(a) * R2]) } G.body.push(tube(path, [.005, .003], C.steel, 4, { closed: true }))
    const gr = box(G.steer.filter(p => p.c === C.rubber)), nodes = [
      { name: 'body', parts: G.body, t: [0, 0, 0], max: 12000 }, { name: 'steer', parts: G.steer, t: hd, axis: A, max: 7000 }, wheelNode('wheel_f', wf, { r: T.Rf, w: .042, rim: T.Rf * .89, style: 'wire', rimC: C.black, drum: .022, hubW: .07, disc: -.045, discR: .24 }, 'steer'), wheelNode('wheel_r', wr, { r: T.Rr, w: .042, rim: T.Rr * .89, style: 'wire', rimC: C.black, drum: .034, hubW: .09, disc: -.05, discR: .22 }),
      { name: 'crank', parts: G.crank, t: BB, max: 2600 }, { name: 'pedal_l', parts: G.pedal_l, t: [PL[0], PL[1], PL[2]], parent: 'crank', max: 700 }, { name: 'pedal_r', parts: G.pedal_r, t: [PR[0], PR[1], PR[2]], parent: 'crank', max: 700 }].filter(n => n.parts.length)
    const sb = box(G.body.filter(p => box(p).min[1] > .86)), rd = rider({ seat: [0, sb.max[1] - .01, sb.c[2] + .03], grip: [gr.max[0] - .06, gr.c[1], gr.c[2]], peg: [PR[0], PR[1], PR[2]] })
    return { nodes, wheels: [{ x: 0, y: T.Rf, z: wf[2], r: T.Rf }, { x: 0, y: T.Rr, z: wr[2], r: T.Rr }], rider: rd, seats: [{ ...rd.seat, role: 'driver' }], lights: null } } },
}
