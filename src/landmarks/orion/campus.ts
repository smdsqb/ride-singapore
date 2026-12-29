import type { Mesher } from '../../core/mesh'
import { coolers, type Draw, down, every, grid, hut, inside, ledge, louvre, near, on, type P, paint, pane, pier, sheet, slot, top } from './frame'
import { serif } from './serif'
/**
 * The other blocks of the DivyaSree Orion campus. Heights and widths of the sides towards the north-east and south-east: owner's aerial of 25 December 2026, camera solved
 * from mapped corners (rows good to 0.5 m against each other, 1.5 m in all), rows counted there and on the drone panorama of August 2026. Sides in neither say `guess`.
 */
type Span = readonly [number, number]
const grey = (m: Mesher) => () => { paint.band(m) }, base = (m: Mesher) => () => { paint.base(m) }, cream = (m: Mesher) => () => { paint.cream(m) }, white = (m: Mesher) => () => { paint.white(m) }, dark = (m: Mesher, s: number, lit = 0.42) => () => { slot(m, s, lit) }, shade = (m: Mesher) => () => { paint.dark(m) }
/** Grey pillar that stands out of the wall and goes on over the roof, closed at the back. */
const pillar = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z = 0.5, back = -1.6) => { paint.grey(m); pier(m, x0, x1, y0, y1, z, back, true); if (near()) m.quad([x1, y0, back], [x0, y0, back], [x0, y1, back], [x1, y1, back]) }
/** White wall with small square windows. */
const holes = (m: Mesher, x0: number, x1: number, y0: number, y1: number, rows: readonly Span[], seed: number, look = white(m), pitch = 4, w = 1.35) => near() || x1 - x0 > 30 ? grid(m, x0, x1, y0, y1, near() ? every(x0, x1, pitch, w) : [], near() ? rows : rows.filter((_, i) => i % 2 === 0), look, dark(m, seed), pitch) : (look(), sheet(m, x0, x1, y0, y1))
/** Upright glass slot from y0 to y1, d deep, with its cheeks. */
function cleft(m: Mesher, x0: number, x1: number, y0: number, y1: number, d: number, look: () => void) { look(); m.quad([x0, y0, 0], [x1, y0, 0], [x1, y0, -d], [x0, y0, -d]).quad([x0, y0, 0], [x0, y0, -d], [x0, y1, -d], [x0, y1, 0]).quad([x1, y0, -d], [x1, y0, 0], [x1, y1, 0], [x1, y1, -d]).quad([x0, y1, -d], [x1, y1, -d], [x1, y1, 0], [x0, y1, 0]); slot(m, 5, 0.5); pane(m, x0, x1, y0, y1, near() ? -d : -0.05, 1.45, y0, 4.27) }
const name = (m: Mesher, x0: number, x1: number, y0: number, y1: number, at: number, h: number) => { paint.sign(m); pier(m, x0, x1, y0, y1, 0.25, 0, true); if (near()) { paint.letter(m); serif(m, 'WELLS FARGO', at, (y0 + y1 - h) / 2, 0.31, h) } }

// ---- Wells Fargo Tower 3, way/630932401: ten short bands, dark slot, pillar, nine strips over five rows of slits, open ground floor --------------------------------
const A: P[] = [[-489.5, 1516.3], [-523, 1481.6], [-575.9, 1532], [-542.3, 1566.7]], aT = 64.2, aP = 71, aF = 1.6, a9 = down(60.8, 4.15, 9, 1.8), a5 = down(24, 3.55, 5, 1), aS = down(65, 4.15, 10, 1.9)
export const tower3: Draw[] = [
  m => on(m, A[0], A[1], L => {
    grid(m, 0, 6.6, 26.4, aP, [], aS, grey(m), dark(m, 3)); paint.base(m); sheet(m, 0, 5, aF, 26.4); grid(m, 5, 6.6, aF, 26.4, [], a5, base(m), shade(m)); paint.base(m); sheet(m, 6.6, 10.3, aF, 8); paint.grey(m); sheet(m, 6.6, 10.3, aP - 2.4, aP); cleft(m, 6.6, 10.3, 8, aP - 2.4, 0.9, base(m)); if (near()) { paint.grey(m); ledge(m, 6.6, 10.3, aT - 1.4, aT + 0.06, -0.1, -0.9) } pillar(m, 10.3, 12.6, aF, aP - 0.4, 0.4)
    grid(m, 12.6, L, 26, aT, [], a9, grey(m), dark(m, 7)); grid(m, 12.6, L, 6.2, 26, [[14.7, 20.2], [24.5, 30.1], [34.7, L - 0.6]], a5, base(m), shade(m)); paint.dark(m); sheet(m, 12.6, L, aF, 6.2, near() ? -5 : 0)
    if (near()) { paint.base(m); m.quad([12.6, 6.2, -5], [L, 6.2, -5], [L, 6.2, 0], [12.6, 6.2, 0]).quad([12.6, aF, -1.6], [12.6, aF, -5], [12.6, 6.2, -5], [12.6, 6.2, -1.6]).quad([L, aF, -5], [L, aF, 0], [L, 6.2, 0], [L, 6.2, -5]); for (const x of [21, 30.5, 39.5, L - 0.6]) m.box(x, aF, -0.7, 0.9, 6.2 - aF, 0.9, 'tb') }
    name(m, 20.7, L, 61.9, aT + 0.1, 42, 1.4)
  }),
  // north-west: guess, the strips of the front go round the corner, but for the slatted edge of the roof
  m => on(m, A[1], A[2], L => { grid(m, 0, L, 26, aT, near() ? [[0, 30], [34, 60], [64, L]] : [], a9, grey(m), dark(m, 11)); grid(m, 0, L, aF, 26, near() ? [[2, 14], [18, 30], [34, 46], [50, 62], [65, L - 1]] : [], a5, base(m), shade(m)); louvre(m, 0, L, 69.2, 1, -2, aT - 1.2) }),
  m => on(m, A[2], A[3], L => { holes(m, 0, L, 26, aT, a9, 13); grid(m, 0, L, aF, 26, [], a5, base(m), shade(m)); louvre(m, 0, L * 0.35, 69.2, 1, -2, aT - 1.2) }), // guess: the wall
  m => on(m, A[3], A[0], L => {
    // the bands of the corner come round it, a white shaft beside them, then white walls with windows and a tall box
    grid(m, 61.8, L, 26.4, aP, [], aS, grey(m), dark(m, 15)); paint.base(m); sheet(m, 61.8, L, aF, 26.4); paint.white(m); pier(m, 57, 61.8, aF, 69.4, 0.8, 0, true); holes(m, 0, 57, 26, aT, a9, 17); holes(m, 47, 57, aT, 68.4, [[64.9, 66.3]], 19); grid(m, 0, 57, aF, 26, [], a5, base(m), shade(m))
    if (near()) { paint.white(m); m.quad([47, aT, -7], [47, aT, 0], [47, 68.4, 0], [47, 68.4, -7]).quad([57, aT - 1.2, -7], [47, aT - 1.2, -7], [47, 68.4, -7], [57, 68.4, -7]); paint.roof(m); m.quad([47, 68.45, 0], [57, 68.45, 0], [57, 68.45, -7], [47, 68.45, -7]) }
  }),
  m => {
    top(m, A, aT, white(m)); const [e, n] = A; if (near()) on(m, e, n, () => { paint.grey(m); m.quad([12.6, aT - 1.2, -11], [0, aT - 1.2, -11], [0, aP, -11], [12.6, aP, -11]).quad([12.6, aT - 1.2, -1.6], [12.6, aT - 1.2, -11], [12.6, aP - 0.4, -11], [12.6, aP - 0.4, -1.6]); paint.roof(m); m.quad([0, aP + 0.05, 0], [10.3, aP + 0.05, 0], [10.3, aP + 0.05, -11], [0, aP + 0.05, -11]).quad([10.3, aP - 0.4, -1.6], [12.6, aP - 0.4, -1.6], [12.6, aP - 0.4, -11], [10.3, aP - 0.4, -11]) })
    hut(m, e, n, 8, 28, aT - 1.2, 10, 9, 9.6, white(m)); hut(m, e, n, 14, 48, aT - 1.2, 8, 9, 3.6, white(m)); hut(m, e, n, 30, 62, aT - 1.2, 14, 8, 8.4, white(m)); coolers(m, e, n, 24, 16, aT - 1.2, 5); coolers(m, e, n, 24, 32, aT - 1.2, 4)
  },
]

// ---- way/630932400 ----------------------------------------------------------------------------------------------------------------------------------------------------
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const B: P[] = [[-455.8, 1556], [-461.8, 1542.5], [-465.9, 1535.3], [-479.8, 1516.9], [-534.5, 1571.1], [-502.4, 1602.7]], bT = 63.6, bP = 67, bF = 2.2, pod = 27.6, b7 = down(57.2, 4.28, 7, 1.7), bPark = down(27.6, 3.4, 7, 1.3), b6 = down(25.2, 3.5, 6, 1)
/** Above the podium the block stops 5 m short of its north corner. */
const BU: P[] = [B[0], B[1], B[2], lerp(B[2], B[3], 0.78), lerp(B[4], B[5], 0.11), B[5]]
export const block400: Draw[] = [
  m => {
    on(m, B[0], B[1], L => { grid(m, 0, 11.9, 30, bP, [], [...b7, [59.6, 66]], grey(m), dark(m, 21)); paint.base(m); sheet(m, 0, 5.6, bF, 30); grid(m, 5.6, 11.9, bF, 30, [], bPark, grey(m), shade(m)); paint.grey(m); sheet(m, 11.9, L, bP - 2, bP); cleft(m, 11.9, 14, bF + 0.5, bP - 2, 0.9, grey(m)); if (near()) { paint.grey(m); ledge(m, 11.9, 14, bT - 1.4, bT + 0.06, -0.1, -0.9) } paint.grey(m); sheet(m, 14, L, bF, bP - 2) })
    on(m, B[1], B[2], () => pillar(m, 0, 2.6, bF, bP, 0.5))
    // podium: slits, the four upper bands white
    for (const [a, b, x0] of [[B[1], B[2], 2.6], [B[2], B[3], 0]] as const) on(m, a, b, L => { grid(m, x0, L, bF, pod, x0 ? [] : [[2.6, L - 0.4]], b6, base(m), shade(m)); if (!x0) { paint.white(m); for (let k = 1; k < 4; k++) ledge(m, 2.8, L - 0.4, b6[k][0] - 2.35, b6[k][0] - 0.1, 0.12, 0, true) } })
  },
  m => {
    // the open part: windows between piers, two high terraces with columns, full bands between them
    for (const [a, b, x0] of [[BU[1], BU[2], 2.6], [BU[2], BU[3], 0]] as const) on(m, a, b, L => {
      const Z = near() ? -3 : -0.3; paint.grey(m); for (const [y0, y1] of [[62, bT], [57, 60], [52.6, 55.6], [45, 47.8], [40.8, 43.6], [33.4, 36.4]] as const) ledge(m, x0, L, y0, y1, 0, Z); paint.white(m); ledge(m, x0, L, pod - 0.1, 31.4, -0.4, Z)
      paint.dark(m); sheet(m, x0, L, 47.8, 52.6, Z); sheet(m, x0, L, 36.4, 40.8, Z); slot(m, 25, 0.5); for (const [y0, y1] of [[60, 62], [55.6, 57], [43.6, 45], [31.4, 33.4]] as const) pane(m, x0, L, y0, y1, near() ? -0.5 : -0.3, 1.5, y0, 4.27)
      if (!near()) return; paint.grey(m); if (x0) m.quad([x0, pod, 0], [x0, pod, Z], [x0, bT, Z], [x0, bT, 0]); if (!x0) { pier(m, 6.5, 10.5, 47.8, bT, 0.1, -1); pier(m, L - 1.2, L, pod, bT, 0.1, -3) } for (const [y, h] of [[36.4, 4.4], [47.8, 4.8]]) for (const x of x0 ? [5.5] : [2.5, 13, 15.6]) m.box(x, y, -0.8, 0.9, h, 0.9, 'tb'); louvre(m, x0, L, bT + 3.6, 1.6, -2.2, bT - 1.2)
    })
    on(m, BU[3], BU[4], L => { grid(m, 0, L, pod, bT, [], b7, grey(m), dark(m, 27)); louvre(m, 0, L * 0.6, bT + 3.6, 1, -2, bT - 1.2) }) // guess: the wall
    on(m, B[3], B[4], L => grid(m, 0, L, bF, pod, [], b6, base(m), shade(m))); paint.roof(m); m.cap([BU[3], B[3], B[4], BU[4]], pod + 0.05)
  },
  // south-west: guess. South-east: white with two windows close together in every row, a dark terrace over a white-banded base, grey tiles beside the corner
  m => { on(m, BU[4], B[5], L => holes(m, 0, L, pod, bT, b7, 29)); on(m, B[4], B[5], L => grid(m, 0, L, bF, pod, [], b6, base(m), shade(m))); on(m, B[5], B[0], L => {
    const E = L - 9; holes(m, 0, E - 3, 31, bT, b7, 31, white(m), 4.4, 1.6); paint.white(m); pier(m, E - 3, E, 31, bT, 0.5, 0, true); paint.base(m); sheet(m, E, L, bF, bP); paint.dark(m); sheet(m, 0, E, 25.4, 31, near() ? -2.6 : 0); grid(m, 0, E, bF, 25.4, [], b6.slice(1), white(m), shade(m))
    if (near()) { paint.white(m); m.quad([0, 31, -2.6], [E, 31, -2.6], [E, 31, 0], [0, 31, 0]).quad([0, 25.4, 0], [E, 25.4, 0], [E, 25.4, -2.6], [0, 25.4, -2.6]); paint.base(m); m.quad([E, 25.4, 0], [E, 25.4, -2.6], [E, 31, -2.6], [E, 31, 0]); for (let x = 4; x < E; x += 8) m.box(x, 25.4, -0.8, 0.8, 5.6, 0.8, 'tb') } }) },
  m => {
    top(m, BU, bT, grey(m)); if (near()) { const e = inside(B[5], B[0], Math.hypot(B[0][0] - B[5][0], B[0][1] - B[5][1]) - 9, 0), Q = [B[0], B[1], inside(B[0], B[1], 14.7, 9), inside(B[0], B[1], 3, 9), e]; paint.roof(m); m.cap(Q, bP + 0.05); paint.grey(m); for (const i of [1, 2, 3]) on(m, Q[i], Q[i + 1], L => sheet(m, 0, L, bT - 1.2, bP)) }
    const [a, b] = [B[5], B[0]]; hut(m, a, b, 47, 25, bT - 1.2, 9, 8, 8.4, white(m)); hut(m, a, b, 30, 22, bT - 1.2, 14, 9, 5, white(m)); hut(m, a, b, 16, 34, bT - 1.2, 9, 7, 7.5, white(m)); coolers(m, a, b, 8, 9, bT - 1.2, 7); m.look({ col: 0x7fb4d6, rough: 0.6 }); on(m, a, b, () => m.box(52, bT - 1.2, -14, 3, 2.6, 2.4))
  },
]

// ---- way/630932398, the curved front: slatted roof edge, gold name band, five strips between grey piers, white panels in the base, dark glass with white blades ----
const CS: P = [-464, 1652.7], C1: P = [-448.5, 1638.5], CN: P = [-446.9, 1569.4], CW: P = [-499.2, 1615.7], ARC = 12
/** One smooth round front, as in the aerial; it keeps within 0.8 m of the mapped corners but for one of them (3 m, a kink of the map). */
const C: P[] = [CS, ...Array.from({ length: ARC + 1 }, (_, i): P => { const t = i / ARC; return [C1[0] + (CN[0] - C1[0]) * t + 28 * t * (1 - t), C1[1] + (CN[1] - C1[1]) * t] }), CW], cT = 51.5, cF = 1.4, LOW = 22.7
const COLS: Span[] = [[26, 30], [36.6, 46.4], [54, 60.2], [66.8, 72.9], [79.4, 85.3]], SLITS = down(18.9, 3.4, 5, 0.9), BLADES = [48.6, 44.4, 40.2, 35.7, 31.3, 27.2]
/** Draws from s0 to s1, metres along the round front from its south end. */
const curve = (m: Mesher, s0: number, s1: number, f: (x0: number, x1: number, s: number, L: number) => void) => { let s = 0; for (let i = 0, j = 1; i <= ARC; i = j) { j = i && !near() ? i + 3 : i + 1; const L = Math.hypot(C[j][0] - C[i][0], C[j][1] - C[i][1]), a = Math.max(0, s0 - s), b = Math.min(L, s1 - s), at = s; if (b - a > 0.05) on(m, C[i], C[j], () => f(a, b, at, L)); s += L } }
/** World place s metres along the front, z in front of it. */
const place = (at: number, z: number): P => { let s = 0; for (let i = 0; i <= ARC; i++) { const a = C[i], b = C[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (at <= s + L) { const t = (at - s) / L; return [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * z, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * z] } s += L } return CN }
const cols = (s: number, k = 0): Span[] => COLS.slice(k).map(([a, b]) => [a - s, b - s])
export const block398: Draw[] = [
  m => {
    curve(m, 21.1, 93, (a, b, s) => { grid(m, a, b, 46.6, cT, cols(s), [[46.7, 48.5]], grey(m), dark(m, 41)); paint.white(m); for (const [x, y] of cols(s)) if (Math.min(y, b) - Math.max(x, a) > 0.2) ledge(m, Math.max(x, a), Math.min(y, b), 48.5, 51, 0.06, 0) })
    curve(m, 35.3, 83.8, (a, b) => grid(m, a, b, LOW, 46.6, [], down(41.9, 4.05, 5, 1.6), grey(m), dark(m, 43))); curve(m, 83.8, 93, (a, b) => { paint.grey(m); sheet(m, a, b, cF, 46.6) })
    curve(m, 45, 83.8, (a, b) => { paint.sign(m); ledge(m, a, b, 43, 45.4, 0.25, 0) }); if (near()) { paint.letter(m); const p = place(46, 0.33), q = place(57.2, 0.33); on(m, p, q, L => serif(m, 'WELLS FARGO', L / 2, 43.55, 0.32, 1.2)) }
  },
  m => {
    curve(m, 35.3, 83.8, (a, b, s) => { grid(m, a, b, cF, LOW, cols(s, 1), SLITS, base(m), shade(m)); if (!near()) return; paint.white(m); for (const [x, y] of cols(s, 1)) { const p = Math.max(x, a), q = Math.min(y, b); if (q - p > 0.2) for (let k = 0; k < 5; k++) ledge(m, p, q, SLITS[k][1] + 0.08, k ? SLITS[k - 1][0] - 0.08 : 21.4, 0.08, 0) } })
    curve(m, 21.1, 35.3, (a, b) => { slot(m, 45, 0.45); pane(m, a, b, LOW, 46.6, 0, 1.5, LOW, 4.05); paint.white(m); for (const y of BLADES.slice(1)) ledge(m, a, b, y - 0.18, y + 0.18, 0.95, 0); paint.base(m); sheet(m, a, b, cF, LOW) })
    curve(m, 0, 21.1, (a, b, s) => { slot(m, 47, 0.45); pane(m, a, b, LOW, cT, 0, 1.5, LOW, 4.05); paint.white(m); for (const y of BLADES) { ledge(m, a, b, y - 0.18, y + 0.18, 0.95, 0); const p = Math.max(a, 8.4 - s), q = Math.min(b, 20 - s); if (near() && q - p > 0.3) ledge(m, p, q, y - 1.5, y - 0.18, 0.7, 0, true) } ledge(m, a, b, cT - 0.9, cT, 0.2, 0); paint.base(m); sheet(m, a, b, cF, LOW) })
    on(m, C[0], C[1], L => { paint.base(m); m.box(L / 2 - 1, cF, 2, L + 2, 20 - cF, 4, 'b'); if (near()) { paint.dark(m); sheet(m, 1, L - 1, 16.4, 17.3, 4.02) } })
  },
  // north-west end: white and blank, a dark slot beside the round side. South-west: guess
  m => { on(m, CN, CW, L => { paint.white(m); sheet(m, 0, 0.8, cF, cT); sheet(m, 2.6, L, cF, cT); sheet(m, 0.8, 2.6, cF, 5); sheet(m, 0.8, 2.6, cT - 3, cT); cleft(m, 0.8, 2.6, 5, cT - 3, 0.7, white(m)) }); on(m, CW, CS, L => { holes(m, 0, L, LOW, cT, down(45, 4.05, 6, 1.6), 47); grid(m, 0, L, cF, LOW, [], SLITS, base(m), shade(m)) }) },
  m => {
    top(m, C, cT, white(m), 2); curve(m, 21.1, 93, (a, b) => louvre(m, a, b, 53.6, 1.3, -2.8, cT - 2)); const [n, w] = [CN, CW]; hut(m, n, w, 40.6, 33, cT - 2, 14, 11, 6.6, white(m)); hut(m, n, w, 48, 18, cT - 2, 9, 8, 8.5, white(m)); hut(m, n, w, 51.4, 32, cT - 2, 7, 14, 4.4, white(m)); coolers(m, n, w, 30, 14, cT - 2, 3)
    if (near()) for (let i = 0; i < 5; i++) { const p = lerp([-450, 1612], [-455.5, 1587], i / 4); m.push().move(p[0], cT - 1.6, p[1]).turn(330); for (const x of [-1.6, 1.6]) { m.look({ col: 0x26323f, rough: 0.25, metal: 0.3, age: 0.2 }); m.quad([x - 1.5, 0.3, 1.3], [x + 1.5, 0.3, 1.3], [x + 1.5, 2.6, -1.3], [x - 1.5, 2.6, -1.3]); paint.metal(m); m.quad([x + 1.5, 0.28, 1.3], [x - 1.5, 0.28, 1.3], [x - 1.5, 2.58, -1.3], [x + 1.5, 2.58, -1.3]); m.box(x, -0.4, -1, 0.12, 2.7, 0.12, 'tb') } m.pop() }
  },
]

// ---- Block 5, S&P Global's block and the one behind: three rows of white panels between grey piers, strips below, white panels again in the base, a pillar -----------
interface Block { r: readonly P[]; y0: number; yT: number; /** centre of the first row, strips under the three rows */ row: number; n: number; seed: number }
const panels = (m: Mesher, k: Block, a: number, b: number, c: readonly Span[], low = true) => {
  const up = down(k.row, 4.27, 3, 1.9), str = down(k.row - 12.81, 4.27, k.n, 1.7), y3 = up[2][0] - 0.7, yB = str[k.n - 1][0] - 1.6, slit = down(yB - 2.2, 3.55, Math.max(1, Math.floor((yB - k.y0 - 3) / 3.55)), near() ? 1.5 : 1)
  grid(m, a, b, y3, k.yT, c, up, white(m), dark(m, k.seed)); grid(m, a, b, yB, y3, [], str, grey(m), dark(m, k.seed + 2)); if (low) grid(m, a, b, k.y0, yB, near() ? c : [], slit, white(m), shade(m))
  let x = a; if (near()) { paint.grey(m); for (const [p, q] of [...c, [b, b] as const]) { if (p - x > 0.9) { pier(m, x, p, y3, k.yT, 0.14, 0); if (low) pier(m, x, p, k.y0, yB, 0.14, 0) } x = q } }
}
/** The same columns over a wall whose picture is missing: guess. */
const same = (L: number): Span[] => every(0, L, 9, 5.4)
const five: Block = { r: [[-534.5, 1623.4], [-583.2, 1569.4], [-625.1, 1617.2], [-581.9, 1666.5]], y0: 6.3, yT: 90.3, row: 87.1, n: 10, seed: 51 }
export const block5: Draw[] = [
  m => on(m, five.r[0], five.r[1], L => { panels(m, five, 0, 29.7, [[0, 4], [8, 13], [17.5, 22], [26.4, 29]]); panels(m, five, 39.9, L, [[40.3, 46.1], [50.3, 54.9], [58.7, 63.9], [67.6, L]]); pillar(m, 29.7, 39.9, five.y0, 94.4, 0.7, -9) }),
  m => { for (const i of [1, 2]) on(m, five.r[i], five.r[i + 1], L => panels(m, five, 0, L, same(L))) }, // guess
  // south-east: white, a fine row of small panes on every floor
  m => on(m, five.r[3], five.r[0], L => { grid(m, 0, L, 26, five.yT, near() ? every(0, L, 2.9, 2.3) : [], down(87.2, 4.05, 15, 1.15), white(m), dark(m, 55), 0.75); grid(m, 0, L, five.y0, 26, near() ? same(L) : [], down(23.4, 3.55, 5, 1.2), white(m), shade(m)) }),
  m => { top(m, five.r, five.yT, white(m)); const [e, n] = five.r, y = five.yT - 1.2; hut(m, e, n, 66, 44, y, 9, 13, 7, white(m)); hut(m, e, n, 62, 24, y, 8, 9, 5, white(m)); hut(m, e, n, 8, 12, y, 9, 8, 6.4, white(m)); hut(m, e, n, 7, 48, y, 9, 8, 6.4, white(m)); hut(m, e, n, 26, 42, y, 12, 9, 4.6, white(m)); coolers(m, e, n, 12, 30, y, 3)
    if (near()) on(m, e, n, () => { m.look({ col: 0x4f94c4, rough: 0.5, age: 0.3 }); m.box(24, y, -19, 5, 3, 4); m.look({ col: 0x232c38, rough: 0.3, metal: 0.3, age: 0.2 }); for (let i = 0; i < 9; i++) for (const z of [-26, -50]) m.quad([32 + i * 3, y + 0.4, z], [34.6 + i * 3, y + 0.4, z], [34.6 + i * 3, y + 1.6, z - 9], [32 + i * 3, y + 1.6, z - 9]) }) },
]
const sp: Block = { r: [[-476.7, 1690.4], [-524.3, 1637.6], [-607.6, 1720.6], [-558.5, 1762.8]], y0: 2.2, yT: 73.9, row: 70.9, n: 7, seed: 61 }
export const block715: Draw[] = [
  m => on(m, sp.r[0], sp.r[1], L => {
    panels(m, sp, 0, 29.8, [[0, 5.6], [11, 16.4], [20.6, 25.4]]); panels(m, sp, 49.5, L, [[49.9, 54.6], [58.2, 63.2], [68, L]]); pillar(m, 41.5, 49.5, sp.y0, 77, 0.7, -6)
    // recess with a balcony on every floor
    const Z = near() ? -4 : -0.3; slot(m, 63, 0.4); pane(m, 29.8, 41.5, sp.y0, 69.5, Z, 1.5, sp.y0, 4.27); paint.white(m); ledge(m, 29.8, 41.5, 69.5, sp.yT, -0.02, Z); if (near()) { paint.grey(m); m.quad([29.8, sp.y0, 0], [29.8, sp.y0, Z], [29.8, 69.5, Z], [29.8, 69.5, 0]) }
    paint.white(m); for (let k = 0; k < 14; k++) ledge(m, 30.4, 41.5, 64.2 - k * 4.27, 65.9 - k * 4.27, k % 3 ? -1.4 : -0.5, Z)
  }),
  // south-east: the panels left and right of a dark glass core between two fins
  m => on(m, sp.r[3], sp.r[0], L => { panels(m, sp, 0, 45, [[2.5, 8], [12, 17], [22, 27], [32, 37]]); panels(m, sp, 79, L, [[82, 87], [91, 96], [102.5, L]]); pillar(m, 45, 49, sp.y0, 76, 0.6, -3); pillar(m, 75.5, 79, sp.y0, 76, 0.6, -3); m.glass(0x232d35, 0.6, 0.4, 65, { joints: 2, spandrel: 0.1 }); pane(m, 49, 75.5, sp.y0, 71.5, near() ? -1.2 : 0, 1.5, sp.y0, 4.27); paint.grey(m); ledge(m, 49, 75.5, 71.5, sp.yT, 0, -1.2) }),
  m => { for (const i of [1, 2]) on(m, sp.r[i], sp.r[i + 1], L => panels(m, sp, 0, L, same(L))) }, // guess
  m => { top(m, sp.r, sp.yT, white(m)); const [e, n] = sp.r, y = sp.yT - 1.2; hut(m, e, n, 27, 56, y, 14, 12, 5.4, white(m)); hut(m, e, n, 24, 38, y, 7, 9, 5.8, white(m)); hut(m, e, n, 20, 86, y, 12, 9, 6, white(m)); hut(m, e, n, 6, 98, y, 9, 8, 5, white(m)); hut(m, e, n, 52, 80, y, 18, 12, 4.6, white(m)); coolers(m, e, n, 44, 28, y, 5); coolers(m, e, n, 44, 44, y, 4)
    if (near()) on(m, e, n, () => { m.look({ col: 0x232c38, rough: 0.3, metal: 0.3, age: 0.2 }); for (let i = 0; i < 5; i++) m.quad([4 + i * 3, y + 0.4, -6], [6.6 + i * 3, y + 0.4, -6], [6.6 + i * 3, y + 1.5, -15], [4 + i * 3, y + 1.5, -15]) }) },
]
/** Only the roof and the head of one wall show between the other two: the walls are a guess, the same panels. */
const back: Block = { r: [[-583.4, 1681.3], [-631, 1629.1], [-677.9, 1676], [-623.3, 1719.6]], y0: 8.6, yT: 75.6, row: 72.6, n: 7, seed: 71 }
export const block630: Draw[] = [...back.r.map((a, i): Draw => m => { const b = back.r[(i + 1) % 4]; on(m, a, b, L => { panels(m, back, 0, L * 0.4, every(0, L * 0.4, 8.6, 5)); panels(m, back, L * 0.4 + 7, L, every(L * 0.4 + 7, L, 8.6, 5)); pillar(m, L * 0.4, L * 0.4 + 7, back.y0, 78.6, 0.7, -6) }) }),
  m => { top(m, back.r, back.yT, white(m)); const [e, n] = back.r, y = back.yT - 1.2; hut(m, e, n, 22, 20, y, 15, 11, 5.5, grey(m)); hut(m, e, n, 46, 34, y, 13, 9, 4.6, white(m)); coolers(m, e, n, 34, 14, y, 5) }]
export const RINGS4 = [A, B, C, five.r, sp.r, back.r] as const
