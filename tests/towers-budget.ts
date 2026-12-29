// What do the towers cost, without a browser?  node tests/towers-budget.ts [taken=id,id] [near=150] [base=700] [block=512] [cell=192] [close=80] [leaf=24] [top=12] [buckets=1] [metres=112] [along=1: ride the way the road was drawn]     about 15 s, no slot
// Builds every level of every tower, puts them into the blocks and cells of src/towers/index.ts and counts what lies in the camera's view along four rides. Counts only the picture itself, not the shadow layers.
import { readFileSync } from 'node:fs'
import { Mesher } from '../src/core/mesh.ts'
import { TEX } from '../src/core/texindex.ts'
import { loadWorld } from './ride-world.ts'
import { BASE, build, CLOSE, FAR, HULL, NEAR, plan, type Plan } from '../src/towers/kit.ts'
import { centre } from '../src/towers/poly.ts'
import { Leaves } from '../src/towers/green.ts'

const arg = Object.fromEntries(process.argv.slice(2).map(a => a.split('='))) as Record<string, string>, num = (k: string, d: number) => arg[k] ? +arg[k] : d, REACH = { base: num('base', 700), near: num('near', 150), close: num('close', 80), leaf: num('leaf', 24) }, BLOCK = num('block', 512), CELL = num('cell', 192), LEAF = 40
const { ground, roads } = await loadWorld({ solids: false }), gy = (x: number, z: number) => ground.base(x, z), gone = new Set((arg.taken ?? '').split(',')), list = (JSON.parse(readFileSync(new URL('../public/world/towers.json', import.meta.url), 'utf8')).towers as any[]).filter(t => !gone.has(t.id))
interface One { t: any; p: Plan; x: number; z: number; r: number; n: number[][]; top: number }
const all: One[] = [], count = (m: Mesher) => m.b.map(b => b.ni / 3), lv = [FAR, BASE, NEAR, CLOSE, HULL]
for (const t of list) try { const p = plan(t, gy), c = centre(p.poly); all.push({ t, p, x: c[0], z: c[1], r: Math.max(...p.podPoly.map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))), top: p.topY, n: lv.map(l => { const m = new Mesher(); build(m, p, l, gy, TEX as any); return count(m) }) }) } catch (e) { console.log(t.id, (e as Error).message) }
const S = (a: number[]) => a.reduce((x, y) => x + y, 0), k = (v: number) => Math.round(v / 1000) + 'k'
console.log(`${all.length} towers, all of them: ` + ['far', 'base', 'near', 'close', 'hull'].map((n, i) => `${n} ${k(S(all.map(o => S(o.n[i]))))}`).join(', '))
if (arg.buckets) for (const i of [0, 1, 2, 3, 4]) console.log(['far', 'base', 'near', 'close', 'hull'][i].padEnd(6), ['solid', 'glass', 'cut'].map((n, b) => `${n} ${k(S(all.map(o => o.n[i][b])))} in ${all.filter(o => o.n[i][b]).length} towers`).join(', '))
if (arg.top) for (const i of [1, 2, 3]) console.log(['', 'base', 'near', 'close'][i], [...all].sort((a, b) => S(b.n[i]) - S(a.n[i])).slice(0, +arg.top).map(o => `${o.t.name ?? o.t.id} ${k(S(o.n[i]))}`).join(', '))
interface Slot { kind: 'base' | 'near' | 'close'; x0: number; z0: number; x1: number; z1: number; cx: number; cz: number; R: number; n: number[] }
const slots: Slot[] = [], put = (kind: Slot['kind'], i: number, l: One[]) => { const x0 = Math.min(...l.map(o => o.x - o.r)), x1 = Math.max(...l.map(o => o.x + o.r)), z0 = Math.min(...l.map(o => o.z - o.r)), z1 = Math.max(...l.map(o => o.z + o.r)); slots.push({ kind, x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, R: Math.hypot(x1 - x0, z1 - z0, 60) / 2, n: [0, 1, 2].map(b => S(l.map(o => o.n[i][b]))) }) }
const group = (s: number) => { const m = new Map<string, One[]>(); for (const o of all) { const q = `${Math.floor(o.x / s)}_${Math.floor(o.z / s)}`; m.set(q, [...m.get(q) ?? [], o]) } return [...m.values()] }
for (const l of group(BLOCK)) put('base', 1, l); for (const l of group(CELL)) put('near', 2, l); for (const o of all) put('close', 3, [o])
const far = [0, 1, 2].map(b => S(all.map(o => o.n[0][b]))), HALF = Math.atan(Math.tan(34 * Math.PI / 180) * 2268 / 1339)
/** Is a round thing in the view, looked at from above? */
const sees = (px: number, pz: number, h: number, x: number, z: number, R: number) => { const dx = x - px, dz = z - pz, f = dx * Math.sin(h) - dz * Math.cos(h), s = Math.abs(dx * Math.cos(h) + dz * Math.sin(h)); return s * Math.cos(HALF) - f * Math.sin(HALF) < R && f > -R }
const ROUTE = { start: [17.4357, 78.382439, 126], knowledge: [17.43301, 78.37929, 127], bridge: [17.43235, 78.38655, 118], hitec: [17.4478, 78.3780, 45] } as Record<string, number[]>
for (const name in ROUTE) {
  const [la, lo, hd] = ROUTE[name], x = (lo - 78.383) * 106212, z = -(la - 17.438) * 110668, at: any = {}, q: any = (roads as any).nearest(x, z, 120, ground.base(x, z), (e: any) => !['foot', 'service', 'link'].includes(e.cls)); (roads as any).point(q.edge, q.s, 0, at); const sum: Record<string, number[]> = {}; let n = 0, e = (roads as any).edges[q.edge], s = q.s, dir = arg.along ? 1 : Math.cos(at.heading - hd * Math.PI / 180) >= 0 ? 1 : -1, id = q.edge
  for (let m = 0; m < num('metres', 112); m += 4) { // as far as the frame-time run goes
    s += 4 * dir; if (s > e.len || s < 0) { const node = s < 0 ? e.a : e.b, o = (roads as any).out[node].filter((i: number) => i !== id && (roads as any).edges[i].cls !== 'foot').sort((a: number, b: number) => (roads as any).edges[b].w - (roads as any).edges[a].w); if (!o.length) break; id = o[0]; e = (roads as any).edges[id]; dir = e.a === node ? 1 : -1; s = dir > 0 ? 0 : e.len }
    (roads as any).point(id, s, 0, at); const h = at.heading + (dir < 0 ? Math.PI : 0), px = at.x, pz = at.z, add = (key: string, a: number[]) => { const c = sum[key] ??= [0, 0]; c[0] += S(a); c[1] += a.filter(v => v > 0).length }; n++; add('far', far)
    for (const o of slots) { const d = Math.hypot(Math.max(o.x0 - px, 0, px - o.x1), Math.max(o.z0 - pz, 0, pz - o.z1)); if (d < REACH[o.kind] && sees(px, pz, h, o.cx, o.cz, o.R)) add(o.kind, o.n) }
    const sq = new Set<string>(); for (const o of all) if (Math.hypot(o.x - px, o.z - pz) < o.r + 60) for (const q of o.p.podPoly.concat(o.t.site?.ring ?? [])) if (Math.hypot(q[0] - px, q[1] - pz) < REACH.leaf + LEAF) sq.add(`${Math.floor(q[0] / LEAF)}_${Math.floor(q[1] / LEAF)}`)
    for (const key of sq) { const [u, v] = key.split('_').map(Number); if (Math.hypot(Math.max(u * LEAF - px, 0, px - (u + 1) * LEAF), Math.max(v * LEAF - pz, 0, pz - (v + 1) * LEAF)) > REACH.leaf || !sees(px, pz, h, (u + 0.5) * LEAF, (v + 0.5) * LEAF, LEAF * 0.7)) continue; const L = new Leaves([u * LEAF, v * LEAF, (u + 1) * LEAF, (v + 1) * LEAF]); for (const o of all) if (Math.hypot(o.x - px, o.z - pz) < o.r + 120) build(L as any, o.p, CLOSE, gy, TEX as any); add('leaf', count(L as any)) }
  }
  const T = Object.values(sum).reduce((a, c) => [a[0] + c[0], a[1] + c[1]], [0, 0]); console.log(name.padEnd(10), 'all', k(T[0] / n), 'tris', (T[1] / n).toFixed(1), 'draws |', Object.entries(sum).map(([q, c]) => `${q} ${k(c[0] / n)} ${(c[1] / n).toFixed(1)}`).join(', '))
}
