// One share of the roads for one machine:  node tests/ride-roads.ts <cycle|scooter|bullet> <part> <of> [every nth ride] [edge,edge,...]
// Prints one JSON line: kilometres, seconds, faults. Run by ride-roads.test.ts.
import { Bike } from '../src/bike/physics.ts'
import type { VehicleId } from '../src/bike/params.ts'
import { loadWorld } from './ride-world.ts'
import { lineOf, rideLine, rides, Watch } from './ride-lib.ts'
const [id, part = '0', of = '1', nth = '1', only] = process.argv.slice(2), W = await loadWorld(), R = W.roads, want = only ? new Set(only.split(',').map(Number)) : null, all = rides(R, 2600, e => !want || want.has(e)).filter((_, i) => i % +nth === 0), b = new Bike(id as VehicleId), w = new Watch(W, b, id as VehicleId), t0 = performance.now(), done = new Set<number>()
// neighbours stay together so that few ground tiles are read twice
const x0 = (r: any) => R.edges[r[0].e].pts[0], order = all.map((r, i) => ({ r, i, k: Math.floor(x0(r)[0] / 512) * 64 + Math.floor(x0(r)[2] / 512) })).sort((a, c) => a.k - c.k || a.i - c.i), len = (r: any) => r.reduce((s: number, a: any) => s + R.edges[a.e].len, 0), total = order.reduce((s, q) => s + len(q.r), 0)
let at = 0, routes = 0; for (const { r } of order) { const k = Math.floor(at / total * +of); at += len(r); if (k !== +part) continue; rideLine(W, b, id as VehicleId, lineOf(R, r, id as VehicleId), w); routes++; for (const a of r) done.add(a.e * 2 + (a.back ? 1 : 0)) }
console.log(JSON.stringify({ id, part: +part, routes, arcs: done.size, km: +(w.metres / 1000).toFixed(1), hits: w.hits, nan: b.faults, steps: w.steps, sec: +((performance.now() - t0) / 1000).toFixed(1), usStep: +((performance.now() - t0) * 1000 / w.steps).toFixed(1), tiles: (W.ground.surf as any).reads, faults: w.faults }))
