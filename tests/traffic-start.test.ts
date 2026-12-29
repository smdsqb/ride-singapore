// Nobody may be run into who has not touched a key: twenty starts at the place where the game begins, a minute each, and the first ten seconds behind them.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Net } from '../src/traffic/net.ts'
import { SIGNALS } from '../src/traffic/places.ts'
import { Signals } from '../src/traffic/signals.ts'
import { TrafficSim } from '../src/traffic/sim.ts'
import { loadGraph, marks, worldFile } from './traffic-soak.ts'

// START in src/core/main.ts
const X = (78.382439 - 78.383) * 106212, Z = -(17.4357 - 17.438) * 110668, H = 126 * Math.PI / 180, HX = Math.sin(H), HZ = -Math.cos(H)
/** Gap between the bike's box and vehicle i: the largest over the four axes, negative if they overlap. */
function gap(s: TrafficSim, i: number) {
  const dx = s.x[i] - X, dz = s.z[i] - Z, hx = s.hx[i], hz = s.hz[i]; let m = -9
  for (const [a, b] of [[HX, HZ], [-HZ, HX], [hx, hz], [-hz, hx]]) m = Math.max(m, Math.abs(dx * a + dz * b) - (Math.abs(HX * a + HZ * b) * 0.9 + Math.abs(-HZ * a + HX * b) * 0.3) - (Math.abs(hx * a + hz * b) * s.hl[i] + Math.abs(-hz * a + hx * b) * s.hw[i])); return m
}
test('a start without input: twenty times a minute, nobody touches the standing player', { skip: !worldFile }, () => {
  const g = loadGraph(worldFile!), y = g.nearest(X, Z, 30)!.y, bad: string[] = []; let nearest = 9
  for (let seed = 1; seed <= 20; seed++) {
    const net = new Net(g, SIGNALS), s = new TrafficSim(net, new Signals(net), 150, seed); marks(s); s.world.hour = 7 + seed % 14; Object.assign(s.me, { x: X, y, z: Z, hx: HX, hz: HZ, hl: 0.9, hw: 0.3, vx: 0, vz: 0, state: 1 }); s.arrive()
    const there = new Set<number>(); for (let i = 0; i < s.cap; i++) if (s.on[i]) there.add(i)
    for (let i = 0; i < s.cap; i++) if (s.on[i]) { const dx = s.x[i] - X, dz = s.z[i] - Z, a = dx * HX + dz * HZ, e = Math.abs(dz * HX - dx * HZ); if (a < 0 && a > -40 && e < 1.5 && Math.abs(s.y[i] - y) < 3) bad.push(`seed ${seed}: ${s.types[s.type[i]].model} stands ${(-a).toFixed(0)} m behind at the start`) }
    for (let t = 0, k = 0; t < 60; k++) {
      const dt = k < 12 ? 0.1 : 1 / 30; t += dt; s.step(dt) // the first pictures take long
      for (let i = 0; i < s.cap; i++) { if (!s.on[i]) { there.delete(i); continue } const dx = s.x[i] - X, dz = s.z[i] - Z, a = dx * HX + dz * HZ, e = Math.abs(dz * HX - dx * HZ); if (Math.abs(s.y[i] - y) > 3) continue
        if (!there.has(i)) { there.add(i); if (t < 10 && a < 0 && a > -40 && e < 4) bad.push(`seed ${seed}: ${s.types[s.type[i]].model} appears ${(-a).toFixed(0)} m behind after ${t.toFixed(1)} s`) }
        if (dx * dx + dz * dz < 150) { const q = gap(s, i); if (q < nearest) nearest = q; if (q < 0.05) { bad.push(`seed ${seed}: ${s.types[s.type[i]].model} ${q.toFixed(2)} m at ${t.toFixed(1)} s`); t = 99; break } } }
    }
  }
  assert.deepEqual(bad, []); assert.ok(nearest > 0.1, `nearest ${nearest.toFixed(2)} m`)
})
