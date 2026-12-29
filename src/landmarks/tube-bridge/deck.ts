// The tube over the road: three ring ribs, diamond lattice, blue sheets above, rails in the open middle, dark belly under the floor; and the two landings.
import type { Mesher, V3 } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { CY, LOOK, R, RING, RO, blend, deckSt, elbow, type Frame, type St } from './frame'
import { band, beam, face, hoop, line, on, rad, run, skin, TAU, weave } from './tube'
/** Half angle of the blue sheets, and where the belly begins, from the top. Nodes round the ring. */
export const SHEET = rad(72), BELLY = rad(129), NODES = 14
/** Rings of lattice nodes: 10 on the south span, 9 on the north one, 1.67 m apart (counted in kv3277305_145 and 146). */
export const ROWS = [10, 9] as const, spans = (F: Frame) => [[RING.s, RING.m], [RING.m, F.n]] as const
type Draw = (m: Mesher, F: Frame) => void
/** Half width of the floor: what the round of the tube leaves at that level, and the 3 m of the ground data. */
const FW = 1.47
const c0 = (v: number) => () => v
/** Ring ribs with the pipe across their top that carries the billboards. */
export const rings: Draw = (m, F) => {
  for (const a of [RING.s, RING.m, F.n]) {
    m.look(LOOK.steel); band(m, deckSt(a), 0.32, 0.05, RO - R, a === RING.m ? rad(-142) : 0, a === RING.m ? rad(142) : TAU, 28)
    m.bar([-0.94, 40.02, -a], [0.94, 40.02, -a], 0.17, 0.17, 10, true)
    m.look(LOOK.belly); if (a !== RING.m) for (const k of [-1, 1] as const) { const P: V3[] = []; for (let i = 0; i <= 8; i++) P.push(on(deckSt(a - k * 0.02), BELLY + (TAU - 2 * BELLY) * i / 8, -0.04)); for (let i = 1; i < 8; i++) face(m, P[0], P[i], P[i + 1], P[i + 1], [0, 0, k]) }
  }
}
/** One span: sheets with their ribs, or the lattice. */
export const sheets = (i: 0 | 1): Draw => (m, F) => {
  const [a0, a1] = spans(F)[i], S = [deckSt(a0 + 0.1), deckSt(a1 - 0.1)], n = Math.round((a1 - a0) / 0.93)
  m.look(LOOK.sheet); skin(m, S, c0(-SHEET), c0(SHEET), 14, 0, 1); m.look(LOOK.blue); skin(m, S, c0(-SHEET), c0(SHEET), 14, -0.02, -1)
  for (let k = 1; k < n; k++) { const s = deckSt(a0 + (a1 - a0) * k / n), big = k % 2 === 0; m.look(LOOK.rib); skin(m, [deckSt(-s.c[2] - (big ? 0.03 : 0.02)), deckSt(-s.c[2] + (big ? 0.03 : 0.02))], c0(-SHEET), c0(SHEET), 8, 0.04, 1); m.look(LOOK.deep); const w = big ? 0.045 : 0.022; skin(m, [deckSt(-s.c[2] - w), deckSt(-s.c[2] + w)], c0(-SHEET), c0(SHEET), 6, big ? -0.08 : -0.06, -1) }
  m.look(LOOK.edge); for (const k of [-1, 1]) line(m, S, k * (SHEET + 0.012), 0.02, 0.045, 5)
}
/** The lattice of the far side shows through the blue sheets as a dark net (kv3277305_145). */
export const through = (i: 0 | 1): Draw => (m, F) => {
  const [a0, a1] = spans(F)[i], n = ROWS[i], half = TAU / NODES / 2, st = (r: number) => deckSt(a0 + (a1 - a0) * (r + 0.5) / n), w = 0.017; m.look({ col: 0x142c4c, rough: 0.6, age: 0.3 })
  for (const k of [-1, 1]) for (let r = 0; r + 1 < n; r++) for (const l of [3, 4, 5]) {
    const up = (l + r) % 2 === 0, t = Math.min(1, SHEET / half - l), p0 = up ? l : l + t, p1 = up ? l + t : l, s0 = up || t === 1 ? st(r) : st(r + 1 - t), s1 = up && t < 1 ? st(r + t) : st(r + 1), N = on(s0, k * (l + 0.5) * half, 0), M = on(s0, k * (l + 0.5) * half, -1), o = -0.035
    face(m, on(s0, k * (p0 * half - w), o), on(s0, k * (p0 * half + w), o), on(s1, k * (p1 * half + w), o), on(s1, k * (p1 * half - w), o), [M[0] - N[0], M[1] - N[1], M[2] - N[2]])
  }
}
/** The low side: belly, floor, its edge, the rails. */
export const floor = (i: 0 | 1): Draw => (m, F) => {
  const [a0, a1] = spans(F)[i], S = [deckSt(a0 + 0.1), deckSt(a1 - 0.1)], y = F.floor, N = Math.round((a1 - a0) / 1.92)
  m.look(LOOK.belly); skin(m, S, c0(BELLY), c0(TAU - BELLY), 12, -0.05, 1)
  m.look(LOOK.floor); m.quad([-FW, y(a0), -a0], [FW, y(a0), -a0], [FW, y(a1), -a1], [-FW, y(a1), -a1])
  for (const k of [-1, 1]) {
    // Light channel along the floor edge, 0.2 m high (measured in kv3277305_145), leaning in with the round of the tube; one length differs a little from the next.
    for (let j = 0; j < 4; j++) { const p = a0 + (a1 - a0) * j / 4, q = a0 + (a1 - a0) * (j + 1) / 4, U: V3 = [k, -0.6, 0]; m.look({ ...LOOK.fascia, col: j & 1 ? 0x788481 : 0x86928f }); face(m, [k * 1.51, y(p) + 0.05, -p], [k * 1.51, y(q) + 0.05, -q], [k * 1.42, y(q) - 0.15, -q], [k * 1.42, y(p) - 0.15, -p], U); face(m, [k * 1.51, y(p) + 0.05, -p], [k * 1.51, y(q) + 0.05, -q], [k * 1.45, y(q) + 0.05, -q], [k * 1.45, y(p) + 0.05, -p], [0, 1, 0]); face(m, [k * 1.45, y(p) + 0.05, -p], [k * 1.45, y(q) + 0.05, -q], [k * 1.45, y(q), -q], [k * 1.45, y(p), -p], [-k, 0, 0]) }
    m.look(LOOK.fascia); for (let j = 1; j <= 5; j++) { const h = j * 0.235, p = a0 + 0.1, q = a1 - 0.1; for (const d of [1, -1]) face(m, [k * (1.4 + d * 0.012), y(p) + h, -p], [k * (1.4 + d * 0.012), y(q) + h, -q], [k * (1.4 + d * 0.012), y(q) + h + 0.055, -q], [k * (1.4 + d * 0.012), y(p) + h + 0.055, -p], [k * d, 0, 0]); face(m, [k * 1.388, y(p) + h + 0.055, -p], [k * 1.388, y(q) + h + 0.055, -q], [k * 1.412, y(q) + h + 0.055, -q], [k * 1.412, y(p) + h + 0.055, -p], [0, 1, 0]) }
    for (let j = 0; j <= N; j++) { const a = a0 + 0.12 + (a1 - a0 - 0.24) * j / N; m.bar([k * 1.43, y(a), -a], [k * 1.43, y(a) + 1.24, -a], 0.018, 0.018, 3) }
  }
}
/** The net ends in points on the belly, 3.3 m apart; the very bottom is plain (kv3277305_146, 147, kv1453318_428). */
const LOW = rad(168)
export const mesh = (i: 0 | 1, part: number, of: number): Draw => (m, F) => { const [a0, a1] = spans(F)[i], n = ROWS[i]; m.look(LOOK.pipe); weave(m, deckSt(a0), deckSt(a1), NODES, n, 0.031, 0.05, 4, Math.round(n * part / of), Math.round(n * (part + 1) / of), LOW) }
/** A landing: sheets over a rounded corner, plain hoops, rails, floor with a thick pipe along its edge, brackets below. */
export const landing = (e: -1 | 1): Draw => (m, F) => {
  const E = elbow(F, e), T = F.stairs[e < 0 ? 0 : 1], y = F.floor(e < 0 ? 0 : F.len), K = [0.02, 0.14, 0.26, 0.36, 0.45, 0.54, 0.65, 0.78, 0.88, 0.985], S = K.map(E), n = S.length, last = S[n - 1]
  /** angle at which a ring of the landing meets a level */ const at = (s: St, h: number) => Math.acos(Math.max(-1, Math.min(1, (h - s.c[1]) / (s.h * s.u[1]))))
  const low = (i: number) => K[i] > 0.6 ? rad(84) + (K[i] - 0.6) * 0.4 : rad(84), lowIn = () => -rad(84)
  m.look(LOOK.sheet); skin(m, S, lowIn, low, 12, 0, 1); m.look(LOOK.blue); skin(m, S, lowIn, low, 8, -0.03, -1); m.look(LOOK.edge); run(m, S.map((s, i) => on(s, low(i) + 0.012, 0.02)), 0.045)
  // Hoops on the outer side only, from the sheets down to the pipe at the floor.
  m.look(LOOK.pipe); const H = [0.16, 0.33, 0.45, 0.57, 0.74, 0.9]; for (const k of H) { const s = E(k); hoop(m, s, rad(-60), at(s, y - 0.12), 8, 0.04, 0.045, 4) }
  // Pipes from ring to ring over the inner corner, sloping down to the stair (kv3277305_145, 146).
  const J = deckSt(e < 0 ? RING.s : F.n); m.look(LOOK.pipe); for (const q of [12, 36, 60, 84, 108]) m.bar(on(J, rad(q), 0.06), on(T.head, rad(q + 24), 0.1), 0.036, 0.036, 5)
  m.look(LOOK.steel); run(m, S.map(s => on(s, 0.02, 0.05)), 0.085, 6); run(m, S.map(s => on(s, at(s, y - 0.12), 0.04)), 0.13, 7)
  // Level rails of the open band.
  m.look(LOOK.fascia); for (let j = 1; j <= 4; j++) run(m, S.map(s => on(s, at(s, y + j * 0.28), -0.1)), 0.021, 3)
  // Floor: out to the pipe on the outer side, to the first ring on the deck side, to the first step on the stair side.
  const edge = S.map(s => on(s, at(s, y - 0.02), -0.02)), cut = T.top[0], P: [number, number][] = [[FW, S[0].c[2]]], inner = T.p(cut, 2.05, 0), outer = T.p(cut, -1.8, 0); for (const p of edge) if ((p[0] - outer[0]) * T.d[0] + (p[2] - outer[2]) * T.d[2] < 0) P.push([p[0], p[2]]); P.push([outer[0], outer[2]], [inner[0], inner[2]], [FW, inner[2]])
  m.look(LOOK.floor); m.cap(P, y); m.look(LOOK.dark); m.cap(P, y - 0.3, false); m.look(LOOK.deep); m.wall(P.length ? order(P) : P, y - 0.3, y, true)
  const ae = e < 0 ? 0 : F.len, z = (d: number): number => -(ae + e * d); m.look(LOOK.deep); for (const [d, s] of [[1.55, -0.45], [0.6, -1.1], [-0.5, -1.35], [-1.6, -1.4]]) beam(m, [s, y - 0.3, z(d)], [FW, y - 0.3, z(d)], 0.12, 0.3); for (const [s, d] of [[-1.05, 0.85], [0.1, 1.7], [1.25, 1.75]]) beam(m, [s, y - 0.55, z(d)], [s, y - 0.55, z(-2.0)], 0.16, 0.32)
  m.look(LOOK.steel); void last; void blend
}
const order = (p: [number, number][]) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a < 0 ? p : [...p].reverse() }
/** Close by: flanges and bolts of the rings, floor joints, node plates of the lattice next to the walkway. */
export const fine: Draw = (m, F) => {
  m.look(LOOK.steel); for (const a of [RING.s, RING.m, F.n]) { const s = deckSt(a, RO - 0.16, RO - 0.16); for (const [q0, q1] of [[-140, 140]] as const) { m.look(LOOK.steel); for (const d of [-1, 1]) band(m, { ...s, c: [0, CY, -a + d * 0.15] }, 0.03, 0.16, 0.19, rad(q0), rad(q1), 24, false) } m.look(LOOK.deep); for (let j = -8; j <= 8; j++) { const p = on(s, rad(j * 15), 0.16), q = on(s, rad(j * 15), 0.185); for (const d of [-0.09, 0.09]) m.bar([p[0], p[1], p[2] + d], [q[0], q[1], q[2] + d], 0.018, 0.018, 6, true) } }
  m.look({ ...LOOK.floor, col: 0x6d6a64 }); for (let a = RING.s + 1.2; a < F.n; a += 1.2) m.quad([-1.4, F.floor(a) + 0.003, -a], [1.4, F.floor(a) + 0.003, -a], [1.4, F.floor(a) + 0.003, -a - 0.012], [-1.4, F.floor(a) + 0.003, -a - 0.012])
}
export const nodes = (i: 0 | 1): Draw => (m, F) => { const [a0, a1] = spans(F)[i], n = ROWS[i]; m.look(LOOK.pipe); for (let r = 0; r < n; r++) for (let j = 0; j < NODES; j++) { const s = deckSt(a0 + (a1 - a0) * (r + 0.5) / n), q = (j + (r & 1) / 2) * TAU / NODES, p = on(s, q, 0.05); if (Math.cos(q) < Math.cos(LOW)) continue; m.bar([p[0], p[1], p[2] + 0.07], [p[0], p[1], p[2] - 0.07], 0.037, 0.037, 5, true) } }
/** Close by: the line of shade and dirt under every pipe on the sheets, which lifts the net off them (kv3277305_146, 147). */
export const shade: Draw = (m, F) => {
  m.look({ col: 0x3a3e45, rough: 0.8, age: 0.5 }); const h = TAU / NODES / 2
  for (const i of [0, 1] as const) { const [a0, a1] = spans(F)[i], n = ROWS[i], st = (r: number) => deckSt(a0 + (a1 - a0) * (r + 0.5) / n); for (let r = 0; r + 1 < n; r++) for (let l = -5; l < 5; l++) { const up = (l + r) % 2 === 0, q0 = (up ? l : l + 1) * h, q1 = (up ? l + 1 : l) * h, d = l < 0 ? -1 : 1, o = 0.016, s = st(r), t = st(r + 1), k = on(s, (q0 + q1) / 2, 0), u = on(s, (q0 + q1) / 2, 1); face(m, on(s, q0 + d * 0.012, o), on(s, q0 + d * 0.034, o), on(t, q1 + d * 0.034, o), on(t, q1 + d * 0.012, o), [u[0] - k[0], u[1] - k[1], u[2] - k[2]]) } }
}
/** Far off: the tube with a drawn lattice. */
export const far: Draw = (m, F) => {
  const S = [deckSt(RING.s), deckSt(F.n)], net = { tex: PATTERN.chain, pitch: 1.15, fill: 0.07, col: LOOK.pipe.col, rough: 0.6 }
  m.look(LOOK.sheet); skin(m, S, c0(-SHEET), c0(SHEET), 8, 0, 1); m.look(LOOK.blue); skin(m, S, c0(-SHEET), c0(SHEET), 6, -0.02, -1); m.look({ ...LOOK.belly, tex: 0 }); skin(m, S, c0(BELLY), c0(TAU - BELLY), 6, 0, 1)
  m.look(LOOK.floor); m.quad([-FW, F.floor(0), S[0].c[2]], [FW, F.floor(0), S[0].c[2]], [FW, F.floor(F.len), S[1].c[2]], [-FW, F.floor(F.len), S[1].c[2]])
  m.look(net, BUCKET.CUT); skin(m, S, c0(-LOW), c0(LOW), 14, 0.07, 1); m.look({ tex: PATTERN.slats, pitch: 0.235, fill: 0.25, col: LOOK.fascia.col }, BUCKET.CUT); for (const k of [-1.4, 1.4]) m.quad([k, F.floor(0), S[0].c[2]], [k, F.floor(F.len), S[1].c[2]], [k, F.floor(F.len) + 1.24, S[1].c[2]], [k, F.floor(0) + 1.24, S[0].c[2]])
  m.look(LOOK.steel); for (const a of [RING.s, RING.m, F.n]) band(m, deckSt(a), 0.32, 0, RO - R, 0, TAU, 12, false)
  for (const e of [-1, 1] as const) { const E = elbow(F, e), L = [0, 0.25, 0.45, 0.65, 0.86, 1].map(E), q = () => rad(86), y = F.floor(e < 0 ? 0 : F.len); m.look(LOOK.sheet); skin(m, L, () => -rad(86), q, 6, 0, 1); m.look(LOOK.dim); skin(m, L, () => -rad(86), q, 4, -0.02, -1); m.look(LOOK.deep); const z = -(e < 0 ? 0 : F.len); m.box(-0.2, y - 0.6, z, 3.7, 0.6, 4.2, '') }
}
