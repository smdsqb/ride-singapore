import { ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { PANE } from '../../core/glass'
import { beam, cheek, type Draw, foot, type Hole, lowest, on, Path, pierce, shelf, slope, type UV, VEGA, wall } from './frame'
import { C, chiller, garage, paint, rail, room, sheet, sign, tank, vines } from './looks'
/**
 * Vega Block of International Tech Park Hyderabad: six parking levels and seven office floors, mirrored about a round stair tower on the W front.
 * Levels solved from the pictures (dossier section 5): parking decks 2.9 m apart from 27.6, office floors 3.97 m apart from 45.05, roof 72.9, tip of the parapet 76.7.
 */
export const V = new Path(VEGA, true), sB = V.S[1], sK = V.S[2], sD = V.S[3], sG = V.S[11], sH = V.S[12], sA = V.L
export const DECK = 27.6, DH = 2.9, F0 = 45.05, FH = 3.97, ROOF = 72.9
const sill = (k: number) => F0 + 0.95 + k * FH, head = (k: number) => sill(k) + 1.65, slot = (k: number) => DECK + 1 + k * DH, GT = 70.6, G0 = 65.85, office: UV = { bay: 1.5, fh: FH, y: F0 }
const E = (s: number) => sD + s
/** Upper edge of the parapet: it rises to a point at the tip and at the NE corner. */
export const crest = (s: number) => {
  if (s > sK && s <= sD) return 73.9 + 2.8 * ((s - sK) / (sD - sK)) ** 1.3; if (s > sD && s < E(26)) return 73.7 + 3 * (1 - (s - sD) / 26) ** 1.5
  if (s > sG - 22 && s <= sG) return 74 + 4 * ((s - sG + 22) / 22) ** 1.5; if (s > sG && s < sG + 9) return 74 + 4 * (1 - (s - sG) / 9); return 74.1
}
const crown = (m: Mesher, near: boolean, s0: number, s1: number, lo: number, col: number = C.white) => {
  m.look(paint(near, col)); slope(m, V, s0, s1, () => lo, crest, 0, near ? 4 : 1); if (!near) return
  m.look(paint(near, 0xb9bec3, { age: 0.6 })); shelf(m, V, s0, s1, crest, 0, -0.35); const c = V.cuts(s0, s1); for (let i = 0; i + 1 < c.length; i++) { const a = V.at(c[i], -0.35), b = V.at(c[i + 1], -0.35); m.quad([b[0], ROOF, b[1]], [a[0], ROOF, a[1]], [a[0], crest(c[i] + 0.01), a[1]], [b[0], crest(c[i + 1] - 0.01), b[1]]) }
}
/** Bands and ribbon windows of the office floors k0..k1 between two heights. `cut`: near the tip the glass reaches higher, step by step. */
function ribbons(m: Mesher, near: boolean, s0: number, s1: number, lo: number, hi: number, k0: number, k1: number, seed: number, d = 0.35, col: number = C.white, cut?: (k: number) => number) {
  const z = near ? -d : -0.02; for (let k = k0; k <= k1; k++) if (near || k % 1 === 0) sheet(m, V, s0, s1, sill(k), head(k) + (cut ? 0.5 : 0), z, office, { pane: PANE.ribbon, lit: 0.45, seed: seed + k, joints: near ? 2 : 0 })
  m.look(paint(near, col)); for (let k = k0; k <= k1 + 1; k++) { const a = k === k0 ? lo : head(k - 1), b = k > k1 ? hi : sill(k), q = cut && k > k0 ? cut(k - 1) : 0; if (q) { wall(m, V, s0, q, a + 0.5, b); wall(m, V, q, s1, a, b); if (near) { cheek(m, V, q, a, a + 0.5, 0, -d, false); shelf(m, V, s0, q, a + 0.5, 0, -d, false); shelf(m, V, q, s1, a, 0, -d, false) } } else { wall(m, V, s0, s1, a, b); if (near && k > k0) shelf(m, V, s0, s1, a, 0, -d, false) } if (near && k <= k1 && k < 1) shelf(m, V, s0, s1, b, 0, -d) }
}
/** Pale painted stripes that go on where the windows stop. */
const stripes = (m: Mesher, near: boolean, s0: number, s1: number, k0 = 0, k1 = 6) => { m.look(paint(near, C.stripe, { age: 0.25 })); for (let k = k0; k <= k1; k++) wall(m, V, s0, s1, sill(k), head(k) - 0.1, 0.02) }
/** The tall glass of the two upper floors and the ribbons below it, round the kink K (or H). */
const glassBox = (m: Mesher, near: boolean, s0: number, s1: number, seed: number) => {
  ribbons(m, near, s0, s1, F0, G0, 0, 4, seed); const z = near ? -0.35 : -0.02; sheet(m, V, s0, s1, G0, GT, z, { ...office, y: F0 }, { pane: PANE.nearBlack, lit: 0.45, seed: seed + 9, joints: near ? 2 : 0, spandrel: 0.2 }); if (near) { m.look(paint(near)); shelf(m, V, s0, s1, GT, 0, -0.35, false); cheek(m, V, s0, F0, GT, 0, -0.35, true); cheek(m, V, s1, F0, GT, 0, -0.35, false) }
}
/** Curtain wall from the soil to the crown, round the tip and round the NE corner. */
const strip = (m: Mesher, near: boolean, s0: number, s1: number, g: number, seed: number) => {
  sheet(m, V, s0, s1, g - 1, GT - 0.2, near ? -0.12 : 0, { bay: 1.2, o: s0, fh: FH, y: F0 }, { pane: PANE.darkGreen, lit: 0.35, seed, joints: near ? 2 : 0, spandrel: 0.3 }); if (!near) return
  m.look({ col: 0x3c5557, rough: 0.5, metal: 0.4, age: 0.2 }); for (let y = 29; y < GT - 1; y += FH / 2) wall(m, V, s0, s1, y - 0.04, y + 0.04, -0.07); m.look(paint(near)); shelf(m, V, s0, s1, GT - 0.2, 0, -0.12, false)
}
const rows = (k0: number, k1: number, up = 1.45): [number, number][] => Array.from({ length: k1 - k0 + 1 }, (_, i) => [slot(k0 + i), slot(k0 + i) + up])
/** Field of open parking slots: wall round the openings in the plane z, car park behind. */
function slots(m: Mesher, near: boolean, s0: number, s1: number, lo: number, hi: number, bays: readonly (readonly [number, number])[], r: readonly [number, number][], z = 0, col: number = C.white, extra: readonly Hole[] = [], only0?: readonly (readonly [number, number])[]) {
  if (!near) { m.look(paint(near, col)); wall(m, V, s0, s1, lo, hi, z); m.look({ col: C.hole, rough: 0.95 }); for (const [a, b] of r) wall(m, V, bays[0][0], bays[bays.length - 1][1], a, b, z + 0.03); return }
  const h: Hole[] = r.flatMap(([a, b], k) => (k === 0 && only0 ? only0 : bays).map(([c, d]) => [c, d, a, b] as const)); m.look(paint(near, col)); pierce(m, V, s0, s1, lo, hi, [...h, ...extra], 0.24, z)
}
export const vega: readonly (readonly [string, Draw])[] = [
  ['S walls', (m, ctx, near) => {
    // B to K: blank wall with painted stripes, pier, glass box that runs round the kink; K to D: pier, glass strip round the tip.
    m.look(paint(near, C.field)); wall(m, V, sB, sB + 13.4, F0, 72.6); stripes(m, near, sB, sB + 13.2); m.look(paint(near)); wall(m, V, sB + 13.4, sB + 17, F0, 72.6); crown(m, near, sB, sB + 17, 72.6)
    glassBox(m, near, sB + 17, sK + 12.75, 20); crown(m, near, sB + 17, sD, GT); m.look(paint(near)); const g = lowest(ctx.ground.base.bind(ctx.ground), V, sK + 12.7, sD); wall(m, V, sK + 12.75, sK + 15, g - 1, GT); wall(m, V, sK + 15, sD, GT - 0.2, GT)
    strip(m, near, sK + 15, E(4.6), g, 31); if (near) { m.look(paint(near)); cheek(m, V, sK + 15, g - 1, GT - 0.2, 0, -0.12, true) }
  }],
  ['S decks', (m, ctx, near) => {
    const G = ctx.ground.base.bind(ctx.ground), g = lowest(G, V, sB, sK) - 1, g2 = lowest(G, V, sK, sK + 13) - 1, a: [number, number][] = [[sB + 1.2, sB + 13.4], [sB + 14.4, sB + 28.2]], b: [number, number][] = [[sK + 1.2, sK + 12.6]], mouth: Hole = [sB + 0.7, sB + 9.4, g, 31.1]
    slots(m, near, sB, sK, g, F0, a, rows(0, 5), 0, C.white, [mouth], a.slice(1)); slots(m, near, sK, sK + 12.75, g2, F0, b, rows(0, 5)); if (!near) { m.look({ col: C.hole, rough: 0.95 }); wall(m, V, mouth[0], mouth[1], g, 31.1, 0.03); return }
    garage(m, V, sB + 1.2, sB + 28.2, rows(1, 5), 5, 1); garage(m, V, sB + 14.4, sB + 28.2, rows(0, 0), 5, 2); garage(m, V, sK + 1.2, sK + 12.6, rows(0, 5), 5, 3)
    // Way in under the corner: red-brown soffit and a dark throat.
    m.look(paint(near, 0x8f8a86, { age: 0.6 })); cheek(m, V, sB + 0.7, g, 31.1, -0.24, -6, true); cheek(m, V, sB + 9.4, g, 31.1, -0.24, -6, false); shelf(m, V, sB + 0.7, sB + 9.4, 31.05, -0.24, -6, false); m.look({ col: 0x232322, rough: 0.95, glow: 0.03 }); wall(m, V, sB + 0.7, sB + 9.4, g, 31.1, -6); m.look({ col: 0xfff2dc, glow: 0.9 }); shelf(m, V, sB + 4.2, sB + 5.8, 31, -2.6, -2.8, false)
    m.look(paint(near)); foot(m, V, G, sB + 9.6, sK + 12.7, 0.5, 0.06)
  }],
  ['S creepers', (m, _c, near) => {
    if (!near) { m.look({ col: 0x6b7a3a, rough: 1 }); wall(m, V, sB + 14, sB + 28, 33, 43, 0.05); wall(m, V, sK + 1.5, sK + 10, 31, 41, 0.05); return }
    for (let k = 0; k <= 5; k++) { const y = slot(k) - 0.05; vines(m, V, sB + 1.5, sB + 14, y, k > 3 ? 24 : 9, k > 3 ? 1.7 : 0.8, 3 + k); vines(m, V, sB + 14.5, sB + 28, y, 40, 2.4, 11 + k); if (k) vines(m, V, sK + 1.2, sK + 12.4, y, 38, k === 5 ? 1.1 : 2.3, 23 + k) }
  }],
  ['E bands', (m, _c, near) => { ribbons(m, near, E(4.6), sG - 3.2, F0 - 0.1, G0 + 0.45, 0, 4, 50, 0.4, C.shade, k => E([20, 17.5, 14.5, 12, 9.5][k])); if (near) { m.look(paint(near, C.shade)); cheek(m, V, E(4.6), F0, G0, 0, -0.4, false); cheek(m, V, sG - 3.2, F0, G0, 0, -0.4, true) } }],
  ['E top', (m, _c, near) => {
    const a = E(25.5), b = E(82.3), p0 = E(49), p1 = E(60.6), y = G0 + 0.45, uv = { ...office, fh: FH, y: F0 }, dark = { pane: PANE.nearBlack, lit: 0.5, joints: near ? 2 : 0, spandrel: 0.2 }
    // Two glass floors under the crown at both ends, between them open terraces under a white slatted roof, and a glass box that comes forward.
    for (const [s0, s1, q] of [[E(4.6), a, 61], [b, sG - 3.2, 62]] as const) { sheet(m, V, s0, s1, y, GT, near ? -0.35 : 0, uv, { ...dark, seed: q }); crown(m, near, s0, s1, GT, C.white); if (near) { m.look(paint(near)); shelf(m, V, s0, s1, GT, 0, -0.35, false); shelf(m, V, s0, s1, y, 0, -0.4) } }
    crown(m, near, sD, E(4.6), GT - 0.2); crown(m, near, sG - 3.2, sG, GT - 0.2); sheet(m, V, a, b, y, ROOF, near ? -4.5 : -0.05, uv, { ...dark, seed: 63 }); sheet(m, V, p0, p1, y, GT, near ? -0.2 : 0, uv, { ...dark, seed: 64 }); m.look(paint(near, C.shade)); wall(m, V, p0, p1, GT, 74, 0)
    if (!near) return
    m.look({ tex: TEX.plywood, col: 0x7d6a5c, rough: 0.9, age: 0.7 }); shelf(m, V, a, p0, y + 0.02, 0, -4.5); shelf(m, V, p1, b, y + 0.02, 0, -4.5); m.look({ col: 0x4e423a, rough: 0.95 }); for (const [s0, s1] of [[a, p0], [p1, b]] as const) for (let s = s0 + 0.8; s < s1 - 0.4; s += 1.15) shelf(m, V, s, s + 0.14, y + 0.035, -0.5, -4.2)
    m.glass(...PANE.nearBlack, 0.4, 65, { rooms: ROOMS.office, joints: 2 }); cheek(m, V, a, y, GT, 0, -4.5, true); cheek(m, V, b, y, GT, 0, -4.5, false); cheek(m, V, p0, y, GT, -0.1, -4.5, false); cheek(m, V, p1, y, GT, -0.1, -4.5, true)
    m.look(paint(near, C.shade)); cheek(m, V, a, GT, 73.7, 0, -4.5, true); cheek(m, V, b, GT, 74.1, 0, -4.5, false); cheek(m, V, p0, GT, 74, 0, -4.5, false); cheek(m, V, p1, GT, 74, 0, -4.5, true); shelf(m, V, p0, p1, 74, 0, -4.5); shelf(m, V, a, b, ROOF + 0.05, -4.4, -5, true); wall(m, V, a, b, ROOF - 0.5, ROOF + 0.35, -4.4); rail(m, V, a, p0, y, -0.25, 1); rail(m, V, p1, b, y, -0.25, 1)
  }],
  ['pergola', (m, _c, near) => {
    const a = E(24.2), b = E(80.5), y = 75.6; m.look(paint(near, 0xe6e8e9, { age: 0.3 })); if (!near) { shelf(m, V, a, b, y, 0.3, -6.6); return }
    beam(m, V, a, b, y - 0.45, y, 0, 0.35, '', true); beam(m, V, a, b, y - 0.35, y, -6.9, -6.6, '', true); beam(m, V, a, b, y - 0.3, y - 0.05, -3.5, -3.25, 'b', true); shelf(m, V, a, b, y + 0.01, -4.9, -6.6)
    for (let s = a + 0.5, i = 0; s < b - 0.3; s += 1.02, i++) { shelf(m, V, s, s + 0.5, y, 0, -4.9); if (i % 2) continue; cheek(m, V, s, y - 0.28, y, 0, -4.9, false); cheek(m, V, s + 0.5, y - 0.28, y, 0, -4.9, true) }
    for (const s of [a + 0.3, E(37), E(49), E(60.6), E(71), b - 0.3]) for (const z of [-0.3, -6.7]) { const p = V.at(s, z); m.box(p[0], z < -1 ? ROOF : G0 + 0.4, p[1], 0.3, y - 0.3 - (z < -1 ? ROOF : G0 + 0.4), 0.3, 'tb') }
  }],
  ['E decks S', (m, ctx, near) => {
    const G = ctx.ground.base.bind(ctx.ground), W = C.shade, P = 0.45, r = rows(0, 5), y1 = F0 - 0.1; const g = lowest(G, V, E(4.6), E(50)) - 1
    // Framed panel of six long slots by the tip, hung a metre clear of the soil; then a sunk field with a pier in it and a drive below; blank wall.
    slots(m, near, E(4.7), E(25.5), 26.3, y1, [[E(5.4), E(24.7)]], r, near ? P : 0.1, C.white); m.look(paint(near, W)); wall(m, V, E(4.6), E(25.5), g, 26.4, -0.3); if (near) { m.look(paint(near)); shelf(m, V, E(4.7), E(25.5), y1, P, 0); shelf(m, V, E(4.7), E(25.5), 26.3, P, -0.3, false); cheek(m, V, E(4.7), 26.3, y1, P, 0, false); cheek(m, V, E(25.5), 26.3, y1, P, -1.2, true); garage(m, V, E(5.4), E(24.7), r, 5, 7, P - 0.24) }
    m.look(paint(near, W)); wall(m, V, E(25.5), E(27.5), g, y1); slots(m, near, E(27.5), E(45.5), near ? 27.4 : g, y1, [[E(28.2), E(35.6)], [E(36.8), E(45)]], rows(1, 5), near ? -1.1 : 0, 0xa3abb3); m.look(paint(near, W)); wall(m, V, E(45.5), E(50), g, y1); if (!near) return
    cheek(m, V, E(27.5), g, y1, 0, -1.1, true); cheek(m, V, E(45.5), g, y1, 0, -1.1, false); shelf(m, V, E(27.5), E(45.5), y1, 0, -1.1, false); garage(m, V, E(28.2), E(45), rows(1, 5), 5.5, 8, -1.34)
    m.look({ col: 0x222322, rough: 0.95, glow: 0.03 }); wall(m, V, E(27.5), E(45.5), g, 27.4, -6); m.look({ tex: TEX.concrete, col: 0x716e69, rough: 0.9, glow: 0.05 }); shelf(m, V, E(27.5), E(45.5), 27.4, -1.1, -6, false); cheek(m, V, E(27.5), g, 27.4, -1.1, -6, true); cheek(m, V, E(45.5), g, 27.4, -1.1, -6, false); for (const s of [33.4, 39.6]) { const p = V.at(E(s), -1.6); m.box(p[0], g, p[1], 0.7, 27.4 - g, 0.7, 'tb') } m.look({ col: 0xf6f3e2, glow: 0.9 }); for (const s of [30.5, 36.5, 42.5]) shelf(m, V, E(s), E(s + 1.2), 27.36, -3, -3.15, false)
    m.look(paint(near, W)); foot(m, V, G, E(45.5), E(50), 0.4, 0.05)
  }],
  ['E decks N', (m, ctx, near) => {
    const G = ctx.ground.base.bind(ctx.ground), W = C.shade, g = lowest(G, V, E(50), sG) - 1, y1 = F0 - 0.1, n0 = E(84), n1 = sG - 3.3
    slots(m, near, E(50), E(61), g, y1, [[E(50.6), E(60.7)]], rows(1, 5), 0, W); m.look(paint(near, W)); wall(m, V, E(61), E(68), g, y1); slots(m, near, E(68), E(82), near ? 27.4 : g, y1, [[E(68.5), E(74.4)], [E(75.6), E(81.6)]], rows(1, 5), near ? -1.1 : 0, 0xa3abb3); m.look(paint(near, W)); wall(m, V, E(82), n0, g, y1)
    slots(m, near, n0, n1, 24, y1, [[n0 + 0.7, n1 - 0.7]], rows(0, 5), near ? 0.4 : 0.1); m.look(paint(near, W)); wall(m, V, n0, n1, g, 24.1, -0.3); strip(m, near, sG - 3.2, sG + 7.4, g + 0.8, 71); if (!near) return
    garage(m, V, E(50.6), E(60.7), rows(1, 5), 5, 12); garage(m, V, E(68.5), E(81.6), rows(1, 5), 5.5, 13, -1.34); garage(m, V, n0 + 0.7, n1 - 0.7, rows(0, 5), 5, 14, 0.16)
    m.look(paint(near, W)); cheek(m, V, E(68), g, y1, 0, -1.1, true); cheek(m, V, E(82), g, y1, 0, -1.1, false); shelf(m, V, E(68), E(82), y1, 0, -1.1, false); m.look({ col: 0x222322, rough: 0.95, glow: 0.03 }); wall(m, V, E(68), E(82), g, 27.4, -6); m.look({ tex: TEX.concrete, col: 0x716e69, rough: 0.9, glow: 0.05 }); shelf(m, V, E(68), E(82), 27.4, -1.1, -6, false); cheek(m, V, E(68), g, 27.4, -1.1, -6, true); cheek(m, V, E(82), g, 27.4, -1.1, -6, false); m.look({ col: 0xf6f3e2, glow: 0.9 }); for (const s of [70, 75, 80]) shelf(m, V, E(s), E(s + 1.2), 27.36, -3, -3.15, false)
    m.look(paint(near)); shelf(m, V, n0, n1, y1, 0.4, 0); shelf(m, V, n0, n1, 24, 0.4, -0.3, false); cheek(m, V, n0, 24, y1, 0.4, 0, false); cheek(m, V, n1, 24, y1, 0.4, 0, true); m.look(paint(near, W)); foot(m, V, G, E(50), E(68), 0.4, 0.05)
  }],
  ['N walls', (m, ctx, near) => {
    // guess: the NW wall H to A. An old photo shows its far end from the W: the S side in a mirror.
    const G = ctx.ground.base.bind(ctx.ground), g = lowest(G, V, sG, sA - 0.1) - 1; m.look(paint(near)); wall(m, V, sG + 7.4, sG + 10.4, g, GT); crown(m, near, sG, sG + 10.4, GT - 0.2); glassBox(m, near, sG + 10.4, sH + 13.3, 80); crown(m, near, sG + 10.4, sH + 13.3, GT)
    m.look(paint(near)); wall(m, V, sH + 13.3, sH + 16.9, F0, 72.6); m.look(paint(near, C.field)); wall(m, V, sH + 16.9, sA, F0, 72.6); stripes(m, near, sH + 17.1, sA); crown(m, near, sH + 13.3, sA, 72.6)
    slots(m, near, sG + 10.4, sH, g, F0, [[sG + 11.6, sH - 0.6]], rows(0, 5)); slots(m, near, sH, sA, g, F0, [[sH + 2, sH + 15.8], [sH + 16.8, sA - 1.2]], rows(0, 5)); if (!near) { m.look({ col: 0x6b7a3a, rough: 1 }); wall(m, V, sG + 12, sH - 1, 30, 42, 0.05); return }
    garage(m, V, sG + 11.6, sH - 0.6, rows(0, 5), 5, 15); garage(m, V, sH + 2, sA - 1.2, rows(0, 5), 5, 16); for (let k = 0; k <= 5; k++) { vines(m, V, sG + 11.6, sH - 0.7, slot(k), 34, 2.4, 31 + k); vines(m, V, sH + 2, sH + 15.6, slot(k), 24, 1.5, 41 + k) } m.look(paint(near)); foot(m, V, G, sG + 7.4, sA, 0.5, 0.06)
  }],
  ['roof', (m, _c, near) => {
    const c = [0, sB, sK, sD, E(25.5)].map(s => V.at(s, -0.3)), d = V.cuts(E(25.5), E(82.3)).map(s => V.at(s, -4.5)), e = V.cuts(E(82.3), sG).map(s => V.at(s, -0.3)), h = V.at(sH, -0.3); m.look({ tex: near ? TEX.concrete : 0, col: 0x8f8b83, rough: 0.95, age: 0.8 }).cap([...c, ...d, ...e, h], ROOF)
    const F = V.face(20); room(m, near, 291.2, 336.4, F, 11, 13, ROOF, 4.8, 0xbcc5cc, 0x9d978c); room(m, near, 270.2, 331.6, F, 9.5, 12, ROOF, 4, 0xc6ccd1, 0xa7a196); room(m, near, 270.6, 328.4, F, 4.6, 5, ROOF + 4, 2.4, 0xd4d9dc, 0xc9c7c1); room(m, near, 276.4, 292.6, F, 6, 6.5, ROOF, 4, 0xc6ccd1, 0xc9c7c1); room(m, near, 306.4, 279.6, F, 8, 13.5, ROOF, 4.6, 0xdfe2e3, 0xe0e2e1)
    for (const [x, z] of [[300.6, 288.6], [306.8, 291.4], [302.2, 294.6]] as const) chiller(m, near, x, z, F + 90, 8.6, 2.5, ROOF + 0.4); if (!near) return; chiller(m, near, 316.2, 274.2, F, 5.5, 2.5, ROOF + 0.4)
    for (const [x, z] of [[266.2, 341.4], [268.6, 343.2]] as const) tank(m, x, z, ROOF, 1, 1.7, 0x3d5561)
    m.look({ col: 0x8c3a30, rough: 0.6, age: 0.4 }); for (const q of [0, 0.5]) { m.bar([298 + q, ROOF + 0.35, 360], [312 + q, ROOF + 0.35, 312], 0.07, 0.07, 4).bar([312 + q, ROOF + 0.35, 312], [317 + q, ROOF + 0.35, 292], 0.07, 0.07, 4) } m.look({ tex: TEX.galvanised, col: 0x9ba1a2, rough: 0.5, metal: 0.7 }).bar([276.5, ROOF + 0.5, 324], [283, ROOF + 0.5, 298], 0.35, 0.35, 4).bar([286, ROOF + 0.3, 350], [297, ROOF + 0.3, 354], 0.12, 0.12, 4)
    m.look({ col: 0x73767a, rough: 0.8 }); for (const [x, z] of [[287, 318], [292, 319.5], [297, 321]] as const) m.box(x, ROOF, z, 3.6, 0.5, 4.8)
  }],
  ['sign', (m, _c, near) => {
    // CapitaLand on the E side by the tip, dark letters with two small coloured strokes. The old photo has VEGA by the SW corner of the front. guess: it still hangs there after the repainting.
    on(m, V, E(5.4), () => { sign(m, near, 'CapitaLand', 0, 73.15, 0.02, 1.35, 0x22303c, 7.6, 0.25); m.look({ col: 0x2f8f57, rough: 0.5, glow: 0.2 }); m.quad([-2.6, 72.55, 0.05], [1.4, 72.75, 0.05], [1.6, 72.9, 0.05], [-2.6, 72.68, 0.05]); m.look({ col: 0xc63a36, rough: 0.5, glow: 0.2 }); m.quad([1.6, 72.77, 0.05], [3.2, 73, 0.05], [3.2, 73.12, 0.05], [1.6, 72.92, 0.05]) })
    on(m, V, sB - 4.4, () => sign(m, near, 'VEGA', 0, 72.35, 0.02, 1.25, 0x2f7a5c, 4.2, 0.3, 0.2))
  }],
]
