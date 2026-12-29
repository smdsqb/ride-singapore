// A careful rider for tests: follows a route with ordinary pulling away, braking, corner speeds and red lights. Knows nothing of the game's own time formula.
import type { Route, Vehicle } from '../src/game/route.ts'
import type { PlayerView } from '../src/game/motion.ts'
import type { RoadGraph } from '../src/core/roads.ts'
/** cruising m/s on a clear stretch, pull away and brake m/s2, sideways g in corners */
export const RIDER: Record<Vehicle, { v: number; up: number; down: number; side: number }> = { cycle: { v: 5.0, up: 0.6, down: 1.4, side: 0.2 }, scooter: { v: 10.5, up: 1.4, down: 2.0, side: 0.25 }, bullet: { v: 11.5, up: 1.7, down: 2.1, side: 0.25 } }
export function* rideAlong(g: RoadGraph, r: Route, veh: Vehicle, opt: { red?: number; dt?: number; stopAt?: boolean; pace?: number; side?: number } = {}): Generator<PlayerView> {
  const k = RIDER[veh], pace = opt.pace ?? 1, side = opt.side ?? k.side, dt = opt.dt ?? 1 / 30, n = r.n, cap = new Float32Array(n)
  // Speed limits: the road's own, then corners, then braking distance backwards.
  let e = 0, inEdge = 0; for (let i = 0; i < n; i++) { while (e < r.edges.length - 1 && r.cum[i] > inEdge + (g.edges[r.edges[e]].len || 0) + 1) inEdge += g.edges[r.edges[e++]].len; const ed = g.edges[r.edges[e]]; cap[i] = Math.min(k.v * pace, Math.max(3, (ed.kmh || 30) / 3.6 * 0.85 * pace)) }
  for (let i = 1; i + 1 < n; i++) { let a = i, b = i; while (a > 0 && r.cum[i] - r.cum[a] < 8) a--; while (b < n - 1 && r.cum[b] - r.cum[i] < 8) b++; let d = Math.atan2(r.x[b] - r.x[i], -(r.z[b] - r.z[i])) - Math.atan2(r.x[i] - r.x[a], -(r.z[i] - r.z[a])); d = Math.abs(d - Math.round(d / 6.2832) * 6.2832); if (d > 0.05) { const R = Math.max(3.5, (r.cum[b] - r.cum[a]) / 2 / d); cap[i] = Math.min(cap[i], Math.max(1.8, Math.sqrt(side * 9.81 * R))) } }
  if (opt.stopAt !== false) cap[n - 1] = 0; for (let i = n - 2; i >= 0; i--) cap[i] = Math.min(cap[i], Math.sqrt(cap[i + 1] ** 2 + 2 * k.down * (r.cum[i + 1] - r.cum[i])))
  // Every second signal is red for `red` seconds.
  const reds: number[] = []; let c = 0, sg = 0; for (let q = 0; q + 1 < r.edges.length; q++) { c += g.edges[r.edges[q]].len; const a = g.edges[r.edges[q]], b = g.edges[r.edges[q + 1]], node = a.b === b.a || a.b === b.b ? a.b : a.a; if (g.nodes[node][3] & 1 && sg++ % 2 === 0) reds.push(Math.min(c, r.len - 1)) }
  let s = 0, v = 0, i = 0, wait = 0, ri = 0; const p: PlayerView = { x: r.x[0], y: r.y[0], z: r.z[0], heading: 0, speed: 0, lean: 0, mode: 'ride', vy: 0 }
  for (let t = 0; t < 28800; t += dt) {
    if (wait > 0) { wait -= dt; v = 0 } else {
      while (i < n - 2 && r.cum[i + 1] <= s) i++; const f = Math.min(1, (s - r.cum[i]) / (r.cum[i + 1] - r.cum[i] || 1)); let lim = Math.min(cap[i] + (cap[i + 1] - cap[i]) * f, k.v * pace)
      if (ri < reds.length) { const d = reds[ri] - s; if (d < 0.6) { wait = opt.red ?? 25; ri++; v = 0 } else lim = Math.min(lim, Math.sqrt(2 * k.down * d)) }
      v = v < lim ? Math.min(lim, v + k.up * dt) : Math.max(lim, v - (k.down + 0.8) * dt); if (r.len - s > 0.5) v = Math.max(v, 0.6); s = Math.min(r.len, s + v * dt)
      while (i < n - 2 && r.cum[i + 1] <= s) i++
    }
    const L = r.cum[i + 1] - r.cum[i] || 1, f = Math.min(1, (s - r.cum[i]) / L), px = p.x, pz = p.z; p.x = r.x[i] + (r.x[i + 1] - r.x[i]) * f; p.y = r.y[i] + (r.y[i + 1] - r.y[i]) * f; p.z = r.z[i] + (r.z[i + 1] - r.z[i]) * f
    // Turn the handlebar smoothly towards the way ahead.
    let a = i; const ahead = s + Math.max(3, v * 0.6); while (a < n - 1 && r.cum[a] < ahead) a++; const want = Math.atan2(r.x[a] - p.x, -(r.z[a] - p.z)) * 180 / Math.PI; let dh = want - p.heading; dh -= Math.round(dh / 360) * 360; if (t === 0) p.heading = want; else if (Math.hypot(r.x[a] - p.x, r.z[a] - p.z) > 0.5) p.heading += Math.max(-75 * dt, Math.min(75 * dt, dh * Math.min(1, dt * 3)))
    void px; void pz; const yaw = Math.max(-75, Math.min(75, dh * 3)) * Math.PI / 180; p.lean += (Math.atan(Math.max(-0.45, Math.min(0.45, v * yaw / 9.81))) - p.lean) * Math.min(1, dt * 4); p.speed = v
    yield p; if (s >= r.len - 0.6) { p.speed = 0; return }
  }
}
export const seconds = (g: RoadGraph, r: Route, veh: Vehicle, opt = {}) => { const dt = 1 / 30; let n = 0; for (const _ of rideAlong(g, r, veh, { dt, ...opt })) n++; return n * dt }
