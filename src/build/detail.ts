// Puts one building together from the kit. lod 1 adds what stands out of the plain walls (sunshades, balconies, boards, tanks,
// compound walls); lod 2 replaces the plain walls altogether: real openings, frames, bars, shops one can look into.
import type { Mesher } from '../core/mesh.ts'
import { BALC, BLANK, BLIND, cellHash, colType, FRONT, hasPlinth, ledged, lowOf, ownOf, NARROW, OPEN, opening, PAT, plantRoom, plinthBay, plinthBays, VENT, WIN, tenants, type City, type Plan, type Tenant, type Wall } from './plan.ts'
import { between, eave, plinthPanel, roofs, shopsOf, special, type Shop } from './city.ts'
import { acUnit, at01, balcony, board, frame, hex, lettered, pipes, pt, shade, taste, windowAt, type Taste } from './kit.ts'
import { parapet, roofKit } from './roofs.ts'
import { shop, tone } from './shops.ts'
import { inventedOf, realOf, type Lettering } from './names.ts'
import { BOARD, smallUv } from './signs.ts'
import { LV, MODE, type Skin } from './skin.ts'
import { doorBay, drawFence, drawFlight, fence, flight } from './street.ts'
export interface Env { ground(x: number, z: number): number; names: Lettering }

export function detail(city: City, pl: Plan, k: Skin, m: Mesher, lod: 1 | 2, env: Env) {
  k.cell(lod === 2 ? LV.CLOSE : LV.NEAR, pl.cell); const t = taste(pl), st = pl.st, open = st.pattern === 'open'
  if (lod === 2 && !open) corners(m, pl, t)
  if (lod === 2) { if (!open) roofs(k, pl); special(k, pl); parapet(m, pl, t) }
  if (open) return
  pl.walls.forEach((w, wi) => wall(pl, w, wi, t, k, m, lod, env)); roofKit(k, m, pl, t, lod)
  const f = fence(city, pl); if (f) { const w = f.w; drawFence(k, m, pl, t, f, lod, realOf(env.names, pl.rec.name), (s, z) => env.ground(w.ax + w.dx * s + w.nx * z, w.az + w.dz * s + w.nz * z) - pl.yb) }
}
/** Corners of plastered houses are no knife edges: a rounded bead a few centimetres wide, worn pale, never quite even, chipped where people and carts pass. */
function corners(m: Mesher, pl: Plan, t: Taste) {
  const P = pl.walls, top = Math.min(pl.roof - pl.yb, 13), e = 0.009, V = (x: number, y: number, z: number, n: readonly [number, number, number]) => m.v(x, y, z, n[0], n[1], n[2], 0, 0)
  for (let i = 0; i < P.length; i++) {
    const w = P[i], v = P[(i + 1) % P.length], turn = -(v.dx * w.nx + v.dz * w.nz); if (turn < 0.3 || w.kind === BLIND || v.kind === BLIND || w.gap < 0.9 || v.gap < 0.9 || Math.hypot(v.ax - w.bx, v.az - w.bz) > 0.05 || glassy(w.pat) || glassy(v.pat) || w.pat === PAT.sheet || w.pat === PAT.net || w.ground === 'stilt' && pl.lv < 2) continue
    const bx = w.nx + v.nx, bz = w.nz + v.nz, bl = Math.hypot(bx, bz) || 1; let y = w.ground === 'stilt' ? pl.gh : Math.max(lowOf(pl, w), lowOf(pl, v)), j = 0, c0 = 0.02, n0: [number, number, number] = [bx / bl, 0, bz / bl]
    while (y < top - 0.05 && j < 18) {
      const q = cellHash(w.seed, j++, 341), low = y < 2.1 && y > -0.2, chip = low && at01(q, 1) < 0.4, y1 = Math.min(top, y + (chip ? 0.1 + at01(q, 0) * 0.22 : low ? 0.25 + at01(q, 0) * 0.45 : 1.2 + at01(q, 0) * 1.8)), c1 = 0.012 + at01(q, 2) * 0.018, a = (at01(q, 3) - 0.5) * 0.5, n1: [number, number, number] = [(bx + v.dx * a) / bl, (at01(q, 4) - 0.5) * 0.16, (bz + v.dz * a) / bl]
      m.look({ col: chip ? 0x8d877b : shade(t.wall, 1.02 + at01(q, 5) * 0.08), rough: 0.9, age: 0.7 } as any); const g = chip ? 0.02 + at01(q, 6) * 0.05 : 0, k = (yy: number, c: number, n: [number, number, number]) => { const d = c + g; return [V(w.bx - w.dx * d + w.nx * e, yy, w.bz - w.dz * d + w.nz * e, [w.nx, 0, w.nz]), V(w.bx + bx * e, yy, w.bz + bz * e, n), V(w.bx + v.dx * d + v.nx * e, yy, w.bz + v.dz * d + v.nz * e, [v.nx, 0, v.nz])] }
      const A = k(y + pl.yb, c0, n0), B = k(y1 + pl.yb, c1, n1); m.tri(A[0], A[1], B[1]).tri(A[0], B[1], B[0]).tri(A[1], A[2], B[2]).tri(A[1], B[2], B[1]); y = y1; c0 = c1; n0 = n1
    }
  }
}
const glassy = (p: number) => p === PAT.curtain || p === PAT.fins || p === PAT.ribbon
/** A tall sheet hall: the sheets lap every three metres, a lorry's roller shutter stands in the front. guess: size and place of the shutter. */
function hallFront(m: Mesher, k: Skin, pl: Plan, w: Wall, H: number, lod: number, front: boolean, gy: (s: number, z: number) => number) {
  m.look({ col: shade(hex(pl.st.palettes[pl.pal].wall), 0.72), rough: 0.6, metal: 0.3 }); for (let y = 3; y < H - 0.8; y += 3) m.box(w.L / 2, y, 0.012, w.L - 0.1, 0.035, 0.024, 'new')
  if (!front || w.L < 7 || H < 5.2) return
  const q = cellHash(w.seed, 5, 341), W = Math.min(3 + at01(q, 0) * 1.2, w.L * 0.45), h = Math.min(H - 1.1, 3.3 + at01(q, 2) * 1.1), s = w.L * (0.3 + at01(q, 4) * 0.4), c = [0x7f8a90, 0x3e5f86, 0x6f7d74][q >>> 9 & 3] ?? 0x8b9094, z = 0.04, a = s - W / 2, b = s + W / 2
  if (lod === 2) { k.attr(...tone(c), 0, 0, 32, 0, 0); k.quad(pt(pl, w, a, 0, z), pt(pl, w, b, 0, z), pt(pl, w, b, h, z), pt(pl, w, a, h, z), MODE.SHUTTER, 0, 0, W, h) } else m.look({ col: c, rough: 0.5, metal: 0.4 }).quad([a, 0, z], [b, 0, z], [b, h, z], [a, h, z])
  m.look({ col: shade(c, 0.72), rough: 0.5, metal: 0.4 }).box(s, h, 0.2, W + 0.3, 0.42, 0.4, 'n').box(a - 0.06, 0, 0.06, 0.12, h, 0.12, 'nb').box(b + 0.06, 0, 0.06, 0.12, h, 0.12, 'nb'); const g = Math.min(-0.03, gy(s, 1)); if (g > -0.8) m.look({ col: 0x9a958b, rough: 0.92 }).quad([a - 0.2, gy(s, 1.3) + 0.01, 1.3], [b + 0.2, gy(s, 1.3) + 0.01, 1.3], [b + 0.2, 0, 0], [a - 0.2, 0, 0])
}
/** Front of a plant room: double steel door with a hood and a lamp, a louvre beside it, a warning plate, one step. */
function plantFront(m: Mesher, w: Wall, H: number, lod: number, gy: (s: number, z: number) => number) {
  const d = Math.min(1.7, w.L * 0.4), s = w.L * 0.36, h = Math.min(2.15, H - 0.5), l = Math.min(1.4, w.L * 0.24), v = Math.min(w.L - l / 2 - 0.3, s + d / 2 + 0.55 + l / 2), y = 1.15; m.look({ col: 0x7f868a, rough: 0.45, metal: 0.5, age: 0.6 })
  if (lod < 2) { m.box(s, 0, 0.02, d, h, 0.04, 'nb').box(v, y, 0.02, l, 0.8, 0.04, 'nb'); return }
  m.box(s - d / 4 - 0.006, 0.03, 0.015, d / 2 - 0.012, h - 0.03, 0.03, 'nb').box(s + d / 4 + 0.006, 0.03, 0.015, d / 2 - 0.012, h - 0.03, 0.03, 'nb'); for (const c of [-1, 1]) for (const q of [0.12, 0.55]) m.box(s + c * d / 4, h * q, 0.035, d / 2 - 0.2, h * 0.36, 0.012, 'nb')
  m.look({ col: 0x5d6467, rough: 0.5, metal: 0.5 }).box(s - d / 2 - 0.03, 0, 0.03, 0.06, h + 0.06, 0.06, 'nb').box(s + d / 2 + 0.03, 0, 0.03, 0.06, h + 0.06, 0.06, 'nb').box(s, h, 0.03, d, 0.06, 0.06, 'n').box(s + 0.08, h * 0.46, 0.05, 0.03, 0.18, 0.05, 'n')
  m.look({ col: 0xb9b6ac, rough: 0.9 }).box(s, h + 0.22, 0.24, d + 0.5, 0.07, 0.48, 'n'); const gr = Math.min(-0.04, gy(s, 0.4)); m.look({ col: 0x9a958b, rough: 0.92 }).box(s, gr, 0.35, d + 0.4, -gr - 0.01, 0.7, 'nb')
  m.look({ col: 0x15171a, rough: 0.9 }).quad([v - l / 2, y, 0.004], [v + l / 2, y, 0.004], [v + l / 2, y + 0.8, 0.004], [v - l / 2, y + 0.8, 0.004]); m.look({ col: 0x70777a, rough: 0.7, metal: 0.1 }).box(v, y - 0.05, 0.03, l + 0.1, 0.05, 0.06, 'n').box(v, y + 0.8, 0.03, l + 0.1, 0.05, 0.06, 'n').box(v - l / 2 - 0.025, y, 0.03, 0.05, 0.8, 0.06, 'nbt').box(v + l / 2 + 0.025, y, 0.03, 0.05, 0.8, 0.06, 'nbt')
  for (let i = 0; i < 8; i++) { const b = y + 0.01 + i * 0.1; m.quad([v - l / 2, b, 0.055], [v + l / 2, b, 0.055], [v + l / 2, b + 0.085, 0.012], [v - l / 2, b + 0.085, 0.012]) }
  m.look({ col: 0xe3b81c, rough: 0.6 }).box(s - d / 4, h * 0.62, 0.045, 0.24, 0.3, 0.008, 'nb'); m.look({ col: 0x2a2c2e, rough: 0.5 }).box(s, h + 0.36, 0.06, 0.2, 0.12, 0.12, 'n')
}
function wall(pl: Plan, w: Wall, wi: number, t: Taste, k: Skin, m: Mesher, lod: 1 | 2, env: Env) {
  const st = pl.st, bal = st.balcony[1], e = eave(pl) - pl.yb, foot = lowOf(pl, w), top = pl.roof - pl.yb, gy = (s: number, z: number) => env.ground(w.ax + w.dx * s + w.nx * z, w.az + w.dz * s + w.nz * z) - pl.yb, holes = MODE.HOLES + w.pat, old = { rough: 0.9, age: 0.8 }
  frame(m, pl, w); if (wi === pl.front && plantRoom(pl.rec)) plantFront(m, w, pl.roof - pl.yb, lod, gy)
  if (w.pat === PAT.sheet && pl.lv === 1 && pl.roof - pl.yb > 4.4 && w.kind !== NARROW && w.gap > 1) hallFront(m, k, pl, w, pl.roof - pl.yb, lod, wi === pl.front, gy)
  const shops = w.ground === 'shops' ? shopsOf(pl, wi) : []; let y0 = foot, k0 = 0; const steep = wi === pl.front ? flight(pl) : null
  if (hasPlinth(w)) { if (lod === 2) plinthPanel(k, pl, w); plinth(pl, w, t, k, m, lod, gy) } if (steep) drawFlight(m, steep, lod, gy, at01(w.seed, 1) < 0.5 ? 0x9a958b : 0x86827a, t.metal)
  // Ground storey.
  if (shops.length) {
    for (const s of shops) shop(k, m, pl, w, t, s, env.names, lod, w.road, gy); y0 = pl.gh; k0 = 1
    if (lod === 2) for (const r of between(pl, w, shops)) { if (r.as === 'stilt') { stilt(pl, w, t, k, m, foot, holes, r.a, r.b); parking(pl, w, t, m, r.a, r.b, gy) } else if (r.as === 'lobby') glazed(pl, w, t, k, m, foot, r.a, r.b); else k.wall(pl, w).panel(w, pl.yb, r.a, r.b, foot, pl.gh, r.as === 'wall' ? w.pat : holes) }
  } else if (w.ground === 'stilt' && w.L > 2) { if (lod === 2) stilt(pl, w, t, k, m, foot, holes); y0 = pl.gh; k0 = 1 }
  else if (w.ground === 'lobby') { if (lod === 2) lobby(pl, w, wi, t, k, m, foot, gy); y0 = pl.gh; k0 = 1 }
  const cols: number[] = [], pun = !glassy(w.pat) && w.pat !== PAT.net && w.kind !== BLIND && w.L >= 1.6
  if (pun) for (let i = 0; i < w.nb; i++) { const h = cellHash(w.seed, i, 255); cols.push(w.pat === PAT.sheet ? at01(h, 0) < 0.16 ? WIN : BLANK : w.pat === PAT.big ? at01(h, 1) < st.glass && w.kind < NARROW ? WIN : BLANK : colType(w.seed, i, w.kind, bal)) }
  const bw = w.L / w.nb, lim = w.kind === FRONT ? 12 : 4.6, tier = (y: number) => lod === 2 && w.kind < NARROW ? y < lim ? 2 : y < 24 ? 1 : 0 : y < 20 ? 1 : 0, yOf = (f: number) => f ? pl.gh + (f - 1) * pl.fh : 0, hOf = (f: number) => f ? pl.fh : pl.gh
  // The main door takes the place of a ground window nearest to the middle of the front.
  const door = k0 === 0 && wi === pl.front && (steep || w.drop < 1.8) ? doorBay(pl) : -1
  if (lod === 2) skinOf(pl, w, k, cols, bw, y0, k0, e, w.pat, door, yOf, hOf)
  if (pun && !(lod === 1 && w.kind === NARROW)) {
    const D = Math.max(0, Math.min(st.balcony[0], w.gap - 0.7, w.road > 90 ? 9 : w.road + 0.2))
    for (let i = 0; i < w.nb; i++) {
      const c = cols[i], sc = (i + 0.5) * bw
      for (let f = k0; f < pl.lv; f++) {
        const H = hOf(f), y = yOf(f), h = cellHash(w.seed, i, f); if (f === 0 && i === door) { if (lod === 2) mainDoor(m, t, sc, Math.min(1.25, bw - 0.4), H, h, gy, w.road); continue }
        if (c === BLANK || w.pat === PAT.sheet && f > 0) continue; const q = tier(y); if (q === 0 && c !== BALC) continue; windowAt(k, m, pl, w, t, c, sc, y, H, h, q, bw)
        if (c === BALC && f > 0 && D > 0.55) balcony(k, m, pl, w, t, sc, bw, y, D, h, q, H)
        if (c === WIN && at01(h, 1) < st.clutter.ac && w.gap > 1.2 && bw > 2) { const [ww, wh, sill] = opening(st, c, bw, H), under = at01(h, 6) < 0.6 && (f > 0 || sill > 0.8); acUnit(m, under ? sc : Math.min(w.L - 0.5, sc + ww / 2 + 0.52), under ? y + sill - 0.68 : y + sill + wh * 0.3, q, h) }
      }
    }
    // One long sunshade over each floor instead of one over each window.
    if (t.chajja === 1 && w.kind <= OPEN && w.pat !== PAT.sheet && w.pat !== PAT.big) { m.look({ col: t.trim, ...old }); for (let f = k0; f < pl.lv && tier(yOf(f)) > 0; f++) { const [, wh, sill] = opening(st, WIN, bw, hOf(f)); m.box(w.L / 2, yOf(f) + sill + wh + 0.1, 0.2, w.L, 0.08, 0.4, lod === 2 ? 'n' : 'new') } }
  }
  if (st.id === 'brick_bare' && lod === 2 && w.kind < BLIND) { m.look({ col: 0x9d978c, rough: 0.95, age: 0.9, tex: 20 }); for (let f = 1; f <= pl.lv; f++) m.box(w.L / 2, (f < pl.lv ? yOf(f) : top) - 0.2, 0.03, w.L, 0.22, 0.06, 'n') }
  // Slab lines that stand a little proud, common on plastered fronts.
  else if (lod === 2 && pun && w.kind <= OPEN && w.pat !== PAT.sheet && w.pat !== PAT.big && ledged(pl)) { const D = 0.05 + t.r(22) * 0.03; const own = ownOf(pl); m.look({ col: pl.scheme === 2 ? t.accent : pl.scheme === 0 || pl.scheme === 6 || own % 2 === 0 ? t.trim : shade(t.wall, 1.05), ...old }); for (let f = 1; f < pl.lv && yOf(f) < 28; f++) m.box(w.L / 2, yOf(f) - 0.16, D / 2, w.L + 1.9 * D, 0.2, D, 'n') }
  if (glassy(w.pat) && lod === 2 && w.kind < BLIND) mullions(pl, w, t, m, y0, k0, yOf)
  if (pl.lv > 1 && w.kind > FRONT && w.kind < BLIND && w.L > 2.5 && st.duct > 0 && (lod === 2 || w.kind === OPEN)) { const h = cellHash(w.seed, 1, 311); if (at01(h, 4) < st.duct * 0.8) { const b = cols.indexOf(VENT), s = b >= 0 ? Math.min(w.L - 0.4, Math.max(0.35, b * bw + bw * 0.5 + 0.62)) : 0.35 + at01(h, 5) * 0.4, br: number[] = []; if (b >= 0) for (let f = 1; f < pl.lv; f++) br.push(yOf(f) + 0.25); pipes(m, pl, w, s, top, h, br, lod) } }
  const soft = w.pat === PAT.punched || w.pat === PAT.balcony || w.pat === PAT.arches
  // The roof slab reaches out over the wall on most plastered houses: its shadow ends the wall.
  if (w.kind <= OPEN && w.L > 1.6 && !special0(pl) && (soft ? t.r(24) < 0.72 : w.pat === PAT.ribbon)) { const D = Math.min(soft ? 0.24 + t.r(25) * 0.26 : 0.3, w.gap * 0.3); m.look({ col: t.r(26) < 0.6 ? t.trim : shade(t.wall, 0.93), ...old }).box(w.L / 2, top - 0.13, D / 2, w.L + 2 * D * 0.9, 0.13, D, 'n') }
  if (w.pat === PAT.ribbon && w.kind <= OPEN && t.r(27) < 0.6) { m.look({ col: t.r(28) < 0.5 ? shade(t.wall, 0.92) : t.accent, rough: 0.45, metal: 0.15 }); for (let i = 0; i <= w.nb; i += 3) m.box(Math.min(w.L - 0.2, Math.max(0.2, i * bw)), pl.gh, 0.09, 0.4, top - pl.gh, 0.18, 'nb') }
  if (lod === 2 && w.kind <= OPEN && !hasPlinth(w) && k0 === 0 && w.drop > 0.12 && w.pat !== PAT.sheet) m.look({ col: shade(t.trim, 0.95), ...old }).box(w.L / 2, -0.07, 0.03, w.L, 0.07, 0.06, 'n')
  if (lod === 2 && w.kind <= OPEN && w.road > 0.9 && w.gap > 1.2) apron(m, w, gy)
  tenantBoard(pl, w, shops, k, m, env)
  const signed = wi === pl.front && w.kind <= OPEN && nameBoard(pl, w, shops, k, m, env)
  if (!signed && wi === pl.front && w.kind === FRONT && !tenants(pl.rec).length) upperSigns(pl, w, k, m, env, shops.length > 0, lod)
  m.pop()
}
/** Outer wall with real holes: full-height piers, then the pieces between openings of each bay. */
function skinOf(pl: Plan, w: Wall, k: Skin, cols: number[], bw: number, y0: number, k0: number, e: number, pat: number, door: number, yOf: (f: number) => number, hOf: (f: number) => number) {
  if (!cols.length || w.kind === NARROW) { k.wall(pl, w).panel(w, pl.yb, 0, w.L, y0, e, w.kind === BLIND || w.L < 1.6 ? MODE.HOLES + pat : pat); return }
  k.wall(pl, w); const P = (s0: number, s1: number, a: number, b: number) => k.panel(w, pl.yb, s0, s1, a, b, MODE.HOLES + pat), o = 0.002; let from = 0
  // Above 12 m, and above the ground floor away from the road, the shader draws the windows, as it does for the whole city.
  const lim = w.kind === FRONT ? 12 : 4.6; let top = k0; while (top < pl.lv && yOf(top) < lim) top++; if (top < pl.lv) { const y = yOf(top); k.panel(w, pl.yb, 0, w.L, y, e, pat); e = y }
  for (let i = 0; i < w.nb; i++) {
    const [ww, wh] = cols[i] === BLANK ? [0, 0] : opening(pl.st, cols[i], bw, pl.fh), sc = (i + 0.5) * bw, has = ww >= 0.3 && wh >= 0.3, dw = i === door ? Math.min(1.25, bw - 0.4) : 0, W = Math.max(has ? ww : 0, dw); if (!W) continue
    const a = sc - W / 2, b = sc + W / 2; P(from, a + o, y0, e); from = b - o; let y = y0
    for (let f = k0; f < (pat === PAT.sheet ? Math.min(1, top) : top); f++) { const isDoor = f === 0 && i === door, [fw, fh, sill] = isDoor ? [dw, Math.min(2.15, hOf(f) - 0.5), 0] : has ? opening(pl.st, cols[i], bw, hOf(f)) : [0, 0, 0]; if (fw < 0.3 || fh < 0.3) continue; const q = yOf(f) + sill; if (q > y) P(a, b, y, q); if (fw < W - 0.01) { P(a, sc - fw / 2, q, q + fh); P(sc + fw / 2, b, q, q + fh) } y = q + fh }
    if (e > y) P(a, b, y, e)
  }
  P(from, w.L, y0, e)
}
const special0 = (pl: Plan) => pl.st.id === 'temple' || pl.st.id === 'mosque' || eave(pl) !== pl.top
/** Slabs of the covered drain along the foot of a wall, never quite in line, some of another age, one now and then missing. */
function apron(m: Mesher, w: Wall, gy: (s: number, z: number) => number) {
  const q = cellHash(w.seed, 2, 321), D = Math.min(0.45 + at01(q, 0) * 0.35, w.road - 0.25, w.gap - 0.5), n = Math.max(1, Math.round(w.L / (0.9 + at01(q, 1) * 0.9))), S = w.L / n; if (D < 0.3 || n > 60) return
  for (let i = 0; i < n; i++) { const h = cellHash(w.seed, i, 322); if (at01(h, 0) < 0.07) continue; const a = i * S + 0.012, b = (i + 1) * S - 0.012, d = D + (at01(h, 1) - 0.5) * 0.07, e = 0.05 + at01(h, 2) * 0.045, y = [gy(a, 0) + e, gy(b, 0) + e, gy(b, d) + e, gy(a, d) + e]; if (Math.max(...y) > 0.02 && Math.max(...y) - Math.min(...y) > 0.5) continue
    m.look({ col: shade(0x9a958a, 0.78 + at01(h, 3) * 0.32), rough: 0.95, tex: 20 } as any).quad([a, y[3], d], [b, y[2], d], [b, y[1], 0], [a, y[0], 0]).quad([a, y[3] - 0.22, d], [b, y[2] - 0.22, d], [b, y[2], d], [a, y[3], d]).quad([b, y[2] - 0.2, d], [b, y[1] - 0.2, 0], [b, y[1], 0], [b, y[2], d]) }
}
function steps(m: Mesher, s: number, W: number, z0: number, g: number, col: number, road: number) { if (-g < 0.08 || -g > 1.8) return; const room = Math.max(0.3, road - z0 - 0.12), n = Math.max(1, Math.min(Math.round(-g / 0.17), Math.floor(room / 0.2))), td = Math.min(0.28, room / n), r = Math.min(0.2, -g / n); m.look({ col, rough: 0.6 }); for (let i = 0; i < n; i++) { const D = Math.min(td * (n - i) + z0, Math.max(0.3, road - 0.1)); m.box(s, i ? g + r * i : g - 0.1, D / 2, W, r + (i ? 0 : 0.1), D, 'nb') } }
/** Relief of the plinth: coping, piers between the bays, grilles before the parking openings, a painted notice. */
function plinth(pl: Plan, w: Wall, t: Taste, k: Skin, m: Mesher, lod: number, gy: (s: number, z: number) => number) {
  const n = plinthBays(w), bw = w.L / n; m.look({ col: t.trim, rough: 0.9, age: 0.8 }).box(w.L / 2, -0.15, 0.07, w.L, 0.15, 0.14, 'n'); if (w.kind > OPEN || lod < 2 && w.kind > FRONT) return
  for (let i = 0; i <= n; i++) { const s = Math.min(w.L - 0.17, Math.max(0.17, i * bw)), g = gy(s, 0.2) - 0.2; if (g < -0.6) m.look({ col: shade(t.trim, 0.9), rough: 0.92, age: 0.9 }).box(s, g, 0.04, 0.34, -0.15 - g, 0.08, 'ntb') }
  if (lod < 2) return; let told = false
  for (let i = 0; i < n; i++) { const c = plinthBay(w, i), s = (i + 0.5) * bw, W = bw - 0.7, H = Math.min(2.1, w.drop - 0.95), g = gy(s, 0.2)
    if (c === 1) { m.look({ col: t.metal, rough: 0.5, metal: 0.4 }); for (let y = -0.62; y > Math.max(-0.5 - H, g + 0.05); y -= 0.16) m.box(s, y, 0.02, W, 0.03, 0.02, 'n'); for (const u of [-0.5, 0, 0.5]) m.box(s + u * (W - 0.05), Math.max(-0.5 - H, g), 0.035, 0.05, Math.min(H, -0.5 - g), 0.03, 'ntb') }
    else if (c === 0 && !told && g < -1.5 && at01(cellHash(w.seed, i, 203), 0) < 0.4) { told = true; const y = Math.max(g + 1.1, -1.15), q = cellHash(w.seed, i, 204); board(k, pl, w, s - 0.75, s + 0.75, y, y + 0.375, 0.012, 0.012, smallUv(48 + q % 32), q & 64 ? [0xe9e4d4, 0xa3231c] : [0xd9b52a, 0x1b1c1e], 0) } }
}
function mainDoor(m: Mesher, t: Taste, s: number, W: number, H: number, h: number, gy: (s: number, z: number) => number, road: number) {
  const top = Math.min(2.15, H - 0.5), wood = at01(h, 0) < 0.65 ? 0x5b3720 : 0x70747a, a = s - W / 2, b = s + W / 2, d = 0.18; m.look({ col: shade(t.wall, 0.88), rough: 0.9 }); m.quad([a, 0, 0], [a, 0, -d], [a, top, -d], [a, top, 0]).quad([b, 0, -d], [b, 0, 0], [b, top, 0], [b, top, -d]).quad([a, top, -d], [b, top, -d], [b, top, 0], [a, top, 0])
  m.look({ col: wood, rough: 0.5 }).quad([a, 0, -d], [b, 0, -d], [b, top, -d], [a, top, -d]); m.look({ col: shade(wood, 1.35), rough: 0.45 }); for (const u of [-0.25, 0.25]) for (const v of [0.1, 0.52]) m.box(s + u * W, top * v, -d + 0.01, W * 0.36, top * 0.36, 0.025, 'nb'); m.look({ col: 0xc9a24a, rough: 0.3, metal: 0.9 }).box(s + W * 0.06, 1.02, -d + 0.03, 0.03, 0.16, 0.04, '')
  m.look({ col: t.trim, rough: 0.9, age: 0.7 }).box(s, top + 0.1, 0.45, W + 1, 0.1, 0.9, 'n'); m.look({ col: 0xfff1d6, rough: 0.4, glow: 0.9 }).box(s + W / 2 + 0.28, top - 0.35, 0.07, 0.14, 0.2, 0.12, 'n'); steps(m, s, W + 0.5, 0.35, gy(s, 0.7), at01(h, 1) < 0.5 ? 0x9a958b : 0x6f3a30, road)
  // Mango leaves over the door, as at most houses.
  if (at01(h, 2) < 0.55) { m.look({ col: 0x5d7a2c, rough: 0.8 }); for (let i = 0, n = Math.round(W / 0.12); i < n; i++) { const x = a + 0.06 + i * 0.12; m.quad([x - 0.03, top - 0.17, 0.02], [x + 0.03, top - 0.17, 0.02], [x + 0.045, top, 0.02], [x - 0.045, top, 0.02]) } }
}
/** Parking under the house: columns, beams, the ceiling and the dim core. */
function stilt(pl: Plan, w: Wall, t: Taste, k: Skin, m: Mesher, foot: number, holes: number, a = 0, b = w.L) {
  const L = b - a, n = Math.max(1, Math.round(L / 3.6)), g = pl.gh, c = g - 0.42, D = Math.min(5, Math.min(pl.hw, pl.hd) * 1.1); k.wall(pl, w).panel(w, pl.yb, a, b, c, g, holes); m.look({ col: shade(t.wall, 0.9), rough: 0.92, age: 0.9 }); for (let i = 0; i <= n; i++) m.box(Math.min(b - 0.19, Math.max(a + 0.19, a + L * i / n)), foot, -0.24, 0.36, c - foot, 0.46, 'tb')
  m.look({ col: 0x8b877d, rough: 0.95, age: 0.6 }).quad([a, c, -D], [b, c, -D], [b, c, 0], [a, c, 0]); m.look({ col: 0x5e5a52, rough: 0.95, glow: 0.05 }).quad([a, foot, -D], [b, foot, -D], [b, c, -D], [a, c, -D]); if (a > 0) m.quad([a, foot, 0], [a, foot, -D], [a, c, -D], [a, c, 0]); if (b < w.L) m.quad([b, foot, -D], [b, foot, 0], [b, c, 0], [b, c, -D]); m.look({ col: 0xf2f7ff, rough: 0.4, glow: 1 }); for (let i = 0; i < n; i += 2) m.box(a + L * (i + 0.5) / n, c - 0.05, -D * 0.5, 1.1, 0.04, 0.05, 't')
}
/** The street edge of parking under a block: low walls between columns, a steel gate slid half open, the watchman's chair, meter boxes. guess: which bay has what. */
function parking(pl: Plan, w: Wall, t: Taste, m: Mesher, a: number, b: number, gy: (s: number, z: number) => number) {
  const L = b - a, n = Math.max(1, Math.round(L / 3.6)), B = L / n, seed = cellHash(w.seed, Math.round(a * 4), 351), gate = (seed >>> 9) % n; if (w.road > 14) return
  for (let i = 0; i < n; i++) {
    const h = cellHash(seed & 0xffff, i, 352), s = a + B * (i + 0.5), W = B - 0.36, g = Math.min(0, gy(s, 0.15)); if (g < -0.7) continue
    if (i === gate) {
      const x = s - W * 0.24, G = W * 0.56, y = g + 0.07; m.look({ col: t.metal, rough: 0.55, metal: 0.4, age: 0.8 } as any).box(x, y + 0.05, 0.1, G, 1.45, 0.025, 'b').box(x, y, 0.1, G, 0.05, 0.06, '').box(x, y + 1.5, 0.1, G, 0.05, 0.06, ''); for (let j = 0; j <= 4; j++) m.box(x - G / 2 + 0.03 + (G - 0.06) * j / 4, y + 0.05, 0.12, 0.045, 1.45, 0.05, 'nb')
      m.look({ col: 0x6f7476, rough: 0.6, metal: 0.4 }).box(s, g - 0.02, 0.1, W, 0.05, 0.06, 'b'); const cx = s + W * 0.36, cz = -0.62, f = gy(cx, cz), c = [0xb12c2c, 0x2a5fa8, 0x8a5a3a, 0xe4e1d8][h >>> 10 & 3]; m.look({ col: c, rough: 0.5 }).box(cx, f + 0.4, cz, 0.42, 0.04, 0.42, '').box(cx, f + 0.44, cz - 0.19, 0.42, 0.4, 0.04, 'b'); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.box(cx + u * 0.18, f, cz + v * 0.18, 0.035, 0.4, 0.035, 'tb')
    } else if (at01(h, 0) < 0.62) m.look({ col: shade(t.wall, 0.94), rough: 0.92, age: 0.95 } as any).box(s, g - 0.15, -0.12, W, 0.95, 0.13, 'bew').look({ col: t.trim, rough: 0.9, age: 0.8 }).box(s, g + 0.8, -0.12, W, 0.06, 0.2, 'ew')
  }
  const s = a + B * (gate ? gate : 1), g = gy(s, 0.1); if (n > 1) m.look({ col: 0x8f989b, rough: 0.5, metal: 0.4 }).box(s, g + 1.15, 0.06, 0.32, 0.5, 0.14, 'n').box(s, g + 0.72, 0.05, 0.24, 0.34, 0.11, 'n').look({ col: 0xc9c7bf, rough: 0.7 }).bar([s - 0.08, g + 1.65, 0.03], [s - 0.08, pl.gh - 0.42, 0.03], 0.018, 0.018, 3)
}
/** Office glass on a part of the ground floor. */
function glazed(pl: Plan, w: Wall, t: Taste, k: Skin, m: Mesher, foot: number, a: number, b: number) {
  const n = Math.max(1, Math.round((b - a) / 2.4)), bw = (b - a) / n; k.wall(pl, w, bw).panel(w, pl.yb, a, b, foot, pl.gh, MODE.LOBBY, 0, bw); m.look({ col: t.trim, rough: 0.35, metal: 0.6 }); for (let i = 0; i <= n; i++) m.box(Math.min(b - 0.03, Math.max(a + 0.03, a + i * bw)), 0, 0.05, 0.06, pl.gh - 0.55, 0.1, 'nb'); m.box((a + b) / 2, 2.45, 0.045, b - a, 0.07, 0.09, 'n')
}
function lobby(pl: Plan, w: Wall, wi: number, t: Taste, k: Skin, m: Mesher, foot: number, gy: (s: number, z: number) => number) {
  const n = Math.max(1, Math.round(w.L / 2.4)), bw = w.L / n, g = pl.gh; k.wall(pl, w, Math.min(7.9, bw)).panel(w, pl.yb, 0, w.L, foot, g, MODE.LOBBY, 0, bw); m.look({ col: t.trim, rough: 0.35, metal: 0.6 }); for (let i = 0; i <= n; i++) m.box(Math.min(w.L - 0.03, Math.max(0.03, i * bw)), 0, 0.05, 0.06, g - 0.55, 0.1, 'nb'); m.box(w.L / 2, 2.45, 0.045, w.L, 0.07, 0.09, 'n')
  if (wi !== pl.front) return; const c = w.L / 2, W = Math.min(w.L * 0.5, 7), D = Math.max(1.2, Math.min(3.2, w.road - 1)); m.look({ col: 0xd6d8d6, rough: 0.4, metal: 0.3 }).box(c, 3, D / 2, W, 0.28, D, 'n'); m.look({ col: 0xfff4de, rough: 0.4, glow: 0.8 }).quad([c - W / 2 + 0.4, 2.99, 0.3], [c + W / 2 - 0.4, 2.99, 0.3], [c + W / 2 - 0.4, 2.99, D - 0.3], [c - W / 2 + 0.4, 2.99, D - 0.3])
  m.look({ col: 0x8d9296, rough: 0.35, metal: 0.8 }); for (const s of [-1, 1]) m.bar([c + s * (W / 2 - 0.3), foot, D - 0.35], [c + s * (W / 2 - 0.3), 3, D - 0.35], 0.09, 0.09, 8); steps(m, c, W, 1.2, gy(c, 1.2), 0x7d7a74, w.road)
}
/** Caps of mullions and slab lines in front of a glass wall; the panes stay in the shader. */
function mullions(pl: Plan, w: Wall, t: Taste, m: Mesher, y0: number, k0: number, yOf: (f: number) => number) {
  const st = pl.st, top = pl.roof - pl.yb, hi = Math.min(top, 26), rib = w.pat === PAT.ribbon; m.look({ col: rib ? t.wall : t.trim, rough: 0.4, metal: rib ? 0.1 : 0.55 })
  if (rib) { if (w.kind > OPEN) return; for (let f = k0; f < pl.lv && yOf(f) < 40; f++) { const y = yOf(f), s = st.win[2], e = Math.min(st.win[1], (f ? pl.fh : pl.gh) - s - 0.4); m.box(w.L / 2, y + s - 0.07, 0.05, w.L, 0.07, 0.1, 'n').box(w.L / 2, y + s + e, 0.05, w.L, 0.07, 0.1, 'n') } return }
  const fin = w.pat === PAT.fins, step = fin ? st.fins[0] : w.L / w.nb, n = Math.max(1, Math.round(w.L / step)), d = fin ? st.fins[1] : 0.09; for (let i = 0; i <= n; i++) m.box(Math.min(w.L - 0.03, Math.max(0.03, w.L * i / n)), y0, d / 2, fin ? 0.05 : 0.06, hi - y0, d, 'nb'); for (let f = Math.max(1, k0); f <= pl.lv && yOf(f) <= hi; f++) m.box(w.L / 2, yOf(f) - 0.05, 0.05, w.L, 0.1, 0.1, 'n')
}
/** Signs hang in front of the pilasters of office fronts. */
const proud = (w: Wall) => w.pat === PAT.ribbon ? 0.13 : 0
/** Businesses inside without a front of their own: their names one below the other beside the entrance, or above the shops. */
function tenantBoard(pl: Plan, w: Wall, shops: Shop[], k: Skin, m: Mesher, env: Env) {
  if (!w.tenants.length || w.L < 1.4) return; for (const u of hung(pl, w)) upperBoard(pl, w, u, k, m, env); const by = new Map<number, Tenant[]>(); for (const b of w.tenants) {
    if (b.up) continue; const q = [...by.keys()].find(a => Math.abs(a - b.at) < 0.02); if (q === undefined) by.set(b.at, [b]); else by.get(q)!.push(b) }
  for (const [at, all] of by) {
    const list = all.map(b => realOf(env.names, b.name, b.te)).filter(f => !!f); if (!list.length) continue
    const cols = list.length > 4 && w.L > 3.6 ? 2 : 1, rows = Math.ceil(list.length / cols), W = Math.min(list.length < 3 ? 2 : 1.6, (w.L - 0.2) / cols), H = Math.min(W * 0.25, (pl.gh - 1.2) / rows), T = W * cols, s0 = Math.min(w.L - T - 0.1, Math.max(0.1, at * w.L - T / 2)), high = w.ground === 'stilt' || shops.some(s => s.s1 > s0 && s.s0 < s0 + T)
    const z = high && pl.st.pattern === 'balcony' ? 1.32 : 0.08 + proud(w), y0 = high ? pl.gh + 0.12 : Math.min(1.25, pl.gh - 0.25 - rows * H), c = list.length > 1 ? PLAIN[cellHash(w.seed, 1, 611) % PLAIN.length] : BOARD[cellHash(w.seed, 1, 611) % BOARD.length]; if (z > w.road && w.road > 0.2) continue
    m.look({ col: 0x55595b, rough: 0.6, metal: 0.3 }).box(s0 + T / 2, y0 - 0.03, z - 0.035, T + 0.06, rows * H + 0.06, 0.05, '')
    list.forEach((f, i) => { const a = s0 + (i % cols) * W, y = y0 + (rows - 1 - Math.floor(i / cols)) * H; lettered(k, pl, w, a + 0.01, a + W - 0.01, y + 0.01, y + H - 0.01, z, z, f!, c, 0.25) })
  }
}
interface Hung { b: Tenant; s: number; W: number }
/** Where the large boards of a wall hang: as near as possible to where they were seen, beside one another on their storey, a little narrower if there is no other way. */
export function hung(pl: { lv: number }, w: { L: number; tenants: Tenant[] }): Hung[] {
  const out: Hung[] = [], rows = new Map<number, [number, number][]>()
  for (const b of w.tenants.filter(b => b.up && b.up < pl.lv).sort((p, q) => (q.w ?? 4) - (p.w ?? 4))) {
    const want = Math.min(b.w ?? 4, w.L - 0.2), at = b.at * w.L; let row = rows.get(b.up!); if (!row) rows.set(b.up!, row = [])
    let lo = 0.1, best: Hung | null = null, far = 1e9; for (const [a, e] of [...row, [w.L - 0.1, 0] as [number, number]].sort((p, q) => p[0] - q[0])) {
      const W = Math.min(want, a - lo); if (W >= Math.min(want, Math.max(1.2, want * 0.6))) { const s = Math.min(a - W / 2, Math.max(lo + W / 2, at)), d = Math.abs(s - at) + (want - W); if (d < far) { far = d; best = { b, s, W } } } lo = Math.max(lo, e + 0.12)
    }
    if (best && far < 9) { out.push(best); row.push([best.s - best.W / 2 - 0.12, best.s + best.W / 2]) }
  }
  return out
}
/** A business upstairs with a large board of its own, between the windows of its storey and those below. */
function upperBoard(pl: Plan, w: Wall, { b, s, W }: Hung, k: Skin, m: Mesher, env: Env) {
  const f = realOf(env.names, b.name, b.te); if (!f) return
  const H = Math.min(1.25, Math.max(0.62, W / 4.4)), y = pl.gh + (b.up! - 1) * pl.fh - 0.12, bal = pl.st.balcony[1]
  // In front of the rails where a balcony lies behind the board.
  let out = pl.st.pattern === 'balcony'; for (let i = Math.floor((s - W / 2) / w.bw); i * w.bw < s + W / 2 && !out; i++) out = i >= 0 && i < w.nb && !glassy(w.pat) && colType(w.seed, i, w.kind, bal) === BALC
  const z = out ? Math.max(0.14, Math.min(pl.st.balcony[0], w.gap - 0.7, w.road > 90 ? 9 : w.road + 0.2)) + 0.12 : 0.14 + proud(w); if (z > w.road + 0.4 && w.road > 0.2) return
  lettered(k, pl, w, s - W / 2, s + W / 2, y, y + H, z, z, f, BOARD[b.bc ?? cellHash(w.seed, b.up!, 613) % BOARD.length], 0.55); m.look({ col: 0x55595b, rough: 0.6, metal: 0.3 }).box(s, y - 0.03, z - 0.05, W + 0.06, H + 0.06, 0.08, '')
}
const PLAIN: [number, number][] = [[0xf0ede4, 0x1f2937], [0x1b1d20, 0xe3c574], [0xf0ede4, 0x7d1c1c], [0x23405f, 0xf2f2ee]]
/** The real name of the building itself, over its entrance, or on the edge of the roof where businesses upstairs have their boards. Not where a shop with that name has its board already. */
function nameBoard(pl: Plan, w: Wall, shops: Shop[], k: Skin, m: Mesher, env: Env) {
  const f = realOf(env.names, pl.rec.name); if (!f || pl.rec.use === 'house' || w.L < 3 || shops.some(s => s.name === pl.rec.name)) return false
  const W = Math.min(w.L * 0.8, 6, 2.6 + pl.rec.name!.length * 0.12), H = Math.min(1.1, W / 4), z = pl.st.pattern === 'balcony' && pl.lv > 1 ? 1.32 : 0.14 + proud(w), high = w.tenants.some(b => b.up), y = high ? pl.roof - pl.yb + Math.min(0, pl.par - H) - 0.05 : pl.lv > 1 ? pl.gh + 0.15 : Math.max(2.3, pl.gh - H - 0.1), s = w.L / 2, c = PLAIN[cellHash(pl.seed, 1, 612) % PLAIN.length]; if (z > w.road && w.road > 0.2) return false
  lettered(k, pl, w, s - W / 2, s + W / 2, y, y + H, z, z, f, c, 0.5); m.look({ col: 0x55595b, rough: 0.6, metal: 0.3 }).box(s, y - 0.03, z - 0.05, W + 0.06, H + 0.06, 0.08, ''); return true
}
/** Boards above the shops: a hostel, a clinic on the first floor, a tall board down the corner, a sheet on the balcony rail. */
function upperSigns(pl: Plan, w: Wall, k: Skin, m: Mesher, env: Env, shops: boolean, lod: number) {
  const id = pl.st.id, q = cellHash(pl.seed, 3, 601), busy = shops ? 0.75 : id === 'apt_balcony' ? 0.2 : id === 'office_small' ? 0.8 : id === 'mixed_shop' ? 0.6 : 0.03; if (pl.lv < 2 || at01(q, 0) > busy || w.L < 4 || w.tenants.some(b => b.up)) return
  const trade = ['hostel', 'clinic', 'tutor', 'gym', 'salon', 'office', 'dental', 'hostel'][q >>> 9 & 7], c = BOARD[(q >>> 13) % BOARD.length], uv = inventedOf(env.names, trade, pl.seed, 0).uv, y = pl.gh + 0.02
  if (at01(q, 4) < 0.6) { const W = Math.min(w.L * 0.7, 2.6 + at01(q, 5) * 3), a = 0.2 + at01(q, 6) * (w.L - W - 0.4), z = pl.st.pattern === 'balcony' ? 1.3 : 0.12 + proud(w), H = Math.min(0.82, W / 4 * 1.1); if (z < w.road) { board(k, pl, w, a, a + W, y + 0.02, y + 0.02 + H, z, z, uv, c, 0.55); m.look({ col: 0x55595b, rough: 0.6, metal: 0.3 }).box(a + W / 2, y + 0.02, z - 0.04, W, H, 0.06, lod === 2 ? 's' : 'sb') } }
  const W = Math.min(1.15, w.road); if (at01(q, 7) > 0.45 || W < 0.6) return
  // Board at right angles to the wall, read along the street from both sides.
  const s = at01(q, 5) < 0.5 ? 0.25 : w.L - 0.25, H = 0.75 + at01(q, 2) * 0.9, y1 = pl.gh + 0.9 + at01(q, 3) * Math.max(0, pl.fh - 1.2), P = (z: number, yy: number, o: number) => [w.ax + w.dx * (s + o) + w.nx * z, pl.yb + yy, w.az + w.dz * (s + o) + w.nz * z], n = H > 1.1 ? 2 : 1; k.attr(...tone(c[0]), 150, ...tone(c[1]), 128)
  for (let i = 0; i < n; i++) { const a = y1 + H * i / n, b = y1 + H * (i + 1) / n, u = i ? inventedOf(env.names, trade, pl.seed, 1).uv : uv; k.quad(P(0.2 + W, a, 0.06), P(0.2, a, 0.06), P(0.2, b, 0.06), P(0.2 + W, b, 0.06), MODE.SIGN, u[0], u[3], u[2], u[1], true); k.quad(P(0.2, a, -0.06), P(0.2 + W, a, -0.06), P(0.2 + W, b, -0.06), P(0.2, b, -0.06), MODE.SIGN, u[0], u[3], u[2], u[1], true) }
  m.look({ col: 0x4b4e50, rough: 0.6, metal: 0.4 }).box(s, y1 + H, 0.2 + W / 2, 0.13, 0.04, W, '').box(s, y1 - 0.04, 0.2 + W / 2, 0.13, 0.04, W, '').box(s, y1, 0.2 + W, 0.13, H, 0.03, 'tb').bar([s, y1 + H * 0.8, 0], [s, y1 + H * 0.8, 0.22], 0.03, 0.03, 4).bar([s, y1 + H * 0.2, 0], [s, y1 + H * 0.2, 0.22], 0.03, 0.03, 4)
}
