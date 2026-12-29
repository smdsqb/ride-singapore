// Cyber Pearl I (way 89914112) and II (89914725) and their car park (309855359). East front of I after a photo from the main road (data/raw/photos/towers-hitec/cyberpearl_madhapur_hyderabad.jpg),
// the other sides after the two aerial pictures. Roof of I by laser: y 72.6. Seven ribbon storeys of 4 m under the band with the name, then a set-back storey under a thin wide roof plate.
import { GLASS, PATTERN, BUCKET, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters, textWidth } from '../../build/letters'
import { decks, louvres, plant, punched, roof, slab, span, sides, type Ribbon } from '../mindspace/kit'
import { G, RING, along, face, foot, mat, on, shed, shelf, solar, tank, type Draw, type P, type Side } from './site'
const TEAL = 0x3f9a94, BAND = 0xe6e6df, SLAT = 0xb5a996, ATTIC = 0x9b8579, TOP = 66.4, FH = 4, N = 7
/** Where the ribbons begin: level of the lowest floor, so that the seventh ribbon ends under the band with the name. */
const Y0 = TOP - 0.35 - (N - 1) * FH - 2.85
/** One stretch of white bands and teal ribbons from storey k0 to k1 (0 lowest), with a dark louvre line over each ribbon. */
function stretch(m: Mesher, near: boolean, s: Side, x0: number, x1: number, k0: number, o: Partial<Ribbon> & { y1?: number; from?: number } = {}) {
  const e = (z: number): [number, number] => { const q = span(s, z); return [x0 < 0.01 ? q[0] : x0, x1 > s.L - 0.01 ? q[1] : x1] }, sill = 1.25, head = 2.85, d = 0.25, Fr = e(0), Gl = e(-d), u = Math.max(1, Math.round((x1 - x0) / 1.5)), y = (k: number) => Y0 + k * FH
  m.glass(o.glass ?? TEAL, 0.5, 0.42, o.seed ?? 3, { rooms: ROOMS.office, spandrel: 0.1, joints: 2 }); face(m, Gl[0], Gl[1], y(k0) + sill - 0.05, y(N - 1) + head, near ? -d : -0.02, 0, sill / FH + k0, u, N - 1 + head / FH + k0)
  const wall = mat(near, TEX.acp_panel, o.band ?? BAND, { rough: 0.45, metal: 0.1, age: 0.3 }); for (let k = k0; k <= N; k++) { const a = k > k0 ? y(k - 1) + head : o.from ?? y(k), b = k < N ? y(k) + sill : o.y1 ?? TOP + 2.3; m.look(wall); face(m, Fr[0], Fr[1], a, b, 0); if (near && k > k0) shelf(m, Fr, Gl, a, 0, -d, false); if (near && k < N && k < 4) shelf(m, Fr, Gl, b, 0, -d, true); if (k > k0) { m.look({ col: 0x3d3a37, rough: 0.7 }); face(m, Fr[0], Fr[1], a - 0.34, a, near ? -0.1 : 0.01) } }
}
/** Set-back top storey with piers, level louvres and the thin plate that hangs over far. */
function attic(m: Mesher, near: boolean, r: readonly P[], back: (i: number) => number, top: number, over: (i: number) => number, bays: (L: number) => number) {
  const S = sides(r), shift = (f: (i: number) => number): P[] => { const l = S.map((s, i) => { const x = (s.B[0] - s.A[0]) / s.L, z = (s.B[1] - s.A[1]) / s.L, k = f(i); return [s.A[0] - z * k, s.A[1] + x * k, x, z] }); return S.map((_, i) => { const a = l[(i + S.length - 1) % S.length], b = l[i], k = a[2] * b[3] - a[3] * b[2], t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / k; return [a[0] + a[2] * t, a[1] + a[3] * t] as P }) }
  const inner = shift(i => -back(i)), y0 = TOP + 1.2, plate = shift(over)
  for (const s of sides(inner)) on(m, s.A, s.B, () => { m.look(mat(near, TEX.granite_clad, ATTIC, { rough: 0.6, age: 0.4 })); face(m, 0, s.L, y0, top - 0.3, 0); const n = bays(s.L), w = s.L / n; for (let i = 0; i < n; i++) { louvres(m, near, i * w + 1.4, (i + 1) * w - 1.4, y0 + 1.1, y0 + 2.5, { col: 0x8c8078, dark: 0x3a3532, pitch: 0.2 }) } if (near) { m.look(mat(near, TEX.granite_clad, 0xa89186, { rough: 0.6 })); for (let i = 0; i <= n; i++) m.box(Math.min(s.L - 0.4, Math.max(0.4, i * w)), y0, 0.35, 0.8, top - 0.3 - y0, 0.7, 'nbt') } })
  slab(m, plate, top - 0.35, 0.35, 0xb3aea2, 0x9c9086, { tex: near ? TEX.plaster_clean : 0, rough: 0.7 }); return plate
}
const bandRoof = (m: Mesher, near: boolean, r: readonly P[]) => { m.look(mat(near, TEX.concrete, 0xa8a397, { rough: 0.9, age: 0.6 })).cap(r, TOP + 1.25); if (near) for (const s of sides(r)) on(m, s.A, s.B, () => { const F = span(s, 0), I = span(s, -0.3); m.look({ col: 0xd5d5cd, rough: 0.6 }); shelf(m, F, I, TOP + 2.3, 0, -0.3, true); m.quad([I[1], TOP + 1.2, -0.3], [I[0], TOP + 1.2, -0.3], [I[0], TOP + 2.3, -0.3], [I[1], TOP + 2.3, -0.3]) }) }
/** East front of Cyber Pearl I: bands on both sides of a strip of beige slats, the entrance recess four storeys high behind two silver columns, the name at the north end. */
const east: Draw = (m, ctx, near) => {
  const s = sides(RING.pearl1)[2], g = G(ctx), y = foot(s, g), L = s.L, X = (fromN: number) => L - fromN, a = X(45.8), b = X(40.2), c = X(33.4), d = X(10), HI = Y0 + 4 * FH + 2.85
  on(m, s.A, s.B, () => {
    stretch(m, near, s, 0, a, 0, { from: y }); stretch(m, near, s, b, c, 0, { from: y }); stretch(m, near, s, d, L, 0, { from: y, seed: 5 })
    // beige strip: bands go on, the ribbons are filled with slats
    m.look(mat(near, TEX.acp_panel, BAND, { rough: 0.45, metal: 0.1 })); face(m, a, b, y, TOP + 2.3, 0); for (let k = 0; k < N; k++) { const ya = Y0 + k * FH + 1.05, yb = Y0 + k * FH + 3; if (near) { m.look({ col: 0x8b8071, rough: 0.8 }); face(m, a, b, ya, yb, 0.02); m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.7, col: SLAT, rough: 0.7 }, BUCKET.CUT); face(m, a, b, ya, yb, 0.07) } else { m.look({ col: SLAT, rough: 0.7 }); face(m, a, b, ya, yb, 0.02) } }
    // over the recess: the two upper ribbons run on
    const over = (k0: number) => { const u = 16, y1 = Y0 + k0 * FH; m.glass(TEAL, 0.5, 0.42, 9, { rooms: ROOMS.office, spandrel: 0.1, joints: 2 }); face(m, c, d, y1 + 1.2, Y0 + (N - 1) * FH + 2.85, near ? -0.25 : -0.02, 0, k0 + 0.31, u, N - 1 + 0.71); for (let k = k0; k <= N; k++) { const p = k > k0 ? Y0 + (k - 1) * FH + 2.85 : HI, q = k < N ? Y0 + k * FH + 1.25 : TOP + 2.3; m.look(mat(near, TEX.acp_panel, BAND, { rough: 0.45, metal: 0.1 })); face(m, c, d, p, q, 0); if (k > k0) { m.look({ col: 0x3d3a37, rough: 0.7 }); face(m, c, d, p - 0.34, p, near ? -0.1 : 0.01) } } }; over(5)
    const D = 5.2; m.look({ col: 0x63686a, rough: 0.6, age: 0.3 }); m.quad([c, y, 0], [c, y, -D], [c, HI, -D], [c, HI, 0]).quad([d, y, -D], [d, y, 0], [d, HI, 0], [d, HI, -D]); m.look({ col: 0x8f8d86, rough: 0.7 }); shelf(m, [c, d], [c, d], HI, 0, -D, false)
    m.glass(TEAL, 0.55, 0.5, 13, { rooms: ROOMS.lobby, spandrel: 0.08, joints: 2 }); face(m, c, d, y, HI, -D, 0, 0, 16, (HI - y) / 2)
    m.look({ col: 0xb9bfc3, rough: 0.35, metal: 0.75, age: 0.2 }); for (const x of [X(21.5), X(12.6)]) m.bar([x, y, -0.9], [x, HI, -0.9], 0.82, 0.82, near ? 16 : 6)
    if (near) { m.look({ col: 0xf6f1df, glow: 0.85 }); for (let i = 0; i < 6; i++) for (const z of [-1.8, -3.8]) m.quad([c + 2 + i * 3.9, HI - 0.03, z - 0.2], [c + 2.4 + i * 3.9, HI - 0.03, z - 0.2], [c + 2.4 + i * 3.9, HI - 0.03, z + 0.2], [c + 2 + i * 3.9, HI - 0.03, z + 0.2]) }
    // Name: CYBER in dark blue, PEARL in green, C and P taller than the rest.
    if (near) { const y1 = TOP + 0.42, H = 1.28, big = 1.72, put = (t: string, x: number, h: number, yy: number, col: number) => { const w = textWidth(t, h); m.look({ col, rough: 0.45, glow: 0.55 }); letters(m, t, x + w / 2, yy, 0.02, h, 0.14, 0.2); return x + w + 0.24 }; let x = L - 21.6; x = put('C', x, big, y1 - 0.3, 0x2e3168); x = put('YBER', x, H, y1, 0x2e3168); x = put('P', x, big, y1 - 0.3, 0x4f8f2c); put('EARL', x, H, y1, 0x4f8f2c) }
  })
}
/** Side with small square windows, a stair shaft with open landings, piers of plain wall. */
function plain(m: Mesher, near: boolean, s: Side, y: number, top: number, cols: readonly number[], shaft: readonly [number, number] | null, seed: number, n = 8) {
  const fh = (top - Y0) / n, P0 = { fh, w: 1.5, h: 1.45, sill: 1.25, deep: 0.2, col: 0xd9dcdc, tex: TEX.acp_panel, glass: 0x39444c, mirror: 0.5, lit: 0.35, seed, from: y, to: top, age: 0.4 }
  if (!shaft) { punched(m, near, s, Y0, n, { ...P0, at: cols }); return }
  punched(m, near, s, Y0, n, { ...P0, at: cols.filter(c => c < shaft[0]) }, 0, shaft[0]); punched(m, near, s, Y0, n, { ...P0, at: cols.filter(c => c > shaft[1]) }, shaft[1], s.L); const [a, b] = shaft
  m.look({ col: 0x3b3835, rough: 0.9 }); face(m, a, b, y, top, near ? -2.4 : 0.01); m.look(mat(near, TEX.plaster_stained, 0xc9cbcb, { rough: 0.85, age: 0.6 })); if (near) { m.quad([a, y, 0], [a, y, -2.4], [a, top, -2.4], [a, top, 0]).quad([b, y, -2.4], [b, y, 0], [b, top, 0], [b, top, -2.4]); for (let k = 0; k < n; k++) { const Y = Y0 + k * fh; m.box((a + b) / 2, Y - 0.15, -1.2, b - a, 0.3, 2.4, 'new'); m.box((a + b) / 2, Y + 0.15, -0.08, b - a, 0.95, 0.12, 'ewb') } } else for (let k = 0; k < n; k += 2) face(m, a, b, Y0 + k * fh, Y0 + k * fh + 1.2, 0.03)
  m.look(mat(near, TEX.acp_panel, 0xd4d8d9)); for (const x of [a - 0.6, b + 0.6]) m.box(x, near ? top - 0.6 : top, -1.2, 1.2, 3.2, 4.2, 'b')
}
const one: Draw = (m, ctx, near) => {
  const S = sides(RING.pearl1), g = G(ctx); on(m, S[0].A, S[0].B, () => plain(m, near, S[0], foot(S[0], g), TOP + 2.3, [6, 9.5, 20, 23.5, 34, 37.5, 48, 51.5, 62, 65.5, 76, 79.5, 90], null, 17))
  on(m, S[1].A, S[1].B, () => plain(m, near, S[1], foot(S[1], g), TOP + 2.3, [3.4, 8, 12.4, 24.6, 28.6, 32.4], [16, 21], 19)); on(m, S[3].A, S[3].B, () => plain(m, near, S[3], foot(S[3], g), TOP + 2.3, [4, 9, 14, 21, 26, 31], null, 21)); bandRoof(m, near, RING.pearl1)
}
const oneTop: Draw = (m, ctx, near) => { attic(m, near, RING.pearl1, i => [4, 7, 2.6, 6][i], 72.6, i => [-2.5, -4.5, -0.3, -4][i], L => L > 60 ? 9 : 3); gear(m, near, -674, -787, 91, 72.6, 3) }
/** Cyber Pearl II: green ribbons in white bands to the west, one plain strip in them. */
const two: Draw = (m, ctx, near) => {
  const S = sides(RING.pearl2), g = G(ctx), w = S[0], y = foot(w, g); on(m, w.A, w.B, () => { const a = w.L * 0.36, b = a + 7.5; stretch(m, near, w, 0, a, 0, { from: y, glass: 0x35806f, seed: 23 }); stretch(m, near, w, b, w.L, 0, { from: y, glass: 0x35806f, seed: 25 }); m.look(mat(near, TEX.acp_panel, 0xd2d1c9)); face(m, a, b, y, TOP + 2.3, near ? 0.12 : 0.01); if (near) { m.quad([a, y, 0], [a, y, 0.12], [a, TOP + 2.3, 0.12], [a, TOP + 2.3, 0]).quad([b, y, 0.12], [b, y, 0], [b, TOP + 2.3, 0], [b, TOP + 2.3, 0.12]) } })
  on(m, S[1].A, S[1].B, () => plain(m, near, S[1], foot(S[1], g), TOP + 2.3, [2.6, 6.2, 9.8, 30, 33], [12.4, 17], 27)); on(m, S[2].A, S[2].B, () => { const a = S[2].L * 0.5; const f = foot(S[2], g); stretch(m, near, S[2], a, S[2].L, 0, { from: f, glass: 0x35806f, seed: 29 }); plain(m, near, { ...S[2], L: a }, f, TOP + 2.3, [5, 9, 18, 22, 31, 35], null, 31) }); on(m, S[3].A, S[3].B, () => plain(m, near, S[3], foot(S[3], g), TOP + 2.3, [4, 9, 14, 21, 26, 31], null, 33)); bandRoof(m, near, RING.pearl2)
}
const twoTop: Draw = (m, ctx, near) => { attic(m, near, RING.pearl2, i => [2.6, 7, 4, 6][i], 73, i => [-0.3, -4.5, -2.5, -4][i], L => L > 60 ? 9 : 3); gear(m, near, -729, -818, 102, 73, 7) }
/** Roof: blue tank shed beside a concrete room in the middle, solar panels at the north end, tanks, ducts. h: heading along the roof to the south. */
function gear(m: Mesher, near: boolean, x: number, z: number, h: number, y: number, seed: number) {
  m.push().move(x, 0, z).turn(h); m.look(mat(near, TEX.corrugated, 0x2f8fcb, { rough: 0.5, age: 0.4 })).box(4, y, 3, 11, 4.2, 8); m.look(mat(near, TEX.concrete, 0xa7a196, { rough: 0.9 })).box(14, y, -1, 8, 4.4, 8); m.pop(); m.push().move(x, 0, z).turn(h); solar(m, near, -26, 0, 90, 20, 26, y); m.pop()
  if (near) { m.push().move(x, 0, z).turn(h); m.look(mat(true, TEX.galvanised, 0xb1b6b7, { rough: 0.5, metal: 0.6 })); for (let i = 0; i < 4; i++) m.box(-6 + i * 1.6, y + 0.4, -4 + i * 2, 9, 0.8, 0.9, ''); for (let i = 0; i < 3; i++) tank(m, 26 + i * 2.2, 4, y, 0.8, i ? 0x1d1f22 : 0xe5e5e0); m.pop() } void seed
}
/** Car park: five open decks behind pale parapets, a plain corner tower in the south-west and a small room on the roof. */
const parking: Draw = (m, ctx, near) => {
  const r = RING.park, S = sides(r), g = G(ctx), top = 63, y0 = 41.6, fh = (top - 1.1 - y0) / 5, wall = 0xc4c8cc; decks(m, near, r, y0, 5, { fh, beam: 1.8, col: wall, every: 9, deep: 6, column: 0.7, cars: near, seed: 5, tex: TEX.plaster_stained }, s => s.i === 1 || s.i === 0)
  for (const i of [2, 3]) on(m, S[i].A, S[i].B, () => { const s = S[i], y = foot(s, g); m.look({ col: 0x2a2a2b, rough: 0.95 }); face(m, 0, s.L, y, top - 1.1, -0.3); m.look(mat(near, TEX.plaster_stained, wall, { rough: 0.85, age: 0.55 })); for (let k = 0; k < 6; k++) face(m, 0, s.L, k ? y0 + k * fh : y, y0 + k * fh + 1.1, 0) })
  for (const i of [0, 1]) on(m, S[i].A, S[i].B, () => { const s = S[i], y = foot(s, g); m.look(mat(near, TEX.plaster_stained, wall, { rough: 0.85, age: 0.55 })); face(m, 0, s.L, y, y0 + 0.2, 0.02); face(m, 0, s.L, y0 + 5 * fh, top, 0.02); if (i === 0) face(m, 5, 13, y, top, 0.06) })
  m.look(mat(near, TEX.concrete, 0x9b968b, { rough: 0.9, age: 0.7 })).cap(r, top - 1); const s = S[1]; on(m, s.A, s.B, () => { m.look(mat(near, TEX.plaster_stained, 0xb9c0c8, { rough: 0.85, age: 0.5 })).box(3, 40.6, -3, 6.1, top + 1.6 - 40.6, 6.1, 'b'); if (near) { m.look({ col: 0xd6d3cb, rough: 0.8 }).box(24, top - 1, -16, 38, 0.5, 0.6, 'b'); m.look(mat(true, TEX.plaster_stained, 0xb4b0a6)).box(40, top - 1, -24, 5, 3.4, 5, 'b') } })
}
export const pearl: readonly (readonly [string, Draw])[] = [['Cyber Pearl I, main road', east], ['Cyber Pearl I, other sides', one], ['Cyber Pearl I, top', oneTop], ['Cyber Pearl II', two], ['Cyber Pearl II, top', twoTop], ['car park', parking]]
void GLASS; void along; void shed; void plant; void roof
