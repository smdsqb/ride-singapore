// TCS Deccan Park, the round building by Mario Botta (2001 to 2003): way 68883415. Circle through the mapped corners: centre and radius below, 1.3 m at most off the map.
// Seen in the owner's two aerial pictures and in five visitors' photos (dossier): fins of split red stone in front of dark glass, tall ones with steel brackets under the
// ring roof and lower ones by turns; a plain curved front to the south-west with a raised block, two deep openings and a ladder of slots on both sides of the pier.
import { BUCKET, GLASS, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { TEX } from '../../core/texindex'
import { letters, textWidth } from '../../build/letters'
import { order } from '../mindspace/kit'
import { G, RED, along, face, foot, mat, on, shed, side, type Draw, type P } from './site'
export const C: P = [-531.26, -703.19], R = 50.8, AXIS = 224.5
const rad = Math.PI / 180, FRONT = 29, STEP = 4
/** Point at a compass bearing from the centre. */
export const ringAt = (b: number, r: number): P => [C[0] + r * Math.sin(b * rad), C[1] - r * Math.cos(b * rad)]
/** Mapped corners of the wedge court that opens to the north-east. */
export const WEDGE: readonly P[] = [[-484.5, -722.5], [-537.1, -689.5], [-544.6, -696.2], [-512.7, -751.7]]
/** The two arcs that carry fins, as bearings from their left end (seen from outside) to their right end. */
export const ARCS = [[380.9, AXIS + FRONT], [AXIS - FRONT, 67.6]] as const
const Y = { eaves: 60.9, terrace: 59.4, crown: 67.8, open: 62.2, sill: 52.8, lip: 43.6, deck: 51.6 }
const stone = (near: boolean) => mat(near, TEX.brick, RED, { rough: 0.92, age: 0.3 })
/** Curved wall seen from outside, from bearing b0 down to b1, drawn in world metres. */
function curve(m: Mesher, b0: number, b1: number, r: number, y0: number | ((p: P) => number), y1: number, step: number, us = 0.55, vs = 1) {
  const n = Math.max(1, Math.round((b0 - b1) / step)), f = typeof y0 === 'number' ? () => y0 : y0; let u = 0
  for (let i = 0; i < n; i++) { const p = ringAt(b0 + (b1 - b0) * i / n, r), q = ringAt(b0 + (b1 - b0) * (i + 1) / n, r), L = Math.hypot(q[0] - p[0], q[1] - p[1]) * us, a = f(p), b = f(q); m.quad([p[0], a, p[1]], [q[0], b, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], u, Math.min(a, b) * vs, u + L, y1 * vs); u += L }
}
/** Flat ring segment between two radii. */
function band(m: Mesher, b0: number, b1: number, ro: number, ri: number, yo: number, yi: number, step: number, up: boolean) {
  const n = Math.max(1, Math.round((b0 - b1) / step)); for (let i = 0; i < n; i++) { const a = b0 + (b1 - b0) * i / n, b = b0 + (b1 - b0) * (i + 1) / n, p = ringAt(a, ro), q = ringAt(b, ro), s = ringAt(b, ri), t = ringAt(a, ri); if (up) m.quad([p[0], yo, p[1]], [q[0], yo, q[1]], [s[0], yi, s[1]], [t[0], yi, t[1]]); else m.quad([t[0], yi, t[1]], [s[0], yi, s[1]], [q[0], yo, q[1]], [p[0], yo, p[1]]) }
}
const back = R - 1.5
/** Glass drum behind the fins and the fins themselves, for one stretch of an arc. */
const fins = (k: number, from: number, to: number): Draw => (m, ctx, near) => {
  const g = G(ctx), [b0, b1] = ARCS[k], n = Math.round((b0 - b1) / STEP), i0 = Math.round(n * from), i1 = Math.round(n * to), w = (b0 - b1) / n
  m.glass(...PANE.nearBlack, 0.4, 11 + k, { rooms: ROOMS.office, spandrel: 0.16, joints: 2 })
  { const every = near ? 1 : 2; let u = i0 * 3; for (let i = i0; i < i1; i += every) { const j = Math.min(i1, i + every), p = ringAt(b0 - i * w, back), q = ringAt(b0 - j * w, back), a = Math.min(g(...p), g(...q)) - 0.6, v = (a - 34.6) / 3.75 + 3; m.quad([p[0], a, p[1]], [q[0], a, q[1]], [q[0], Y.eaves + 0.6, q[1]], [p[0], Y.eaves + 0.6, p[1]], u, v, u + (j - i) * 3, (Y.eaves + 0.6 - 34.6) / 3.75 + 3); u += (j - i) * 3 } }
  for (let i = i0; i < i1; i++) {
    const b = b0 - (i + 0.5) * w, p = ringAt(b, R), a = Math.min(g(...p), g(...ringAt(b, back))) - 0.6, tall = i % 2 === 0, t = tall ? 60.6 : 57.4, dip = near ? 0.9 : 0
    m.push().move(p[0], 0, p[1]).turn(b - 180).look(stone(near)); const h = 0.9, v = (y: number) => y
    m.quad([-h, a, 0], [h, a, 0], [h, t - dip, 0], [-h, t - dip, 0], 0, v(a), 1, v(t - dip)).quad([h, a, 0], [h, a, -1.5], [h, t, -1.5], [h, t - dip, 0], 1, v(a), 1.85, v(t)).quad([-h, a, -1.5], [-h, a, 0], [-h, t - dip, 0], [-h, t, -1.5], 1, v(a), 1.85, v(t))
    if (near || !tall) m.quad([-h, t - dip, 0], [h, t - dip, 0], [h, t, -1.5], [-h, t, -1.5])
    if (near && tall) { m.look({ col: 0x9da2a5, rough: 0.45, metal: 0.6 }); for (const e of [-1, 1]) m.bar([e * 0.55, t - 0.6, -0.5], [e * 0.95, 62.05, 1.7], 0.06, 0.06, 4) }
    m.pop()
  }
}
/** Ring roof: thin light grey plate that rises outwards, 2.4 m over the fins, 3.4 m over the terrace; the same plate runs along the court. */
const roof: Draw = (m, ctx, near) => {
  const ro = R + 2.4, ri = R - 3.4, yo = 62.6, yi = 61.5, t = 0.28, st = near ? STEP : 9
  for (const [b0, b1] of ARCS) { m.look(mat(near, TEX.acp_panel, 0xb7bcbf, { rough: 0.45, metal: 0.25, age: 0.45 })); band(m, b0, b1, ro, ri, yo, yi, st, true); curve(m, b0, b1, ro, yo - t, yo, st, 1); m.look(mat(near, TEX.acp_panel, 0xa9adae, { rough: 0.5, metal: 0.1, age: 0.2 })); band(m, b0, b1, ro, ri, yo - t, yi - t, st, false)
    m.look({ col: 0xb7bcbf, rough: 0.5 }); for (const [b, e] of [[b0, -1], [b1, 1]] as const) { const p = ringAt(b, ro), q = ringAt(b, ri), a = e < 0 ? q : p, c = e < 0 ? p : q, ya = e < 0 ? yi : yo, yc = e < 0 ? yo : yi; m.quad([a[0], ya - t, a[1]], [c[0], yc - t, c[1]], [c[0], yc, c[1]], [a[0], ya, a[1]]) }
    // Low glazed wall between the terrace and the plate, seen from above and from the higher floors around.
    if (near) { m.look({ col: 0x6f7478, rough: 0.5 }); const n = Math.round((b0 - b1) / st); for (let i = 0; i < n; i++) { const p = ringAt(b0 + (b1 - b0) * i / n, ri + 0.4), q = ringAt(b0 + (b1 - b0) * (i + 1) / n, ri + 0.4); m.quad([q[0], Y.terrace, q[1]], [p[0], Y.terrace, p[1]], [p[0], yi, p[1]], [q[0], yi, q[1]]) } } }
  for (const [A, B] of [[WEDGE[0], WEDGE[1]], [WEDGE[2], WEDGE[3]]] as const) on(m, A, B, L => { m.look(mat(near, TEX.acp_panel, 0xb7bcbf, { rough: 0.45, metal: 0.25, age: 0.45 })); m.box(L / 2, yi - t, -1.6, L, t, 5.2, near ? '' : 'nb') })
  // Reddish terrace: the drum less the court.
  const poly: P[] = []; for (let b = 67.6; b < 380.9; b += near ? 6 : 12) poly.push(ringAt(b, R - 1.2)); poly.push(ringAt(380.9, R - 1.2), WEDGE[2], WEDGE[1]); m.look(mat(near, TEX.concrete, 0xa0857a, { rough: 0.9, age: 0.7 })).cap(poly, Y.terrace)
}
/** The court: glass between red piers on its two long sides, red wall at its inner end. guess: nothing but its plan and its roof edge is seen in the pictures. */
const court: Draw = (m, ctx, near) => {
  const g = G(ctx); for (let i = 0; i < 3; i++) { const s = side(WEDGE[i], WEDGE[i + 1]), y = foot(s, g); on(m, s.A, s.B, L => {
    if (i === 1) { m.look(stone(near)); face(m, 0, L, y, Y.eaves, 0, 0, y, L * 0.55, Y.eaves); return }
    m.glass(0x2a3338, 0.6, 0.45, 23 + i, { rooms: ROOMS.office, spandrel: 0.18, joints: 2 }); face(m, 0, L, y, Y.eaves, -0.4, 0, (y - 34.6) / 3.75 + 3, Math.round(L / 1.5), (Y.eaves - 34.6) / 3.75 + 3); m.look(stone(near)); const n = 7; for (let k = 0; k <= n; k++) { const x = 0.9 + (L - 1.8) * k / n; if (near) m.box(x, y, -0.2, 1.8, Y.eaves - y, 0.8, 'nbt'); else face(m, x - 0.9, x + 0.9, y, Y.eaves, 0.1) } }) }
}
/** Things on the terrace, placed from both aerial pictures (+-4 m): green cooling box, white house, grey curved roof west of the raised block, ducts. */
const top: Draw = (m, ctx, near) => {
  const at = (b: number, r: number) => ringAt(b, r); { const p = at(312, 38); shed(m, near, p[0], p[1], 42, 7.5, 5, Y.terrace, 3.4, 0x8fbf9f); const q = at(318, 43.5); if (near) shed(m, near, q[0], q[1], 42, 6, 2.6, Y.terrace, 2.4, 0xc9cdca) }
  { const p = at(8, 41); shed(m, near, p[0], p[1], 32, 12, 8, Y.terrace, 4.2, 0xdedfda, TEX.plaster_stained); if (near) shed(m, near, p[0] - 3, p[1] + 9, 32, 7, 5, Y.terrace, 3, 0xd4d3cc, TEX.plaster_stained) }
  // Crescent roof
  const out: P[] = [], n = near ? 12 : 5; for (let i = 0; i <= n; i++) { const t = i / n; out.push(at(250 + 95 * t, 34 + 4 * Math.sin(t * Math.PI) - 1.5 * t)) } for (let i = n; i >= 0; i--) { const t = i / n; out.push(at(252 + 91 * t, 25 + 7 * t * t)) }
  m.look(mat(near, TEX.corrugated, 0x8f979a, { rough: 0.5, metal: 0.3 })).prism(out, Y.terrace, 61.6, false); for (let i = 0; i < n; i++) { const a = out[i], b = out[i + 1], c = out[2 * n - i], d = out[2 * n + 1 - i]; m.quad([a[0], 61.6, a[1]], [d[0], 61.6, d[1]], [c[0], 61.6, c[1]], [b[0], 61.6, b[1]]) }
  if (near) { m.look(mat(true, TEX.galvanised, 0xa9b0b2, { rough: 0.5, metal: 0.6 })); for (const [b, r, h, w, d] of [[345, 30, 20, 9, 1.2], [100, 34, 10, 14, 1.4], [120, 26, 60, 10, 1.6], [150, 36, 80, 8, 1.4]] as const) { const p = at(b, r); m.push().move(p[0], 0, p[1]).turn(h).box(0, Y.terrace + 0.3, 0, w, 0.9, d, '').pop() } for (const [b, r] of [[95, 26], [108, 30], [135, 30], [160, 30]] as const) { const p = at(b, r); shed(m, true, p[0], p[1], b, 3.4, 2.6, Y.terrace, 2.3, 0xc3c7c6) } }
}
/** Front frame: x to the right along the chord, z out along the axis, origin in the centre of the circle. */
const front = (m: Mesher, f: () => void) => { m.push().move(C[0], 0, C[1]).turn(AXIS - 180); f(); m.pop() }
const pt = (t: number, r: number): P => [r * Math.sin(t * rad), r * Math.cos(t * rad)]
/** Curved strip in the front frame, t in degrees from the axis, right positive. */
function arc(m: Mesher, t0: number, t1: number, r: number, y0: number, y1: number, step: number, us = 0.55, inside = false) { const n = Math.max(1, Math.round((t1 - t0) / step)); for (let i = 0; i < n; i++) { const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, p = pt(a, r), q = pt(b, r), u = a * rad * r * us, v = b * rad * r * us; if (inside) m.quad([q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]]); else m.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], u + 40, y0, v + 40, y1) } }
function level(m: Mesher, t0: number, t1: number, ro: number, ri: number, y: number, step: number, up: boolean) { const n = Math.max(1, Math.round((t1 - t0) / step)); for (let i = 0; i < n; i++) { const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, p = pt(a, ro), q = pt(b, ro), s = pt(b, ri), k = pt(a, ri); if (up) m.quad([p[0], y, p[1]], [q[0], y, q[1]], [s[0], y, s[1]], [k[0], y, k[1]]); else m.quad([k[0], y, k[1]], [s[0], y, s[1]], [q[0], y, q[1]], [p[0], y, p[1]]) } }
/** Radial wall at angle t from ro in to ri; `e` 1 looks to larger t, -1 to smaller. */
function cheek(m: Mesher, t: number, ro: number, ri: number, y0: number, y1: number, e: number, y1o = y1) { const p = pt(t, ro), q = pt(t, ri); if (e > 0) m.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1o, p[1]]); else m.quad([q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1o, p[1]], [q[0], y1, q[1]]) }
/** Bearings off the axis where the parts of the front meet, degrees. */
const S = { pier: 5.3, crown: 19, shoulder: 23.4, slot: 26, end: FRONT }
/** Lower half: the long curved wall over the dark recess with the way in. */
const base: Draw = (m, ctx, near) => front(m, () => {
  const g = G(ctx), st = near ? 2.9 : 9.7, F = FRONT, yg = 34.2
  m.look(stone(near)); arc(m, -F, F, R, Y.lip, Y.sill, st); level(m, -F, F, R, R - 1, Y.sill, st, true); cheek(m, -F, R, back, 34, Y.sill, -1); cheek(m, F, R, back, 34, Y.sill, 1)
  if (near) { arc(m, -F, F, R - 1, Y.deck, Y.sill, st, 0.55, true) } m.look({ ...stone(near), age: 0.1 }); arc(m, F - 2.2, F, R, yg - 0.6, Y.lip, 9); arc(m, -F, -F + 2.2, R, yg - 0.6, Y.lip, 9); cheek(m, F - 2.2, R, R - 9, yg - 0.6, Y.lip, -1); cheek(m, -F + 2.2, R, R - 9, yg - 0.6, Y.lip, 1)
  // Way in: glass hall under the wall, dark ceiling with round lamps, a pair of piers on the axis.
  m.glass(0x39444a, 0.5, 0.75, 31, { rooms: ROOMS.lobby, spandrel: 0.1, joints: 2 }); { const n = near ? 6 : 1; for (let i = 0; i < n; i++) { const a = pt(-26.8 + 53.6 * i / n, R - 9), b = pt(-26.8 + 53.6 * (i + 1) / n, R - 9); m.quad([a[0], yg - 0.6, a[1]], [b[0], yg - 0.6, b[1]], [b[0], Y.lip, b[1]], [a[0], Y.lip, a[1]], i * 4, 0, i * 4 + 4, 2) } }
  m.look({ col: 0x4a4341, rough: 0.8, age: 0.2 }); level(m, -F, F, R, R - 9, Y.lip, st, false)
  m.look(stone(near)); for (const t of [-1.7, 1.7]) { const p = pt(t, R - 1.6); m.box(p[0], yg - 0.6, p[1], 1.3, Y.lip - yg + 0.6, 2.4, near ? 'bt' : 'nbt') }
  if (near) { m.look({ col: 0xfff0d2, glow: 0.9 }); for (let i = 0; i < 11; i++) { const p = pt(-24 + 4.8 * i, R - 3.2); m.box(p[0], Y.lip - 0.05, p[1], 0.35, 0.06, 0.35, 't') } }
  // Name of the company in small steel letters, low on the wall. Only "...CES" is readable in the photo; the rest is the name of the building. guess: where the line begins.
  if (near) { m.look({ col: 0xd9dcde, rough: 0.35, metal: 0.5, glow: 0.25 }); const H = 0.62, words = ['TATA', 'CONSULTANCY', 'SERVICES'], w = words.map(s => textWidth(s, H)); let x = -9.4; words.forEach((s, i) => { const t = Math.asin((x + w[i] / 2) / R) / rad; m.push().turn(-t).move(0, 0, R + 0.02); letters(m, s, 0, 46.6, 0, H, 0.06); m.pop(); x += w[i] + 0.5 }) }
})
/** Upper half: pier with slots, raised block, openings with balconies, shoulders, glass slots, end piers. */
const upper: Draw = (m, ctx, near) => front(m, () => {
  const st = near ? 2.4 : 9.5, cx = R * Math.sin(S.crown * rad), cz = R * Math.cos(S.crown * rad), zi = 21, inR = R - 11
  m.look(stone(near)); arc(m, -S.crown, S.crown, R, Y.open, Y.crown, st)
  if (!near) arc(m, -S.pier, S.pier, R, Y.sill, Y.open, 5.3)
  else for (const e of [-1, 1]) { // the pier: plain middle, then the ladder of slots, then a narrow strip set back a little
    const T = (a: number, b: number): [number, number] => e > 0 ? [a, b] : [-b, -a]; arc(m, ...T(0, 3.1), R, Y.sill, Y.open, 3.1); const [a, b] = T(3.1, 4.95), n = 7, p = 1.4, h = 0.6
    for (let k = 0; k <= n; k++) { const y0 = k ? Y.sill + 0.25 + (k - 1) * p + h : Y.sill, y1 = k < n ? Y.sill + 0.25 + k * p : Y.open; m.look(stone(true)); if (y1 > y0) arc(m, a, b, R, y0, y1, 9); if (k < n) { level(m, a, b, R, R - 0.7, y1, 9, true); level(m, a, b, R, R - 0.7, y1 + h, 9, false); cheek(m, e > 0 ? a : b, R, R - 0.7, y1, y1 + h, e); m.look({ col: 0x14181b, rough: 0.35 }); arc(m, a, b, R - 0.7, y1, y1 + h, 9) } }
    m.look(stone(true)); arc(m, ...T(4.95, S.pier), R - 0.12, Y.sill, Y.open, 9)
  }
  // Raised block: roof, flanks and back.
  m.look(mat(near, TEX.concrete, 0xa58a7e, { rough: 0.9, age: 0.7 })); { const poly: P[] = []; const n = near ? 14 : 4; for (let i = 0; i <= n; i++) poly.push(pt(-S.crown + 2 * S.crown * i / n, R)); poly.push([cx, zi], [-cx, zi]); m.cap(poly, Y.crown - (near ? 0.6 : 0)); if (near) { m.look(stone(true)); arc(m, -S.crown, S.crown, R - 0.45, Y.crown - 0.6, Y.crown, st, 0.55, true); level(m, -S.crown, S.crown, R, R - 0.45, Y.crown, st, true) } }
  m.look(stone(near)); const zo = inR * Math.cos(S.crown * rad); for (const e of [-1, 1]) { const q = (z0: number, z1: number, y0: number) => { const a: [number, number] = e > 0 ? [z0, z1] : [z1, z0]; m.quad([e * cx, y0, a[0]], [e * cx, y0, a[1]], [e * cx, Y.crown, a[1]], [e * cx, Y.crown, a[0]]) }; q(cz, zo, Y.open); q(zo, zi, Y.terrace); if (near) m.box(e * (cx - 0.22), Y.crown - 0.6, (cz + zi) / 2, 0.44, 0.6, cz - zi, 'b') }
  m.quad([cx, Y.terrace, zi], [-cx, Y.terrace, zi], [-cx, Y.crown, zi], [cx, Y.crown, zi])
  // Terraces behind the openings: floor, dark ceiling, glass at the back.
  m.look({ col: 0x2b2a2b, rough: 0.85, age: 0 }); level(m, -S.crown, S.crown, R, inR, Y.open, st, false); m.look(mat(near, TEX.ceramic_tile, 0x9a8a80, { rough: 0.8 })); level(m, -FRONT, FRONT, R - 1, inR, Y.deck, near ? 5 : 15, true)
  m.glass(0x1f272c, 0.45, 0.5, 37, { rooms: ROOMS.office, spandrel: 0.12, joints: 2 }); for (const e of [-1, 1]) { const a = pt(e > 0 ? 1 : -FRONT, inR), b = pt(e > 0 ? FRONT : -1, inR); m.quad([a[0], Y.deck, a[1]], [b[0], Y.deck, b[1]], [b[0], Y.open, b[1]], [a[0], Y.open, a[1]], 0, 0, 12, 3) }
  for (const e of [-1, 1]) {
    const T = (a: number, b: number): [number, number] => e > 0 ? [a, b] : [-b, -a]
    m.look(stone(near)); cheek(m, e * S.pier, R, inR, Y.deck, Y.open, e) // side of the pier
    arc(m, ...T(S.crown, S.shoulder), R - 2.5, Y.deck, 59.2, 5); cheek(m, e * S.crown, R - 2.5, inR, Y.deck, Y.open, -e, 59.4); cheek(m, e * S.shoulder, R - 2.5, inR, Y.deck, 60, e, 59.2) // shoulder
    { const a = pt(e * S.crown, R - 2.5), b = pt(e * S.shoulder, R - 2.5), c = pt(e * S.shoulder, inR), d = pt(e * S.crown, inR), q = e > 0 ? [a, b, c, d] : [b, a, d, c]; m.quad([q[0][0], 59.2, q[0][1]], [q[1][0], 59.2, q[1][1]], [q[2][0], 60.3, q[2][1]], [q[3][0], 60.3, q[3][1]]) }
    m.glass(0x20282d, 0.6, 0.4, 41, { spandrel: 0.12, joints: 2 }); { const [a, b] = T(S.shoulder, S.slot), p = pt(a, R - 3.4), q = pt(b, R - 3.4); m.quad([p[0], Y.deck, p[1]], [q[0], Y.deck, q[1]], [q[0], 59.6, q[1]], [p[0], 59.6, p[1]], 0, 0, 2, 2.2) }
    m.look(stone(near)); arc(m, ...T(S.slot, S.end), R, Y.sill, 58.6, 5); cheek(m, e * S.slot, R, R - 4, Y.deck, 60.4, -e, 58.6); cheek(m, e * S.end, R, R - 4, Y.sill, 60.4, e, 58.6); { const a = pt(e * S.slot, R), b = pt(e * S.end, R), c = pt(e * S.end, R - 4), d = pt(e * S.slot, R - 4), q = e > 0 ? [a, b, c, d] : [b, a, d, c]; m.quad([q[0][0], 58.6, q[0][1]], [q[1][0], 58.6, q[1][1]], [q[2][0], 60.4, q[2][1]], [q[3][0], 60.4, q[3][1]]) }
    if (!near) continue
    // Balcony band half way up, its slab and its ceiling.
    m.look(stone(true)); const [a, b] = T(S.pier, S.crown + 0.6); arc(m, a, b, R - 1.3, 56.7, 58.2, 2.4); arc(m, a, b, R - 1.7, 57.1, 58.2, 4, 0.55, true); level(m, a, b, R - 1.3, R - 1.7, 58.2, 4, true); m.look({ col: 0x2b2a2b, rough: 0.85, age: 0 }); level(m, a, b, R - 1.3, R - 8, 56.7, 4, false); m.look({ col: 0x8a7a72, rough: 0.8 }); level(m, a, b, R - 1.7, R - 8, 57.1, 4, true)
    m.look({ col: 0xfff2d8, glow: 0.9 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const p = pt(e * (7.5 + i * 4), R - 2.4 - j * 2.9); m.quad([p[0] - 0.13, Y.open - 0.02, p[1] - 0.13], [p[0] + 0.13, Y.open - 0.02, p[1] - 0.13], [p[0] + 0.13, Y.open - 0.02, p[1] + 0.13], [p[0] - 0.13, Y.open - 0.02, p[1] + 0.13]); if (j < 2) { const q = pt(e * (7.5 + i * 4), R - 2.4 - j * 2.6); m.quad([q[0] - 0.13, 56.68, q[1] - 0.13], [q[0] + 0.13, 56.68, q[1] - 0.13], [q[0] + 0.13, 56.68, q[1] + 0.13], [q[0] - 0.13, 56.68, q[1] + 0.13]) } }
  }
  if (near) { m.look({ col: 0xc6cacc, rough: 0.5 }); for (const t of [-14, -8, 8, 14]) { const p = pt(t, R + 0.02); m.push().move(p[0], 0, p[1]).turn(-t).box(0, Y.open + 1.1, 0.06, 0.42, 0.16, 0.14, 'n').pop() } }
})
export const GATE = { house: [[-591.2, -643.8], [-591.2, -632.2], [-561.2, -632.2], [-561.2, -643.8]] as const, y: 35.35, top: 40.7 }
/** Gate house: rubble stone, doors, a thin wide roof plate with a dark underside and round lamps, the name on a gold slab. Outline v5ca30016d8. */
const gatehouse: Draw = (m, ctx, near) => {
  const r = order(GATE.house), g = G(ctx); m.look(mat(near, TEX.stone_rubble, 0x9d9484, { rough: 0.95, age: 0.3 })).prism(r, 34.6, near ? 39.9 : 40.7, !near); const plate: P[] = [[-595.2, -645], [-595.2, -628.7], [-560.2, -628.7], [-560.2, -645]]; if (!near) return
  m.look({ col: 0xd3d5d3, rough: 0.6, age: 0.5 }); m.prism(plate, 40, 40.7); m.look({ col: 0x34332f, rough: 0.8, age: 0.1 }).cap(plate, 40, false); m.look({ col: 0xfff0d2, glow: 0.95 }); for (let x = -593; x < -561; x += 4.4) m.lathe(x, 39.93, -630.4, [[0, 0], [0.42, 0], [0.42, 0.06]], 10); for (const z of [-634, -638.5, -642.5]) m.lathe(-593.3, 39.93, z, [[0, 0], [0.42, 0], [0.42, 0.06]], 10)
  // South side: two doors and a window for the guards. West side: the slab and a door.
  on(m, [-591.2, -632.2], [-561.2, -632.2], () => { for (const [x, w] of [[5.5, 3.4], [15.2, 3.4]] as const) { m.look({ col: 0x26292b, rough: 0.5 }); m.box(x, 34.9, 0.02, w + 0.3, 3.35, 0.12, 'nb'); m.glass(...GLASS.grey, 0.95, 5, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); face(m, x - w / 2, x + w / 2, 35.2, 38.1, 0.1, 0, 0, 3, 0.9) } m.look({ col: 0x26292b, rough: 0.5 }).box(24, 36.2, 0.02, 4.4, 1.7, 0.1, 'n'); m.glass(...GLASS.grey, 0.95, 6, { rooms: ROOMS.office, spandrel: 0, joints: 2 }); face(m, 22, 26, 36.35, 37.75, 0.09, 0, 0.3, 3, 0.8) })
  on(m, [-591.2, -643.8], [-591.2, -632.2], () => { m.look({ col: 0xb8996a, rough: 0.4, metal: 0.45, glow: 0.12 }).box(3, 35.5, 0.1, 3, 2.7, 0.16, 'n'); m.look({ col: 0x4a3a22, rough: 0.5, metal: 0.3 }); letters(m, 'TATA', 3, 37.1, 0.2, 0.26, 0.02); letters(m, 'CONSULTANCY', 3, 36.7, 0.2, 0.2, 0.02); letters(m, 'SERVICES', 3, 36.35, 0.2, 0.2, 0.02); letters(m, 'DECCAN PARK', 3, 35.9, 0.2, 0.16, 0.02); m.look({ col: 0x26292b, rough: 0.5 }).box(8.4, 34.9, 0.02, 3.6, 3.35, 0.12, 'nb'); m.glass(...GLASS.grey, 0.95, 7, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); face(m, 6.8, 10, 35.2, 38.1, 0.1, 0, 0, 3, 0.9) })
  // Barrier over the way in, open, and its post.
  const y = g(-561, -629.5); m.look({ col: 0xe8b21c, rough: 0.5 }).box(-560.4, y, -629.6, 0.35, 1.1, 0.35, 'b'); m.push().move(-560.4, y + 1, -629.4).turn(90).roll(74); for (let i = 0; i < 8; i++) m.look({ col: i % 2 ? 0xc22a22 : 0xeeeeea, rough: 0.5 }).box(0.3 + i * 0.62, -0.05, 0, 0.62, 0.1, 0.06, ''); m.pop()
}
/** Rubble wall with a black fence along the main road. */
export const FENCE: readonly P[] = [[-600.6, -628.4], [-600.6, -662], [-600.8, -700], [-598.4, -728], [-594.6, -752], [-590.4, -775]]
const fence: Draw = (m, ctx, near) => {
  if (!near) return; const g = G(ctx)
  for (let i = 0; i + 1 < FENCE.length; i++) { const s = side(FENCE[i + 1], FENCE[i]), n = Math.max(1, Math.round(s.L / 6)); for (let k = 0; k < n; k++) { const A = along(s, k / n), B = along(s, (k + 1) / n), a = g(...A), b = g(...B), L = s.L / n; for (const [P0, P1, ya, yb] of [[A, B, a, b], [B, A, b, a]] as const) on(m, P0, P1, () => { m.look(mat(true, TEX.stone_rubble, 0x988f80, { rough: 0.95, age: 0.5 })); m.quad([0, ya - 0.6, 0.22], [L, yb - 0.6, 0.22], [L, yb + 1.1, 0.22], [0, ya + 1.1, 0.22]); m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.16, col: 0x1b1d1f, rough: 0.5, metal: 0.4 }, BUCKET.CUT); if (P0 === A) m.quad([0, ya + 1.2, 0], [L, yb + 1.2, 0], [L, yb + 2.5, 0], [0, ya + 2.5, 0]) }); m.push(); m.look({ col: 0xb7b0a2, rough: 0.85, age: 0.5 }); const dx = B[0] - A[0], dz = B[1] - A[1], nx = -dz / L * 0.26, nz = dx / L * 0.26; m.quad([A[0] + nx, a + 1.1, A[1] + nz], [B[0] + nx, b + 1.1, B[1] + nz], [B[0] - nx, b + 1.1, B[1] - nz], [A[0] - nx, a + 1.1, A[1] - nz]); m.look(mat(true, TEX.stone_rubble, 0x988f80, { rough: 0.95 })).box(A[0], a - 0.6, A[1], 0.6, 2.3, 0.6, 'b'); m.look({ col: 0x1b1d1f, rough: 0.5 }).bar([A[0], a + 2.45, A[1]], [B[0], b + 2.45, B[1]], 0.03, 0.03, 4); m.pop() } }
}
/** Rock garden before the gate house: round boulders on a bank, as in the visitors' photo. guess: how many and how large. */
const rocks: Draw = (m, ctx, near) => { if (!near) return; const g = G(ctx); m.look({ tex: TEX.granite_rock, col: 0xb09a80, tri: true, rough: 0.95 }); for (const [x, z, r, h] of [[-596.8, -650, 1.5, 1.2], [-594.6, -653.4, 1, 0.8], [-590, -652.5, 2.1, 1.9], [-585.5, -650.4, 1, 0.7], [-578, -651, 1.4, 1], [-597.4, -658, 1.1, 0.8]] as const) m.lathe(x, g(x, z) - 0.3, z, [[r, 0], [r * 1.05, h * 0.35], [r * 0.8, h * 0.8], [r * 0.4, h + 0.15], [0, h + 0.25]], 9) }
export const tcs: readonly (readonly [string, Draw])[] = [['drum W', fins(0, 0, 0.5)], ['drum N', fins(0, 0.5, 1)], ['drum E', fins(1, 0, 0.5)], ['drum S', fins(1, 0.5, 1)], ['front, lower half', base], ['front, upper half', upper], ['ring roof', roof], ['court', court], ['roof things', top], ['gate house', gatehouse], ['road wall', fence], ['rocks', rocks]]
