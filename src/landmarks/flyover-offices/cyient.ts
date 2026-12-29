// The white tiled box with the CYIENT boards, the cream house with classical fronts beside it, and Cyient Ltd's round building behind. Frames kv3322917_0078, _0081, _0084; roofs from the aerial view.
import type { Mesher } from '../../core/mesh'
import { words, wordsWidth } from '../../build/letters'
import { block, chiller, DARK, face, full, glaze, hair, holes, office, on, paint, pane, plain, type P, rails, ribs, roofed, row, slab, solar, span, STEEL, TEX } from './frame'
const TILE = paint(TEX.tile, 0xe3e3dc, { rough: 0.4, age: 0.35 }), SLATE = plain(0x2d4149, 0.5), SILVER = plain(0xcfd3d4, 0.35, 0.6, 0.85), gl = (s: number) => pane('grey', 1000 + s, 0.5, office)
const A: P = [-208.4, 2.5], X1 = -193.3, /** rear: the owner's aerial picture 08 (camera solved on the neighbours) says -25.5, the height raster -24.6 */ ZB = -24.5, G = 30.2, TOP = 50.4, PITCH = 3.2
/** Rows of the five storeys, bottom of the glass. */
const YS = [0, 1, 2, 3, 4].map(k => k ? [31.75 + k * PITCH, 33.5 + k * PITCH] as const : [32.6, 33.9] as const)
export const cyBox = (m: Mesher) => row(m, () => {
  const g = (j: number, i: number) => gl(j * 7 + i)
  on(m, [A[0], ZB], A, L => { holes(m, TILE, g, 0, L, G, TOP, [[19.6, 22.4], [14.4, 18.2], [9.3, 13.1], [4.1, 8]].map(q => [L - q[1], L - q[0]] as const), YS, 0.75, undefined, 3); if (full) { plain(0xbfc0b9, 0.7)(m); rails(m, [34.6, 37.8, 41, 44.2, 47.4, 48.9], 0, L, 0, 0.03, 0.008); DARK(m); for (const y of YS) for (const x of [6.05, 7.3, 11.2, 12.4, 16.3]) block(m, L - x - 0.02, L - x + 0.02, y[0], y[1], -0.74, -0.7, 'ntb') } })
  on(m, A, [X1, A[1]], L => {
    holes(m, TILE, g, 0, 9.9, G, TOP, [[4, 7.7]], YS, 0.6, undefined, 3); holes(m, TILE, null, 9.9, L, G, TOP, [[9.9, 13.5]], [[35.2, 46.3]], 0.5); pane('grey', 1040, 0.6, { ...office, spandrel: 0.12 })(m); glaze(m, 9.9, 13.5, 35.2, 46.3, full ? -0.5 : 0.05, 3, 4)
    if (full) { DARK(m); ribs(m, [11.1, 12.3], 35.2, 46.3, -0.5, 0.06, 0.05); rails(m, [37.4, 40.6, 43.8], 9.9, 13.5, -0.5, 0.08, 0.05); plain(0xbfc0b9, 0.7)(m); rails(m, [34.6, 37.8, 41, 44.2, 47.4, 48.9], 0, 4, 0, 0.03, 0.008) }
    pane('clear', 1041, 1, { ...office, rooms: 3 })(m); glaze(m, 9.9, 13.5, 32.2, 34.7, 0.04, 2); STEEL(m); block(m, 9.2, 14.2, 34.75, 34.95, 0, 2.2, '')
  })
  on(m, [X1, A[1]], [X1, ZB], L => { holes(m, TILE, g, 0, L, G, TOP, [[4.4, 9.6], [10.5, 15.4], [16.3, 19.7], [20.7, 24.6]], YS, 1.1, (_i, j) => j === 0, 3); if (full) { DARK(m); for (const y of YS.slice(1)) rails(m, [y[0] + 0.5, y[0] + 0.95], 4.4, 24.6, -0.1, 0.04, 0.04) } })
  on(m, [X1, ZB], [A[0], ZB], L => holes(m, TILE, g, 0, L, G, TOP, [[1, 3], [5.2, 6.5], [8, 8.7], [9.4, 10.8]], YS, 0.25))
  roofed(m, [A, [X1, A[1]], [X1, ZB], [A[0], ZB]], TOP, 1.1, paint(TEX.concrete, 0xc9c6bc, { age: 0.6 }), TILE); solar(m, -206, -196, -14, -4, 49.3, 5); TILE(m); block(m, -199.5, -194.5, 49.3, 51.2, -23.5, -17); block(m, -207.4, -203, 49.3, 52, -4.4, 0.6)
  if (!full) { SLATE(m); block(m, A[0] - 0.15, X1 - 1, 50.75, 53.05, A[1] - 0.15, A[1] + 0.15, 'b'); block(m, A[0] - 0.15, A[0] + 0.15, 50.75, 53.05, A[1] - 13.2, A[1] - 0.15, 'bs'); return }
  // boards on steel feet along both edges, letters on both
  SLATE(m); block(m, A[0] - 0.15, A[0] + 0.15, 50.75, 53.05, A[1] - 13.2, A[1] + 0.15, ''); block(m, A[0] + 0.15, X1 - 1, 50.75, 53.05, A[1] - 0.15, A[1] + 0.15, '')
  SILVER(m); const w = wordsWidth('CYIENT', 1.5); on(m, [A[0] - 0.16, A[1] - 13.2], [A[0] - 0.16, A[1]], () => words(m, 'CYIENT', 13 - w, 51.15, 0, 1.5, { w: 0.26, d: 0.14 })); words(m, 'CYIENT', A[0] + 0.55, 51.15, A[1] + 0.16, 1.5, { w: 0.26, d: 0.14 })
  { STEEL(m); for (const z of [0.3, 3.3, 6.5, 9.7, 12.8]) { m.box(A[0] + 0.05, 50.4, A[1] - z, 0.08, 0.4, 0.5, 't'); m.bar([A[0] + 1.2, 50.4, A[1] - z], [A[0] + 0.15, 52.6, A[1] - z], 0.035, 0.035, 4) } for (const x of [3, 7, 11, 13.6]) { m.box(A[0] + x, 50.4, A[1] - 0.05, 0.5, 0.4, 0.08, 't'); m.bar([A[0] + x, 50.4, A[1] - 1.2], [A[0] + x, 52.6, A[1] - 0.15], 0.035, 0.035, 4) } plain(0xd8d6cf, 0.6)(m); for (const x of [-196.2, -195.4, -194.7]) m.bar([x, 50.4, -1.5], [x + 0.2, 55, -1.5], 0.13, 0.13, 6) }
})
const STONE = paint(TEX.plaster, 0xe6e1d2, { age: 0.3 }), TRIM = paint(TEX.plaster, 0xf1ede1, { age: 0.2 }), HG = 28.5
/** Moulded cornice: three steps along a wall in its own frame. */
const cornice = (m: Mesher, x0: number, x1: number, y: number, s = 1) => { TRIM(m); if (!full) { block(m, x0, x1, y - 1.1 * s, y, 0, 0.7 * s, 'n'); return } for (const [a, b, d] of [[0, 0.32, 0.95], [0.32, 0.62, 0.66], [0.62, 0.9, 0.42], [1.25, 1.42, 0.2]]) block(m, x0 - d * s * 0.8, x1 + d * s * 0.8, y - b * s, y - a * s, 0, d * s, 'n') }
/** Arch opening of width w round x = 0 with spring line ys, crown at ys + rise; draws glass, bars, and the wall panel round it up to y1. */
function arch(m: Mesher, w: number, y0: number, ys: number, rise: number, X0: number, XE: number, y1: number, seed: number) {
  const n = full ? 12 : 4, r = w / 2, pt = (i: number): P => { const t = Math.PI * i / n; return [-Math.cos(t) * r, ys + Math.sin(t) * rise] }, d = full ? 0.5 : 0
  STONE(m); face(m, X0, -r, y0, y1); face(m, r, XE, y0, y1); for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1); m.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], y1, 0], [a[0], y1, 0], a[0], a[1], b[0], y1); if (full) m.quad([a[0], a[1], -d], [b[0], b[1], -d], [b[0], b[1], 0], [a[0], a[1], 0]) }
  if (full) m.quad([-r, y0, 0], [-r, y0, -d], [-r, ys, -d], [-r, ys, 0]).quad([r, y0, -d], [r, y0, 0], [r, ys, 0], [r, ys, -d])
  pane('black', seed, 0.6, { ...office, spandrel: 0.06 })(m); glaze(m, -r, r, y0, ys, -d + 0.001, Math.round(w), (ys - y0) / 4); for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1); m.quad([a[0], ys, -d], [b[0], ys, -d], [b[0], b[1], -d], [a[0], a[1], -d], a[0], 9, b[0], 9.6) }
  if (full) { DARK(m); for (const x of span(-r, r, Math.round(w)).slice(1, -1)) block(m, x - 0.04, x + 0.04, y0, ys + rise * Math.sqrt(Math.max(0, 1 - (x / r) ** 2)), -d, -d + 0.08, 'ntb'); rails(m, span(y0, ys, Math.round((ys - y0) / 1.05)), -r, r, -d, 0.07, 0.08) }
}
const column = (m: Mesher, x: number, z: number, y0: number, y1: number, r = 0.42) => { if (!full) return; TRIM(m); m.lathe(x, y0, z, [[r * 1.35, 0], [r * 1.35, 0.25], [r * 1.08, 0.45], [r, 0.6], [r * 0.88, y1 - y0 - 0.6], [r * 1.12, y1 - y0 - 0.45], [r * 1.12, y1 - y0 - 0.3]], 16); m.box(x, y1 - 0.3, z, r * 2.9, 0.3, r * 2.9, ''); hair(() => { for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; m.bar([x + Math.cos(t) * r * 0.97, y0 + 0.65, z + Math.sin(t) * r * 0.97], [x + Math.cos(t) * r * 0.86, y1 - 0.65, z + Math.sin(t) * r * 0.86], 0.035, 0.03, 3) } }) }
/** One projecting front: narrow windows, a tall arch between columns, cornice. a, b: ends along the row. */
const pavilion = (m: Mesher, a: number, b: number, z: number, seed: number) => {
  const T = 45.6, c = a + (b - a) * 0.57, y1 = 44.3
  on(m, [a, z], [b, z], L => {
    const cx = c - a; m.push().move(cx, 0, 0); arch(m, 5.8, 32.9, 41.9, 2.1, -5.2, 4.6, y1, seed); STONE(m); face(m, -5.2, 4.6, HG, 32.9); for (const x of [-3.75, 3.75]) column(m, x, 0.75, 32.9, 41.9); TRIM(m); for (const x of [-3.75, 3.75]) block(m, x - 0.9, x + 0.9, HG, 32.9, 0, 1.4, 'n'); if (full) { block(m, -4.6, 4.6, HG, 32.7, 0, 2.6, 'n'); for (let i = 0; i < 4; i++) block(m, -3, 3, HG, 32.52 - i * 0.18, 2.6 + i * 0.34, 2.94 + i * 0.34, 'n') } m.pop()
    const win = (x0: number, x1: number, xs: [number, number][]) => { holes(m, STONE, (j, i) => gl(300 + seed + j * 3 + i), x0, x1, HG, y1, xs, [[33.2, 35.2], [37, 38.9], [41.4, 43.2]], 0.3); if (full) { TRIM(m); for (const q of xs) for (const y of [33.2, 37, 41.4]) block(m, q[0] - 0.12, q[1] + 0.12, y - 0.16, y, 0, 0.14, 'n') } }
    win(0, cx - 5.2, [[1, 1.75], [cx - 5.2 - 1.35, cx - 5.2 - 0.6]].filter((q, i, l) => i === 0 || q[0] > l[0][1] + 0.4) as [number, number][]); win(cx + 4.6, L, L - cx - 4.6 > 1.6 ? [[(cx + 4.6 + L) / 2 - 0.35, (cx + 4.6 + L) / 2 + 0.35]] : []); STONE(m); face(m, 0, L, y1, T); cornice(m, 0, L, T)
  })
  STONE(m); for (const [p, q] of [[[a, -6], [a, z]], [[b, z], [b, -6]]] as [P, P][]) on(m, p, q, L => { face(m, 0, L, HG, T); cornice(m, 0, L, T) })
}
export const neoFront = (m: Mesher) => row(m, () => { pavilion(m, -158.4, -139.6, 2, 1); pavilion(m, -186.1, -165.2, 2, 2) })
export const neoRest = (m: Mesher) => row(m, () => {
  const T = 45.4, ys: [number, number][] = [[33.2, 35.2], [37, 38.9], [41.4, 43.2]], wins = (a: P, b: P, n: number, s: number) => on(m, a, b, L => { holes(m, STONE, (j, i) => gl(330 + s + j * 5 + i), 0, L, HG, T, (L < 6 ? [L / 2] : span(2.2, L - 2.2, n)).map(x => [x - 0.45, x + 0.45] as const), ys, 0.22); if (full) { TRIM(m); block(m, 0, L, T - 0.35, T, 0, 0.45, 'n'); block(m, 0, L, 40.2, 40.45, 0, 0.12, 'n') } })
  // the recess between the two fronts, then the south-east side, the back round its court, the north-west side
  on(m, [-165.2, -3], [-158.4, -3], L => { m.push().move(L / 2, 0, 0); arch(m, 3.6, 32.9, 41.4, 1.7, -L / 2, L / 2, T, 3); STONE(m); face(m, -L / 2, L / 2, HG, 32.9); m.pop(); cornice(m, 0, L, T, 0.6) })
  wins([-139.6, -6], [-139.7, -34], 9, 1); on(m, [-139.7, -34], [-158, -34], L => { STONE(m); face(m, 0, L, HG, T) }); wins([-158, -34], [-158, -69], 11, 2); on(m, [-158, -69.4], [-181.5, -69.4], L => { m.push().move(L / 2, 0, 0); arch(m, 6, 33, 41.2, 1.6, -L / 2, L / 2, T, 4); STONE(m); face(m, -L / 2, L / 2, HG, 33); m.pop(); cornice(m, 0, L, T, 0.6) }); wins([-186.3, -68], [-186.3, -6], 18, 3); wins([-181.5, -69.2], [-186.3, -68], 1, 4)
  // court wall on the neighbour's side
  STONE(m); on(m, [-139.7, -34], [-139.7, -66.4], L => { face(m, 0, L, HG, 33.6) }); on(m, [-139.7, -66.4], [-158, -66.4], L => face(m, 0, L, HG, 33.6)); paint(TEX.paver, 0x8c8a84, { age: 0.6 })(m); block(m, -158, -139.7, 33.2, 33.6, -66.4, -34, 'bnesw')
  const roof = paint(TEX.concrete, 0xb5b1a6, { age: 0.7 }), P1: P[] = [[-186.3, 1.6], [-139.6, 1.6], [-139.7, -34], [-158, -34], [-158, -69.2], [-181.5, -69.2], [-186.3, -68]]; roofed(m, P1, T, 0.8, roof, TRIM)
  // set-back upper storey with two rows of arched windows, red hipped roofs; grey sheet roof; green terrace
  const hip = (x0: number, x1: number, z0: number, z1: number, y: number, h: number) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, k = Math.min(x1 - x0, z1 - z0) / 2 - 0.05, lx = (x1 - x0) / 2 - k, lz = (z1 - z0) / 2 - k, a: [number, number, number] = [cx - lx, y + h, cz - lz], b: [number, number, number] = [cx + lx, y + h, cz + lz]; paint(TEX.sheet, 0xa9553a, { rough: 0.8, age: 0.4 })(m); const s: [number, number, number] = [x0, y, z1], e: [number, number, number] = [x1, y, z1], n: [number, number, number] = [x1, y, z0], w: [number, number, number] = [x0, y, z0]
    m.quad(s, e, [b[0], y + h, b[2]], [a[0], y + h, b[2]]).quad(n, w, [a[0], y + h, a[2]], [b[0], y + h, a[2]]).quad(e, n, [b[0], y + h, a[2]], [b[0], y + h, b[2]]).quad(w, s, [a[0], y + h, b[2]], [a[0], y + h, a[2]]) }
  const up = (x0: number, x1: number, z0: number, z1: number, y1: number) => { for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]] as [P, P][]) on(m, a, b, L => { const n = Math.max(2, Math.round(L / 3)); holes(m, STONE, (j, i) => gl(360 + j * 3 + i), 0, L, T - 0.8, y1, span(1.6, L - 1.6, n).map(x => [x - 0.42, x + 0.42] as const), [[T + 0.15, T + 1.8], [T + 2.9, T + 4.4]].filter(q => q[1] < y1 - 0.6) as [number, number][], 0.2); cornice(m, 0, L, y1, 0.55); if (full) { TRIM(m); block(m, 0, L, T + 2.2, T + 2.4, 0, 0.3, 'n') } }) }
  // places from the aerial picture 08, good to about 2 m
  up(-181, -169, -14.5, -3, 50.7); hip(-181.5, -168.5, -15, -2.5, 50.7, 2.2); up(-180, -171.5, -30, -17, 48.6); hip(-180.5, -171, -30.5, -16.5, 48.6, 2)
  paint(TEX.plaster, 0xcfcac0)(m); block(m, -160, -145, T - 0.8, 48.4, -29, -16); paint(TEX.concrete, 0xaaa69b, { age: 0.7 })(m); block(m, -170.8, -161.5, T - 0.8, 48.2, -33.8, -24); paint(TEX.sheet, 0xb9bfc0, { metal: 0.4, rough: 0.45 })(m); m.quad([-161, 48.6, -22.5], [-161, 48.6, -15], [-144, 48.6, -15], [-144, 48.6, -22.5]).quad([-161, 48.4, -30], [-161, 49.4, -22.5], [-144, 49.4, -22.5], [-144, 48.4, -30])
  // glass roof in the corner of the court, blue-green, and three white umbrellas on its deck
  pane('blueGreen', 1090, 0.2, { ...office, joints: 2 })(m); m.quad([-157.9, 43, -42], [-149, 43, -42], [-149, 44.8, -34.05], [-157.9, 44.8, -34.05], 0, 0, 7, 6); if (full) { m.quad([-149, 42.95, -42], [-157.9, 42.95, -42], [-157.9, 44.75, -34.05], [-149, 44.75, -34.05], 0, 0, 7, 6); plain(0xf1f0ea, 0.7)(m); for (const [x, z] of [[-143, -58], [-147, -61.5], [-143.5, -63.5]]) { m.lathe(x, 35.6, z, [[1.5, 0], [0.05, 0.7], [0, 0.7]], 8).lathe(x, 35.58, z, [[0, 0.68], [1.5, 0]], 8); m.bar([x, 33.6, z], [x, 36, z], 0.04, 0.04, 5) } }
  paint(TEX.plaster, 0x4d6b3c, { rough: 0.95 })(m); block(m, -168.5, -162, T - 0.8, T - 0.7, -14, -5); solar(m, -178, -161, -64, -46, T - 0.8, full ? 6 : 3); if (full) { chiller(m, -168, T - 0.8, -34, 6); STEEL(m); m.bar([-150, T, -30], [-150, T + 6, -30], 0.05, 0.03, 5) }
})
/** Cyient Ltd's own building behind: white below, black bands of glass with white ledges above, round at the east corner, drum with a cone roof. */
export const cyRear = (m: Mesher) => row(m, () => {
  const G2 = 27.2, x0 = -230.6, x1 = -196.5, z0 = -95.6, z1 = -40.3, T = 50.5, r = 14, n = full ? 10 : 3, arc = Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI / 2 * i / n; return [x1 - r + Math.cos(t) * r, z0 + r - Math.sin(t) * r] as P }), PL: P[] = [[x0, z1], [x1, z1], ...arc, [x0, z0]], WH = paint(TEX.plaster, 0xe9e7e1, { age: 0.3 }), bk = pane('black', 1100, 0.35, { ...office, spandrel: 0.2 })
  const side = (a: P, b: P, i0: number) => on(m, a, b, L => { const k = Math.max(1, Math.round(L / 3.4)); holes(m, WH, (j, i) => gl(1110 + j * 3 + i + i0), 0, L, G2, 38.45, L < 6 ? [[L / 2 - 0.6, L / 2 + 0.6]] : span(1.8, L - 1.8, k).map(x => [x - 0.7, x + 0.7] as const), [[31.6, 33], [34, 35.4], [36.4, 37.8]], 0.3); bk(m); glaze(m, 0, L, 38.6, T - 1, full ? -0.7 : 0, L / 1.5, 3) })
  for (let i = 0; i < PL.length; i++) side(PL[i], PL[(i + 1) % PL.length], i * 5)
  WH(m); for (const y of [38.6, 42.4, 46.2]) slab(m, PL, y - 0.15, y + 0.35, full); roofed(m, PL, T, 0.8, paint(TEX.concrete, 0xbdb9ae, { age: 0.6 }), WH); m.wall(PL, T - 1, T, true)
  WH(m); const dx = -209, dz = -64.5; m.lathe(dx, T - 0.8, dz, [[9.2, 0], [9.2, 4]], full ? 28 : 10); paint(TEX.sheet, 0x9a978c, { metal: 0.3, rough: 0.6, age: 0.5 })(m); m.lathe(dx, T + 3.2, dz, [[10.3, 0], [0.8, 2.1], [0, 2.1]], full ? 28 : 10); if (full) { m.lathe(dx, T + 3.1, dz, [[0, 0], [10.3, 0.1]], 28); m.lathe(dx, T + 5.2, dz, [[0.8, 0], [0.8, 0.6], [0, 0.9]], 10) }
  solar(m, -229, -219, -92, -78, T - 0.8, full ? 5 : 2); solar(m, -229, -213, -56, -44, T - 0.8, full ? 5 : 2); solar(m, -214, -202, -90, -80, T - 0.8, full ? 4 : 2)
})
