// The whole skyline: every building as plain walls, a roof and two rooftop boxes, about 20 to 40 triangles each. Always loaded.
// The facade shader draws its windows, so the same mesh serves the middle distance as well.
import { BLIND, cellHash, hasPlinth, lowOf, OPEN, PAT, plantRoom, plinthBays, type P2, type Plan, type Wall } from './plan.ts'
import { front } from './shops.ts'
import { LV, MODE, Skin } from './skin.ts'
export const sq = (hex: string | number) => { const h = typeof hex === 'string' ? parseInt(hex.slice(1), 16) : hex; return [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => { v /= 255; return Math.round(Math.sqrt(v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * 255) }) as [number, number, number] }
export const paint = (k: Skin, hex: string | number, rough = 0.85, metal = 0, glow = 0, dirt = 0.4) => { const c = sq(hex); return k.attr(c[0], c[1], c[2], 0, rough * 255, metal * 255, glow * 255, dirt * 255) }
export const rnd = (pl: Plan, n: number) => (cellHash(pl.seed, n, 900) >>> 8 & 0xffff) / 65535
/** Roof shapes that are not flat: shared by all levels so that the outline never changes. */
export const pitched = (pl: Plan) => pl.poly.length === 4 && Math.abs(pl.area - 4 * pl.hw * pl.hd) < 0.12 * pl.area && (pl.st.roof === 'sheet' || pl.st.roof === 'tile' && rnd(pl, 1) < 0.45) && pl.hd < 9
export const eave = (pl: Plan) => pitched(pl) ? pl.top - Math.min(pl.st.roof === 'tile' ? 2.2 : 1.1, pl.hd * (pl.st.roof === 'tile' ? 0.42 : 0.22)) : pl.top
export const roofKind = (pl: Plan) => { const r = pl.st.roof, q = rnd(pl, 2); return r === 'sheet' ? 3 : r === 'plant' ? (q < 0.5 ? 4 : 1) : r === 'bare' ? 0 : q < 0.24 ? 1 : 0 }
/** A sheet roof on the terrace: a room of brick and tin, or `open`, a shade on posts. */
export interface Shed { x: number; z: number; hw: number; hd: number; h: number; col: number; open: boolean }
/** A row of solar panels: middle, half length along the building's axis, half depth, and which way it leans (towards the south). */
export interface Row { x: number; z: number; hw: number; hd: number; s: number }
/** Water tanks, stair head, plant, panels and sheds: where they stand on the roof, for all levels. Shares counted by eye on the owner's aerial pictures of Madhapur, Raidurg and Mindspace
 *  (docs/research/buildings-render.md): about 60 office roofs in 100 carry fields of solar panels, 35 to 40 houses in 100 a sheet roof on the terrace, half of these bright blue. */
export function rooftop(pl: Plan) {
  const t = pl.st.top, room = Math.min(pl.hw, pl.hd), out: { stair?: { x: number; z: number; hw: number; hd: number; h: number }; tanks: { x: number; z: number; r: number; h: number; lift: number; col: number }[]; plant: { x: number; z: number; hw: number; hd: number; y0: number; h: number; room: boolean; col: number }[]; shed?: Shed; /** fields of solar panels: one row each */ pv: Row[]; cols: { x: number; z: number; h: number }[] } = { tanks: [], plant: [], pv: [], cols: [] }
  if (room < 1.6 || pitched(pl) || plantRoom(pl.rec)) return out
  const at = (u: number, v: number): P2 => [pl.mx + pl.ox * u - pl.oz * v, pl.mz + pl.oz * u + pl.ox * v], inPoly = (q: P2, m: number) => pl.walls.every(w => (q[0] - w.ax) * w.nx + (q[1] - w.az) * w.nz < -m)
  const big = pl.st.roof === 'plant', sw = big ? Math.min(6, pl.hw * 0.4) : Math.min(1.75, pl.hw * 0.45), sd = big ? Math.min(4.5, pl.hd * 0.45) : Math.min(1.35, pl.hd * 0.45), su = (rnd(pl, 3) < 0.5 ? -1 : 1) * (pl.hw - sw - (big ? pl.hw * 0.25 : 0.25)), sv = (rnd(pl, 4) < 0.5 ? -1 : 1) * (pl.hd - sd - (big ? pl.hd * 0.2 : 0.25))
  if (rnd(pl, 5) < t.stair) { const q = at(su, sv); if (inPoly(q, Math.min(sw, sd) * 0.8)) out.stair = { x: q[0], z: q[1], hw: sw, hd: sd, h: big ? 3.6 : 2.45 } }
  // Big flat roofs carry chillers in rows on a frame, pale green or light grey, and a second plant room behind louvres. guess: which roof has which; no roof plans are published.
  const cool = rnd(pl, 42) < 0.45 ? 0xa9c2ae : 0xc9cccb
  if (big && pl.area > 420) {
    const n = Math.min(9, Math.floor(pl.hw * 2 / 5.2)), side = rnd(pl, 11) < 0.5 ? 1 : -1, off = rnd(pl, 12) * 0.2; for (let i = 0; i < n; i++) { if (rnd(pl, 20 + i) < 0.16) continue; const q = at((i - (n - 1) / 2) * 4.3 + off * pl.hw, side * pl.hd * (0.42 + off)); if (inPoly(q, 1.8) && !(out.stair && Math.hypot(q[0] - out.stair.x, q[1] - out.stair.z) < out.stair.hw + 2.4)) out.plant.push({ x: q[0], z: q[1], hw: 1.7, hd: 1.05, y0: 0.45, h: 2.1, room: false, col: cool }) }
    if (pl.area > 1100) { const q = at(-Math.sign(su || 1) * pl.hw * 0.42, -Math.sign(sv || 1) * pl.hd * 0.3), w = Math.min(9, pl.hw * 0.26), d = Math.min(5, pl.hd * 0.26); if (inPoly(q, Math.max(w, d))) out.plant.push({ x: q[0], z: q[1], hw: w, hd: d, y0: 0, h: 3.1, room: true, col: 0x9ea3a4 }) }
  }
  // Solar panels in rows over what is left of the roof of an office, never within 1.6 m of the parapet or of anything that stands there.
  if (big && pl.area > 380 && pl.st.id !== 'apt_tower' && rnd(pl, 40) < 0.6) {
    const share = 0.35 + 0.6 * rnd(pl, 43), from = rnd(pl, 44) < 0.5 ? 1 : -1, s = pl.ox >= 0 ? 1 : -1, n = Math.floor((2 * pl.hd - 3) / 3.1), m = Math.max(1, Math.round((2 * pl.hw - 3) / 13)), len = (2 * pl.hw - 3) / m
    for (let i = 0; i < Math.round(n * share); i++) for (let j = 0; j < m && out.pv.length < 60; j++) {
      const v = from * (pl.hd - 1.5 - 1.55 - i * 3.1), u = (j + 0.5) * len - pl.hw + 1.5, hw = len / 2 - 0.5, q = at(u, v), clear = (o: { x: number; z: number; hw: number; hd: number }) => { const du = (o.x - q[0]) * pl.ox + (o.z - q[1]) * pl.oz, dv = (o.z - q[1]) * pl.ox - (o.x - q[0]) * pl.oz; return Math.abs(du) > o.hw + hw + 0.7 || Math.abs(dv) > o.hd + 1.6 }
      if ([[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]].every(([a, b]) => inside(pl, ...at(u + a * hw, v + b), 0.6)) && (!out.stair || clear(out.stair)) && out.plant.every(clear)) out.pv.push({ x: q[0], z: q[1], hw, hd: 1, s })
    }
  }
  if (rnd(pl, 6) < t.tank) { const n = pl.area > 260 ? 3 : pl.area > 130 ? 2 : 1, r = pl.area > 90 ? 0.72 : 0.58; for (let i = 0; i < n; i++) { const onStair = !!out.stair && !big && i === 0 && rnd(pl, 7) < 0.55, q = onStair ? [out.stair!.x, out.stair!.z] as P2 : at(-su * 0.72 + (i - 1) * r * 2.3 * Math.sign(su), -sv * 0.62); if (inPoly(q, r)) out.tanks.push({ x: q[0], z: q[1], r, h: r * 2.1, lift: onStair ? out.stair!.h : 0.55 + rnd(pl, 8) * 0.9, col: rnd(pl, 9) < 0.72 ? 0x17181a : rnd(pl, 10) < 0.5 ? 0x2a5f9e : 0xd9dbd8 }) } }
  // Sheet roofs on terraces: rooms for a kitchen or a watchman, and shades on posts, often over half of the roof. guess: columns left standing for one more floor on one roof in eleven.
  const id = pl.st.id, low = id === 'mixed_shop' || id === 'house' || id === 'apt_balcony' || id === 'office_small' || id === 'brick_bare', q = rnd(pl, 30), some = id === 'house' ? 0.4 : 0.55
  if (low && room > 3.2 && pl.lv < 10) {
    if (q < some) {
      const c = rnd(pl, 32), col = c < 0.5 ? (c < 0.3 ? 0x4b8fc6 : 0x3f7db4) : c < 0.87 ? (c < 0.7 ? 0xc9cdcf : 0xa9afb2) : c < 0.95 ? 0x9a4b38 : 0x5f7f6a, open = rnd(pl, 36) < 0.55, big = open ? 0.45 + 0.5 * rnd(pl, 37) : 0.3 + 0.25 * rnd(pl, 37)
      for (const f of [1, 0.8, 0.62, 0.48]) {
        const hw = Math.min(9, pl.hw * big * f), hd = Math.min(5, pl.hd * Math.min(0.8, big + 0.1) * f), u = -Math.sign(su) * (pl.hw - hw - 0.35), v = Math.sign(sv) * (pl.hd - hd - 0.35); if (hw < 1.3 || hd < 1.1) break; const c = at(u, v)
        if (![[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([a, b]) => inside(pl, ...at(u + a * hw, v + b * hd), 0.15))) continue
        if (out.stair) { const du = (out.stair.x - c[0]) * pl.ox + (out.stair.z - c[1]) * pl.oz, dv = (out.stair.z - c[1]) * pl.ox - (out.stair.x - c[0]) * pl.oz; if (Math.abs(du) < sw + hw + 0.3 && Math.abs(dv) < sd + hd + 0.3) continue }
        out.shed = { x: c[0], z: c[1], hw, hd, h: (open ? 2.5 : 2.2) + rnd(pl, 31) * 0.4, col, open }; const S = out.shed
        // A tank that would stand in the shed goes up on the stair room, or away.
        out.tanks = out.tanks.filter(t => { const du = (t.x - S.x) * pl.ox + (t.z - S.z) * pl.oz, dv = (t.z - S.z) * pl.ox - (t.x - S.x) * pl.oz; if (Math.abs(du) > hw + t.r + 0.25 || Math.abs(dv) > hd + t.r + 0.25) return true; if (!out.stair || out.tanks.some(o => o !== t && o.lift === out.stair!.h)) return false; t.x = out.stair.x; t.z = out.stair.z; t.lift = out.stair.h; return true }); break
      }
    }
    else if (q > (id === 'brick_bare' ? 0.5 : 0.91)) { const h = 0.7 + rnd(pl, 33) * 1.9; for (const u of pl.hw > 5 ? [-1, 0, 1] : [-1, 1]) for (const v of [-1, 1]) { const c = at(u * (pl.hw - 0.35), v * (pl.hd - 0.35)); if (inPoly(c, 0.15) && !(out.stair && Math.hypot(c[0] - out.stair.x, c[1] - out.stair.z) < sw + 0.3)) out.cols.push({ x: c[0], z: c[1], h }) } }
  }
  return out
}
/** Ground storeys split into shops, by wall. Shops keep the number they have here in every level: the shader hashes it. */
export interface Shop { s0: number; s1: number; i: number; trade: string; h: number; /** real name, as mapped */ name?: string; te?: string; bc?: number }
export function shopsOf(pl: Plan, wi: number): Shop[] {
  const w = pl.walls[wi], out: Shop[] = []; if (w.L < 2.2) return out
  for (const s of w.shops) { let a = Math.max(0.05, s.from * w.L), b = Math.min(w.L - 0.05, s.to * w.L); if (b - a < 1.6) continue; const { name, te, bc } = s, n = name ? 1 : Math.max(1, Math.round((b - a) / 4.6)); for (let j = 0; j < n; j++) out.push({ s0: a + (b - a) * j / n, s1: a + (b - a) * (j + 1) / n, i: out.length, trade: s.trade, h: 0, name, te, bc }) }
  // guess: rows of shops go on past the mapped ones; what nobody mapped stands shut and nameless in six places of ten, the rest is wall with windows.
  if (out.length && pl.st.ground === 'shops' && pl.st.id !== 'mall' && w.kind <= OPEN) {
    out.sort((a, b) => a.s0 - b.s0); let at = 0; for (const e of [...out.map(s => [s.s0, s.s1]), [w.L, w.L]]) { const G = e[0] - at, n = Math.round(G / 4); if (G >= 3.2) for (let j = 0; j < n && out.length < 250; j++) if ((cellHash(w.seed, out.length + j, 205) >>> 9 & 255) < 154) out.push({ s0: at + G * j / n + 0.05, s1: at + G * (j + 1) / n - 0.05, i: out.length, trade: 'closed', h: 0 } as Shop); at = e[1] }
    out.sort((a, b) => a.s0 - b.s0)
  }
  for (const s of out) s.h = cellHash(w.seed, s.i, 200); return out
}
/** The ground floor between the shops of a wall, by the type of the house: parking, office glass, windows; short pieces stay plain. */
export function between(pl: Plan, w: Wall, shops: Shop[]) {
  const out: { a: number; b: number; as: 'stilt' | 'lobby' | 'wall' | 'plain' }[] = [], add = (a: number, b: number, as: 'stilt' | 'lobby' | 'wall' | 'plain') => { if (b - a > 0.02) out.push({ a, b, as }) }
  let at = 0; for (const e of [...shops.map(s => [s.s0, s.s1]), [w.L, w.L]]) {
    const a = at, b = e[0], g = pl.st.ground; at = Math.max(at, e[1]); if (b - a < 3 || w.kind > OPEN) { add(a, b, 'plain'); continue }
    if (g === 'stilt' && pl.lv > 2) add(a, b, 'stilt'); else if ((g === 'lobby' || pl.st.id === 'mall') && pl.lv > 1) add(a, b, 'lobby')
    else { const c = Math.ceil(a / w.bw - 0.02) * w.bw, d = Math.floor(b / w.bw + 0.02) * w.bw; if (d - c < 1) add(a, b, 'plain'); else { add(a, c, 'plain'); add(Math.max(a, c), Math.min(b, d), 'wall'); add(d, b, 'plain') } } // whole bays only, no window cut by a shop
  }
  return out
}
/** The part of a wall below the ground floor where the land falls away: stone or plaster, parking openings, drawn by the shader. */
export function plinthPanel(k: Skin, pl: Plan, w: Wall) { if (!hasPlinth(w)) return; const n = plinthBays(w); k.attr(pl.si | w.kind << 5, pl.pal | pl.scheme << 3 | pl.age << 6, w.seed & 255, w.seed >> 8, w.drop * 10, w.L / n * 32, 0, 0).panel(w, pl.yb, 0, w.L, pl.foot - pl.yb, 0, MODE.PLINTH, 0, w.L / n) }
export function shopPanel(k: Skin, pl: Plan, wi: number, s: Shop, off = 0) {
  const w = pl.walls[wi], bw = Math.min(17, s.s1 - s.s0), q = front(pl, s), p = (t: number) => [w.ax + w.dx * t + w.nx * off, w.az + w.dz * t + w.nz * off], a = p(s.s0), b = p(s.s1), f = pl.yb + lowOf(pl, w), g = pl.yb + pl.gh; k.attr(pl.si | w.kind << 5, pl.pal | pl.scheme << 3 | pl.age << 6, w.seed & 255, w.seed >> 8, q.state | q.col << 2 | (q.t.inside === 'food' ? 64 : q.t.inside === 'desk' ? 128 : 0), bw * 15, pl.gh * 32, pl.fh * 32).face(MODE.SHOPS, w.nx, 0, w.nz)
  const u0 = (s.i + 0.004) / 256, u1 = (s.i + 0.996) / 256, v0 = (f - pl.yb + 8) / 256, v1 = (pl.gh + 8) / 256, A = k.v(a[0], f, a[1], u0, v0), B = k.v(b[0], f, b[1], u1, v0), C = k.v(b[0], g, b[1], u1, v1), D = k.v(a[0], g, a[1], u0, v1); k.tri(A, B, C); k.tri(A, C, D)
}
/** Roof surfaces. `inset` closes the roof below the parapet. */
export function roofs(k: Skin, pl: Plan) {
  const kind = roofKind(pl); k.attr(pl.si | 32, pl.pal, pl.seed & 255, pl.seed >> 8, kind, 32, 96, 96)
  if (!pitched(pl)) { k.cap(pl.poly, pl.st.parapet ? pl.roof : pl.top, MODE.ROOF); return }
  // Two slopes over a rectangle with a small overhang; gables closed with wall.
  const e = eave(pl), t = pl.top, o = 0.35, a = (u: number, v: number, y: number) => [pl.mx + pl.ox * u - pl.oz * v, y, pl.mz + pl.oz * u + pl.ox * v] as const, W = pl.hw + o, D = pl.hd + o, ey = e - (t - e) * o / pl.hd, L = Math.hypot(D, t - ey)
  k.attr(pl.si | 32, pl.pal, pl.seed & 255, pl.seed >> 8, pl.st.roof === 'tile' ? 2 : 3, 32, 96, 96)
  k.quad(a(-W, D, ey), a(W, D, ey), a(W, 0, t), a(-W, 0, t), MODE.ROOF, 0, 8, 2 * W, 8 + L); k.quad(a(W, -D, ey), a(-W, -D, ey), a(-W, 0, t), a(W, 0, t), MODE.ROOF, 0, 8, 2 * W, 8 + L)
  const w = pl.walls[0]; k.wall(pl, { ...w, kind: BLIND }); for (const s of [1, -1]) { const p = a(s * pl.hw, s * pl.hd, e), q = a(s * pl.hw, -s * pl.hd, e), r = a(s * pl.hw, 0, t); k.face(MODE.HOLES + PAT.punched, pl.ox * s, 0, pl.oz * s); const v = (pl.lv > 1 ? 9 : 10) / 256, A = k.v(p[0], p[1], p[2], 0, v), B = k.v(q[0], q[1], q[2], 0.02, v), C = k.v(r[0], r[1], r[2], 0.01, v); k.tri(A, B, C) }
}
/** Shapes that are more than walls and a roof: canopies, temple towers, domes. */
export function special(k: Skin, pl: Plan) {
  const p = pl.st.palettes[pl.pal]
  if (pl.st.pattern === 'open') {
    const th = Math.min(0.9, (pl.top - pl.yb) * 0.18); paint(k, p.trim, 0.4, 0.2, 0.25); const n = pl.poly.length
    for (let i = 0; i < n; i++) { const a = pl.poly[i], b = pl.poly[(i + 1) % n]; k.quad([a[0], pl.top - th, a[1]], [b[0], pl.top - th, b[1]], [b[0], pl.top, b[1]], [a[0], pl.top, a[1]], MODE.PAINT) }
    paint(k, p.wall, 0.5, 0.1, 0); k.cap(pl.poly, pl.top, MODE.PAINT); paint(k, p.wall, 0.6, 0, 0.3); const l = [...pl.poly].reverse(); k.face(MODE.PAINT, 0, -1, 0); const ids = l.map(q => k.v(q[0], pl.top - th, q[1], 0, 0.05)); for (let i = 1; i + 1 < ids.length && ids.length < 6; i++) k.tri(ids[0], ids[i], ids[i + 1])
    for (const [x, z] of posts(pl)) { paint(k, p.wall, 0.5, 0.3, 0, 0.6); k.box(x, pl.foot, pl.top - th, z, 0.17, 0.17, pl.ox, pl.oz, MODE.PAINT) }
  }
  if (pl.st.roof === 'shikhara') { const r = Math.min(pl.hw, pl.hd) * 0.55, u = pl.hw - r * 1.25, x = pl.mx - pl.ox * u, z = pl.mz - pl.oz * u, H = r * 3.2; for (let i = 0; i < 5; i++) { const f = 1 - i * 0.17; paint(k, [p.wall, p.trim, p.wall, p.accent, p.trim][i], 0.8, 0, 0, 0.35); k.box(x, pl.roof + H * i / 5, pl.roof + H * (i + 1) / 5, z, r * f, r * f, pl.ox, pl.oz, MODE.PAINT) } paint(k, 0xc8952b, 0.35, 0.8); k.box(x, pl.roof + H, pl.roof + H + 0.8, z, 0.12, 0.12, pl.ox, pl.oz, MODE.PAINT) }
  if (pl.st.roof === 'dome') {
    const r = Math.min(pl.hw, pl.hd) * 0.5; paint(k, p.trim, 0.55, 0, 0, 0.3); dome(k, pl.mx, pl.top, pl.mz, r, 12); paint(k, p.wall, 0.7, 0, 0, 0.3)
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = pl.mx + pl.ox * a * (pl.hw - 0.6) - pl.oz * b * (pl.hd - 0.6), z = pl.mz + pl.oz * a * (pl.hw - 0.6) + pl.ox * b * (pl.hd - 0.6); paint(k, p.wall, 0.7, 0, 0, 0.3); k.box(x, pl.top - 0.5, pl.top + r * 1.9, z, 0.45, 0.45, pl.ox, pl.oz, MODE.PAINT); paint(k, p.trim, 0.55, 0, 0, 0.2); dome(k, x, pl.top + r * 1.9, z, 0.6, 8) }
  }
}
export function dome(k: Skin, x: number, y: number, z: number, r: number, n: number) {
  const prof = [[0.94, 0], [1.02, 0.28], [0.92, 0.6], [0.62, 0.92], [0.22, 1.12], [0.03, 1.36]]
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) { const a0 = -i / n * 6.2832, a1 = -(i + 1) / n * 6.2832, P = (a: number, q: number[]) => [x + Math.cos(a) * q[0] * r, y + q[1] * r, z + Math.sin(a) * q[0] * r]; k.quad(P(a0, prof[j]), P(a1, prof[j]), P(a1, prof[j + 1]), P(a0, prof[j + 1]), MODE.PAINT) }
}
/** Posts of a canopy: a grid inside the outline. */
/** Is a point inside the outline, whatever its shape, and at least d from every wall? */
const inside = (pl: Plan, x: number, z: number, d: number) => { let odd = false; for (const w of pl.walls) { const L = Math.hypot(w.bx - w.ax, w.bz - w.az), s = Math.max(0, Math.min(L, (x - w.ax) * w.dx + (z - w.az) * w.dz)); if (Math.hypot(x - w.ax - w.dx * s, z - w.az - w.dz * s) < d) return false; if (w.az > z !== w.bz > z && x < w.ax + (z - w.az) / (w.bz - w.az) * (w.bx - w.ax)) odd = !odd } return odd }
export function posts(pl: Plan): P2[] { const o: P2[] = [], nu = Math.max(1, Math.round(pl.hw * 2 / 7)), nv = Math.max(1, Math.round(pl.hd * 2 / 8)); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = (i / nu * 2 - 1) * (pl.hw - 0.6), v = (j / nv * 2 - 1) * (pl.hd - 0.6), q: P2 = [pl.mx + pl.ox * u - pl.oz * v, pl.mz + pl.oz * u + pl.ox * v]; if (inside(pl, q[0], q[1], 0.2) && !pl.onRoad(q[0], q[1])) o.push(q) } return o }

export function cityBuilding(k: Skin, pl: Plan) {
  k.cell(LV.CITY, pl.cell)
  if (pl.st.pattern !== 'open') {
    const e = eave(pl) - pl.yb
    pl.walls.forEach((w, wi) => {
      const f = lowOf(pl, w); plinthPanel(k, pl, w)
      let y = f
      if (w.ground === 'shops') { const s = shopsOf(pl, wi); if (s.length) { for (const q of s) shopPanel(k, pl, wi, q); for (const r of between(pl, w, s)) { const bw = (r.b - r.a) / Math.max(1, Math.round((r.b - r.a) / 2.4)); if (r.as === 'lobby') k.wall(pl, w, bw).panel(w, pl.yb, r.a, r.b, f, pl.gh, MODE.LOBBY, 0, bw); else if (r.b - r.a > 0.3) k.wall(pl, w).panel(w, pl.yb, r.a, r.b, f, pl.gh, r.as === 'stilt' ? MODE.STILT : r.as === 'wall' ? w.pat : MODE.HOLES + w.pat) } y = pl.gh } }
      else if (w.ground === 'stilt' && w.L > 2) { k.wall(pl, w).panel(w, pl.yb, 0, w.L, f, pl.gh, MODE.STILT); y = pl.gh }
      else if (w.ground === 'lobby') { k.wall(pl, w, Math.min(7.9, w.L / Math.max(1, Math.round(w.L / 2.4)))).panel(w, pl.yb, 0, w.L, f, pl.gh, MODE.LOBBY, 0, w.L / Math.max(1, Math.round(w.L / 2.4))); y = pl.gh }
      if (e > y + 0.02) k.wall(pl, w).panel(w, pl.yb, 0, w.L, y, e, w.kind === BLIND || w.L < 1.6 ? MODE.HOLES + w.pat : w.pat)
    })
    roofs(k, pl)
  }
  special(k, pl)
}
export const PANEL = 0x1d2836
/** Corners of a row of panels, lower edge first, seen from above counter-clockwise. */
export const panel = (pl: Plan, q: Row, d = 0): [number[], number[], number[], number[]] => { const c = (u: number, v: number, y: number) => [q.x + pl.ox * u - pl.oz * v, pl.roof + y + d, q.z + pl.oz * u + pl.ox * v]; return [c(-q.hw * q.s, q.hd * q.s, 0.35), c(q.hw * q.s, q.hd * q.s, 0.35), c(q.hw * q.s, -q.hd * q.s, 0.85), c(-q.hw * q.s, -q.hd * q.s, 0.85)] }
/** Tanks, stair heads and plant: a separate run of the index that far blocks do not draw. */
export function cityClutter(k: Skin, pl: Plan) {
  k.cell(LV.EXTRA, pl.cell); const r = rooftop(pl), p = pl.st.palettes[pl.pal]
  if (r.stair) { paint(k, p.wall, 0.85, 0, 0, 0.7); k.box(r.stair.x, pl.roof, pl.roof + r.stair.h, r.stair.z, r.stair.hw, r.stair.hd, pl.ox, pl.oz, MODE.PAINT) }
  for (const a of r.plant) { paint(k, a.col, 0.6, 0.2, 0, 0.5); k.box(a.x, pl.roof + a.y0, pl.roof + a.y0 + a.h, a.z, a.hw, a.hd, pl.ox, pl.oz, MODE.PAINT) }
  if (r.shed) { const s = r.shed; paint(k, s.col, 0.55, 0.2, 0, 0.6); k.box(s.x, pl.roof + (s.open ? s.h - 0.12 : 0), pl.roof + s.h, s.z, s.hw, s.hd, pl.ox, pl.oz, MODE.PAINT) }
  if (r.pv.length) { paint(k, PANEL, 0.22, 0.25, 0, 0.35); for (const q of r.pv) k.quad(...panel(pl, q), MODE.PAINT) } for (const c of r.cols) { paint(k, 0x8f897d, 0.95, 0, 0, 0.7); k.box(c.x, pl.roof, pl.roof + c.h, c.z, 0.15, 0.15, pl.ox, pl.oz, MODE.PAINT) }
  for (const t of r.tanks) { paint(k, t.col, 0.55, 0, 0, 0.2); k.box(t.x, pl.roof + t.lift, pl.roof + t.lift + t.h, t.z, t.r * 0.88, t.r * 0.88, pl.ox, pl.oz, MODE.PAINT) }
}
