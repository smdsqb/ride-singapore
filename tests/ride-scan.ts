// Can a bike get along every road at all? Walks each road in steps of half a metre and floods sideways through whatever is free: no wall, post or step in the way.
// closed: no way at all, 3 m beside the road included. round: one has to leave the road. narrow: less than 1.2 m left.
//   node tests/ride-scan.ts [cycle|scooter|bullet]     prints one JSON line with the roads that are closed, narrowed, stepped or too steep, and what does it
import { loadWorld, tags, TAG0 } from './ride-world.ts'
import { VEHICLES, type VehicleId } from '../src/bike/params.ts'
const P = VEHICLES[(process.argv[2] ?? 'bullet') as VehicleId], W = await loadWorld(), { ground: G, roads: R, solids: S } = W, DS = 0.5, DO = 0.25, p: any = {}
const seg = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => { const ex = bx - ax, ez = bz - az, L = ex * ex + ez * ez, t = L > 0 ? Math.max(0, Math.min(1, ((px - ax) * ex + (pz - az) * ez) / L)) : 0; return Math.hypot(px - ax - ex * t, pz - az - ez * t) }
export interface Spot { kind: string; by: string; e: number; name: string; cls: string; w: number; s: number; x: number; y: number; z: number; h: number; val: number; free: number }
const out: Spot[] = [], closed = new Set<number>(); let km = 0, cells = 0
for (const e of R.edges) {
  if (e.cls === 'foot' || e.len < 1) continue; km += e.len / 1000; const half = e.w / 2 - 0.25, h = half + 3, n = Math.floor(e.len / DS), m = Math.max(1, Math.round(2 * h / DO)) + 1, off = (j: number) => -h + 2 * h * j / Math.max(1, m - 1)
  let was = new Uint8Array(m).fill(1), wy = new Float64Array(m).fill(NaN), low = 1e9, lowS = 0, lowBy = '', closedAt = -1
  const note = (kind: string, by: string, s: number, val: number, free: number, o = 0) => { R.point(e.id, s, o, p); out.push({ kind, by, e: e.id, name: e.name ?? '', cls: e.cls, w: e.w, s: +s.toFixed(1), x: +p.x.toFixed(1), y: +p.y.toFixed(2), z: +p.z.toFixed(1), h: +p.heading.toFixed(2), val: +val.toFixed(2), free: +free.toFixed(2) }) }
  for (let i = 0; i <= n; i++) {
    const s = i * DS, now = new Uint8Array(m), y = new Float64Array(m), who = new Map<string, number>(); let open = 0, step = 0 // `open`: cells of the road proper, `any` of the strip beside it too
    for (let j = 0; j < m; j++) {
      R.point(e.id, s, off(j), p); const g = G.at(p.x, p.z, (wy[j] === wy[j] && was[j] ? wy[j] : p.y) + 0.1); y[j] = g.y; cells++; let free = true
      const q = S.query(p.x, p.z, 1), d = S.data; for (let k = 0; k < q.n; k++) { const o = q.idx[k] * 10; if (d[o + 7] < g.y + P.climb || d[o + 6] > g.y + P.height) continue; if (seg(p.x, p.z, d[o + 1], d[o + 2], d[o + 3], d[o + 4]) - d[o + 5] < P.rc) { free = false; const t = tags[d[o + 8] - TAG0]; who.set(t, (who.get(t) ?? 0) + 1) } }
      if (free && Math.abs(g.y - p.y) > 1.2) { free = false; who.set('level ' + (g.y - p.y).toFixed(1), 1) } if (free) now[j] = 2
    }
    // reach: straight on, or one cell aside, never up a step the wheel cannot take
    const go = (j: number, k: number) => k >= 0 && k < m && was[k] && (wy[k] !== wy[k] || y[j] - wy[k] <= P.climb)
    const any = now.some(v => v === 2); for (let j = 0; j < m; j++) if (now[j] === 2) { if (go(j, j) || go(j, j - 1) || go(j, j + 1)) now[j] = 1; else for (const k of [j - 1, j, j + 1]) if (k >= 0 && k < m && was[k] && wy[k] === wy[k]) step = Math.max(step, y[j] - wy[k]) }
    for (let it = 0; it < 2; it++) for (let j = 0; j < m; j++) if (now[j] === 2 && ((j && now[j - 1] === 1 && Math.abs(y[j] - y[j - 1]) < P.climb) || (j + 1 < m && now[j + 1] === 1 && Math.abs(y[j] - y[j + 1]) < P.climb))) now[j] = 1
    let round = 0; for (let j = 0; j < m; j++) { if (now[j] === 2) now[j] = 0; round += now[j]; if (Math.abs(off(j)) <= half) open += now[j] }
    if (!round) { if (closedAt < 0 || s - closedAt > 25) { closed.add(e.id); note(any && step > 0 ? 'step' : 'closed', [...who].sort((a, b) => b[1] - a[1]).slice(0, 3).map(q => q[0]).join(', ') || '-', s, step, 0); closedAt = s } was.fill(1); wy = new Float64Array(m).fill(NaN); continue }
    const f = open * DO; if (f < low) { low = f; lowS = s; lowBy = [...who].sort((a, b) => b[1] - a[1]).slice(0, 3).map(q => q[0]).join(', ') } was = now; wy = y
  }
  if (low < Math.min(1.2, 2 * half * 0.55) && closedAt < 0) note(low ? 'narrow' : 'round', lowBy, lowS, low, low)
  // slope over 6 m of the road's own line, and against the ground under it
  let st = 0, sAt = 0; for (let s = 0; s + 6 <= e.len; s += 2) { R.point(e.id, s, 0, p); const a = p.y; R.point(e.id, s + 6, 0, p); const q = Math.abs(p.y - a) / 6; if (q > st) { st = q; sAt = s + 3 } } if (st > 0.15) note('steep', '-', sAt, st * 100, 0)
}
console.log(JSON.stringify({ km: +km.toFixed(1), cells, closed: closed.size, spots: out }))
