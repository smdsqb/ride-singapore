// Street level: lobbies, shopfronts, stilt parking, parking and shop podiums, the main entrance.
import { bush, drape, TONES } from './green.ts'
import { BUCKET, PATTERN, ROOMS } from '../core/mesh.ts'
import type { Mesher } from '../core/mesh.ts'
import { BASE, CLOSE, clad, FAR, metal, NEAR, solid, wall, type K, type Side, type Tier } from './facade.ts'
import { block, face, jamb, ledge, post, rail } from './wall.ts'
import { at, boxOf, inside, offset, ring, triangles, type P2, type Ring, type Run } from './poly.ts'
import { hex, pick, rnd, shade } from './recipe.ts'
import { bays, frontsOn, lineWidth, named, shopfront, sign, type Bay } from './names.ts'
export { sign }
/** Flat surface over an outline, up or down. `y` may follow a slope. */
export function cap(m: Mesher, p: readonly P2[], y: number | ((x: number, z: number) => number), up = true, holes: readonly (readonly P2[])[] = []) {
  const { pts, tri } = triangles(p, holes), Y = typeof y === 'number' ? () => y : y, n = up ? 1 : -1, id = pts.map(q => m.v(q[0], Y(q[0], q[1]), q[1], 0, n, 0, q[0], q[1]))
  for (let i = 0; i < tri.length; i += 3) { const a = pts[tri[i]], b = pts[tri[i + 1]], c = pts[tri[i + 2]], s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (s > 0 === up) m.tri(id[tri[i]], id[tri[i + 2]], id[tri[i + 1]]); else m.tri(id[tri[i]], id[tri[i + 1]], id[tri[i + 2]]) }
}
// Invented. The Telugu compounds were each looked up on 24 Dec 2026: nobody was found trading under them.
const FIRMS = ['NEMALIVAGU', 'TAOVISTA', 'NIMBUS PAY', 'NEELIVAGU', 'VAANAMETTU', 'JAMMIBATA', 'POGADAMALA', 'CODEKAAR', 'JONNAVENU', 'ASTERLY', 'GUVVAMITTA', 'REKKAVAADA', 'CHUKKABATA', 'MANCHUBATA', 'RAKSHA AI', 'NAKKABANDA', 'TENEBAVI', 'MABBUTEERA', 'GAALIMETTU', 'RAVIGADAPA'], PLATE = [0x16191c, 0xf1f1ec, 0x1d3f73, 0x16191c, 0xb3322b, 0x16191c, 0x0f6f73, 0xf1f1ec]
/** Boards of (invented) tenants one above the other, as on most office blocks here. */
export function stack(k: K, R: Run, s: number, y1: number, names: string[], n: number, d: number, w: number) {
  if (k.lv !== BASE && k.lv !== NEAR) return; const m = k.m, h = w * 0.32, off = Math.floor(rnd(k.seed, 811) * FIRMS.length)
  for (let i = 0; i < n; i++) { const c = PLATE[Math.floor(rnd(k.seed, 820, i) * PLATE.length)], y = y1 - (i + 1) * (h + 0.35), light = c === 0xf1f1ec; if (k.lv === BASE) { m.look({ col: c, rough: 0.4, glow: light ? 0.55 : 0.12, age: 0.1 }); block(m, R, s - w / 2, s + w / 2, y, y + h, d, d + 0.18) } else { const t = names[i] ?? FIRMS[(off + i) % FIRMS.length], H = Math.min(h * 0.42, (w - 0.36) / lineWidth(t, 1)); sign(k, R, s, y + (h - H) / 2, H, t, light ? 0x1f2d44 : 0xffffff, !light, d + 0.24, 0.05, true) } }
}
const SHOPS = ['CHAI KATTA', 'DECCAN DOSA', 'BREWLINE', 'TELLA KAGITAM', 'CITY PHARMA', 'KAAPI ROOM', 'SPICE LEAF', 'FRESH CART', 'QUICK BITE', 'ZENTRA MOBILES', 'LAKEVIEW DENTAL', 'STITCH LANE', 'GREEN BOWL', 'NIZAM KEBAB', 'FIT FORGE', 'OPTIC POINT', 'DAILY BASKET', 'SUGAR CRUST', 'TRAVEL NEST', 'HAIR STORY', 'BIRYANI ADDA', 'CELL WORLD', 'MILK & MORE', 'BOOK NOOK'], TINT = [0xb3322b, 0x1d5fa0, 0x2d7a46, 0xd98a1e, 0x5b2f7c, 0x1f2a33, 0xc2452e, 0x0f6f73, 0x8a1f3d, 0xe0b030]

function lobby(k: K, R: Run, T: Tier, S: Side, d: number) {
  const m = k.m, L = R.L, n = Math.max(1, Math.round(L / 2.4)), bw = L / n, y0 = T.y0, y1 = T.y1, fas = Math.min(0.7, (y1 - y0) * 0.14)
  if (k.lv === BASE) { m.glass(S.tint, Math.min(S.mirror, 0.32), 0.92, k.seed + R.id, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); face(m, R, 0, L, y0, y1 - fas, d, 99, 0, 0, 1 / bw, 1 / (y1 - y0 - fas)); clad(k, S.trim, 'acp', { tex: 0 }); rail(m, R, 0, L, y1 - fas, y1, d, d + 0.12, false, false, true); clad(k, 0x4a4642, 'stone'); rail(m, R, 0, L, y0, y0 + 0.22, d, d + 0.05, false, true, false) }
  if (k.lv === NEAR && L > 1.5) { metal(k, S.trim); for (let i = 0; i <= n; i++) post(m, R, i * bw, 0.09, y0, y1 - fas, d, d + 0.15) }
  if (k.lv === CLOSE && L > 1.5) { metal(k, S.trim); for (const y of [y0 + 2.6, y0 + 4.4]) if (y < y1 - fas - 0.6) rail(m, R, 0, L, y - 0.04, y + 0.04, d, d + 0.1); m.look({ col: 0xf2f2ee, rough: 0.6, age: 0 }); for (let i = 0; i < n * 6 && i < 160; i++) face(m, R, (i + 0.35) * bw / 6, (i + 0.65) * bw / 6, y0 + 1.28, y0 + 1.36, d + 0.006) }
}
/** A row of small shops: glass, a door, a lit board with a name, some with the shutter down. */
function shops(k: K, R: Run, T: Tier, S: Side, real?: readonly Bay[]) {
  const m = k.m, L = R.L; if (L < 3.4 && !real?.length) { if (k.lv === BASE) { clad(k, S.col, S.mat); face(m, R, 0, L, T.y0, T.y1, 0, T.top) } return }
  const y0 = T.y0, y1 = T.y1, bh = Math.min(1.15, (y1 - y0) * 0.26), by = y1 - bh - 0.35
  for (const [i, q] of bays(L, real).entries()) {
    if (q.blank) { if (k.lv === BASE) { clad(k, S.col, S.mat, { tex: 0 }); face(m, R, q.a, q.b, y0, y1, 0, T.top) } continue }
    const w = q.b - q.a, a = q.a + 0.22, b = q.b - 0.22, tint = pick(TINT, k.seed, 80 + R.id, i), c = q.n && (tint === 0xe0b030 || tint === 0xd98a1e) ? 0x1d5fa0 : tint, shut = !q.n && rnd(k.seed, 83 + R.id, i) < 0.12, name = SHOPS[(k.seed + i * 5 + R.id * 11) % SHOPS.length]
    if (k.lv === BASE) {
      if (shut) { k.m.look({ col: 0x9aa0a2, tex: k.tex.shutter ?? 0, rough: 0.5, metal: 0.5, age: 0.6 }); face(m, R, a, b, y0, by, -0.3) } else { m.glass(0xdfe9e6, 0.12, 0.95, k.seed + i * 3 + R.id, { rooms: ROOMS.shop, spandrel: 0, joints: 0 }); face(m, R, a, b, y0, by, -0.45, 99, i * 2, 0, 1 / Math.max(1.5, w - 0.44), 1 / (by - y0)) }
      m.look({ col: c, rough: 0.5, glow: shut ? 0 : 0.28, age: 0.2 }); rail(m, R, a, b, by, by + bh, -0.45, 0.22, true, true, true); clad(k, S.col, S.mat, { tex: 0 }); face(m, R, q.a, a, y0, y1, 0, T.top); face(m, R, b, q.b, y0, y1, 0, T.top); face(m, R, a, b, by + bh, y1, 0, T.top)
      if (q.n) named(k, R, a, b, by, bh, q, 0.23); else sign(k, R, (a + b) / 2, by + bh * 0.28, bh * 0.44, name, c === 0xe0b030 || c === 0xd98a1e ? 0x1a1a1a : 0xffffff, !shut, 0.23, 0.05)
    } else if (k.lv === NEAR) { if (q.n) named(k, R, a, b, by, bh, q, 0.23); clad(k, S.col, S.mat, { tex: 0 }); jamb(m, R, a, y0, by, -0.45, 0, 1); jamb(m, R, b, y0, by, -0.45, 0, -1); if (!shut) { metal(k, 0x5a6064); post(m, R, b - 1.15, 0.07, y0, by, -0.45, -0.38); post(m, R, a + 0.04, 0.07, y0, by, -0.45, -0.38); rail(m, R, a, b, y0 + 2.2, y0 + 2.28, -0.45, -0.38) } }
    else if (k.lv === CLOSE) { if (!shut) { solid(k, 0x7a7268, 0.8); rail(m, R, a, b - 1.2, y0, y0 + 0.3, -0.45, -0.3); metal(k, 0xd0d2d2); post(m, R, b - 1.0, 0.04, y0 + 0.8, y0 + 1.3, -0.45, -0.36); m.look({ col: 0xfff3da, glow: 0.8, rough: 0.6, age: 0 }); for (let j = 0; j < 3; j++) post(m, R, a + (b - a) * (j + 0.5) / 3, 0.14, by + bh + 0.04, by + bh + 0.14, 0.22, 0.6) } else { metal(k, 0x6a6e70); rail(m, R, a, b, y0, y0 + 0.1, -0.3, -0.24) } solid(k, 0x8d877d, 0.85); rail(m, R, a, b, y0 - 0.16, y0 + 0.01, -0.45, 0.35) }
  }
}
/** Open parking under a block of flats: columns, a dark slab above and the lift core. */
function stilt(k: K, g: Ring, T: Tier, S: Side) {
  const m = k.m; if (k.lv === BASE) {
    solid(k, 0x8d8a84, 0.9, 0, { age: 0.6 }); cap(m, g.p, T.y1 - 0.02, false); const c = boxOf(g.p), hw = c.hw * 0.42, hd = Math.min(c.hd * 0.4, 4), P = (u: number, v: number): P2 => [c.x + c.ux * u - c.uz * v, c.z + c.uz * u + c.ux * v]
    clad(k, S.col, 'plaster', { tex: 0 }); m.prism([P(-hw, -hd), P(hw, -hd), P(hw, hd), P(-hw, hd)], T.y0 - 0.5, T.y1, false)
    for (const R of g.runs) { clad(k, S.trim, 'plaster', { tex: 0 }); const n = Math.max(1, Math.round(R.L / 4.2)); if (R.L > 1.5) for (let i = 0; i <= n; i++) post(m, R, Math.min(R.L - 0.2, Math.max(0.2, R.L * i / n)), 0.4, T.y0 - 1, T.y1, -0.55, 0, T.top); clad(k, S.col, S.mat, { tex: 0 }); rail(m, R, 0, R.L, T.y1 - 0.45, T.y1, -0.25, 0, false, false, true) }
  }
  if (k.lv === NEAR) { for (const R of g.runs) { const n = Math.max(1, Math.round(R.L / 4.2)); clad(k, S.trim, 'plaster', { tex: 0 }); if (R.L > 1.5) for (let i = 0; i <= n; i++) { const s = Math.min(R.L - 0.2, Math.max(0.2, R.L * i / n)); face(m, R, Math.max(0, s - 0.2), Math.min(R.L, s + 0.2), T.y0 - 1, T.y1, -0.55, 99, 0, 0, 1, 1, true) } } }
  if (k.lv === CLOSE) { m.look({ col: 0xf3f6ff, glow: 0.9, rough: 0.5, age: 0 }); for (const R of g.runs) for (let s = 3; s < R.L - 2; s += 6) post(m, R, s, 0.9, T.y1 - 0.12, T.y1 - 0.05, -2.2, -2.1) }
}
function parking(k: K, R: Run, T: Tier, col: number, kind: string) {
  const m = k.m, L = R.L, up = 1.05, nc = Math.max(1, Math.round(L / 7.6)), cw = L / nc
  for (let f = 0; f < T.n; f++) {
    const y = T.y0 + f * T.fh, h = T.fh
    if (k.lv === BASE) {
      if (!f) { m.glass(0x2a2e32, 0.04, 0.55, k.seed + R.id, { rooms: ROOMS.empty, spandrel: 0, joints: 0 }); face(m, R, 0, L, T.y0, T.y1, -0.7, 99, 0, 0, 1 / Math.max(1, cw), 1 / T.fh); clad(k, col, 'concrete'); for (let i = 0; i <= nc; i++) post(m, R, Math.min(L - 0.25, Math.max(0.25, i * cw)), 0.5, T.y0, T.y1, -0.7, -0.12) }
      clad(k, col, 'plaster', { tex: 0 }); rail(m, R, 0, L, y - (f || T.k0 ? 0.45 : 0), y + up, -0.7, 0, false, true, true, y + up)
      if (kind === 'louvre') { m.look({ tex: PATTERN.slats, pitch: 0.24, fill: 0.55, col: shade(col, -0.12), rough: 0.5, metal: 0.4 }, BUCKET.CUT); face(m, R, 0, L, y + up, y + h - 0.45, -0.1) }
      else if (kind === 'panel') { m.look({ tex: PATTERN.holes, pitch: 0.12, fill: 0.6, col: shade(col, 0.15), rough: 0.5, metal: 0.4 }, BUCKET.CUT); const n = Math.max(1, Math.round(L / 1.6)); for (let i = 0; i < n; i++) if (rnd(k.seed, 60 + f, i + R.id * 50) < 0.62) face(m, R, i * L / n + 0.06, (i + 1) * L / n - 0.06, y + up - 0.5, y + h - 0.2, 0.08) }
      else if (kind === 'green') drape(k, R, 0, L, y + up, 0.38, 1.35, 0.1, k.seed % 61 + f * 7.3 + R.id * 3.1, 0x47692f, 0.9)
    } else if (k.lv === NEAR) {
      if (kind === 'louvre' || kind === 'panel') { metal(k, shade(col, -0.25)); const n = Math.max(1, Math.round(L / 2.5)); for (let i = 0; i <= n; i++) post(m, R, i * L / n, 0.08, y + up, y + h - 0.4, -0.2, 0) }
      if (kind === 'green') { clad(k, shade(col, -0.2), 'concrete', { tex: 0 }); rail(m, R, 0, L, y + up, y + up + 0.12, -0.32, 0.04) } else { metal(k, 0x8a9094); rail(m, R, 0, L, y + up + 0.14, y + up + 0.2, -0.12, -0.06) }
    } else if (k.lv === CLOSE) { solid(k, 0xd9b21f, 0.6); for (let i = 0; i <= nc; i++) { const s = Math.min(L - 0.25, Math.max(0.25, i * cw)); face(m, R, s - 0.25, s + 0.25, y + up + 0.02, y + up + 0.3, -0.115) } }
  }
}
/** Ground storey of any kind. */
export function groundFloor(k: K, g: Ring, T: Tier, S: (R: Run) => Side, kind: string, foot: number, d = 0, /** top of the bare foundation on this wall */ under: (R: Run) => number = () => T.y0) {
  if (kind === 'stilt') { if (k.lv === FAR) { solid(k, 0x33343a, 0.9); for (const R of g.runs) face(k.m, R, 0, R.L, foot, T.y1, -0.8) } else stilt(k, g, T, S(g.runs[0])); return }
  const real = frontsOn(g, k.t.fronts); for (const R of g.runs) {
    const s = S(R), m = k.m, low = under(R), F = real.get(R.id)
    // Ribs of a panel wall run down into the ground, past the base, on every level.
    if (kind === 'panel' && s.sys === 'panel' && [s, ...(s.zones ?? [])].some(q => (q.fins?.w ?? 0) > 0.5) && k.lv !== NEAR) { wall(k, R, { ...T, y0: foot, n: 1, fh: T.y1 - foot, part: true }, { ...s, boxes: undefined }, k.t.use); continue }
    if (k.lv === FAR) { clad(k, s.trim, 'stone', { tex: 0 }); face(m, R, 0, R.L, foot, low, 0.05); if (kind === 'glass' || kind === 'shops') { m.glass(s.tint, 0.3, 0.9, k.seed, { rooms: ROOMS.lobby, spandrel: 0.1, joints: 1 }); face(m, R, 0, R.L, T.y0, T.y1, 0, 99, 0, 0, 1 / 6, 1 / (T.y1 - T.y0)) } else { clad(k, s.col, s.mat, { tex: 0 }); face(m, R, 0, R.L, T.y0, T.y1, 0) } continue }
    if (k.lv === BASE) { clad(k, blendStone(s.trim), 'stone'); face(m, R, 0, R.L, foot, low, d + 0.05, low); ledge(m, R, 0, R.L, low, d, d + 0.05, true) }
    if (kind === 'glass') lobby(k, R, T, s, d); else if (kind === 'shops') shops(k, R, T, s, F); else if (k.lv === BASE) { clad(k, s.col, s.mat); face(m, R, 0, R.L, T.y0, T.y1, d, T.top) } else if (k.lv === NEAR && R.L > 4) { const n = Math.floor(R.L / 4); for (let i = 0; i < n; i++) { const c = R.L * (i + 0.5) / n, door = i === n >> 1 && sideSteps(k, R, c, T.y0, d); metal(k, 0x4c5256); block(m, R, c - 0.6, c + 0.6, T.y0 + (door ? 0 : 1.3), T.y0 + (door ? 2.2 : 2.1), d, d + 0.05); m.glass(s.tint, 0.4, 0.4, k.seed + i, { rooms: ROOMS.dark, spandrel: 0, joints: 0 }); face(m, R, c - 0.52, c + 0.52, T.y0 + (door ? 0.05 : 1.38), T.y0 + (door ? 2.12 : 2.02), d + 0.055, 99, 0, 0, 1, 1) } }
    if (F && kind !== 'shops') F.forEach((q, i) => shopfront(k, R, q, T.y0, T.y1, d, s, kind === 'glass', i))
  }
}
/** Steps, a hood and a lamp at a side door. False where the ground lies too far below for a door to make sense, or where the steps would leave the plot. */
function sideSteps(k: K, R: Run, c: number, y: number, d: number) {
  const m = k.m, p = at(R, c, d + 1), drop = y - k.gy(p[0], p[1]); if (drop > 1.05 || drop < -0.3) return false
  const n = drop > 0.1 ? Math.ceil(drop / 0.17) : 0, deep = 0.95 + (n - 1) * 0.28, q = at(R, c, d + deep + 0.1), plot = k.t.site?.ring; if (n && (plot ? !inside(plot, q[0], q[1]) : deep > 1.6)) return false
  clad(k, 0x9c978c, 'concrete', { tex: 0 }); for (let j = 0; j < n; j++) block(m, R, c - 0.8, c + 0.8, y - drop - 0.3, y - j * drop / n + 0.02, j ? d + 0.95 + (j - 1) * 0.28 : d, d + 0.95 + j * 0.28, false)
  block(m, R, c - 0.8, c + 0.8, y + 2.4, y + 2.48, d, d + 0.75); m.look({ col: 0xfff0d8, rough: 0.5, glow: 0.7 }); block(m, R, c - 0.09, c + 0.09, y + 2.3, y + 2.4, d + 0.05, d + 0.2); return true
}
const blendStone = (c: number) => shade(c, -0.35)
/** Storeys of a podium above the ground floor. */
export function podium(k: K, g: Ring, T: Tier, S: (R: Run) => Side, use: string, kind: string, col: number, y0ground = false) {
  for (const R of g.runs) {
    const m = k.m, s = S(R)
    if (k.lv === FAR) { clad(k, use === 'parking' ? shade(col, -0.25) : col, 'concrete', { tex: 0 }); face(m, R, 0, R.L, T.y0, T.y1, 0); continue }
    if (use === 'parking') { parking(k, R, T, col, kind); continue }
    void y0ground; const n = Math.max(1, Math.round(R.L / 7)), w = R.L / n
    for (let i = 0; i < n; i++) {
      const a = i * w, b = a + w, big = rnd(k.seed, 90 + R.id, i), solidBay = kind === 'panel' ? big < 0.6 : big < 0.22
      if (k.lv === BASE) { if (solidBay) { clad(k, col, 'acp'); face(m, R, a, b, T.y0, T.y1, 0, T.top); if (use === 'retail' && big < 0.3 && T.y1 - T.y0 > 5 && R.L > 12) { const N = Math.max(1, Math.min(4, Math.round((T.y1 - T.y0 - 1.6) / 3.6))), H = (T.y1 - T.y0 - 1.6) / N; for (let j = 0; j < N; j++) { const y = T.y0 + 0.8 + j * H, name = SHOPS[(k.seed + i * 3 + R.id * 5 + j * 7) % SHOPS.length], h = Math.min(0.95, (w - 2.2) / lineWidth(name, 1)); m.look({ col: pick(TINT, k.seed, 95 + R.id, i * 5 + j), rough: 0.5, glow: 0.22, age: 0.1 }); block(m, R, a + 0.5, b - 0.5, y + 0.15, y + H - 0.15, 0, 0.18); sign(k, R, (a + b) / 2, y + (H - h) / 2, h, name, 0xffffff, true, 0.19, 0.04) } } } else { m.glass(s.tint, use === 'retail' ? 0.3 : 0.45, 0.85, k.seed + i, { rooms: use === 'retail' ? ROOMS.shop : ROOMS.lobby, spandrel: 0.18, joints: 2 }); face(m, R, a, b, T.y0, T.y1, 0, 99, i * 3, 0, 3 / w, 1 / T.fh) } }
      if (k.lv === NEAR) { clad(k, s.trim, 'acp', { tex: 0 }); post(m, R, a, 0.3, T.y0, T.y1, 0, 0.22); if (i === n - 1) post(m, R, b, 0.3, T.y0, T.y1, 0, 0.22); for (let f = 0; f <= T.n; f++) rail(m, R, a, b, Math.max(T.y0, T.y0 + f * T.fh - 0.3), Math.min(T.y1, T.y0 + f * T.fh + 0.1), 0, 0.16) }
    }
  }
}

/** Main door: portal, canopy, doors, steps, light on the ground. */
export function entrance(k: K, R: Run, s: number, T: Tier, S: Side, d: number, o: { canopy: boolean; name: string; big: boolean; kind: string }) {
  if (k.lv === FAR || R.L < 5) return; const m = k.m, y = T.y0, H = T.y1 - T.y0, w = Math.min(o.big ? 11 : 5.5, R.L * 0.7), a = Math.max(0.1, s - w / 2), b = Math.min(R.L - 0.1, a + w), hp = Math.min(H - 0.3, o.big ? 5.2 : 3.2), deep = o.canopy ? Math.min(o.big ? 6 : 2.6, 6) : 1.1, col = hex(k.r.ground?.col, S.trim)
  const steel = blendStone(col), yc = y + hp - 0.05
  if (k.lv === BASE) {
    clad(k, col, 'stone'); post(m, R, a + 0.3, 0.6, y, y + hp, d, d + 0.75); post(m, R, b - 0.3, 0.6, y, y + hp, d, d + 0.75); rail(m, R, a, b, y + hp - 0.55, y + hp, d, d + 0.75, true)
    metal(k, shade(col, 0.1), { rough: 0.4 }); rail(m, R, a - 0.4 > 0 ? a - 0.4 : 0, Math.min(R.L, b + 0.4), yc, yc + 0.42, d, d + deep, true, true, false); m.look({ col: 0xfff0d6, glow: 0.4, rough: 0.7, age: 0 }); ledge(m, R, Math.max(0, a - 0.35), Math.min(R.L, b + 0.35), yc, d, d + deep - 0.05, false)
    if (deep > 4) { metal(k, 0xc9ccce); for (const c of [a + 0.6, b - 0.6]) { const [x, z] = at(R, c, d + deep - 0.7); m.bar([x, Math.min(k.gy(x, z), y) - 0.3, z], [x, yc, z], 0.2, 0.2, 10) } }
    m.glass(0xdfe9e6, 0.15, 1, k.seed, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }); face(m, R, a + 0.6, b - 0.6, y, y + hp - 0.55, d + 0.02, 99, 0, 0, 1 / (b - a - 1.2), 1 / (hp - 0.55))
  } else if (k.lv === NEAR) {
    const mid = (a + b) / 2; metal(k, 0xb9bcbe); for (const c of [mid - 3.1, mid - 2.15, mid - 1.2, mid + 1.2, mid + 2.15, mid + 3.1]) if (c > a + 0.65 && c < b - 0.65) post(m, R, c, 0.07, y, y + 2.45, d + 0.02, d + 0.12); rail(m, R, a + 0.6, b - 0.6, y + 2.42, y + 2.52, d + 0.02, d + 0.13)
    // steps or a ramp down to the forecourt
    const [x, z] = at(R, mid, d + 2.6), g = k.gy(x, z), n = Math.min(24, Math.max(0, Math.round((y - g) / 0.155))); clad(k, 0x9b958b, 'stone'); const step = deep > 4 ? 1.6 : 1.3
    if (y > g - 0.4) { rail(m, R, a, b, Math.min(g, y) - 0.6, y + 0.005, d, d + step, true, true, false); for (let i = 1; i < n; i++) rail(m, R, a, b, Math.min(g, y) - 0.6, y - i * (y - g) / n, d + step + (i - 1) * 0.31, d + step + i * 0.31, true, true, false) }
    if (n > 3) { metal(k, 0xc4c7c8); for (const c of [a + 0.1, b - 0.1]) { const p0 = at(R, c, d + step), p1 = at(R, c, d + step + n * 0.31); m.bar([p0[0], y + 0.92, p0[1]], [p1[0], g + 0.92, p1[1]], 0.025, 0.025, 6); m.bar([p0[0], y, p0[1]], [p0[0], y + 0.92, p0[1]], 0.022, 0.022, 6); m.bar([p1[0], g, p1[1]], [p1[0], g + 0.92, p1[1]], 0.022, 0.022, 6) } }
    if (o.name) sign(k, R, mid, yc + 0.52, o.big ? 0.62 : 0.42, o.name, 0xffffff, true, d + deep - 0.3, 0.08)
  } else if (k.lv === CLOSE) {
    const mid = (a + b) / 2
    if (o.big && b - a > 6) { // revolving door
      const [x, z, nx, nz] = at(R, mid, d + 0.15), r = 1.08; metal(k, 0xa9adaf); m.lathe(x, y + 2.3, z, [[r + 0.04, 0], [r + 0.04, 0.24], [0.02, 0.26]], 20); m.bar([x, y, z], [x, y + 2.3, z], 0.04, 0.04, 8)
      for (let i = 0; i < 4; i++) { const t = Math.atan2(nx, -nz) + 0.4 + i * Math.PI / 2, ex = Math.sin(t) * (r - 0.05), ez = -Math.cos(t) * (r - 0.05); metal(k, 0xa9adaf); m.bar([x + ex, y + 0.05, z + ez], [x + ex, y + 2.28, z + ez], 0.03, 0.03, 5); m.bar([x, y + 0.12, z], [x + ex, y + 0.12, z + ez], 0.05, 0.05, 5); m.bar([x, y + 1.05, z], [x + ex, y + 1.05, z + ez], 0.02, 0.02, 5) }
    }
    metal(k, 0xe0e2e2); for (const c of [mid - 1.75, mid - 2.05, mid + 1.75, mid + 2.05]) if (c > a + 0.7 && c < b - 0.7) post(m, R, c, 0.035, y + 0.75, y + 1.6, d + 0.05, d + 0.16)
    solid(k, 0x2c2a28, 0.98); const p = [mid - 1.6, mid + 1.6]; for (let i = 0; i < 1; i++) { const A = at(R, p[0], d + 0.9), A1 = [A[0], A[1]], B = at(R, p[1], d + 0.9), C = at(R, p[1], d + (1.25)), B1 = [B[0], B[1]], C1 = [C[0], C[1]], D = at(R, p[0], d + (1.25)); void A; m.quad([D[0], y + 0.018, D[1]], [C1[0], y + 0.018, C1[1]], [B1[0], y + 0.018, B1[1]], [A1[0], y + 0.018, A1[1]]) }
    m.look({ col: 0xfff6e2, glow: 1, rough: 0.6, age: 0 }); for (let i = 0; i < 6; i++) for (let j = 0; j < (deep > 3 ? 3 : 1); j++) { const [x, z] = at(R, a + (b - a) * (i + 0.5) / 6, d + deep * (j + 0.5) / (deep > 3 ? 3 : 1)); disc(m, x, yc - 0.012, z, 0.09) }
    for (const c of [a - 0.9, b + 0.9]) if (c > 0.8 && c < R.L - 0.8) { const [x, z] = at(R, c, d + 0.55); if (k.seed % 3) { clad(k, [0x5a5652, 0x2f3134, 0xa8a398][k.seed % 3], 'stone', { tex: 0 }); m.lathe(x, y - 0.6, z, [[0.27, 0], [0.27, 0.6], [0.4, 1.16], [0.43, 1.2], [0.43, 1.25], [0.37, 1.25], [0.36, 1.16], [0.01, 1.15]], 14) } else { clad(k, 0x5a5652, 'stone', { tex: 0 }); block(m, R, c - 0.42, c + 0.42, y - 0.6, y + 0.6, d + 0.13, d + 0.97) } bush(k, x, y + 0.52, z, 0.4, k.seed % 4 ? 0.8 : 1.5, k.seed % 50 + c, TONES[k.seed % 3], { n: 10, rows: 5, cone: k.seed % 4 === 0 }) }
    glowMat(k, R, a, b, y, d, 5)
  } void steel; void PATTERN; void offset; void ring
}
export function disc(m: Mesher, x: number, y: number, z: number, r: number, up = false, n = 8) { const c = m.v(x, y, z, 0, up ? 1 : -1, 0, 0, 0); let p = 0; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, v = m.v(x + Math.cos(t) * r, y, z + Math.sin(t) * r, 0, up ? 1 : -1, 0, Math.cos(t), Math.sin(t)); if (i) up ? m.tri(c, v, p) : m.tri(c, p, v); p = v } }
/** Lobby light spilling out: paving that is brightest at the glass and fades outwards. Only seen at night. */
export function glowMat(k: K, R: Run, a: number, b: number, y: number, d: number, reach: number) {
  const m = k.m, ys = (x: number, z: number) => Math.max(k.gy(x, z), Math.min(y, k.gy(x, z) + 0.4)) + 0.035, row = (dd: number, s0: number, s1: number, glow: number) => { m.look({ col: 0x8e8478, rough: 0.8, glow, age: 0.2 }); return [s0, (s0 + s1) / 2, s1].map(s => { const [x, z] = at(R, Math.min(R.L - 0.05, Math.max(0.05, s)), dd); return m.v(x, ys(x, z), z, 0, 1, 0, x, z) }) }
  let p = row(d + 2, a, b, 0.1); for (const [e, g] of [[0.35, 0.055], [0.7, 0.018], [1, 0]]) { const q = row(d + 2 + reach * e, a - e * 1.5, b + e * 1.5, g); for (let i = 0; i < 2; i++) m.tri(p[i], q[i], q[i + 1]).tri(p[i], q[i + 1], p[i + 1]); p = q }
}
