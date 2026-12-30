// The petrol stations (src/landmarks/petrol-stations): nothing solid on a lane, nothing inside a neighbour's walls, every pump can be reached from the road and left again, budgets.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesher } from '../src/core/mesh.ts'
import { hasWorld, loadWorld } from './ride-world.ts'
import { readFileSync } from 'node:fs'
const at = (f: string) => new URL('../src/landmarks/petrol-stations/' + f, import.meta.url).href
const { ALL, GROUPS, columns, pumps, rect, spot, uv, ISLAND } = await import(at('stations.ts')), { ids } = await import(at('ids.ts')), { each } = await import(at('index.ts')), { walls } = await import(at('walls.ts'))
const skip = !hasWorld && 'public/world is not baked' || 'the petrol-station landmarks are the first bake\'s content; this city has none mapped yet', W = hasWorld ? await loadWorld() : null as any
const recs: any[] = hasWorld ? JSON.parse(readFileSync(new URL('../public/world/buildings/all.json', import.meta.url), 'utf8')) : [], edges: any[] = hasWorld ? JSON.parse(readFileSync(new URL('../public/world/roads.json', import.meta.url), 'utf8')).edges : []
const seg = (x: number, z: number, a: number[], b: number[]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) }
const inPoly = (p: number[][], x: number, z: number) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o }
/** Wall pieces of one station. */
const pieces = (s: any) => { const o: number[][] = [], S: any = { addWall: (a: number, b: number, c: number, d: number) => o.push([a, b, c, d]), addCircle: (x: number, z: number, r: number) => o.push([x - r, z, x + r, z]) }; walls(S, { ground: W.ground } as any, s); return o }

test('nothing solid stands on a road or a lane', { skip }, () => {
  const bad: string[] = []
  for (const s of ALL) { const P = pieces(s); let least = 99
    for (const e of edges) for (let i = 0; i + 1 < e.pts.length; i++) { const a = e.pts[i], b = e.pts[i + 1]; if (Math.hypot(a[0] - s.x, a[2] - s.z) > 70) continue
      const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.ceil(L / 0.5); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[2] + (b[2] - a[2]) * k / n; for (const p of P) { const d = seg(x, z, [p[0], p[1]], [p[2], p[3]]) - e.w / 2; if (d < least) least = d; if (d < -0.15) bad.push(`${s.id}: ${(-d).toFixed(2)} m into ${e.cls} ${e.w} at ${x.toFixed(1)},${z.toFixed(1)}`) } } }
  }
  assert.deepEqual([...new Set(bad.map(b => b.slice(0, 60)))].slice(0, 20), [])
})
test('canopies, offices and boards keep out of the neighbours', { skip }, () => {
  const bad: string[] = []
  for (const s of ALL) for (const r of recs) { if (ids.includes(r.id) || Math.hypot(r.p[0][0] - s.x, r.p[0][1] - s.z) > 90) continue
    const parts: [string, number[][]][] = [['canopy', rect(s, 0, 0, s.L, s.W)]]; if (s.office) parts.push(['office', rect(s, s.office.u, s.office.v, s.office.w, s.office.d)]); if (s.board) parts.push(['board', [s.board]]); if (s.air) parts.push(['air', [s.air]])
    for (const [what, q] of parts) for (let i = 0; i < q.length; i++) for (let k = 0; k < 8; k++) { const a = q[i], b = q[(i + 1) % q.length], x = a[0] + (b[0] - a[0]) * k / 8, z = a[1] + (b[1] - a[1]) * k / 8; if (inPoly(r.p, x, z)) { bad.push(`${s.id}: ${what} in ${r.id}`); k = 8 } } }
  assert.deepEqual([...new Set(bad)], [])
})
test('from both sides of every pump a rider gets to the road', { skip }, () => {
  const bad: string[] = []
  for (const s of ALL) { const C = 0.4, R = 0.45, N = 200, x0 = s.x - N * C / 2, z0 = s.z - N * C / 2, P = pieces(s), free = new Int8Array(N * N).fill(-1), other = recs.filter(r => !ids.includes(r.id) && Math.hypot(r.p[0][0] - s.x, r.p[0][1] - s.z) < 90)
    const ok = (i: number, j: number) => { const k = j * N + i; if (free[k] < 0) { const x = x0 + i * C, z = z0 + j * C; free[k] = P.every(p => seg(x, z, [p[0], p[1]], [p[2], p[3]]) > R) && !other.some(r => inPoly(r.p, x, z)) ? 1 : 0 } return free[k] === 1 }
    const seen = new Uint8Array(N * N), todo: number[] = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (W.ground.surfaceAt(x0 + i * C, z0 + j * C) === 1 && ok(i, j)) { seen[j * N + i] = 1; todo.push(j * N + i) }
    while (todo.length) { const k = todo.pop()!, i = k % N, j = (k - i) / N; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, q = v * N + u; if (u < 0 || v < 0 || u >= N || v >= N || seen[q] || !ok(u, v)) continue; seen[q] = 1; todo.push(q) } }
    for (const p of pumps(s)) for (const k of [1, -1]) { const [x, z] = spot(s, ...uv(s, p.a, p.b + k * (ISLAND / 2 + 0.9)) as [number, number]); if (!seen[Math.round((z - z0) / C) * N + Math.round((x - x0) / C)]) bad.push(`${s.id}: pump at ${p.a.toFixed(1)}, side ${k}`) } }
  assert.deepEqual(bad, [])
})
test('budget: all stations and the yard together', { skip }, t => {
  const ctx: any = { ground: W.ground, roads: W.roads }; let near = 0, far = 0, draws = 0
  for (const l of each) { const y = W.ground.base(l.at[0], l.at[1]), a = new Mesher(), b = new Mesher(); for (const f of [l.near, ...l.parts ?? []]) { const n = performance.now(); f(a, ctx, y); const ms = performance.now() - n; if (ms > 4) t.diagnostic(`${l.id}: a piece of ${ms.toFixed(1)} ms`) } l.far(b, ctx, y)
    near += a.tris; far += b.tris; draws += a.b.filter((k: any) => k.ni).length; t.diagnostic(`${l.id}: near ${a.tris}, far ${b.tris}`); for (const g of GROUPS) if (g.id === l.id) for (const s of g.list) assert.ok(Math.hypot(s.x - l.at[0], s.z - l.at[1]) + 20 < l.r, `${s.id} lies outside r of ${l.id}`)
    if (l.id === 'fuel-madhapur') assert.ok(Math.hypot(331 - l.at[0], 557 - l.at[1]) + 30 < l.r, 'the yard lies outside'); for (const v of a.b[0].pos.subarray(0, a.b[0].nv * 3)) if (!Number.isFinite(v)) assert.fail(l.id + ' has a NaN') }
  t.diagnostic(`near ${near}, far ${far}, draws ${draws}, columns ${ALL.flatMap(columns).length}, pumps ${ALL.flatMap(pumps).length}`); assert.ok(near <= 12000, `near ${near}`); assert.ok(far <= 3000, `far ${far}`); assert.ok(draws <= 6, `draws ${draws}`)
})
