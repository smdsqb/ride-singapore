import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { band, chord, D, FH, FRONT, N1, N2, on, REST, rnd, ROOF1, ROOF2, T1, line, type Line, type P, type Piece } from './frame'

const SLAB1 = D + N1 * FH + 0.05, SLAB2 = D + N2 * FH + 0.05, ORANGE = 0xa8623f, WHITE = { col: 0xdedfdd, rough: 0.6, age: 0.4 }, FLOOR = { tex: TEX.concrete, col: 0xb4b2ac, rough: 0.95, age: 0.6 }
const thin = (l: Line, k: number) => line(l.p.filter((_, i) => i % k === 0), true)
/** White edge round a roof: outer lip, top, inside. */
function parapet(m: Mesher, l: Line, top: number, slab: number, near: boolean) {
  const n = l.p.length; m.look(WHITE); band(m, l, 0, n, [0.12, top - 0.4], [0.12, top + 0.06]); band(m, l, 0, n, [0.12, top + 0.06], [-0.42, top + 0.06]); if (near) band(m, l, 0, n, [-0.42, top + 0.06], [-0.42, slab]); m.look(FLOOR).cap(l.p, slab)
}
/** Glasshouse of steel ribs under green shade net, with rounded edges: x along it, middle at 0, floor at y. */
function house(m: Mesher, L: number, W: number, h: number, y: number, near: boolean) {
  const r = 2.1, A = near ? 3 : 1, half: [number, number, number][] = [] // rows: distance from the end, half width, height of the walls
  for (let i = 0; i <= A; i++) { const t = i / A * Math.PI / 2; half.push([r * (1 - Math.cos(t)), W / 2 - r + r * Math.sin(t), h - r + r * Math.sin(t)]) }
  const rows = [...half.map(q => [-L / 2 + q[0], q[1], q[2]]), ...[...half].reverse().map(q => [L / 2 - q[0], q[1], q[2]])]
  const cut = (w: number, g: number): [number, number][] => { const o: [number, number][] = [[w, 0]]; for (let i = 0; i <= A; i++) { const t = i / A * Math.PI / 2; o.push([w - r * (1 - Math.cos(t)), g - r + r * Math.sin(t)]) } return [...o, ...[...o].reverse().map(q => [-q[0], q[1]] as [number, number])] }
  const skin = (d: number) => { const C = rows.map(q => cut(q[1] + d, q[2] + d)); for (let i = 0; i + 1 < rows.length; i++) { let v = 0; for (let k = 0; k + 1 < C[i].length; k++) { const a = C[i][k], b = C[i][k + 1], c = C[i + 1][k + 1], e = C[i + 1][k], s = Math.hypot(b[0] - a[0], b[1] - a[1]); m.quad([rows[i][0], y + a[1], a[0]], [rows[i + 1][0], y + e[1], e[0]], [rows[i + 1][0], y + c[1], c[0]], [rows[i][0], y + b[1], b[0]], rows[i][0], v, rows[i + 1][0], v + s); v += s } }
    for (const e of [0, rows.length - 1]) { const x = rows[e][0] + (e ? d : -d), w = rows[e][1] - 0.2, g = rows[e][2] - 0.4; if (e) m.quad([x, y, w], [x, y, -w], [x, y + g, -w], [x, y + g, w]); else m.quad([x, y, -w], [x, y, w], [x, y + g, w], [x, y + g, -w]) } }
  if (!near) { m.look({ col: 0x6e756c, rough: 0.8, age: 0.2 }); skin(0); return }
  m.look({ tex: PATTERN.net, pitch: 0.09, fill: 0.62, col: 0x687066, rough: 0.8 }, BUCKET.CUT); skin(0)
  m.look({ tex: PATTERN.mesh, pitch: 1.45, fill: 0.07, col: 0xd9dedb, rough: 0.5 }, BUCKET.CUT); skin(0.05)
  // steel ribs and slanting struts of the long sides, dark against the sky
  m.look({ col: 0x6a6d6c, rough: 0.5, metal: 0.4 }); for (const e of [-1, 1]) { const z = e * (W / 2 - 0.35), n = Math.round((L - 4) / 1.7), X = (k: number) => -L / 2 + 2 + (L - 4) * k / n
    for (const g of [0.5, h - 1.7]) m.bar([X(0), y + g, z], [X(n), y + g, z], 0.07, 0.07, 3); for (let k = 0; k < n; k++) m.bar([X(k), y + (k % 2 ? h - 1.7 : 0.5), z], [X(k + 1), y + (k % 2 ? 0.5 : h - 1.7), z], 0.06, 0.06, 3) }
}
/** Solar tables, tilted to the south, in rows inside the frame of on(). */
function solar(m: Mesher, x: number, z: number, w: number, d: number, y: number, up = 0.9) {
  const a: V3 = [x - w / 2, y + 0.5, z + d / 2], b: V3 = [x + w / 2, y + 0.5, z + d / 2], c: V3 = [x + w / 2, y + 0.5 + up, z - d / 2], e: V3 = [x - w / 2, y + 0.5 + up, z - d / 2]
  m.look({ col: 0x232a34, rough: 0.2, age: 0.35 }).quad(a, b, c, e); m.look({ col: 0x9a9da0, rough: 0.6 }).quad(b, a, e, c); m.look({ tex: PATTERN.mesh, pitch: 1.05, fill: 0.07, col: 0xb9bfc4, rough: 0.4 }, BUCKET.CUT).quad([a[0], a[1] + 0.03, a[2]], [b[0], b[1] + 0.03, b[2]], [c[0], c[1] + 0.03, c[2]], [e[0], e[1] + 0.03, e[2]])
}
const unit = (m: Mesher, x: number, z: number, w: number, h: number, d: number, y: number, col: number) => { m.look({ col, rough: 0.7, age: 0.6 }).box(x, y, z, w, h, d) }

/** Middle of Tower 1; x runs along the south-west side, z towards it. */
const C1: P = [-413.5, 779.7], AX1 = Math.atan2(0.642, 0.767) * 180 / Math.PI
/** Two long glasshouses, flat lattice and plant between them. guess: +-2 m, two aerial views disagree by that much. */
export const roof1: Piece = (m, _c, near) => {
  parapet(m, thin(T1.l, near ? 1 : 3), ROOF1, SLAB1, near); m.push().move(C1[0], 0, C1[1]).turn(AX1)
  m.push().move(0, 0, 17.6); house(m, 37, 14.5, 5.6, SLAB1, near); m.pop(); m.push().move(0, 0, -17.6); house(m, 35, 14.5, 5.6, SLAB1, near); m.pop()
  if (!near) { m.look(WHITE).box(3, SLAB1, 0, 15, 3, 9); m.pop(); return }
  m.look({ tex: PATTERN.mesh, pitch: 0.75, fill: 0.14, col: 0xdfe2e0, rough: 0.5 }, BUCKET.CUT).quad([-15, SLAB1 + 3.6, 9], [15, SLAB1 + 3.6, 9], [15, SLAB1 + 3.6, -9], [-15, SLAB1 + 3.6, -9]); m.look({ col: 0xdfe2e0, rough: 0.5 }); for (const x of [-15, -5, 5, 15]) for (const z of [-9, 9]) m.bar([x, SLAB1, z], [x, SLAB1 + 3.6, z], 0.08, 0.08, 4)
  for (let i = 0; i < 18; i++) { const x = -21 + (i % 9) * 5 + rnd(i) * 1.5, z = -6 + Math.floor(i / 9) * 7 + rnd(i + 30) * 3, o = rnd(i + 60) < 0.45; unit(m, x, z, o ? 1.7 : 2.6, o ? 1.3 : 2, o ? 1.5 : 1.9, SLAB1, o ? ORANGE : 0xd4d5d2) }
  unit(m, 21, 2, 5, 3.4, 6, SLAB1, 0xdddedb); unit(m, -21.5, -1, 3.4, 2.8, 5, SLAB1, 0xdddedb); m.pop()
}
const COARSE = line([...FRONT.p.filter((_, i) => i % 6 === 0 && i < FRONT.p.length - 3), ...REST.slice(0, -1)], true)
const box2 = (m: Mesher, x: number, z: number, turn: number, f: () => void) => { m.push().move(x, 0, z).turn(turn); f(); m.pop() }
/** Long glasshouse on the south-east side, solar tables along the front, orange and white plant, two lift heads. */
export const roof2: Piece = (m, _c, near) => {
  parapet(m, near ? line([...FRONT.p.filter((_, i) => i % 2 === 0 && i < FRONT.p.length - 1), ...REST.slice(0, -1)], true) : COARSE, ROOF2, SLAB2, near)
  box2(m, -349.7, 859.7, 130.3, () => house(m, 46, 14, 5.4, SLAB2, near))
  for (const [x, z] of [[-373.5, 915.5], [-318.5, 837]]) { m.look(WHITE).push().move(x, 0, z).turn(8).box(0, SLAB2, 0, 4.4, 6.2, 4.4); if (near) m.look({ col: 0xc9cac8, rough: 0.6 }).box(0, SLAB2 + 6.2, 0, 4.8, 0.2, 4.8, ''); m.pop() }
  { const [A, B] = chord(FRONT, 66, 106, -4); on(m, A, B, L => { m.look({ col: 0x7d9095, rough: 0.5, age: 0.5 }).box(L / 2, SLAB2, -9, L, 1.1, 15) }) }
  if (!near) return
  { const [A, B] = chord(FRONT, 118, 156, -4); on(m, A, B, L => { for (let i = 0; i < 6; i++) solar(m, 3.2 + i * (L - 6) / 5, -3, 5.4, 4.2, SLAB2); for (let i = 0; i < 4; i++) solar(m, 8 + i * (L - 12) / 3, -9, 5.4, 4, SLAB2) }) }
  { const [A, B] = chord(FRONT, 159, 184, -4); on(m, A, B, () => { for (let i = 0; i < 3; i++) solar(m, 3.2 + i * 6.6, -3.5, 5.4, 4.2, SLAB2); }) }
  { const [A, B] = [REST[0], REST[1]]; on(m, A, B, () => { for (let i = 0; i < 5; i++) solar(m, 10 + i * 6.8, -4.5, 6.2, 4.4, SLAB2) }) }
  { const [A, B] = chord(FRONT, 6, 52, -4); on(m, A, B, L => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) solar(m, 4 + j * 3 + i * (L - 8 - j * 3) / 5.6, -3.5 - j * 5.6, 6, 4, SLAB2) }) }
  box2(m, -377, 866, 130.3, () => { for (let i = 0; i < 24; i++) { const o = rnd(i + 200) < 0.55, x = -20 + (i % 12) * 5.2 + rnd(i + 210) * 2, z = -2 + Math.floor(i / 12) * 6 + rnd(i + 220) * 3; unit(m, x, z, o ? 2 : 3.4, o ? 1.4 : 2.3, o ? 1.7 : 2.2, SLAB2, o ? ORANGE : 0xd8d9d6) } unit(m, 17, -5, 7, 3.2, 4, SLAB2, 0xe0e1de) })
  box2(m, -339, 827, 130.3, () => { for (let i = 0; i < 16; i++) { const o = rnd(i + 300) < 0.5, x = -14 + (i % 8) * 4.4 + rnd(i + 310) * 1.6, z = -5 + Math.floor(i / 8) * 6 + rnd(i + 320) * 2; unit(m, x, z, o ? 1.9 : 3, o ? 1.4 : 2.4, o ? 1.6 : 2.2, SLAB2, o ? ORANGE : 0xd4d5d2) } })
}
