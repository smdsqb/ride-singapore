// Building 20: silver parking podium with proud piers and louvre strips, two thin glass floors, then two blue glass boxes with a recess of upright fins between them.
// measured: roof 80.0, crown 84.1 (ICESat-2, 12 Nov 2019). N front from the 2014 photo (CC BY-SA, Commons; looked at only), its camera solved on the seven piers.
// S side and E wall from the owner's aerial 07. W: photo 65773, partly under repair cloth in 2025 and 2026, built here as finished.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { curtain, face, on, plant, plinth, punched, ribbons, roof, shelf, sides, solar, spot, type P, type Side } from '../mindspace/kit'
import { B20, G, type Draw } from './site'
import { boxOn, plaster, railing, ventPanels, volume, type Look } from './own'
const POD = 50.6, LED = 58, TOP = 81.4, FH = 4.24, BLUE = 0x2a4c78, SIL = 0xc4c3cf, UP0 = 51.3, PK = 32.7, PH = 3.65 // office storeys from UP0 every FH, parking floors from PK every PH (counted: 7 and 5 rows on the S side)
const silver = (near: boolean, col = SIL): Look => ({ tex: near ? TEX.acp_panel : 0, col, rough: 0.45, metal: 0.25, age: 0.25 })
const set = (ctx: Ctx) => { const S = sides(B20), N = S[7]; return { g: G(ctx), S, N, low: Math.min(...B20.map(p => ctx.ground.base(p[0], p[1]))) - 1.5 } }
/** W box to 19.6 m from the W end of the N front, E box from 61.5 m, the recess between them 11 m deep over a roof terrace. measured: photo of 2014 solved on the piers (19.4 to 19.8, 60 to 62, 9.4 to 11.9), the owner's aerial 16 agrees (about 11) */
const WB = 19.6, EB = 61.5, BACK = -11, IN: [number, number] = [48.2, 28] // porch, metres from the W end
const podium: Draw = (m, ctx, near) => {
  const { N, g, low } = set(ctx), n = 6, w = N.L / n; on(m, N.A, N.B, l => {
    // Panels up to 46.4, a glass floor, a silver beam, a second glass floor under the parapet.
    const gy = (x: number) => { const p = spot(N.A, N.B, x, 1); return g(p[0], p[1]) }, d0 = l - IN[0], d1 = l - IN[1], pan = 46.4
    m.look(silver(near)); face(m, 0, l, low, pan); m.glass(BLUE, 0.45, 0.6, 251, { joints: 1, spandrel: 0.05 }); face(m, 0, l, pan, POD, near ? -0.6 : 0, 0, 0, Math.round(l / 1.5), 2); m.look(silver(near, 0xb2b4c2)); if (near) { m.box(l / 2, 48.4, 0, l, 0.8, 0.9, ''); m.box(l / 2, POD - 0.3, -0.1, l, 0.35, 1.2, '') } else face(m, 0, l, 48.4, 49.2, 0.02)
    for (let i = 0; i <= n; i++) { const x = Math.min(l - 0.9, Math.max(0.9, i * w)), y = gy(x) - 1, p: [number, number] = [x - 2.2, x + 0.95]; m.look(silver(near, 0xb9bac8)); if (!near) { continue } m.box(x, y, 0.55, 1.9, POD + 0.7 - y, 1.3, 'b'); m.box(x + 0.1, 41.6, 1.3, 0.3, POD + 1.6 - 41.6, 0.28, 'n'); for (const a of p) if (a > 0.3 && a + 1.25 < l) { const lo = a + 1.25 > d0 && a < d1 ? gy((d0 + d1) / 2) + 6.6 : gy(a) + 0.6; m.look({ col: 0x15171b, rough: 0.9, age: 0 }); face(m, a, a + 1.25, lo, pan - 0.2, 0.02); m.look({ tex: PATTERN.slats, pitch: 0.27, fill: 0.5, col: 0xb4b5c0, rough: 0.5, metal: 0.25 }, BUCKET.CUT); face(m, a, a + 1.25, lo, pan - 0.2, 0.07); m.look(silver(near, 0x9fa0ab)); for (const q of [a, a + 1.25]) m.box(q, lo, 0.05, 0.07, pan - 0.2 - lo, 0.1, 'nb') } }
    // Entrance in the middle under a flat canopy that hangs free, 20 m wide and 6 m above the ground. photo, aerial 16
    const y = gy((d0 + d1) / 2), c = (d0 + d1) / 2; m.glass(0x20262c, 0.35, 0.95, 252, { rooms: ROOMS.lobby, joints: 2 }); face(m, d0 + 1.4, d1 - 1.4, y - 0.4, y + 5.6, 0.06, 0, 0, 12, 2); if (near) { m.look(silver(near, 0xaeb0bb)); m.box(c, y + 5.8, 3, d1 - d0, 0.75, 6.4, ''); m.look({ col: 0x9a9ca4, rough: 0.4, metal: 0.5 }); for (const x of [c - 5.6, c - 1.9, c + 1.9, c + 5.6]) m.box(x, y - 0.4, 0.14, 0.12, 6, 0.16, 'nb'); m.box(c, y + 2.7, 0.14, d1 - d0 - 2.8, 0.14, 0.16, 'n'); m.look({ col: 0xf4efe2, rough: 0.6, glow: 0.5, age: 0 }); for (let i = 0; i < 5; i++) { const x = d0 + 1.9 + i * 3.9; m.quad([x, y + 5.78, 2], [x, y + 5.78, 4], [x + 0.8, y + 5.78, 4], [x + 0.8, y + 5.78, 2]) } } })
}
/** The big glass boxes and the recess. `a` is metres from the W end of the N front. */
const north: Draw = (m, ctx, near) => {
  const { N } = set(ctx), X = (a: number) => N.L - a, xe = X(EB), xw = X(WB)
  const glaze = (a: number, b: number, z: number, seed: number, from = POD) => { const rows = Math.round((TOP - from) / FH); curtain(m, near, N, from, rows, (TOP - 0.5 - from) / rows, { tint: BLUE, mirror: 0.5, lit: 0.35, seed, bay: 1.5, joints: 1, spandrel: 0.03, z }, a, b) }
  on(m, N.A, N.B, l => { glaze(0, xe, -0.4, 253); glaze(xw, l, -0.4, 254); glaze(xe, xw, BACK, 255)
    m.look(silver(near)); for (const [a, b, z] of [[0, xe, -0.3], [xw, l, -0.3], [xe, xw, BACK + 0.1]] as const) face(m, a, b, TOP - 0.5, TOP, z)
    // Returns of the two boxes, dark blue glass that mirrors the fins; the terrace on the parking floors before the recess.
    for (const [x, e] of [[xe, 1], [xw, -1]] as const) { m.glass(0x1d3450, 0.5, 0.25, 256, { joints: 1 }); const p = [x, POD, e > 0 ? -0.4 : BACK] as const, q = [x, POD, e > 0 ? BACK : -0.4] as const; m.quad([...p], [...q], [q[0], TOP, q[2]], [p[0], TOP, p[2]], 0, 0, 7, 7) }
    m.look({ tex: near ? TEX.concrete : 0, col: 0x8b8d96, rough: 0.8 }); const zt = near ? -0.7 : 0; m.quad([xe, POD, zt], [xw, POD, zt], [xw, POD, BACK], [xe, POD, BACK]); if (!near) { m.look(silver(near, 0xc9cbd3)); for (const [a, b, z] of [[-1.5, xe + 1.4, 1.4], [xw - 1.4, l, 1.4], [xe, xw, BACK + 2]] as const) face(m, a, b, LED - 0.6, LED, z); return }
    m.look(silver(near, 0xd4d5da)); for (const [a, b] of [[0, xe], [xw, l]] as const) m.box((a + b) / 2, TOP - 1.7, -0.32, b - a, 0.35, 0.2, 'n')
    m.look({ col: 0x33465e, rough: 0.4, metal: 0.3 }).box(0.12, POD, -0.2, 0.44, TOP - POD - 0.5, 0.44, 'tb'); m.look(silver(near, 0xc9cbd3)); m.quad([l, POD, -0.4], [l, POD, 0], [l, TOP, 0], [l, TOP, -0.4])
    // One level ledge with a railing runs round both boxes and through the recess, two storeys above the parking floors.
    const e = 1.5, lb = (a: number, b: number, z0: number, z1: number, skip: string) => m.box((a + b) / 2, LED - 0.6, (z0 + z1) / 2, b - a, 0.6, z1 - z0, skip); m.look(silver(near, 0xc9cbd3)); lb(-e, xe + e, -0.6, 1.6, ''); lb(xw - e, l + 0.4, -0.6, 1.6, ''); lb(xe + e, xw - e, BACK, BACK + 2.4, 'new'); lb(xe, xe + e, BACK, -0.6, 'nsw'); lb(xw - e, xw, BACK, -0.6, 'nse')
    const c = 0xc7c9cf; railing(m, -e, xe + e, LED, 1.5, 1.05, c); railing(m, xw - e, l, LED, 1.5, 1.05, c); railing(m, xe + e, xw - e, LED, BACK + 2.3, 1.05, c); for (const [x, h] of [[xe + e - 0.1, 90], [xw - e + 0.1, -90]] as const) { m.push().move(x, 0, 0).turn(-h); railing(m, h > 0 ? 0.9 : BACK + 2.3, h > 0 ? -BACK - 2.3 : -0.9, LED, 0, 1.05, c); m.pop() }
    // Eight upright fins and the two long box frames that they carry. measured in the photo: every 4.25 m, frames at 63 to 65 and 72.5 to 74.3
    const f = (k: number) => X(50.05 - k * 4.25); m.look(silver(near, 0xc3c7d2)); for (let k = 0; k < 8; k++) m.box(f(k), LED, BACK + 0.35, 0.34, TOP + 1.3 - LED, 0.75, 'nb')
    for (const y of [63, 72.4]) { const a = f(0) - 1.3, b = f(6) - 1.6; m.look(silver(near, 0xd0d3da)); m.box((a + b) / 2, y, BACK + 0.45, b - a, 0.16, 0.5, 'n'); m.box((a + b) / 2, y + 1.9, BACK + 0.45, b - a, 0.16, 0.5, 'n'); for (const x of [a, b]) m.box(x, y, BACK + 0.45, 0.16, 2, 0.5, 'n'); m.look({ col: 0x55585f, rough: 0.8 }); face(m, a, b, y + 0.16, y + 1.9, BACK + 0.06) } })
}
const WHITE = 0xe2e3e2, PALE = 0xb4bac0, GREY = 0x98a3ae
/** Rows of the office floors and of the parking floors under them between x0 and x1: glass over grey or white breast walls above, dark slits below. */
const rows = (m: Mesher, near: boolean, s: Side, low: number, x0: number, x1: number, band: number, park: number, seed: number, top = TOP) => {
  const n = Math.round((top - UP0) / FH), slit = PK + 4 * PH + 2.9; ribbons(m, near, s, UP0, n, { fh: FH, sill: 0.95, head: 3, deep: 0.35, bay: 1.7, seed, glass: 0x1c2b38, mirror: 0.4, lit: 0.4, band, tex: TEX.acp_panel, from: slit, to: top }, x0, x1)
  ribbons(m, near, s, PK, 5, { fh: PH, sill: 1.35, head: 2.25, deep: 0.35, bay: 6, seed: seed + 1, glass: 0x101316, mirror: 0.05, lit: 0.1, band: park, tex: TEX.plaster_stained, rough: 0.9, metal: 0, age: 0.4, from: low, to: slit }, x0, x1)
}
/** Plaster wall with columns of small dark windows, one a storey. */
const small = (m: Mesher, near: boolean, s: Side, low: number, x0: number, x1: number, at: readonly number[], col: number, seed: number, top = TOP) => { const o = { at, w: 1.05, h: 1.35, deep: 0.25, col, tex: TEX.plaster_stained, rough: 0.9, metal: 0, age: 0.35, seed, glass: 0x1b2128, lit: 0.12 }; punched(m, near, s, UP0, 7, { ...o, fh: FH, sill: 1.4, from: UP0, to: top }, x0, x1); punched(m, near, s, PK, 5, { ...o, fh: PH, sill: 1.2, from: low, to: UP0 }, x0, x1) }
const flat = (m: Mesher, near: boolean, low: number, x0: number, x1: number, col: number, top = TOP, z = 0) => { m.look(plaster(near, col)); face(m, x0, x1, low, top, z, x0) }
/** Service ledge: a thin white slab along a wall. */
const ledge = (m: Mesher, near: boolean, x0: number, x1: number, y: number) => { m.look(plaster(near, 0xe6e7e6)); if (near) m.box((x0 + x1) / 2, y, 0.9, x1 - x0, 0.6, 1.8, ''); else face(m, x0, x1, y, y + 0.6, 1.8) }
// S side in two steps and the E wall, from the owner's aerial 07 (camera solved, along the walls +-1 m, heights +-1 m; colours by eye).
const south: Draw = (m, ctx, near) => {
  const { S, low } = set(ctx), F = S[3], W = S[1]
  on(m, F.A, F.B, l => { rows(m, near, F, low, 9.6, 27.5, GREY, 0xd9dad9, 270, TOP - 1.4); rows(m, near, F, low, 33.7, 52.2, GREY, WHITE, 272, TOP - 1.4); m.look(silver(near, GREY)); face(m, 7.2, 9.6, low, TOP, 0); face(m, 52.2, 56, low, TOP, 0); m.look(plaster(near, WHITE)); face(m, 9.6, 27.4, TOP - 1.4, TOP + 0.1, 0.05); face(m, 33.8, 52.2, TOP - 1.4, TOP + 0.1, 0.05)
    if (near) { m.look(silver(near, 0xa9b2bb)); for (const x of [18.5, 43]) m.box(x, UP0, 0.05, 0.9, TOP - 1.4 - UP0, 0.3, 'nbt') } small(m, near, F, low, 56, 60, [57.8], WHITE, 274); flat(m, near, low, 60, l, 0xeceded)
    ledge(m, near, 7.2, 27.4, 62); ledge(m, near, 33.8, 59.2, 62) })
  // Two plain columns stand proud of it: a blank one at the W end and a stair with one small window a landing.
  volume(m, near, boxOn(F, -0.1, 7.2, 1.2, -4), TOP + 1.2, { 0: s => flat(m, near, low, 0, s.L, 0xe8eaeb, TOP + 1.2), 1: s => flat(m, near, low, 0, s.L, 0xd5d8da, TOP + 1.2), 3: s => flat(m, near, low, 0, s.L, 0xd5d8da, TOP + 1.2) }, { drop: 0.3 })
  volume(m, near, boxOn(F, 27.4, 33.8, 0.9, -6), TOP + 1, { 0: s => small(m, near, s, low, 0, s.L, [2.6], 0xb9c1c8, 275, TOP + 1), 1: s => flat(m, near, low, 0, s.L, 0xb0b8bf, TOP + 1), 3: s => flat(m, near, low, 0, s.L, 0xb0b8bf, TOP + 1) }, { drop: 0.3 })
  on(m, W.A, W.B, l => { flat(m, near, low, 0, 4.9, WHITE); rows(m, near, W, low, 4.9, 11.2, WHITE, WHITE, 276, TOP - 1); flat(m, near, low, 11.2, 13.4, 0xc9ced2); rows(m, near, W, low, 13.4, 22, WHITE, WHITE, 278, TOP - 1); flat(m, near, low, 22, l, WHITE); m.look(plaster(near, WHITE)); face(m, 4.9, 22, TOP - 1, TOP + 0.1, 0.04); ledge(m, near, -0.6, 12.2, 61.4) })
  const Q = S[2]; on(m, Q.A, Q.B, l => flat(m, near, low, 0, l, WHITE)) // guess: the step's short W side, never seen
}
const east: Draw = (m, ctx, near) => {
  const { S, low } = set(ctx), E = S[4]
  on(m, E.A, E.B, l => { small(m, near, E, low, 0, 8.7, [1.1, 7.1], PALE, 280); small(m, near, E, low, 8.7, 22, [19.1], PALE, 281); m.look(plaster(near, WHITE)); if (near) m.box(9.6, low, 0.25, 1.6, TOP - low, 0.5, 'nbt'); else face(m, 8.8, 10.4, low, TOP, 0.05)
    // Two tall openings: a double storey under the parapet, then breast walls of grey sheet with dark gaps between them.
    for (const [a, b, q] of [[22, 36, 282], [73.3, 87.2, 284]] as const) { rows(m, near, E, low, a, b, 0x9b9d9f, 0x9b9d9f, q, UP0 + 5 * FH); m.look({ col: 0x24282b, rough: 0.9, age: 0 }); face(m, a, b, UP0 + 5 * FH, TOP - 1.6, near ? -0.9 : 0.01); m.look(plaster(near, 0xc4c8cb)); face(m, a, b, TOP - 1.6, TOP, 0); if (near) { const y = UP0 + 5 * FH; m.quad([a, y, 0], [a, y, -0.9], [a, TOP - 1.6, -0.9], [a, TOP - 1.6, 0]).quad([b, y, -0.9], [b, y, 0], [b, TOP - 1.6, 0], [b, TOP - 1.6, -0.9]); shelf(m, [a, b], [a, b], y, 0, -0.9, true); shelf(m, [a, b], [a, b], TOP - 1.6, 0, -0.9, false); m.look(plaster(near, 0xced1d3)); for (const x of [a, b]) m.box(x, low, 0.1, 0.8, TOP - low, 0.5, 'nbt') } }
    flat(m, near, low, 36, 48.3, PALE); small(m, near, E, low, 48.3, 73.3, [54.5, 57.1, 59.9, 63.4], 0xbcc3c9, 286, TOP + 0.6); m.look({ col: 0x202428, rough: 0.8 }); face(m, 45.4, 46.9, UP0, TOP - 1, 0.03)
    for (const x of [36.8, 66.7]) ventPanels(m, near, x, x + 4, UP0 + 0.9, 7, FH, 2.6); m.look({ tex: near ? TEX.acp_panel : 0, col: 0x8b8e92, rough: 0.6, metal: 0.2, age: 0.35 }); face(m, 87.2, l, low, TOP + 0.4, 0.02)
    ledge(m, near, 8.4, 55, 62); ledge(m, near, 45, l + 1.8, LED - 0.6) })
  for (const i of [5, 6]) on(m, S[i].A, S[i].B, l => { m.look({ tex: near ? TEX.acp_panel : 0, col: i === 5 ? 0x7d8185 : 0x94979b, rough: 0.6, metal: 0.2, age: 0.35 }); face(m, 0, l, low, TOP + 0.4) })
}
const others: Draw = (m, ctx, near) => {
  const { S, N, low } = set(ctx), gl = (s: Side, a: number, b: number, seed: number, z = 0) => curtain(m, near, s, POD, 7, (TOP - 1.6 - POD) / 7, { tint: BLUE, mirror: 0.5, lit: 0.35, seed, bay: 1.5, joints: 1, spandrel: 0.1, z }, a, b), head = (a: number, b: number, col: number, z = 0.1) => { m.look({ ...silver(near, col), metal: 0.05 }); face(m, a, b, TOP - 1.7, TOP + 0.2, z) }
  // W: the corner by the N front is white plaster with a dark stair slot and small vents, then glass under a cream parapet. photo 65773, under cloth in 2025. Parking floors below: silver with louvre strips. guess
  for (const i of [0, 8, 9]) on(m, S[i].A, S[i].B, l => { m.look(silver(near, 0xb4b5bd)); face(m, 0, l, low, POD); if (near && !i) for (let k = 0; k < 4; k++) ventPanels(m, near, l * (k + 0.25) / 4, l * (k + 0.75) / 4, 33.4, 5, PH, 1.7) })
  const W = S[0]; on(m, W.A, W.B, l => { punched(m, near, W, POD, 8, { fh: 4.1, at: [3, 6], w: 1.2, h: 1.6, sill: 1.3, col: 0xd3d2cf, tex: near ? TEX.plaster_stained : 0, glass: 0x1c232c, from: POD, to: 84.1, seed: 262, age: 0.5 }, 0, 15); m.look({ col: 0x24282e, rough: 0.8 }); face(m, 8.6, 10.6, POD + 1, 82.5, 0.03); if (near) { m.look(plaster(near, 0xcfcecb)); for (let k = 0; k < 8; k++) m.box(9.6, POD + 0.6 + k * 4, 0.45, 2.9, 0.9, 0.9, 'n') } gl(W, 15, l, 263, -0.6); head(15, l, 0xddd5c6, 0.1); if (near) { m.look(plaster(near, 0xcfcecb)); shelf(m, [15, l], [15, l], TOP - 1.7, 0.1, -0.6, false); m.look({ col: 0x33465e, rough: 0.4, metal: 0.3 }).box(l - 0.1, POD, -0.3, 0.42, TOP - 1.7 - POD, 0.64, 'tb') } })
  for (const i of [8, 9]) on(m, S[i].A, S[i].B, l => { m.look(plaster(near, 0xd3d2cf)); face(m, 0, l, POD, 84.1); if (near && i === 9) { m.look({ col: 0x24282e, rough: 0.8 }); face(m, 4, 5.4, POD + 2, 82, 0.02) } })
  // Roof, parapet, the higher W edge, plant.
  const ring: P[] = [...B20.slice(0, 7), N.A, spot(N.A, N.B, N.L - EB, -0.4), spot(N.A, N.B, N.L - EB, BACK), spot(N.A, N.B, N.L - WB, BACK), spot(N.A, N.B, N.L - WB, -0.4), N.B, S[9].A, S[9].B]; roof(m, near, dedupe(ring), TOP, { cope: 0xc6c8cc }); if (near) plinth(m, B20, G(ctx), { h: 0.6, out: 0.08 })
  const wb = boxOn(W, 0, 15, 0, -13); on(m, wb[1], wb[2], l => { m.look(plaster(near, 0xd3d2cf)); face(m, 0, l, TOP - 1.2, 84.1) }); on(m, wb[2], wb[3], l => { m.look(plaster(near, 0xd3d2cf)); face(m, 0, l, TOP - 1.2, 84.1) }); m.look({ tex: near ? TEX.concrete : 0, col: 0xb4b2ac, rough: 0.9 }).cap([wb[0], wb[1], wb[2], wb[3]], 84.1)
  if (near) for (const [a, b, z, d] of [[8, 30, -18, 20], [36, 62, -16, 24], [8, 26, -48, 28], [46, 66, -48, 26]] as const) solar(m, near, spot(N.A, N.B, a, z), spot(N.A, N.B, b, z), d, TOP - 1.1); const c = spot(N.A, N.B, N.L * 0.42, -46); plant(m, false, c[0], c[1], N.face, 30, 14, TOP - (near ? 1.1 : 0), 2.7, 41)
}
const dedupe = (r: readonly P[]) => r.filter((p, i) => { const q = r[(i + r.length - 1) % r.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05 })
export const b20: [string, Draw][] = [['20 podium', podium], ['20 north', north], ['20 south', south], ['20 east', east], ['20 west and roof', others]]
