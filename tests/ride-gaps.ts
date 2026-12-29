// Holes at the ends of decks, where two parts meet: how wide, and what a bike does there.
//   node tests/ride-gaps.ts [every]     one JSON line; HYD_WORLD as in ride-world.ts
// Looks along nine lines across each end in 5 mm steps, then rides every hole with each machine at 1.5 and 4 m/s, and stands each wheel in it.
import { Bike, MODE } from '../src/bike/physics.ts'
import { loadWorld } from './ride-world.ts'
const W = await loadWorld(), G = W.ground, out: any[] = []
// Fallen through: 0.8 m below the walkway that is still there within 0.7 m. The way itself may go down steeply, so the height of the joint says nothing.
const fallen = (o: { x: number; y: number; z: number }) => { let top = -1e9; for (let i = 0; i < 8; i++) { const g = G.at(o.x + Math.cos(i * 0.7854) * 0.7, o.z + Math.sin(i * 0.7854) * 0.7, o.y + 3); if (g.deck >= 0) top = Math.max(top, g.y) } return top - o.y > 0.8 }
for (const [k, d] of W.decks.entries()) {
  if (d.kind === 'metro' || d.pts.length < 2) continue
  for (const end of [0, 1]) {
    const n = d.pts.length, p = end ? d.pts[n - 1] : d.pts[0], q = end ? d.pts[n - 2] : d.pts[1], L = Math.hypot(p[0] - q[0], p[2] - q[2]) || 1, ux = (p[0] - q[0]) / L, uz = (p[2] - q[2]) / L, holes: { o: number; s: number; w: number }[] = []
    for (let i = -4; i <= 4; i++) { const o = i / 4 * (d.w / 2 - 0.4); let run = 0, open = false, s0 = 0; for (let s = -0.6; s <= 1.2; s += 0.005) { const x = p[0] + ux * s - uz * o, z = p[2] + uz * s + ux * o, y = G.at(x, z, p[1] + 0.3).y; if (y < p[1] - 0.6) { if (!run) s0 = s; run += 0.005 } else { if (run && open) holes.push({ o, s: s0, w: run }); run = 0; open = true } } }
    if (!holes.length) continue
    const w = holes.reduce((a, b) => b.w > a.w ? b : a), res: Record<string, number> = { through: 0, crash: 0, stops: 0, passes: 0 }, h = Math.atan2(ux, -uz)
    for (const id of ['cycle', 'scooter', 'bullet'] as const) { const b = new Bike(id), o = b.out, I = b.input; I.analogue = true; I.assist = 1
      const go = (side: number, s: number, v: number) => { const x = p[0] + ux * s - uz * side, z = p[2] + uz * s + ux * side; b.reset(W.world, x, z, h, G.at(x, z, p[1] + 0.3).y + 0.05, v); I.throttle = v ? 0.35 : 0; I.brake = v ? 0 : 1; I.steer = 0; let r = 'stops'; for (let t = 0; t < 300; t++) { b.step(1 / 120, W.world); b.clearEvents(); const a = (o.x - p[0]) * ux + (o.z - p[2]) * uz; if (fallen(o)) { r = 'through'; break } if (o.mode === MODE.CRASH) { r = 'crash'; break } if (v && a > 1.4 + b.P.L / 2) { r = 'passes'; break } } if (!v && r === 'stops') r = 'passes'; res[r]++ }
      for (const q of holes) { for (const v of [1.5, 4]) go(q.o, -4, v); const m = q.s + q.w / 2; go(q.o, m - b.P.L / 2, 0); go(q.o, m + b.P.L / 2, 0) } }
    out.push({ deck: k, id: d.id, end: end ? 'end' : 'start', kind: d.kind, w: d.w, x: +(p[0] + ux * w.s - uz * w.o).toFixed(1), y: +p[1].toFixed(1), z: +(p[2] + uz * w.s + ux * w.o).toFixed(1), gap: +w.w.toFixed(2), lines: new Set(holes.map(q => q.o)).size, ...res })
  }
}
out.sort((a, b) => b.gap - a.gap); console.log(JSON.stringify({ holes: out.length, through: out.filter(q => q.through).length, list: out }))
