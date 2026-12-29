// Aims bikes at the parapets around every joint of raised road decks, where walls of two parts or two modules meet: who gets off the deck, and where?
//   node tests/ride-leaks.ts [rides per joint 900] [only near x,z]     one JSON line; HYD_WORLD as in ride-world.ts
import { Bike } from '../src/bike/physics.ts'
import { loadWorld } from './ride-world.ts'
const [rides = '900', near] = process.argv.slice(2), W = await loadWorld(), G = W.ground, D = W.solids.data, spots: { x: number; y: number; z: number; name: string }[] = [], P = near?.split(',').map(Number)
for (const d of W.decks) if (d.kind !== 'metro' && d.kind !== 'foot' && d.level > 0) for (const p of [d.pts[0], d.pts[d.pts.length - 1]]) if (p[1] - G.base(p[0], p[2]) > 2.5 && Math.abs(p[0]) < 2230 && Math.abs(p[2]) < 2440 && (!P || Math.hypot(p[0] - P[0], p[2] - P[1]) < 40) && !spots.some(s => Math.hypot(s.x - p[0], s.z - p[2]) < 12 && Math.abs(s.y - p[1]) < 2)) spots.push({ x: p[0], y: p[1], z: p[2], name: d.name || d.id })
const wallNear = (x: number, y: number, z: number, r: number) => { const q = W.solids.query(x, z, r); for (let c = 0; c < q.n; c++) { const j = q.idx[c] * 10, ex = D[j + 3] - D[j + 1], ez = D[j + 4] - D[j + 2], L = ex * ex + ez * ez, u = L ? Math.max(0, Math.min(1, ((x - D[j + 1]) * ex + (z - D[j + 2]) * ez) / L)) : 0; if (D[j + 7] > y + 0.3 && D[j + 6] < y + 1.5 && Math.hypot(x - D[j + 1] - ex * u, z - D[j + 2] - ez * u) - D[j + 5] < r) return true } return false }
// Starts lie on a carriageway: a point of a deck's middle line within 20 m of the joint, moved sideways as far as no wall is in between.
// A strip of deck outside the barrier is not a way out: nobody gets there.
const starts = (s: { x: number; y: number; z: number }, i: number) => { const mid: number[][] = []; for (const d of W.decks) if (d.kind !== 'metro' && d.kind !== 'foot') for (let k = 1; k < d.pts.length; k++) { const a = d.pts[k - 1], b = d.pts[k], L = Math.hypot(b[0] - a[0], b[2] - a[2]); for (let t = 0; t < L; t += 1) { const x = a[0] + (b[0] - a[0]) * t / L, y = a[1] + (b[1] - a[1]) * t / L, z = a[2] + (b[2] - a[2]) * t / L; if (Math.hypot(x - s.x, z - s.z) < 20 && Math.abs(y - s.y) < 2.5) mid.push([x, y, z, -(b[2] - a[2]) / L, (b[0] - a[0]) / L, d.w / 2 - 0.9]) } }
  return () => { if (!mid.length) return null; const m = mid[Math.floor(i * 0.7071068 % 1 * mid.length)], o = (i * 0.5698403 % 1 * 2 - 1) * m[5]; i++; let x = m[0], z = m[2], y = m[1]; for (let t = 0; t <= Math.abs(o); t += 0.25) { x = m[0] + m[3] * t * Math.sign(o); z = m[2] + m[4] * t * Math.sign(o); const g = G.at(x, z, y + 0.6); if (g.deck < 0 || wallNear(x, g.y, z, 0.35)) return null; y = g.y } return wallNear(x, y, z, 0.8) ? null : { x, y, z } } }
let all = 0; const leaks: any[] = []
for (const s of spots) {
  const at = new Map<string, number>(), next = starts(s, 0); let n = 0, off = 0
  for (const id of ['cycle', 'scooter', 'bullet'] as const) { const b = new Bike(id), o = b.out, I = b.input; I.analogue = true; I.assist = 1
    for (let i = 0; i < +rides / 3; i++) { const g = next(); if (!g) continue
      b.reset(W.world, g.x, g.z, i * 0.7548776 % 1 * 6.2832, g.y + 0.05, 3 + i % 5 * 2.5); n++; let lx = g.x, lz = g.z
      for (let t = 0; t < 300; t++) { I.throttle = 0.4; I.brake = 0; I.steer = 0; b.step(1 / 120, W.world); b.clearEvents(); const q = G.at(o.x, o.z, o.y + 0.4); if (q.deck >= 0 && o.y < q.y + 1) { lx = o.x; lz = o.z } if (q.deck < 0 && o.y > q.y + 1.2 && Math.hypot(o.x - lx, o.z - lz) > 0.5) { off++; const k = Math.round(lx / 3) * 3 + ',' + Math.round(lz / 3) * 3; at.set(k, (at.get(k) ?? 0) + 1); break } } } }
  all += n; if (off) leaks.push({ name: s.name, x: +s.x.toFixed(1), y: +s.y.toFixed(1), z: +s.z.toFixed(1), rides: n, off, at: [...at].sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e.join(' x')) })
}
leaks.sort((a, b) => b.off / b.rides - a.off / a.rides); console.log(JSON.stringify({ joints: spots.length, rides: all, leaking: leaks.length, leaks }))
