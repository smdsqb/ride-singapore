// South-west side of the crossing: the ribbed banquet hall, the two clinic buildings, the bank building and the open plot behind blue sheets.
// The ground is at about 14 here. World heights as solved from the pictures of December 2026.
import { ROOMS, type Mesher } from '../../../../core/mesh.ts'
import type { Ground } from '../../../../core/ground.ts'
import { TEX } from '../../../../core/texindex.ts'
import { caps } from '../../ornaments.ts'
import { bank, clinic, hoarding, kiosk, madhura, mayura, shed, stairs } from './site.ts'
import { apron, block, board, concrete, dark, flat, foot, frames, grid, lit, matt, on, paint, pane, panel, pierced, plaster, rect, reveal, roof, sheet, slope, solar, steel, tank, walls, white, type Hole, type Panes, type Point } from './kit.ts'

const rust = matt(0x743527, .3), rustDeep = matt(0x5c2a1f, .3), brown = matt(0x51392a, .3), brownDeep = matt(0x3f2b1f, .3), redSign = paint(0x9c2a26, .2), sign = lit(0xf6efe4, .5), pale = panel(0xc9cac7, .35)
const hallGlass: Panes = { ...flat, tint: 0x0f1312, mirror: .22, lit: .55, rooms: ROOMS.lobby, seed: 31, depth: .3 }
const slit: Panes = { ...hallGlass, tint: 0x101314, lit: .25, depth: .25 }
const nearSlits: Hole[] = [...grid([6.1, 9.6], [16.5, 20.2, 23.9, 27.6, 31.3], .55, 2.1), ...grid([16.6], [18, 24.4], .55, 1.4)]
const smallWindows: Hole[] = [...grid([18.75, 22.1], [25.95, 21.45], 1.1, 1.1), { x: 14.65, y: 21.95, w: 1.1, h: 1.1 }]

/** Upright ribs of the metal cladding. */
function ribs(m: Mesher, x0: number, x1: number, y0: number, y1: number, look = rustDeep) { m.look(look); const n = Math.round((x1 - x0) / .62); for (let i = 0; i <= n; i++) m.box(x0 + (x1 - x0) * i / n, y0, .035, .13, y1 - y0, .09, 'nbt') }

export function banquet(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, madhura), top = 37.4, r = madhura
  r.forEach((p, i) => { if (!i) return; on(m, p, r[(i + 1) % 6], w => {
    const east = i === 5; pierced(m, w, y, i === 3 || i === 4 ? 35.6 : top, rust, east ? nearSlits : [], slit, far)
    if (east) { // facing the clinic
      if (!far) ribs(m, 0, w, y + .4, top)
      m.look(redSign).box(w - 2.6, 32.6, .1, 4.4, 4.1, .2, 'n'); m.look(sign); caps(m, 'MADHURA', w - 2.6, 35.5, .23, 3.7, .8, .28, .16); caps(m, 'BANQUET HALLS', w - 2.6, 34, .23, 3.9, .6, .28, .15)
      m.look(paint(0xe6e2d8)); m.push().move(w - 5.6, 24.2, .16); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, b = (k + 1) / 12 * Math.PI * 2; m.quad([0, 0, 0], [Math.cos(a) * 1.1, Math.sin(a) * 2.2, 0], [Math.cos(b) * 1.1, Math.sin(b) * 2.2, 0], [0, 0, 0]) } m.pop()
    }
    if (i === 1) { if (!far) ribs(m, 0, w, y + .4, top); m.look(redSign).box(2.6, 32.6, .1, 4.4, 4.1, .2, 'n'); m.look(sign); caps(m, 'MADHURA', 2.6, 35.5, .23, 3.7, .8, .28, .16); caps(m, 'BANQUET HALLS', 2.6, 34, .23, 3.9, .6, .28, .15) }
  }) })
  // Front: the glazed part with its panels in the east, ribs with the round board in the west.
  on(m, r[0], r[1], w => {
    const S = 13.2
    m.look(rust); rect(m, 0, y, .8, top); rect(m, .8, 36.6, S, top); m.look(paint(0x8f9392)); rect(m, .8, 35.5, S, 36.6, .02)
    pane(m, hallGlass, .8, 28.2, S, 35.5, -.12, 8, 2, 2); m.look(pale); rect(m, .8, 27.4, S, 28.2, .03)
    const slots = grid([2.5, 6.1, 8.1], [21.8], 1.3, 5); m.push().move(.8, 0, .03); pierced(m, S - .8, 21.5, 27.4, pale, slots.map(h => ({ ...h, x: h.x - .8 })), { ...slit, tint: 0x0f1213 }, far); m.pop()
    pane(m, { ...hallGlass, tint: 0x33434c, seed: 9 }, .8, 17.5, S, 20, -.1, 9, 1, 30); pane(m, { ...hallGlass, lit: .85, seed: 14 }, .8, y + .5, S, 17.2, -.5, 9, 1, 50); m.look(paint(0x3a2a25)); rect(m, .8, y, S, y + .5, -.45); if (!far) { reveal(m, dark, .8, S, y, 17.2, .5); reveal(m, dark, .8, S, 17.5, 20, .1); reveal(m, dark, .8, S, 28.2, 35.5, .12) }
    m.look(redSign).box((S + .8) / 2, 19.95, .16, S - .6, 1.55, .32, 'n'); m.look(sign); caps(m, 'MADHURA BANQUET HALLS', (S + .8) / 2, 20.72, .35, 11, .85, .3, .16)
    m.look(white).box((S + .8) / 2, 17.15, .55, S - .7, .32, 1.3, 'n')
    m.push().move(S, 0, 0); pierced(m, w - S, y, top, brown, smallWindows.map(h => ({ ...h, x: h.x - S })), slit, far); m.pop()
    if (!far) { ribs(m, S, w, y + .4, top, brownDeep); m.look(steel); for (let i = 1; i < 8; i++) m.box(.8 + i * (S - .8) / 8, 28.2, -.06, .06, 7.3, .08, 'ntb'); m.box((S + .8) / 2, 31.8, -.06, S - .8, .07, .08, 'n'); m.look(panel(0x9fa2a0)); for (let i = 1; i < 6; i++) m.box(.8 + i * (S - .8) / 6, 21.5, .035, .04, 5.9, .02, 'ntb'); m.box((S + .8) / 2, 24.4, .035, S - .8, .04, .02, 'n')
      m.look(steel); for (let i = 1; i < 9; i++) m.box(.8 + i * (S - .8) / 9, y + .5, -.44, .07, 17.2 - y - .5, .08, 'ntb') }
    // Round red board; what is painted on it is a firm's emblem and stays out.
    const N = far ? 16 : 28, R = 3.2; m.push().move(19.3, 31.4, .09); m.look(paint(0x7b352b, .35)); for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2, b = (k + 1) / N * Math.PI * 2, A = [Math.cos(a) * R, Math.sin(a) * R] as const, B = [Math.cos(b) * R, Math.sin(b) * R] as const; m.quad([0, 0, .12], [A[0], A[1], .12], [B[0], B[1], .12], [0, 0, .12]).quad([A[0], A[1], -.1], [B[0], B[1], -.1], [B[0], B[1], .12], [A[0], A[1], .12]) } m.pop()
  })
  // White roof with a raised rim; blue sheets on the lower rear part.
  const front: Point[] = [r[0], r[1], r[2], [-1198.9, 150.9]], low: Point[] = [[-1198.9, 150.9], r[3], r[4], r[5]]
  on(m, front[2], front[3], w => { m.look(rust); rect(m, 0, 35, w, top) })
  roof(m, front, top, 1, rustDeep, paint(0xdedcd5, .5)); m.look(paint(0xb9b6ad, .7)).cap(low, 35.5)
  for (const [x, z, w, d, h] of [[-1203.5, 154, 6, 4, 37.6], [-1210.5, 154.6, 4.4, 4.6, 37.2]] as const) { m.push().move(x, h, z).turn(-4); m.look(sheet(0x4d97cc, .4)).box(0, 0, 0, w, .12, d, ''); if (!far) { m.look(steel); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(a * (w / 2 - .15), 35.5 - h, b * (d / 2 - .15), .1, h - 35.5, .1) } m.pop() }
  m.look(panel(0x9d5638, .3)).bar([-1198.6, y, 156.9], [-1198.6, 35.6, 156.9], .75, .75, far ? 8 : 12)
}

const blueBand = paint(0x35689a, .3), inkWall = plaster(0x4a4e51, .5), clinicGlass: Panes = { ...flat, tint: 0x181d20, mirror: .24, lit: .6, rooms: ROOMS.office, seed: 61, depth: .22 }
const clinicE: Hole[] = grid([2.6, 7.6, 12.6, 17.6], [15.6, 18.9, 22.2], 1.5, 1.6, { n: 2 })
export function clinics(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, clinic), top = 26.8, r = clinic, w0 = plaster(0x979b9d, .55)
  r.forEach((p, i) => { if (!i) return; on(m, p, r[(i + 1) % 6], w => pierced(m, w, y, top, i === 1 ? inkWall : w0, i === 5 ? clinicE : i === 4 ? grid([2.4, 7], [18.9, 22.2], 1.5, 1.6, { n: 2 }) : [], clinicGlass, far)) })
  on(m, r[0], r[1], w => {
    m.look(w0); rect(m, 0, 26.5, w, top)
    m.look(blueBand).box(w / 2, 25, 0, w + .1, 1.5, .5, ''); pane(m, clinicGlass, .3, 22.3, w - .3, 25, -.15, 7, 1, 4); m.look(white).box(w / 2, 21.75, .3, w + .2, .5, .9, 'n'); m.look(paint(0xb23a30)).box(w / 2, 21.6, .32, w + .22, .16, .92, 'n')
    pane(m, clinicGlass, .3, 20, w - .3, 21.7, -.15, 7, 1, 14); m.look(paint(0x3d4347, .3)).box(w / 2, 17.5, .05, w, 2.5, .4, 'n'); pane(m, { ...clinicGlass, rooms: ROOMS.lobby, lit: .9 }, .3, 14.5, w - .3, 17.5, -.6, 6, 1, 24)
    m.look(inkWall); for (const x of [.15, w - .15]) m.box(x, y, -.3, .3, 25 - y, .6, 'nbt'); m.look(w0); rect(m, 0, y, w, 14.5, -.2)
    if (!far) { reveal(m, inkWall, .3, w - .3, 14.5, 17.5, .6); reveal(m, inkWall, .3, w - .3, 20, 25, .15) }
    m.look({ tex: TEX.granite_clad, col: 0x7d7f80, rough: .6, age: .5 }); for (let k = 0; k < 3; k++) m.box(w * .5, y, .35 * (3 - k), w * .8, .5 + k * .16, .7 * (3 - k), 'nb')
    if (!far) { m.look(steel); for (let i = 1; i < 7; i++) for (const [a, h] of [[22.3, 2.7], [20, 1.7], [14.5, 3]]) m.box(.3 + i * (w - .6) / 7, a, a < 15 ? -.55 : -.11, .06, h, .07, 'ntb') }
  })
  roof(m, r, top, .8, w0)
  // White sheets over the rear half, open to the terrace in front of them; two rows of dark strips lie on them.
  const s: [number, number, number][] = [[-1187.5, 30.1, 168.8], [-1171.3, 30.1, 167.2], [-1174.6, 29.6, 150.3], [-1186.4, 29.6, 151.4]]
  slope(m, s, sheet(0xd3d3ce, .35), white, .3); on(m, [-1175.8, 151], [-1187, 152.2], w => { m.look(dark); rect(m, .4, 26.1, w - .4, 29.3, -.2); m.look(white); for (const x of [.2, w / 3, w * 2 / 3, w - .2]) m.box(x, 26, 0, .2, 3.6, .2) })
  walls(m, [[-1187, 166], [-1172.4, 164.6], [-1175.6, 151.6], [-1186.4, 152.6]], 26, 29.6, plaster(0xc3c3bf)); m.look(solar)
  for (const t of [.38, .62]) for (let i = 0; i < (far ? 1 : 5); i++) { const n = far ? 1 : 5, a = .08 + i * .84 / n, b = a + .84 / n - (far ? 0 : .02), P = (u: number, v: number): [number, number, number] => { const x0 = s[0][0] + (s[3][0] - s[0][0]) * v, x1 = s[1][0] + (s[2][0] - s[1][0]) * v, z0 = s[0][2] + (s[3][2] - s[0][2]) * v, z1 = s[1][2] + (s[2][2] - s[1][2]) * v; return [x0 + (x1 - x0) * u, 30.1 - .5 * v + .06, z0 + (z1 - z0) * u] }; m.quad(P(a, t), P(b, t), P(b, t + .09), P(a, t + .09)) }
  slope(m, [[-1190, 27.6, 149], [-1186.7, 28.1, 148.6], [-1187.4, 28.1, 139.5], [-1190.6, 27.6, 139.8]], sheet(0x5aa5d8, .4), steel, .08); if (!far) { block(m, [-1184.2, 147], -5, 26, 2.2, 2, 2, plaster(0x9ea1a2)); tank(m, [-1177.6, 148.6], 26, .55, 1.2) }
}

const ayur: Panes = { ...flat, tint: 0x1c2529, lit: .55, rooms: ROOMS.office, seed: 71, depth: .2 }, side: Hole[] = grid([1.6, 5.2], [17, 20.2, 23.4, 26.4], 1.1, 1.2, { n: 1 })
export function greyClinic(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, mayura), top = 29.7, r = mayura, w0 = plaster(0xb3b4b2, .5), ledge = paint(0x9fbdd0, .4), band = paint(0xd9d9d4, .4)
  r.forEach((p, i) => { if (!i) return; on(m, p, r[(i + 1) % 6], w => pierced(m, w, y, top, w0, side.filter(h => h.x + 1.3 < w), ayur, far)) })
  on(m, r[0], r[1], w => {
    pane(m, ayur, .3, 21, w - .3, 28.2, -.2, 12, 2, 3); pane(m, { ...ayur, rooms: ROOMS.lobby, lit: .8 }, .3, 14.6, w - .3, 21, -.35, 9, 2, 30); m.look(w0); for (const x of [.2, w - .2]) m.box(x, y, -.15, .4, top - y, .5, 'nb'); rect(m, 0, y, w, 14.6, -.1); if (!far) { reveal(m, dark, .3, w - .3, 14.6, 21, .35); reveal(m, dark, .3, w - .3, 21, 28.2, .2) }
    for (const [a, h, look] of [[28.2, 1.5, paint(0x343c45, .2)], [26.5, 1.7, ledge], [24.2, 1.7, band], [21.9, 1.6, band], [17.6, .45, ledge]] as const) m.look(look).box(w / 2, a, .05, w - .2, h, .5, 'n')
    if (!far) { m.look(dark); for (let i = 0; i < 9; i++) rect(m, 1.2 + i * 1.8, 26.9, 2 + i * 1.8, 27.7, .32); m.look(steel); for (let i = 1; i < 9; i++) m.box(.3 + i * (w - .6) / 9, 14.6, -.3, .07, 6.3, .08, 'ntb') }
    // Awning in red and white.
    const n = far ? 6 : 12; for (let i = 0; i < n; i++) { m.look(i % 2 ? white : paint(0xb8352f)); const a = .3 + i * (w - .6) / n, b = .3 + (i + 1) * (w - .6) / n; m.quad([a, 20.8, 1.25], [b, 20.8, 1.25], [b, 21.9, .32], [a, 21.9, .32]) }
  })
  roof(m, r, top, .8, w0)
  slope(m, [[-1250, 31.6, 154], [-1238, 31.6, 154.6], [-1237.4, 32, 149.6], [-1249.4, 32, 148.6]], sheet(0xe4e3de, .4), white, .12); slope(m, [[-1254.4, 31.2, 158.6], [-1246, 31.2, 159.4], [-1245.4, 31.6, 155], [-1254, 31.6, 154.2]], sheet(0x4d97cc, .4), steel, .12)
  if (!far) { m.look(steel); for (const [x, z] of [[-1249.6, 149], [-1238, 149.8], [-1249.8, 153.6], [-1238.4, 154.2], [-1253.8, 154.6], [-1246, 155.2], [-1254.2, 158.4], [-1246.4, 159.1]]) m.box(x, 28.8, z, .1, 2.6, .1); tank(m, [-1242, 151.6], 28.9, .7, 1.4) }
}

const ledger: Panes = { ...flat, seed: 83, lit: .35, rooms: ROOMS.office, hood: white }, bankN: Hole[] = grid([1.6, 5.4, 9.2, 13], [15.6, 18.5, 21.4, 24.3], 1.7, 1.4, { n: 2, hood: true })
export function bankHouse(m: Mesher, g: Ground, far: boolean) {
  const y = foot(g, bank), top = 29.3, r = bank, w0 = plaster(0x8c8f90, .7)
  on(m, r[0], r[1], w => { m.look(w0); rect(m, 0, y, w, top) })
  on(m, r[1], r[2], w => pierced(m, w, y, top, w0, [...grid([11.6, 13.8], [15.6], .9, 12, { n: 1 }), ...grid([1], [18.5, 21.4, 24.3], 1.6, 1.4, { n: 2 })], ledger, far))
  on(m, r[2], r[3], w => { pierced(m, w, y, top, w0, bankN, ledger, far); board(m, 3.8, 27, 13.4, 28.7, 0, paint(0x7d3127)); if (!far) { m.look(white); for (const h of [17.7, 20.6, 23.5, 26.4]) m.box(w / 2, h, .04, w, .1, .08, 'n') } })
  on(m, r[3], r[0], w => pierced(m, w, y, top, w0, grid([2, 7, 12], [15.6, 18.5, 21.4, 24.3], 1.5, 1.4, { n: 2, hood: true }), ledger, far))
  roof(m, r, top, .8, w0); for (const [i, h] of [[0, []], [1, []], [2, grid([1.2, 3.6], [16, 19, 22, 25, 28.4], 1.1, 1.5)], [3, []]] as [number, Hole[]][]) on(m, stairs[i], stairs[(i + 1) % 4], w => pierced(m, w, y, 33, w0, h, ledger, far)); roof(m, stairs, 33, .5, w0); on(m, stairs[1], stairs[2], w => { m.look({ col: 0x20272c, rough: .3, metal: .2 }); for (const x of [1.4, w - 2.2]) rect(m, x, 16, x + .8, 31, .04) })
  if (!far) { tank(m, [-1150, 160], 28.5, .7, 1.4); tank(m, [-1151.8, 160.4], 28.5, .7, 1.4); block(m, [-1146, 162], -9.5, 28.5, 5, 2.4, 3.4, plaster(0xbabbb8), concrete) }
  // Long shed with a blue roof before it, glazed towards the open plot.
  const s = foot(g, shed); on(m, shed[1], shed[2], w => { pierced(m, w, s, 17.6, plaster(0x9fa3a5), grid([.4, 5.6, 10.8], [15], 4.6, 2.2, { n: 4 }), ledger, far) }); for (const i of [0, 2, 3]) on(m, shed[i], shed[(i + 1) % 4], w => { m.look(plaster(0x9fa3a5)); rect(m, 0, s, w, 17.6) })
  slope(m, [[-1144.6, 17.7, 142.6], [-1161, 17.7, 145.4], [-1160.3, 18.3, 150.2], [-1144.1, 18.3, 147.8]], sheet(0x4a90c6, .35), steel, .14)
}

export function plot(m: Mesher, g: Ground, far: boolean) {
  // The round open plot: sheets painted blue on posts, stained and patched; earth behind.
  const n = hoarding.length - 1
  for (let i = 0; i < n; i++) { const a = hoarding[i], b = hoarding[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = far ? 1 : Math.ceil(L / 1.05), up = 2.35
    for (let j = 0; j < k; j++) { const P = (t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = P(j / k), q = P((j + 1) / k), y0 = g.base(...p), y1 = g.base(...q), e = far ? 0 : ((i * 7 + j * 5) % 4) * .05, c = far ? 0x3f76a4 : [0x3a6f9d, 0x477fae, 0x3f76a4, 0x5b88ab][(i * 5 + j * 3) % 4]
      // Seen from the road (left of the way from east to west) and from behind.
      m.look({ ...sheet(c, .75) }).quad([p[0], y0 - .1, p[1]], [q[0], y1 - .1, q[1]], [q[0], y1 + up + e, q[1]], [p[0], y0 + up + e, p[1]]); m.look(sheet(0x6d7478, .8)).quad([q[0], y1 - .1, q[1]], [p[0], y0 - .1, p[1]], [p[0], y0 + up + e, p[1]], [q[0], y1 + up + e, q[1]])
      if (!far && j % 2 === 0) { m.look(steel).bar([p[0], y0, p[1]], [p[0], y0 + up + .2, p[1]], .035, .035, 5) } } }
  // Heaps of earth and rubble behind the fence.
  if (!far) for (const [x, z, r, h] of [[-1157, 133.5, 3.6, 1.1], [-1151.5, 137, 4.2, .8], [-1163, 131, 2.6, .9]]) { m.look({ tex: TEX.concrete, col: 0x8b7a67, rough: 1, bump: .8, age: .9 }).lathe(x, g.base(x, z) - .15, z, [[r, 0], [r * .7, h * .45], [r * .35, h * .85], [0, h]], 9) }
  // Kiosk beside the clinic, its roof half blue, half white, and roofless walls behind it.
  const y = foot(g, kiosk); walls(m, kiosk, y, 16.8, plaster(0xa5a49e, .7)); on(m, kiosk[1], kiosk[2], w => { m.look(dark); rect(m, .5, y + .9, w - .5, 16.1, .03); if (!far) { m.look({ tex: TEX.shutter, col: 0x7d878c, rough: .55, metal: .3, age: .7 }); rect(m, .6, y + .4, w * .5, 16, .05) } })
  slope(m, [[-1167.6, 16.8, 124.2], [-1171.8, 16.8, 124.6], [-1171.6, 17.2, 129.4], [-1167.8, 17.2, 128.6]].map(p => [p[0], p[1], p[2]] as [number, number, number]), sheet(0x5fa3d0, .5), steel, .1); slope(m, [[-1171.8, 16.8, 124.6], [-1176.2, 16.8, 125.2], [-1176, 17.2, 130.4], [-1171.6, 17.2, 129.4]], sheet(0xd6d8d6, .5), steel, .1)
  m.look(plaster(0x9d978c, .9)); for (const [a, b] of [[[-1169, 129], [-1167.5, 139.5]], [[-1167.5, 139.5], [-1174, 140.4]], [[-1174, 140.4], [-1175.4, 130.4]], [[-1168.3, 134], [-1174.8, 135]]] as [Point, Point][]) on(m, a, b, w => m.box(w / 2, foot(g, [a, b]), 0, w, 2.9, .2, 'b'))
}

/** Light and dark paving between the clinic and the banquet hall, laid on the ground. */
export function paving(m: Mesher, g: Ground) {
  apron(m, g, clinic, 0, 16, 16.3, 0x98958e) // grey concrete up to the footpath
  const c = Math.cos(-.07), s = Math.sin(-.07), P = (u: number, v: number): Point => [-1199.6 + u * c - v * s, 125.5 + u * s + v * c], q = 1.15
  const cell = (u: number, v: number) => { const at = ([x, z]: Point) => [x, g.base(x, z) + .03, z] as const; m.quad(at(P(u, v + q)), at(P(u + q, v + q)), at(P(u + q, v)), at(P(u, v)), u * .4, -v * .4 - q * .4, u * .4 + q * .4, -v * .4) }
  for (const k of [0, 1]) { m.look({ tex: TEX.footpath_tile, col: k ? 0x6f6f6c : 0xc2c0b8, rough: .85, bump: .4, age: .7 }); for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) if (((i >> 1) + j) % 2 === k) cell(i * q, j * q) }
}

export function westClose(m: Mesher) {
  on(m, clinic[5], clinic[0], () => frames(m, clinicE, clinicGlass)); on(m, bank[2], bank[3], () => frames(m, bankN, ledger, true)); on(m, madhura[5], madhura[0], () => frames(m, nearSlits, { ...slit, frame: dark }))
}
