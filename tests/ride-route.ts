// The shortest way along the roads through some places, as a line to ride: for the browser ride.
import { readFileSync } from 'node:fs'
import './ride-world.ts' // so that imports without endings work in Node
import type { VehicleId } from '../src/bike/params.ts'
import { RoadGraph } from '../src/core/roads.ts'
import type { Arc } from './ride-lib.ts'
export function loadGraph() { const g = new RoadGraph(); g.load(JSON.parse(readFileSync(new URL('../public/world/roads.json', import.meta.url), 'utf8'))); return g }
const SLOW: Record<string, number> = { trunk: 1, primary: 1, secondary: 1, tertiary: 1.1, link: 1.1, residential: 2, service: 4 }
export function route(R: RoadGraph, places: [number, number][]): Arc[] {
  const near = (x: number, z: number) => { let b = 0, bd = 1e9; R.nodes.forEach((n, i) => { const d = Math.hypot(n[0] - x, n[2] - z); if (d < bd && R.edges.some(e => (e.a === i || e.b === i) && ['primary', 'secondary', 'tertiary', 'link'].includes(e.cls))) { bd = d; b = i } }); return b }
  const at = R.nodes.map(() => [] as { a: Arc; to: number; c: number }[]); for (const e of R.edges) if (e.cls !== 'foot') { const c = e.len * (SLOW[e.cls] ?? 3); at[e.a].push({ a: { e: e.id, back: false }, to: e.b, c }); if (!e.oneway) at[e.b].push({ a: { e: e.id, back: true }, to: e.a, c }) }
  const res: Arc[] = [], N = places.map(q => near(...q)); for (let k = 0; k + 1 < N.length; k++) {
    const D = new Map<number, number>([[N[k], 0]]), via = new Map<number, { from: number; a: Arc }>(), open = new Set([N[k]]), done = new Set<number>(); while (open.size) { let u = -1, best = Infinity; for (const o of open) if (D.get(o)! < best) { best = D.get(o)!; u = o } open.delete(u); done.add(u); if (u === N[k + 1]) break; for (const g of at[u]) { if (done.has(g.to) || via.get(u)?.a.e === g.a.e) continue; const d = best + g.c; if (d < (D.get(g.to) ?? Infinity)) { D.set(g.to, d); via.set(g.to, { from: u, a: g.a }); open.add(g.to) } } }
    if (!via.has(N[k + 1]) && N[k] !== N[k + 1]) throw new Error('no way from ' + places[k] + ' to ' + places[k + 1]); const leg: Arc[] = []; for (let u = N[k + 1]; u !== N[k];) { const v = via.get(u)!; leg.unshift(v.a); u = v.from } res.push(...leg)
  }
  return res
}
export async function lib() { return import('./ride-lib.ts') }
const { lineOf } = await lib()
export function routeLine(R: RoadGraph, places: [number, number][], id: VehicleId) {
  const l = lineOf(R, route(R, places), id), n = l.x.length, h = Math.atan2(l.x[1] - l.x[0], -(l.z[1] - l.z[0])) * 180 / Math.PI
  return { x: l.x, y: l.y, z: l.z, cum: l.cum, cap: l.cap, names: l.e.map(e => R.edges[e].name || R.edges[e].cls), len: l.cum[n - 1], start: { lat: 17.438 - l.z[0] / 110668, lon: 78.383 + l.x[0] / 106212, y: l.y[0], h: (h + 360) % 360 } }
}
