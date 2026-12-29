// The real bike among the real traffic on the real map, without a browser:  node tests/ride-traffic.ts <cycle|scooter|bullet> <seed> <seconds> [careless 0..1]
// Looks at what a crash with a vehicle does: does the vehicle stop, or push the fallen bike along? Is anybody thrown, sunk or lifted? Prints one JSON line.
import { Bike, MODE } from '../src/bike/physics.ts'
import type { VehicleId } from '../src/bike/params.ts'
import { MOVER } from '../src/core/movers.ts'
import { Rng } from '../src/core/rng.ts'
import { Net } from '../src/traffic/net.ts'
import { Signals } from '../src/traffic/signals.ts'
import { SIGNALS } from '../src/traffic/places.ts'
import { TrafficSim } from '../src/traffic/sim.ts'
import { loadWorld } from './ride-world.ts'
import { DT, lineOf, rideLine, rides, Watch } from './ride-lib.ts'
const [id, seed = '1', secs = '300', careless = '0.5'] = process.argv.slice(2), W = await loadWorld(), R = W.roads, rng = new Rng(+seed * 131 + 7), b = new Bike(id as VehicleId), o = b.out, w = new Watch(W, b, id as VehicleId), t0 = performance.now()
const net = new Net(R, SIGNALS), S = new TrafficSim(net, new Signals(net), 150, +seed), M = W.movers as any, main = new Set(['primary', 'secondary', 'tertiary', 'link', 'trunk']); S.world.hour = 18
const lines = rides(R, 2600, e => main.has(R.edges[e].cls)).filter(r => r.reduce((s, a) => s + R.edges[a.e].len, 0) > 500), crashes: any[] = []; let k = 0, time = 0, c: any = null, blind = 0, metres = 0, fell = false, was = 0
const box = (i: number) => { const dx = o.x - S.x[i], dz = o.z - S.z[i], a = Math.abs(dx * S.hx[i] + dz * S.hz[i]), l = Math.abs(-dx * S.hz[i] + dz * S.hx[i]); return Math.min(S.hl[i] - a, S.hw[i] - l) }
/** The same order as in the game: 60 pictures a second, two steps of physics each, vehicles seen one picture late. */
const step = () => {
  if (k++ % 2 === 0) { const m = S.me; m.x = o.x; m.y = o.y; m.z = o.z; m.hx = Math.sin(o.heading); m.hz = -Math.cos(o.heading); m.vx = o.vx; m.vz = o.vz; m.state = o.mode === MODE.CRASH ? 2 : 1; m.hl = id === 'bullet' ? 1.07 : 0.9; m.hw = id === 'cycle' ? 0.3 : 0.38; S.step(1 / 60); S.nHorn = 0
    for (let i = 0; i < S.cap; i++) if (S.on[i]) { const t = S.types[S.type[i]]; M.add(S.x[i], S.y[i], S.z[i], Math.atan2(S.hx[i], -S.hz[i]), S.hl[i], S.hw[i], t.H, S.vx[i], S.vz[i], MOVER.VEHICLE, t.mass, 10000 + i) } M.flip(); (W.world as any).moverAge = 0 } else (W.world as any).moverAge = DT
  time += DT; const v = Math.hypot(o.vx, o.vz)
  if (o.mode === MODE.CRASH && !c && !fell) { fell = true; let j = -1, best = -9; for (let q = 0; q < S.cap; q++) if (S.on[q]) { const p = box(q); if (p > best) { best = p; j = q } } if ((b as any).cause === 2) { c = { t: 0, who: S.types[S.type[j]].key, before: +(was * 3.6).toFixed(0), vehicle: +(S.v[j] * 3.6).toFixed(0), x: +o.x.toFixed(1), z: +o.z.toFixed(1), y: +o.y.toFixed(1), h: o.heading, j, kmh: [] as number[], car: [] as number[], pushed: 0, top: 0 }; crashes.push(c) } } if (o.mode === MODE.RIDE) { fell = false; was = v }
  if (c) { if (o.mode !== MODE.CRASH) { c.dy = +(o.y - c.y).toFixed(1); c.back = +Math.hypot(o.x - c.x, o.z - c.z).toFixed(1); c = null } else { if (Math.round(c.t * 120) % 60 === 0) { c.kmh.push(Math.round(v * 3.6)); c.car.push(S.on[c.j] ? Math.round(S.v[c.j] * 3.6) : -1) } if (c.t > 0.8 && v > 3) c.pushed += DT; c.top = Math.max(c.top, +(v * 3.6).toFixed(0)); c.t += DT } }
}
/** What is in the way: brakes for it, unless these are two careless seconds: then it rides on blindly, or stops dead in the traffic. */
const cap = () => { if (k % 240 === 0) { const q = rng.next(); blind = q < +careless * 0.6 ? 1 : q < +careless ? 2 : 0 } if (blind) return blind === 2 ? 0 : 99; const s = Math.sin(o.heading), q = -Math.cos(o.heading); let m = 99; for (let i = 0; i < S.cap; i++) if (S.on[i]) { const dx = S.x[i] - o.x, dz = S.z[i] - o.z, a = dx * s + dz * q, l = Math.abs(-dx * q + dz * s); if (a > 0 && a < 30 && l < S.hw[i] + 0.9) m = Math.min(m, Math.sqrt(Math.max(0, 2 * 3 * (a - S.hl[i] - 2.2))) + Math.max(0, S.vx[i] * s + S.vz[i] * q) * 0.9) } return m }
while (time < +secs) { const l = lineOf(R, lines[Math.floor(rng.next() * lines.length)], id as VehicleId); S.me.x = l.x[0]; S.me.z = l.z[0]; S.populate(); S.warm(8); rideLine(W, b, id as VehicleId, l, w, { step, cap }, Math.min(120, +secs - time)); c = null } metres = w.metres
for (const q of crashes) { q.t = +q.t.toFixed(1); q.pushed = +q.pushed.toFixed(1); delete q.j }
console.log(JSON.stringify({ id, seconds: +time.toFixed(0), km: +(metres / 1000).toFixed(1), nan: b.faults, crashes, sec: +((performance.now() - t0) / 1000).toFixed(1), faults: w.faults }))
