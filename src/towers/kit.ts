// From footprint + recipe to a complete building. Pure geometry with the shared Mesher, safe in a worker.
// Coordinates are world metres; the caller moves the Mesher so that numbers stay small.
import { hedge, TONES } from './green.ts'
import { ROOMS } from '../core/mesh.ts'
import type { Mesher } from '../core/mesh.ts'
import { BASE, clad, CLOSE, FAR, metal, NEAR, resolve, solid, wall, type Extra, type K, type Side, type Tier } from './facade.ts'
import { board, boardSize, clearSpot, frontsOn, lineWidth } from './names.ts'
import { cap, entrance, glowMat, groundFloor, podium, sign, stack } from './ground.ts'
import { crown, local, plant, slopeAt, type Crown } from './roof.ts'
import { dome, domeHull, domeWalls, foot as domeFoot } from './dome.ts'
import { rig } from './rig.ts'
import { beds, gatesOf, hasPlate, panels, ramp, site } from './site.ts'
import { craneMast, skeleton } from './under.ts'
import { face, ledge, post, rail } from './wall.ts'
import { areaOf, at, boxOf, centre, clean, clipped, cornered, distTo, inside, offset, ring, simple, type P2, type Ring, type Run } from './poly.ts'
import { apart, headingOf, hex, onSide, rnd, type SideR, type Tower } from './recipe.ts'
export { FAR, BASE, NEAR, CLOSE } from './facade.ts'
/** Shadow stand-in, seen only by the sun. */
export const HULL = 4
/** Draws nothing, only notes lights and cranes. */
export const INFO = 5
export interface Plan {
  t: Tower; use: string; poly: P2[]; holes: P2[][]; /** floor of the lobby, absolute */ zero: number; foot: number; roofY: number; topY: number; crown: Crown; tiers: Tier[]; court: Tier[]; ground: Tier; pod: Tier | null; /** storeys below the lobby, where the ground falls away */ down: Tier | null; /** walls that show them */ steep: Set<number>; podPoly: P2[]
  door: { R: Run; s: number; x: number; z: number; nx: number; nz: number; y: number } | null; sides: Map<string, Side>; note: string[]; /** direction, metres, where along that direction it starts and ends, heights */ lean: { x: number; z: number; by: number; t0: number; t1: number; y0: number; y1: number; foot: boolean }[]
  /** shafts: ends of the mouth, outward normal, depth; parts of walls that lie between them; raised roofs: point on the wall, normal, width */ shafts: { a: P2; b: P2; nx: number; nz: number; deep: number }[]; cuts: { x: number; z: number; side: string; i: number }[]; pav: { x: number; z: number; nx: number; nz: number; w: number; h: number; col: number }[]
}
/** Cuts the shafts into the outline and notes where each remaining part of the wall lies. */
function shafted(poly: P2[], t: Tower) {
  const shafts: Plan['shafts'] = [], cuts: Plan['cuts'] = [], pav: Plan['pav'] = []; if (!t.r.shafts && !t.r.pavilions) return { poly, shafts, cuts, pav }
  const o: P2[] = [], n = poly.length; for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz, nz = dx, f = (Math.atan2(nx, -nz) * 180 / Math.PI + 360) % 360, P = (s: number, d = 0): P2 => [a[0] + dx * s + nx * d, a[1] + dz * s + nz * d]; o.push(a)
    for (const v of t.r.pavilions ?? []) if (apart(headingOf(v.side)!, f) < 30 && L > (v.min ?? 20)) for (const s of v.at) { const c = s < 0 ? L + s : s; if (c < v.w / 2 || c > L - v.w / 2) continue; const q = P(c); pav.push({ x: q[0], z: q[1], nx, nz, w: v.w, h: v.h ?? 2.6, col: hex(v.col, 0xa4493a) }) }
    const S = t.r.shafts?.find(v => apart(headingOf(v.side)!, f) < 30 && L > (v.min ?? 20)); if (!S) continue; let s0 = 0, k = 0
    for (const [c, w] of S.at) { if (c - w / 2 < s0 + 3 || c + w / 2 > L - 3) continue; const A = P(c - w / 2), B = P(c + w / 2); o.push(A, P(c - w / 2, -S.deep), P(c + w / 2, -S.deep), B); shafts.push({ a: A, b: B, nx, nz, deep: S.deep }); const m = P((s0 + c - w / 2) / 2); cuts.push({ x: m[0], z: m[1], side: S.side, i: k++ }); s0 = c + w / 2 }
    const m = P((s0 + L) / 2); cuts.push({ x: m[0], z: m[1], side: S.side, i: k })
  } return simple(o) ? { poly: o, shafts, cuts, pav } : { poly, shafts: [], cuts: [], pav }
}
/** Description of one wall: inside a shaft, a part between shafts, or plainly the side it faces. */
export function sideAt(p: Plan, R: Run): Side {
  if (!p.shafts.length) return sideOf(p, R.face); const m = at(R, R.L / 2, 0)
  for (const q of p.shafts) { const dx = m[0] - (q.a[0] + q.b[0]) / 2, dz = m[1] - (q.a[1] + q.b[1]) / 2, d = -(dx * q.nx + dz * q.nz), u = Math.abs(-dx * q.nz + dz * q.nx), w = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) / 2; if (d > 0.5 && d < q.deep + 0.5 && u < w + 0.3) { let v = p.sides.get('shaft'); if (!v) { v = { ...resolve({ ...(p.t.r.sides?.all ?? {}), zones: undefined, boxes: undefined, bands: undefined, cols: undefined, surround: undefined, ...(p.t.r.shaft?.wall ?? {}) }, p.t.r, p.use), bal: null }; p.sides.set('shaft', v) } return v } }
  const c = p.cuts.find(c => Math.hypot(c.x - m[0], c.z - m[1]) < 1.5), o = c && p.t.r.parts?.find(v => v.side === c.side && v.i === c.i); if (!c || !o) return sideOf(p, R.face); const key = `${c.side}#${c.i}`; let v = p.sides.get(key)
  if (!v) { const s = p.t.r.sides ?? {}; v = { ...resolve({ ...(s.all ?? {}), ...(s[c.side] ?? {}), ...o }, p.t.r, p.use), bal: null }; p.sides.set(key, v) } return v
}
const TARGET: Record<string, number> = { apartments: 3.05, hotel: 3.35, hospital: 3.8, mall: 4.8, school: 3.5 }
/** Which description a wall gets: the named side it faces, laid over "all". */
export function sideOf(p: Plan, face1: number): Side {
  const s = p.t.r.sides ?? {}, key = Object.keys(s).filter(q => q !== 'all' && onSide(q, face1)).sort((a, b) => apart(headingOf(a)!, face1) - apart(headingOf(b)!, face1))[0] ?? 'all'; let v = p.sides.get(key)
  if (!v) { const r = { ...(s.all ?? {}), ...(key === 'all' ? {} : s[key]) } as SideR; v = resolve(r, p.t.r, p.use); p.sides.set(key, v) }
  const b = p.t.r.balcony, on = v.sys === 'balcony' && b && (!b.sides?.length || b.sides.some(q => onSide(q, face1))); v = { ...v, bal: on || v.sys === 'balcony' && !b ? { every: Math.max(1, Math.round(b?.every ?? 1)), deep: b?.deep ?? 1.4, rail: b?.rail ?? 'bars', col: hex(b?.col, v.col), fin: !!b?.fin } : null }; return v
}
/** Half the width of the main entrance, as `entrance` builds it. */
const doorHalf = (t: Tower, R: Run) => Math.min(t.use === 'apartments' || t.use === 'school' ? 5.5 : 11, R.L * 0.7) / 2
export function plan(t: Tower, gy: (x: number, z: number) => number): Plan {
  if (t.r.dome) { const d = t.r.dome, g = ring(domeFoot(d)), low = Math.min(...d.deck.map(q => gy(q[0], q[1]))) - 0.6, H = d.roof[0], T: Tier = { ring: g, y0: d.y, y1: d.y + H, n: d.rings.length - 1, fh: 3.5, k0: 0, top: d.y + H, last: true }; return { t, use: t.use, poly: g.p, holes: [], zero: d.y, foot: low, roofY: d.y + H, topY: d.y + H, crown: { type: 'flat', h: 0, col: 0xffffff, to: 0, caps: 0, wall: 0, light: null }, tiers: [], court: [], ground: T, pod: null, down: null, steep: new Set(), podPoly: clean(d.deck), door: null, sides: new Map(), note: [], lean: [], shafts: [], cuts: [], pav: [] } }
  const r = t.r, use = t.use === 'office' ? 'it' : t.use, note: string[] = []; let poly = clean(t.p); if (r.corner === 'chamfer' || r.corner === 'round') { const c = clean(cornered(poly, r.corner, r.cornerSize ?? 3), false, 0.02); if (simple(c)) poly = c } const cutUp = shafted(poly, t); poly = cutUp.poly; const low = poly; if (r.over && !r.podium?.floors) { const c = clean(r.over); if (simple(c)) poly = c }
  const holes = (t.holes ?? []).map(h => clean(h, true)).filter(h => h.length >= 3 && areaOf(h) > 6), g0 = ring(poly), H = r.h ?? t.h; let gmin = Infinity, gmax = -Infinity; for (const R of g0.runs) for (let s = 0; s <= R.L; s += Math.max(3, R.L / 8)) { const q = at(R, Math.min(R.L, s), 1), y = gy(q[0], q[1]); gmin = Math.min(gmin, y); gmax = Math.max(gmax, y) }
  const p: Plan = { t, use, poly, holes, zero: 0, foot: Math.min(t.y, gmin) - 1.5, roofY: 0, topY: 0, crown: null as never, tiers: [], court: [], ground: null as never, pod: null, down: null, steep: new Set(), podPoly: poly, door: null, sides: new Map(), note, lean: [], shafts: cutUp.shafts, cuts: cutUp.cuts, pav: cutUp.pav }
  // The door: the side the recipe names, else the wall nearest the gate, else the longest.
  const want = headingOf(r.ground?.entrance), gate = t.site?.gates[0], podF = Math.max(0, Math.min(r.podium?.floors ?? 0, Math.max(0, (r.floors ?? t.lv) - 2))), grow = r.podium?.grow ?? 0, podPoly = podF && grow > 0.3 ? offset(poly, grow) ?? poly : low, gr = podPoly === poly ? g0 : ring(podPoly); p.podPoly = podPoly
  const shop = frontsOn(gr, t.fronts); let best: Run | null = null, bs = -1e9; for (const R of gr.runs) { if (R.L < 5) continue; const m = at(R, R.L / 2, 0); let v = Math.min(R.L, 45) / 45 * 1.2; if (want !== undefined) v += 3 - apart(want, R.face) / 30; else if (gate) v += 2.4 * (R.nx * (gate[0] - m[0]) + R.nz * (gate[1] - m[1])) / (Math.hypot(gate[0] - m[0], gate[1] - m[1]) || 1); if (v > bs && (!shop.get(R.id) || clearSpot(shop.get(R.id), R.L / 2, 1.4, R.L) !== null)) { bs = v; best = R } }   // not on a wall that mapped shops fill from end to end
  if (best) { let s = best.L * 0.5; if (gate && best.L > 24) { const a = at(best, 0, 0), sx = a[0], sz = a[1], b = at(best, best.L, 0), u = ((gate[0] - sx) * (b[0] - sx) + (gate[1] - sz) * (b[1] - sz)) / best.L; s = Math.max(best.L * 0.28, Math.min(best.L * 0.72, u)) } const F = shop.get(best.id); if (F) for (const h of [doorHalf(t, best), 2.2, 1.4]) { const c = clearSpot(F, s, h, best.L); if (c !== null) { s = c; break } } /* the door gives way to mapped shops */ const q = at(best, s, 0), o = at(best, s, 3); p.door = { R: best, s, x: q[0], z: q[1], nx: q[2], nz: q[3], y: gy(o[0], o[1]) } }
  const topAbs = t.y + H; p.zero = Math.max((p.door?.y ?? gmin) + 0.15, gmax - 1.2); if (topAbs - p.zero < 6) p.zero = Math.max(gmin, Math.min(p.zero, topAbs - 6))
  const ct = r.crown?.type ?? 'parapet', DEF: Record<string, number> = { flat: 0.7, parapet: 1.3, screen: 3.6, slope: 4.5, fins: 3.2, helipad: 1.2, frame: 3.2, arch: 1.5 }; p.crown = { type: ct, h: Math.min(r.crown?.h ?? DEF[ct] ?? 1.3, H * 0.22), col: hex(r.crown?.col, 0xd6d6d0), to: r.crown?.to ?? [0, 90, 180, 270][t.seed & 3], caps: r.crown?.caps ? hex(r.crown.caps, 0xa8483a) : 0, wall: r.crown?.wall ? hex(r.crown.wall, 0xe4e3df) : 0, light: r.night?.crownLight ? hex(r.night.crownLight, 0xffffff) : null }
  p.topY = topAbs; p.roofY = topAbs - p.crown.h; const total = p.roofY - p.zero, all = sideOf(p, 0), target = r.sides?.all?.floor ?? TARGET[t.use] ?? 3.9, lv = r.floors ?? t.lv, flat = t.use === 'apartments'
  let gh = r.ground?.h ?? (flat ? 3.2 : 4.6); if (lv <= 1 || total < gh + 2.4) gh = total; gh = Math.min(gh, total); void all
  const podFh = r.podium?.fh ?? (r.podium?.use === 'parking' ? 3.1 : 4.4); let np = podF; while (np > 1 && gh + (np - 1) * podFh > total * 0.6) np--; const podTop = p.zero + gh + Math.max(0, np - 1) * podFh, avail = p.roofY - podTop; let n = lv - Math.max(1, np)
  const sure = r.evidence?.floors === 'counted' || r.evidence?.floors === 'measured'; if (avail < 2.3) n = 0; else if (n < 1 || avail / n > target * (sure ? 1.7 : 1.3) || avail / n < target * (sure ? 0.6 : 0.8)) { const m = Math.max(1, Math.round(avail / target)); if (n !== m) note.push(`floors ${lv} -> ${m + Math.max(1, np)}`); n = m }
  const fh = n ? avail / n : 0, y1 = n ? podTop : p.roofY, k0 = Math.max(1, np)
  p.ground = { ring: gr, y0: p.zero, y1: p.zero + gh, n: 1, fh: gh, k0: 0, top: p.roofY, last: !n && np <= 1 }; if (np > 1) p.pod = { ring: gr, y0: p.zero + gh, y1, n: np - 1, fh: podFh, k0: 1, top: y1, last: !n }
  const fall = p.zero - gmin; if (fall > 3 && (r.ground?.face ?? (flat ? 'stilt' : 'glass')) !== 'stilt' && !(r.ground?.recess && np <= 1) && r.state !== 'construction') { const f = Math.max(3, Math.min(4.5, fh || 3.8)), c = Math.max(1, Math.ceil((fall - 1.2) / f)); p.down = { ring: gr, y0: p.zero - c * f, y1: p.zero, n: c, fh: f, k0: -c, top: p.zero, last: false, part: true }; for (const R of gr.runs) for (let s = 0; s <= 6; s++) { const q = at(R, R.L * s / 6, 1); if (gy(q[0], q[1]) < p.zero - 2.4) { p.steep.add(R.id); break } } }
  if (n) { // Setbacks are cut at floor lines.
    const cuts = new Set([0, n]); for (const q of r.lean ?? []) if ((q.upto ?? 1) < 0.95) cuts.add(Math.max(1, Math.min(n - 1, Math.round((p.zero + q.upto! * (p.roofY - p.zero) - podTop) / fh)))); const parts = (r.shape ?? []).filter(s => s.inset || s.shift || s.cut || s.p).map(s => ({ a: Math.max(0, Math.min(n, Math.round((t.y + s.from * H - podTop) / fh))), b: s.to > 0.985 ? n : Math.max(0, Math.min(n, Math.round((t.y + s.to * H - podTop) / fh))), s })); for (const q of parts) if (q.b > q.a) { cuts.add(q.a); cuts.add(q.b) } const c = [...cuts].sort((a, b) => a - b)
    for (let i = 0; i + 1 < c.length; i++) { const mid = (c[i] + c[i + 1]) / 2, q = parts.filter(z => mid > z.a && mid < z.b).pop(); let pl = q?.s.p ? clean(q.s.p) : poly; if (q?.s.inset) pl = offset(poly, -q.s.inset) ?? offset(poly, -q.s.inset / 2) ?? poly; if (q?.s.cut) pl = clipped(pl, q.s.cut[0], q.s.cut[1]) ?? pl; const sh = q?.s.shift; if (sh) pl = pl.map(v => [v[0] + sh[0], v[1] + sh[1]]); p.tiers.push({ ring: ring(pl), y0: podTop + c[i] * fh, y1: podTop + c[i + 1] * fh, n: c[i + 1] - c[i], fh, k0: k0 + c[i], top: p.roofY, last: i + 2 === c.length }) }
  }
  for (const q of r.lean ?? []) { const a = (headingOf(q.to) ?? 0), R = g0.runs.filter(R => R.L > 5).reduce<Run | null>((s, c) => !s || apart(c.face, a) - Math.min(20, c.L) * 0.5 < apart(s.face, a) - Math.min(20, s.L) * 0.5 ? c : s, null); if (!R) continue; const x = Math.sin(R.face * Math.PI / 180), z = -Math.cos(R.face * Math.PI / 180), ts = poly.map(v => v[0] * x + v[1] * z), t1 = Math.max(...ts), t0 = q.span ? t1 - q.span : Math.min(...ts), y1 = (q.upto ?? 1) < 0.95 ? p.tiers.find(T => T.y0 >= p.zero + q.upto! * (p.roofY - p.zero) - fh * 0.75)?.y0 ?? p.roofY : p.roofY; p.lean.push({ x, z, by: q.by, t0, t1, y0: p.zero, y1, foot: q.keep === 'foot' }) }
  for (const h of holes) p.court.push({ ring: ring(h, true), y0: p.zero + gh * 0, y1: p.roofY, n: Math.max(1, Math.round((p.roofY - p.zero) / (fh || gh))), fh: (p.roofY - p.zero) / Math.max(1, Math.round((p.roofY - p.zero) / (fh || gh))), k0: 1, top: p.roofY, last: true })
  return p
}
export const newExtra = (): Extra => ({ lights: [], cranes: [] })
/** Moves a plan point as the leaning walls ask at height y. */
export function leant(p: Plan, x: number, z: number, y: number): P2 { let X = x, Z = z; for (const q of p.lean) { const e = Math.max(0, Math.min(1, (y - q.y0) / (q.y1 - q.y0))), f = q.foot ? -e : 1 - e, w = Math.max(0, Math.min(1, (x * q.x + z * q.z - q.t0) / (q.t1 - q.t0))); X -= q.x * q.by * f * w; Z -= q.z * q.by * f * w } return [X, Z] }
/** Leans everything drawn since the marks `from` (vertices per bucket). */
function tip(m: Mesher, p: Plan, from: number[]) {
  if (!p.lean.length) return; const o = (m as unknown as { m: number[] }).m, ox = o[9], oy = o[10], oz = o[11]
  m.b.forEach((B, i) => { for (let v = from[i]; v < B.nv; v++) { const j = v * 3, x = B.pos[j] - ox, y = B.pos[j + 1] - oy, z = B.pos[j + 2] - oz, q = leant(p, x, z, y); B.pos[j] = q[0] + ox; B.pos[j + 2] = q[1] + oz; for (const l of p.lean) { const a = v * 16, nx = B.att[a], nz = B.att[a + 2], c = (nx * l.x + nz * l.z) / 127; if (c > 0.7 && y > l.y0 - 0.1 && y < l.y1 + 0.1) { const s = l.by / (l.y1 - l.y0), n = 1 / Math.hypot(1, s); B.att[a] = Math.round(nx * n); B.att[a + 2] = Math.round(nz * n); B.att[a + 1] = Math.round(B.att[a + 1] * n - 127 * s * n * c) } } } if (B.nv > from[i]) { B.box[0] = Math.min(B.box[0], ...p.lean.map(l => oxOf(p, l, 0) + ox)); B.box[3] = Math.max(B.box[3], ...p.lean.map(l => oxOf(p, l, 1) + ox)); B.box[2] = Math.min(B.box[2], ...p.lean.map(l => oxOf(p, l, 2) + oz)); B.box[5] = Math.max(B.box[5], ...p.lean.map(l => oxOf(p, l, 3) + oz)) } })
}
/** Plan bounds with room for the lean, whichever way it goes: west, east, north, south. */
const oxOf = (p: Plan, l: Plan['lean'][0], side: number) => { const v = p.podPoly.map(q => q[side < 2 ? 0 : 1]), e = Math.abs(l.by); return side % 2 ? Math.max(...v) + e : Math.min(...v) - e }
const marks = (m: Mesher) => m.b.map(b => b.nv)
/** Draws the part of a tower that belongs to one level. FAR stands alone; BASE, NEAR and CLOSE add up. */
export function build(m: Mesher, p: Plan, lv: number, gy: (x: number, z: number) => number, tex: Record<string, number> = {}, out: Extra = newExtra()) {
  if (p.t.r.dome) { if (lv === HULL) domeHull(m, p.t.r.dome); else if (lv !== INFO) dome({ m, lv, seed: p.t.seed, t: p.t, r: p.t.r, gy, tex, lit: p.t.r.night?.lit ?? 0.45, wash: 0, out }, p.t.r.dome); return }
  let from = marks(m); if (lv === HULL) { hull(m, p); return tip(m, p, from) } const t = p.t, r = t.r, k: K = { m, lv, seed: t.seed, t, r, gy, tex, lit: r.night?.lit ?? 0.45, wash: r.night?.wash ? 0.012 : 0, out }, S = (R: Run) => sideAt(p, R), up = r.state === 'construction', flat = t.use === 'apartments'
  const last = p.tiers[p.tiers.length - 1], roofRing = last?.ring ?? p.ground.ring
  // Ground floor
  const recess = !p.pod && p.tiers.length && r.ground?.recess ? r.ground.recess : 0, inner = recess ? offset(p.podPoly, -recess) : null, gRing = inner ? ring(inner) : p.ground.ring, kind = r.ground?.face ?? (flat ? 'stilt' : 'glass')
  if (up) site(k, p.podPoly, null, t.name ?? '', t.use); else {
    groundFloor(k, gRing, p.ground, S, kind, p.foot, 0, p.down ? R => p.steep.has(R.id) ? Math.max(p.foot + 0.01, p.down!.y0) : p.zero : undefined)
    if (p.down) for (const R of p.down.ring.runs) if (p.steep.has(R.id)) wall(k, R, p.down, { ...S(R), frame: null, boxes: undefined, led: null, slash: undefined, bal: null, crates: null }, p.use)
    if (inner && lv === BASE) { clad(k, 0xe4e2dc, 'acp', { tex: 0, glow: 0.05 }); cap(m, p.podPoly, p.ground.y1, false); for (const R of p.ground.ring.runs) { const c = Math.max(1, Math.round(R.L / 7.5)); clad(k, sideOf(p, R.face).trim, 'stone'); if (R.L > 3) for (let i = 0; i <= c; i++) { const q = at(R, Math.min(R.L - 0.5, Math.max(0.5, R.L * i / c)), -0.5); m.bar([q[0], p.foot, q[1]], [q[0], p.ground.y1, q[1]], 0.42, 0.42, 12) } clad(k, 0x8f8a82, 'stone'); face(m, R, 0, R.L, p.foot, p.zero - 0.02, 0); } cap(m, p.podPoly, p.zero - 0.02) }
    if (!p.pod && r.over && p.tiers.length && !contained(p.podPoly, p.poly) && lv !== CLOSE) terrace(k, p.ground.ring, p.ground.y1, S, p.poly)   // roof of a ground floor that is wider than what stands on it
    if (!p.pod && p.podPoly !== p.poly && lv === BASE) { clad(k, 0xd8cdb8, 'plaster', { tex: 0, glow: 0.05 }); cap(m, p.poly, p.ground.y1, false) }   // underside of what reaches out
    if (p.pod) podium(k, p.pod.ring, p.pod, S, r.podium!.use ?? 'parking', r.podium!.face ?? 'louvre', hex(r.podium!.col, 0xb9b4a8))
    if (p.pod && (p.podPoly !== p.poly || p.pod.last)) terrace(k, p.pod.ring, p.pod.y1, S, p.tiers[0]?.ring.p ?? null)
    const d = p.door; if (d) { const eR = inner ? gRing.runs.reduce((a, c) => apart(c.face, d.R.face) - apart(a.face, d.R.face) < -1 || apart(c.face, d.R.face) < 8 && c.L > a.L ? c : a) : d.R, eS = inner ? Math.min(eR.L - 1, Math.max(1, d.s / d.R.L * eR.L)) : d.s, big = !flat && t.use !== 'school'; entrance(k, eR, eS, p.ground, S(eR), 0, { canopy: r.ground?.canopy !== false, name: r.signs?.some(s => s.at === 'entrance') ? r.signs.find(s => s.at === 'entrance')!.text : '', big, kind }) }
    if (d && t.tenants?.length && !(t.site && gatesOf(ring(clean(t.site.ring, false, 0.3)), t.site.gates).some((q, i) => !i && hasPlate(q)))) directory(k, p, gRing, d, S, kind)
    if (!flat && d) for (const R of p.ground.ring.runs) if (kind !== 'shops' && t.site) beds(k, R, R === d.R ? [[d.s - 9, d.s + 9]] : [], p.zero, t.site.ring, inner ? 0.4 : 0.6)
    if (d && p.poly.length < 60 && areaOf(p.poly) > 500) { const o = p.ground.ring.runs.filter(R => R !== d.R && R.L > 14).sort((a, b) => b.L - a.L)[0]; if (o && kind !== 'shops') ramp(k, o, o.L * (0.25 + 0.5 * rnd(t.seed, 77)), p.zero) }
    tip(m, p, from); site(k, p.podPoly, d, t.name ?? r.name ?? '', t.use); from = marks(m)
    if (kind === 'glass' && lv === CLOSE) for (const R of p.ground.ring.runs) if (R !== d?.R && R.L > 12) glowMat(k, R, 2, R.L - 2, p.zero, -1.4, 3)
  }
  // Tower
  if (up) { const T = p.tiers[0] ?? p.ground, cl = r.clad ?? 0.3, nAll = p.tiers.reduce((s, q) => s + q.n, 0), done = Math.floor(nAll * cl), y0 = p.foot + 1.5, g = T.ring; if (done > 1 && p.tiers.length) { const C: Tier = { ...T, n: done, y1: T.y0 + done * T.fh, last: false }; for (const R of g.runs) wall(k, R, C, S(R), p.use) } skeleton(k, g, y0, Math.max(2, Math.round((p.roofY - y0) / (T.fh || 3.9))), (p.roofY - y0) / Math.max(2, Math.round((p.roofY - y0) / (T.fh || 3.9))), r.net ? 0 : 0.42, r.net ? hex(r.net, 0x2f9a78) : 0)
    if (p.topY - t.y > 24) { const b = boxOf(p.poly); let x = 0, z = 0, ok = false; for (const e of [1, -1]) for (const f of [0.5, -0.4, 0]) if (!ok) { x = b.x + b.ux * b.hw * f - b.uz * (b.hd + 3.2) * e; z = b.z + b.uz * b.hw * f + b.ux * (b.hd + 3.2) * e; ok = distTo(p.poly, x, z) > 2 && !inside(p.poly, x, z) && (!t.site || inside(t.site.ring, x, z)) } craneMast(k, x, z, gy(x, z), p.roofY + 16, 46) } return }
  p.tiers.forEach((T, i) => {
    for (const R of T.ring.runs) wall(k, R, T, S(R), p.use); const nx = p.tiers[i + 1], pv = p.tiers[i - 1]
    if (nx && nx.ring.area < T.ring.area - 3) terrace(k, T.ring, T.y1, S, nx.ring.p); if (lv === BASE && nx && nx.ring.p !== T.ring.p && nx.ring.area >= T.ring.area - 3) { solid(k, 0xc9c6bd, 0.85); cap(m, T.ring.p, T.y1) }
    if (lv === BASE && pv && pv.ring.p !== T.ring.p && !contained(T.ring.p, pv.ring.p)) { clad(k, 0xdad8d2, 'acp', { tex: 0 }); cap(m, T.ring.p, T.y0, false) }
  })
  for (const T of p.court) for (const R of T.ring.runs) { const s = S(R); wall(k, R, T, { ...s, zones: undefined, frame: null, led: null, bal: null, fins: null }, p.use) }
  if (p.shafts.length && (lv === BASE || lv === FAR)) bridges(k, p); if (p.pav.length && (lv === BASE || lv === FAR)) for (const q of p.pav) pavilion(k, q, p.roofY, p.crown)
  // Roof
  const cr = p.crown; if (cr.type !== 'slope' && (lv === BASE || lv === FAR)) { solid(k, flat ? 0xc9c1b2 : 0xbdb9b0, 0.9, 0, { tex: tex.concrete ?? 0, age: 0.65 }); cap(m, roofRing.p, p.roofY, true, p.tiers.length <= 1 ? p.holes : []) }
  crown(k, roofRing, p.roofY, S, cr); const items = r.roof ?? (flat ? ['lift', 'tank', 'solar'] : ['lift', 'chiller', 'mast']); if (cr.type !== 'slope') plant(k, roofRing, p.roofY, sideOf(p, 0), items, p.topY, p.topY - t.y > 45, p.holes)
  if (r.rig) { const a = (r.rig.heading + 90) * Math.PI / 180; for (const q of r.rig.items) rig(k, q, p.roofY, -Math.sin(a), Math.cos(a)) }
  if (cr.type === 'slope' && lv === INFO && p.topY - t.y > 45) { const Y = slopeAt(roofRing, cr), q = roofRing.p.reduce((a, b) => Y(b[0], b[1]) > Y(a[0], a[1]) ? b : a); out.lights.push(q[0], p.topY + 0.6, q[1], rnd(t.seed, 5)) }
  // Names
  if (last || p.ground) for (const [i, s] of (r.signs ?? []).entries()) {
    const at1 = s.at ?? 'top'; if (at1 === 'gate' || at1 === 'entrance') continue; const T = at1 === 'podium' ? p.pod ?? p.ground : last ?? p.ground, h0 = headingOf(s.side), runs = T.ring.runs.filter(R => R.L > 5); if (!runs.length) continue
    const R = runs.reduce((a, c) => { const v = (q: Run) => (h0 === undefined ? (p.door ? -apart(p.door.R.face, q.face) / 60 : 0) : -apart(h0, q.face) / 20) + Math.min(q.L, 50) / 50; return v(c) > v(a) ? c : a }), Sd = S(R); if (at1 === 'stack') { const w = Math.min(s.h ?? 4.2, R.L * 0.2), sx = Math.max(w / 2 + 0.4, Math.min(R.L - w / 2 - 0.4, R.L * (s.u ?? 0.5))), ahead = Math.max(0, ...(Sd.zones ?? []).filter(z => z.u[0] * R.L < sx + w / 2 && z.u[1] * R.L > sx - w / 2).map(z => z.d ?? 0)); if (R.L > 8) stack(k, R, sx, T.y1 - 1.2, s.text ? s.text.split('|') : [], Math.max(2, Math.min(9, Math.floor((T.y1 - T.y0) * 0.6 / (w * 0.32 + 0.35)))), Math.max(0.1, ahead + 0.1, Sd.fins ? Sd.fins.deep + 0.05 : 0, ...Sd.bands.map(b => b.deep + 0.03)), w); continue }
    const h = Math.min(s.h ?? 1.8, at1 === 'podium' ? (T.y1 - T.y0) * 0.35 : 3.2), out1 = Math.max(0.12, Sd.frame ? Sd.frame.deep + 0.02 : 0, Sd.fins ? Sd.fins.deep + 0.04 : 0, Sd.lattice ? 0.3 : 0, Sd.sys === 'balcony' && Sd.bal ? Sd.bal.deep + 0.1 : 0, ...Sd.bands.map(b => b.deep + 0.02)), high = at1 === 'roof' ? p.topY + 0.15 : cr.type === 'screen' || cr.type === 'parapet' && cr.h >= h * 1.15 ? p.roofY + (cr.h - h) / 2 : p.roofY - h - 0.55
    const y = s.v !== undefined ? p.zero + s.v * (p.roofY - p.zero) : at1 === 'podium' ? T.y1 - h - 0.5 : at1 === 'edge' ? p.topY + 0.15 : high, pos = s.u ?? (at1 === 'podium' ? 0.5 : [0.5, 0.26, 0.74][(t.seed + i) % 3]), w = lineWidth(s.text, h), sp = Math.max(Math.min(w / 2 + 0.8, R.L / 2), Math.min(R.L - Math.min(w / 2 + 0.8, R.L / 2), R.L * pos)), ahead = Math.max(0, ...(R.L > 9 ? Sd.zones ?? [] : []).filter(z => z.u[0] * R.L < sp + w / 2 && z.u[1] * R.L > sp - w / 2).map(z => z.d ?? 0)); sign(k, R, sp, y, h, s.text, hex(s.col, 0xffffff), s.lit !== false, out1 + ahead, 0.18)
  } tip(m, p, from); void post; void rail; void ledge; void ROOMS; void metal; void centre
}
/** Tenants' board on the building, where the gate has no name wall: beside the door, or over the ground floor if that is shops or open parking. */
function directory(k: K, p: Plan, g: Ring, d: NonNullable<Plan['door']>, S: (R: Run) => Side, kind: string) {
  const t = p.t, list = t.tenants!, w = list.length > 4 ? 4.8 : 3.2, over = kind === 'shops' || kind === 'stilt', real = frontsOn(g, t.fronts), runs = [...g.runs].filter(R => R.L > w + 1).sort((a, b) => apart(a.face, d.R.face) - apart(b.face, d.R.face) || b.L - a.L)
  for (const R of runs) {
    const s = d.s / d.R.L * R.L, own = apart(R.face, d.R.face) < 8, gap = !over && own ? [...(real.get(R.id) ?? []), { a: s - doorHalf(t, d.R) - 0.9, b: s + doorHalf(t, d.R) + 0.9 }].sort((a, b) => a.a - b.a) : real.get(R.id), c = over ? Math.max(w / 2 + 0.4, Math.min(R.L - w / 2 - 0.4, s)) : clearSpot(gap, s, w / 2 + 0.2, R.L); if (c === null) continue
    const q = S(R), far = !over ? 0.2 : Math.max(0.2, q.fins ? q.fins.deep + 0.06 : 0, q.frame ? q.frame.deep + 0.04 : 0, q.bal ? q.bal.deep + 0.1 : 0, ...q.bands.map(b => b.deep + 0.04)), H = boardSize(list, w).H, y = over ? p.ground.y1 + 0.3 : p.zero + Math.max(0.5, Math.min(1.5, p.ground.y1 - p.zero - 0.5 - H)); board(k, R, c, y, w, list, far); return
  }
}
/** Beams across the mouths of the shafts, with the piers that carry them. */
function bridges(k: K, p: Plan) {
  const q = p.t.r.shaft, T = p.tiers[0]; if (!q?.beams?.length || !T) return; const F = (f: number) => T.y0 + (f - T.k0) * T.fh, top = Math.max(...q.beams.map(b => b.f)), pier = q.pier ?? 0.7
  for (const s of p.shafts) { const x = (s.a[0] + s.b[0]) / 2 - s.nx * 0.42, z = (s.a[1] + s.b[1]) / 2 - s.nz * 0.42, w = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); clad(k, hex(q.col, 0xece3cd), 'plaster', { tex: 0 }); local(k, x, 0, z, s.nz, -s.nx, () => { for (const b of q.beams!) k.m.box(0, F(b.f) - b.h, 0, w, b.h, 0.8); for (const e of [-1, 1]) k.m.box(e * (w - pier) / 2, p.foot, 0, pier, F(top) - p.foot, 0.7) }) }
}
/** A raised piece of roof: cream box, cornice, low red hipped roof that hangs over the wall. */
function pavilion(k: K, q: Plan['pav'][0], y: number, c: Plan['crown']) {
  const D = 4.6, H = q.h + c.h, m = k.m; local(k, q.x - q.nx * (D / 2 - 0.25), y, q.z - q.nz * (D / 2 - 0.25), q.nz, -q.nx, () => {
    clad(k, c.col, 'plaster', { tex: 0 }); m.box(0, -1.2, 0, q.w, H - 0.2 + 1.2, D); m.box(0, H - 0.8, 0, q.w + 0.5, 0.35, D + 0.5); m.box(0, H - 0.45, 0, q.w + 1.2, 0.4, D + 1.2)
    solid(k, q.col, 0.8, 0, { tex: k.tex.roof_tile ?? 0, age: 0.35 }); const X = q.w / 2 + 0.75, Z = D / 2 + 0.75, h = 1.9, i = Math.max(0.2, X - Z), a: V3 = [-X, H, Z], b: V3 = [X, H, Z], e: V3 = [X, H, -Z], f: V3 = [-X, H, -Z], r0: V3 = [-i, H + h, 0], r1: V3 = [i, H + h, 0]; m.quad(a, b, r1, r0); m.quad(b, e, r1, r1); m.quad(e, f, r0, r1); m.quad(f, a, r0, r0) })
}
type V3 = readonly [number, number, number]
const contained = (a: readonly P2[], b: readonly P2[]) => a.every(q => inside(b, q[0], q[1]) || distTo(b, q[0], q[1]) < 0.15)
/** Roof of a podium or setback with its rail and planters. */
/** Parts of an edge that lie open, where the storey above does not continue the same wall. */
function open(R: Run, above: readonly P2[] | null): [number, number][] {
  if (!above) return [[0, R.L]]; const o: [number, number][] = [], n = Math.max(1, Math.ceil(R.L / 0.8)); let from = -1
  for (let i = 0; i <= n; i++) { const s = R.L * i / n, q = at(R, Math.min(R.L - 0.02, Math.max(0.02, s)), -0.45), f = !inside(above, q[0], q[1]); if (f && from < 0) from = i ? s - R.L / n / 2 : 0; if (!f && from >= 0) { if (s - from > 0.9) o.push([from, s - R.L / n / 2]); from = -1 } } if (from >= 0 && R.L - from > 0.5) o.push([from, R.L]); return o
}
function terrace(k: K, g: Ring, y: number, S: (R: Run) => Side, above: readonly P2[] | null) {
  const m = k.m, bare = !!k.r.rig; if (k.lv === BASE || k.lv === FAR) { solid(k, 0xb3aea3, 0.9, 0, { tex: k.tex.ceramic_tile ?? 0, age: 0.55 }); cap(m, g.p, y) } if (k.lv !== BASE && k.lv !== NEAR) return
  for (const R of g.runs) for (const [a, b] of open(R, above)) {
    if (bare) { if (k.lv === BASE) { clad(k, S(R).trim, 'acp', { tex: 0 }); face(m, R, a, b, y, y + 1.2, 0); ledge(m, R, a, b, y + 1.2, -0.25, 0, true); face(m, R, a, b, y, y + 1.2, -0.25, 99, 0, 0, 1, 1, true) } continue }
    if (k.lv === BASE) { const s = S(R); clad(k, s.col, s.mat, { tex: 0 }); face(m, R, a, b, y, y + 0.5, 0); ledge(m, R, a, b, y + 0.5, -0.2, 0, true); face(m, R, a, b, y, y + 0.5, -0.2, 99, 0, 0, 1, 1, true); m.glass(0xb9cbc8, 0.35, 0, k.seed, { rooms: ROOMS.dark, spandrel: 0, joints: 1 }); face(m, R, a, b, y + 0.5, y + 1.15, -0.1, 99, 0, 0, 1 / 1.4, 1); face(m, R, a, b, y + 0.5, y + 1.15, -0.1, 99, 0, 0, 1 / 1.4, 1, true); continue }
    metal(k, 0xb9bdbf); rail(m, R, a, b, y + 1.13, y + 1.18, -0.13, -0.07); if (b - a > 6) { const n = Math.floor((b - a) / 5); for (let i = 0; i < n; i++) if (rnd(k.seed, 860 + R.id, i) > 0.4) hedge(k, R, a + (i + 0.15) * (b - a) / n, a + (i + 0.8) * (b - a) / n, y, 0.6 + rnd(k.seed, 861, i) * 0.45, -1.2, -0.35, i * 2.3 + R.id, TONES[(i + k.seed) % 3], { step: 0.9 }) }
  }
}
/** What the sun sees: closed boxes a little inside the walls. */
function hull(m: Mesher, p: Plan) {
  m.look({ col: 0x808080 }); const box = (q: readonly P2[], y0: number, y1: number, d: number) => { const i = offset(q, -d) ?? q; m.prism(i, y0, y1) }; const up = p.t.r.state === 'construction'
  // a bare frame: its floors and four corner columns
  if (up) { const T = p.tiers[0] ?? p.ground, y0 = p.foot + 1.5, n = Math.max(2, Math.round((p.roofY - y0) / (T.fh || 3.9))), s = (p.roofY - y0) / n, q = offset(T.ring.p, -0.4) ?? T.ring.p; for (let i = 1; i <= n; i++) m.prism(q, y0 + i * s - 0.45, y0 + i * s); return }
  if (!(p.t.r.ground?.recess && !p.pod) && (p.t.r.ground?.face ?? (p.t.use === 'apartments' ? 'stilt' : 'glass')) !== 'stilt') box(p.podPoly, p.foot, (p.pod ?? p.ground).y1, 0.5); if (p.holes.length) { for (const T of p.tiers) { m.wall(T.ring.p, T.y0, T.y1, true); m.cap(T.ring.p, T.y1) } return } for (const T of p.tiers) box(T.ring.p, T.y0, T.last ? p.roofY + Math.min(1, p.crown.h) : T.y1, 0.5)
}
/** Collision walls of a tower: x0 z0 x1 z1 low high, six numbers each. */
export function walls(p: Plan, gy: (x: number, z: number) => number): number[] {
  const o: number[] = [], add = (q: readonly P2[], lo: number, hi: number) => { for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; o.push(a[0], a[1], b[0], b[1], lo, hi) } }, r = p.t.r, kind = r.ground?.face ?? (p.t.use === 'apartments' ? 'stilt' : 'glass'), up = r.state === 'construction'
  const rec = r.ground?.recess && !p.pod && p.tiers.length ? offset(p.podPoly, -r.ground.recess) : null
  if (kind === 'stilt' && !up) { const b = boxOf(p.podPoly), hw = b.hw * 0.42, hd = Math.min(b.hd * 0.4, 4), P = (u: number, v: number): P2 => [b.x + b.ux * u - b.uz * v, b.z + b.uz * u + b.ux * v]; add([P(-hw, -hd), P(hw, -hd), P(hw, hd), P(-hw, hd)], p.foot, p.ground.y1); for (const R of p.ground.ring.runs) { const n = Math.max(1, Math.round(R.L / 4.2)); if (R.L > 1.5) for (let i = 0; i <= n; i++) { const q = at(R, Math.min(R.L - 0.2, Math.max(0.2, R.L * i / n)), -0.27); o.push(q[0], q[1], NaN, 0.32, p.foot, p.ground.y1) } } if (p.tiers.length) add(p.poly, p.ground.y1, p.topY) } else { const foot = rec ?? p.podPoly; add(p.lean.length ? foot.map(q => leant(p, q[0], q[1], p.zero + 1.5)) : foot, p.foot, (p.pod ?? p.ground).y1); if (p.tiers.length) add(p.poly, (p.pod ?? p.ground).y1, p.topY) }
  if (r.dome) return domeWalls(r.dome, p.foot)
  const s = p.t.site; if (s && r.site?.wall !== false) { const g = ring(clean(s.ring, false, 0.3)), gs = gatesOf(g, s.gates); for (const R of g.runs) for (const q of panels({ gy }, R, gs)) { const a = at(R, q.a, 0), ax = a[0], az = a[1], b = at(R, q.b, 0); o.push(ax, az, b[0], b[1], q.lo - 1, q.hi + 1.9) } if (r.site?.cabin !== false && gs[0]?.cab) { const q = gs[0], e = q.cab < 0 ? q.s - q.w / 2 - 1.7 : q.s + q.w / 2 + 1.7, c = at(q.R, Math.max(1.4, Math.min(q.R.L - 1.4, e)), -2.1); o.push(c[0], c[1], NaN, 1.3, gy(c[0], c[1]) - 0.5, gy(c[0], c[1]) + 2.6) } }
  return o
}
