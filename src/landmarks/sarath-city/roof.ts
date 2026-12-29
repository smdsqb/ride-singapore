// Roof from pictures 39 (from the north), 40 and 37. Places in the frame of the east front: s metres from the south-east corner northwards, d metres behind that front.
import { ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { DECK, DECK2, LE, LS, N1, N2, N3, N4, NE, RING, SE, STOREY, SW, W1, W2, on, q, slab, topE, topS, type P } from './frame'
import { type Box, jamb, wallHoles } from './facade'
const ux = (NE[0] - SE[0]) / LE, uz = (NE[1] - SE[1]) / LE
export const sd = (p: P): P => [(p[0] - SE[0]) * ux + (p[1] - SE[1]) * uz, (p[0] - SE[0]) * uz - (p[1] - SE[1]) * ux]
const poly = RING.map(sd)
/** Part of a polygon where p[axis] is above (side 1) or below (side -1) v. */
const cut = (r: P[], axis: 0 | 1, v: number, side: 1 | -1): P[] => { const o: P[] = [], f = (p: P) => (p[axis] - v) * side; r.forEach((a, i) => { const b = r[(i + 1) % r.length], x = f(a), y = f(b); if (x >= 0) o.push(a); if (x * y < 0) { const t = x / (x - y); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } }); return o }
export const WELL: Box = [68, 95, 48, 100]
const roof = (m: Mesher, f: () => void) => on(m, SE, NE, f), flat = (m: Mesher, r: P[], y: number) => { if (r.length > 2) m.cap(r.map(([s, d]): [number, number] => [s, -d]), y) }
/** Box on the roof: s0..s1, d0..d1, from y0 to y1. */
const bx = (m: Mesher, s0: number, s1: number, d0: number, d1: number, y0: number, y1: number, skip = 'b') => m.box((s0 + s1) / 2, y0, -(d0 + d1) / 2, s1 - s0, y1 - y0, d1 - d0, skip)
export function deck(m: Mesher, near: boolean) {
  const [s0, s1, d0, d1] = WELL, N = 124
  roof(m, () => {
    m.look({ tex: TEX.concrete, col: 0xb9b5aa, rough: 0.9, age: 0.8 }); const south = cut(poly, 0, N, -1), mid = cut(cut(south, 0, s0, 1), 0, s1, -1); for (const r of [cut(south, 0, s0, -1), cut(south, 0, s1, 1), cut(mid, 1, d0, -1), cut(mid, 1, d1, 1)]) flat(m, r, DECK); flat(m, cut(poly, 0, N, 1), DECK2)
    m.look({ tex: TEX.plaster_stained, col: 0xbdbab2, age: 0.7 }); m.quad([N, DECK2, -170], [N, DECK2, 0], [N, DECK, 0], [N, DECK, -170], 0, 0)
    // open well of three storeys with galleries and the garden terrace at its bottom (photos _13776 and _52434)
    const y0 = DECK - 11; m.look({ tex: TEX.footpath_tile, col: 0xb0aca2, age: 0.5 }).quad([s0, y0, -d0], [s1, y0, -d0], [s1, y0, -d1], [s0, y0, -d1], 0, 0)
    for (let k = 0; k < 2; k++) { const y = y0 + k * 5.5; m.look({ col: 0x2a2c2d, rough: 0.8 }); m.quad([s0, y, -d1], [s1, y, -d1], [s1, y + 4.4, -d1], [s0, y + 4.4, -d1]).quad([s1, y, -d0], [s0, y, -d0], [s0, y + 4.4, -d0], [s1, y + 4.4, -d0]).quad([s0, y, -d0], [s0, y, -d1], [s0, y + 4.4, -d1], [s0, y + 4.4, -d0]).quad([s1, y, -d1], [s1, y, -d0], [s1, y + 4.4, -d0], [s1, y + 4.4, -d1])
      m.look({ tex: TEX.plaster_stained, col: k ? 0xb9b4aa : 0x9c5a3c, age: 0.6 }); const a = y + 4.4, b = y + 5.5; m.quad([s0, a, -d1], [s1, a, -d1], [s1, b, -d1], [s0, b, -d1]).quad([s1, a, -d0], [s0, a, -d0], [s0, b, -d0], [s1, b, -d0]).quad([s0, a, -d0], [s0, a, -d1], [s0, b, -d1], [s0, b, -d0]).quad([s1, a, -d1], [s1, a, -d0], [s1, b, -d0], [s1, b, -d1]) }
    if (near) { m.look({ tex: TEX.lawn, col: 0x5f7a34, rough: 0.95 }); bx(m, s0 + 9, s1 - 9, d0 + 8, d1 - 20, y0, y0 + 0.5); m.look({ tex: TEX.concrete, col: 0xb1ada3, age: 0.7 }); bx(m, s0 - 0.4, s1 + 0.4, d0 - 0.4, d0, DECK, DECK + 1.1); bx(m, s0 - 0.4, s1 + 0.4, d1, d1 + 0.4, DECK, DECK + 1.1); bx(m, s0 - 0.4, s0, d0, d1, DECK, DECK + 1.1); bx(m, s1, s1 + 0.4, d0, d1, DECK, DECK + 1.1) }
    // light sheet roofs over the halls in the south and north
    const sheet = (a: number, b: number, c: number, d: number, y: number, h = 1.4, col = 0xc9c6bb) => { m.look({ tex: TEX.corrugated, col, rough: 0.55, metal: 0.15, age: 0.6 }); m.quad([a, y, -c], [b, y, -c], [b, y + h, -(c + d) / 2], [a, y + h, -(c + d) / 2]).quad([a, y + h, -(c + d) / 2], [b, y + h, -(c + d) / 2], [b, y, -d], [a, y, -d]); m.look({ tex: TEX.plaster_stained, col: 0xb4b1a8, age: 0.7 }); bx(m, a, b, c, d, DECK2, y - 0.02, 't'); m.tri(m.v(b, y, -c, 1, 0, 0, 0, 0), m.v(b, y, -d, 1, 0, 0, 1, 0), m.v(b, y + h, -(c + d) / 2, 1, 0, 0, 0.5, 1)); m.tri(m.v(a, y, -d, -1, 0, 0, 0, 0), m.v(a, y, -c, -1, 0, 0, 1, 0), m.v(a, y + h, -(c + d) / 2, -1, 0, 0, 0.5, 1)) }
    sheet(9, 37, 9, 46, DECK + 1.6); sheet(3, 36, 48, 76, DECK + 1.4); sheet(3, 34, 78, 112, DECK + 1.4); sheet(100, 123, 28, 66, DECK + 1, 1); sheet(129, 148, 48, 92, DECK2 + 1.2, 1.1); sheet(6, 26, 118, 146, DECK + 2.4, 1)
    m.look({ tex: TEX.plaster_stained, col: 0xb5b2aa, age: 0.7 }); bx(m, 27, 36, 116, 134, DECK, DECK + 5.4); bx(m, 70, 98, 104, 107, DECK, DECK + 2.2) // AMB machine house and wall by the fans
    if (near) { m.look({ tex: TEX.corrugated, col: 0x3f8fc0, rough: 0.5, age: 0.5 }); bx(m, 124.5, 127.5, 30, 70, DECK2, DECK2 + 2.6); m.look({ tex: TEX.corrugated, col: 0x8c8f8c, age: 0.7 }); bx(m, 104, 117, 9, 21, DECK + 3.2, DECK + 3.5, ''); m.look({ col: 0x6c6f70, rough: 0.6 }); for (const s of [104.5, 116.5]) for (const d of [9.5, 20.5]) bx(m, s - 0.12, s + 0.12, d - 0.12, d + 0.12, DECK, DECK + 3.2) }
    // dark glass grid roof at the north, low
    m.glass(0x2a3a3e, 0.6, 0.3, 90, { rooms: ROOMS.lobby, joints: 2, spandrel: 0 }); m.quad([126, DECK2 + 2.2, -112], [140, DECK2 + 2.2, -112], [140, DECK2 + 2.2, -126], [126, DECK2 + 2.2, -126], 0, 0, 9, 9); m.look({ tex: TEX.plaster_stained, col: 0x9f9d96, age: 0.7 }); bx(m, 126, 140, 112, 126, DECK2, DECK2 + 2.18, 't')
  })
}
/** Black and white glass roofs: two long ones beside the well and the half round over the big hall, with a small round skylight in its middle. */
export function skylights(m: Mesher, near: boolean) {
  const W = { tex: 0, col: 0xe6eaea, rough: 0.3, age: 0.35 }, B = { tex: 0, col: 0x232c33, rough: 0.18, metal: 0.2, age: 0.25 }
  roof(m, () => {
    const n = near ? 30 : 6, k = near ? 9 : 2
    for (const [s0, s1, d0, d1, Y] of [[38.5, 61, 78, 152, DECK + 2.4], [101.5, 123.5, 72, 144, DECK + 2.4]]) {
      m.look({ tex: TEX.plaster_stained, col: 0xb9b6ad, age: 0.7 }); bx(m, s0, s1, d0, d1, DECK2, Y, 't'); m.look(B); m.quad([s0, Y, -d0], [s1, Y, -d0], [s1, Y, -d1], [s0, Y, -d1])
      m.look(W); const a = (s1 - s0) / k, b = (d1 - d0) / n; for (let i = 0; i < k; i++) for (let j = 0; j < n; j++) if ((i + j) % 2 === 0 || (i * 7 + j * 3) % 11 === 0) { const x = s0 + i * a + 0.08, z = -(d0 + j * b) - 0.08; m.quad([x, Y + 0.03, z], [x + a - 0.16, Y + 0.03, z], [x + a - 0.16, Y + 0.03, z - b + 0.16], [x, Y + 0.03, z - b + 0.16]) }
    }
    const C = [81, 42] as const, R0 = 10, R1 = 32, sect = near ? 44 : 14, rings = near ? 9 : 2, pt = (t: number, r: number, y: number): [number, number, number] => { const a = Math.PI * t / sect; return [C[0] - Math.cos(a) * r, y, -C[1] + Math.sin(a) * r] }, Y = DECK + 2.2
    m.look({ tex: TEX.plaster_stained, col: 0xb9b6ad, age: 0.7 }); for (let t = 0; t < sect; t++) { m.quad(pt(t, R1 + 0.4, DECK), pt(t + 1, R1 + 0.4, DECK), pt(t + 1, R1 + 0.4, Y), pt(t, R1 + 0.4, Y)) } m.quad([C[0] + R1, DECK, -C[1]], [C[0] - R1, DECK, -C[1]], [C[0] - R1, Y, -C[1]], [C[0] + R1, Y, -C[1]])
    for (let t = 0; t < sect; t++) for (let r = 0; r < rings; r++) { const a = R0 + (R1 + 0.4 - R0) * r / rings, b = R0 + (R1 + 0.4 - R0) * (r + 1) / rings; m.look((t + r) % 2 ? W : B); m.quad(pt(t, b, Y), pt(t + 1, b, Y), pt(t + 1, a, Y), pt(t, a, Y)) }
    m.look({ tex: TEX.concrete, col: 0xb5b1a6, age: 0.7 }); for (let t = 0; t < sect; t++) m.quad(pt(t, R0, Y), pt(t + 1, R0, Y), pt(t + 1, 0.01, Y), pt(t, 0.01, Y)); m.look({ col: 0x7d8284, rough: 0.35, metal: 0.4 }).lathe(C[0], Y, -C[1] + 4.4, [[3.6, 0], [3.6, 0.5], [2, 1.3], [0.05, 1.6]], near ? 16 : 6)
  })
}
/** Chiller fans with yellow pipes at the west, white ducts behind the east front, tanks and masts. */
export function plant(m: Mesher) {
  roof(m, () => {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const s = 65 + i * 3.1, d = 112 + r * 7; m.look({ tex: TEX.galvanised, col: 0x8b8a83, rough: 0.6, age: 0.7 }); if (i % 11 === 0) bx(m, 63.4, 97.6, d - 1.6, d + 1.6, DECK + 0.5, DECK + 2.7, ''); m.look({ col: 0x595b5a, rough: 0.6 }).lathe(s, DECK + 2.7, -d, [[1.3, 0], [1.2, 0.5], [1.05, 0.5], [1.05, 0.15], [0.05, 0.15]], 10) }
    m.look({ col: 0xc99b35, rough: 0.55, age: 0.6 }); for (const d of [115.4, 122.4, 129.4]) m.bar([62, DECK + 1.5, -d], [99, DECK + 1.5, -d], 0.3, 0.3, 6); m.bar([62, DECK + 1.5, -101], [62, DECK + 1.5, -131], 0.35, 0.35, 6); m.bar([64, DECK + 1.2, -46.5], [64, DECK + 1.2, -101], 0.3, 0.3, 6); m.bar([99, DECK + 1.2, -46.5], [99, DECK + 1.2, -131], 0.3, 0.3, 6)
    m.look({ tex: TEX.galvanised, col: 0xe2e2de, rough: 0.5, age: 0.4 }); for (const d of [4.5, 7, 9.5]) bx(m, 52, 92, d - 0.4, d + 0.4, DECK + 0.9, DECK + 1.7, ''); for (const s of [52, 72, 91]) bx(m, s, s + 0.9, 4, 10, DECK, DECK + 1.75)
    m.look({ col: 0x24282a, rough: 0.6 }); for (const [s, d] of [[112, 34], [114, 34], [44, 30], [46, 30], [140, 36], [142, 36]]) m.lathe(s, s > 124 ? DECK2 : DECK, -d, [[0.8, 0], [0.8, 1.5], [0.3, 1.8], [0.05, 1.85]], 10)
    m.look({ col: 0xd8dada, rough: 0.5 }); m.bar([22, DECK, -5], [22, DECK + 9, -5], 0.12, 0.08, 6); for (let i = 0; i < 3; i++) { const a = i * 2.09; m.box(22 + Math.cos(a) * 0.5, DECK + 6.4, -5 + Math.sin(a) * 0.5, 0.35, 2.2, 0.2, '') } // antenna mast by the corner, photo _37073
  })
}
/** Parapet backs of the two fronts, and the plain sides: west with the parking storeys carried on, north with rows of windows. guess: nobody has a picture of the lower half of these. */
export function sides(m: Mesher, near: boolean) {
  const back = (A: P, B: P, top: (s: number) => number, L: number) => on(m, A, B, () => { m.look({ tex: TEX.plaster_stained, col: 0xb7b4ab, age: 0.7 }); const n = 8; for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n; m.quad([b, DECK2, -0.35], [a, DECK2, -0.35], [a, top(a), -0.35], [b, top(b), -0.35]).quad([a, top(a), 0], [b, top(b), 0], [b, top(b), -0.35], [a, top(a), -0.35]) } })
  back(SE, NE, topE, LE); back(SW, SE, topS, LS)
  const wall = (A: P, B: P, top: number, park: boolean, seed: number) => on(m, A, B, L => {
    const holes: Box[] = []; if (near) for (let y = 41; y + 2 < top - 1; y += STOREY) for (let x = 3; x + 2.6 < L - 2; x += park ? 5.6 : 6.4) if (park || (Math.floor(x) + Math.floor(y)) % 4) holes.push([x, x + (park ? 4.6 : 2.6), y, y + 1.9])
    m.look({ tex: TEX.plaster_stained, col: park ? 0xcfd0cb : 0xb7b8b4, age: 0.7 }); wallHoles(m, [0, L, 31, top], holes, 0)
    for (const [i, [a, b, c, d]] of holes.entries()) { if (park) m.look({ col: 0x2c2e2f, rough: 0.9 }); else m.glass(0x323c40, 0.42, 0.35, seed + i, { rooms: ROOMS.office, joints: 2, spandrel: 0 }); q(m, a, b, c, d, -0.4, 0, 0, 2, 1); m.look({ tex: TEX.plaster_stained, col: 0xa9a8a2, age: 0.7 }); jamb(m, a, b, c, d, 0, 0.4) }
    m.look({ tex: TEX.plaster_stained, col: 0xc6c5bf, age: 0.7 }); slab(m, 0, L, top - 0.02, top + 0.25, -0.3, 0.12, ''); if (near) for (let y = 45.7; y < top - 1; y += STOREY * 2) slab(m, 0, L, y, y + 0.18, 0, 0.14)
  })
  wall(NE, N1, DECK2 + 1.1, false, 100); wall(N1, N2, DECK2 + 1.1, false, 120); wall(N2, N3, DECK + 1.1, false, 130); wall(N3, N4, DECK + 1.1, false, 140); wall(N4, W1, DECK + 1.1, true, 0); wall(W1, W2, DECK + 1.1, true, 0); wall(W2, SW, DECK - 0.8, true, 0)
}
