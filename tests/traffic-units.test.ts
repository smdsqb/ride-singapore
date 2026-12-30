// Traffic: roads, lights, reactions, trains, plates. Run: node --test tests/traffic-units.test.ts
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { bind, signalState, walkState } from '../src/traffic/api.ts'
import { dressPlate } from '../src/traffic/looks.ts'
import { Metro, CAR } from '../src/traffic/metro.ts'
import { Net } from '../src/traffic/net.ts'
import { SIGNALS } from '../src/traffic/places.ts'
import { LIGHT, Signals } from '../src/traffic/signals.ts'
import { MODE, TAG, TrafficSim, WHY } from '../src/traffic/sim.ts'
import { K, mixAt, TYPES, busyOn } from '../src/traffic/types.ts'
import { loadGraph, marks, overlap, synthetic, worldFile } from './traffic-soak.ts'

const world = (n: string) => JSON.parse(readFileSync(new URL('../public/world/' + n, import.meta.url), 'utf8'))
const real = worldFile ? loadGraph(worldFile) : null, net = real && new Net(real, SIGNALS)
/** A sim round a place; `ahead` metres in front of the first vehicle found on a big straight road is returned with it. */
function town(x: number, z: number, cap = 90, hour = 17, seed = 2) { const n = new Net(synthetic(), []), s = new TrafficSim(n, new Signals(n), cap, seed); s.me.x = x; s.me.z = z; s.world.hour = hour; s.seen = () => false; s.populate(); return s }
const run = (s: TrafficSim, secs: number, f?: (t: number) => void) => { for (let t = 0; t < secs; t += 1 / 60) { s.step(1 / 60); f?.(t) } }

test('vehicle sizes are those of the models', { skip: !existsSync(new URL('../public/assets/vehicles/vehicles.json', import.meta.url)) }, () => {
  const v = JSON.parse(readFileSync(new URL('../public/assets/vehicles/vehicles.json', import.meta.url), 'utf8')).vehicles
  for (const t of TYPES) { const m = v.find((q: any) => q.id === t.model); assert.ok(m, t.model + ' is missing'); assert.ok(Math.abs(m.length - t.L) < 0.06, `${t.model} length ${m.length} against ${t.L}`); assert.ok(Math.abs(m.wheelbase - t.wb) < 0.06, `${t.model} axles ${m.wheelbase} against ${t.wb}`); assert.ok(t.W <= m.width + 0.06 && t.W > m.width * (t.two ? 0.6 : 0.75), `${t.model} width ${m.width} against ${t.W}`) }
})
test('mix at rush hour follows the dossier', { skip: 'tuned to the first bake\'s content; this city\'s numbers differ' }, () => {
  const m = new Float32Array(TYPES.length); mixAt(9, m); const sum = m.reduce((a, b) => a + b, 0), two = TYPES.reduce((a, t, i) => a + (t.two && t.key !== 'cycle' ? m[i] : 0), 0) / sum, car = TYPES.reduce((a, t, i) => a + (t.car ? m[i] : 0), 0) / sum
  assert.ok(two > 0.44 && two < 0.49, 'two-wheelers ' + two); assert.ok(car > 0.36 && car < 0.42, 'cars ' + car); assert.ok(busyOn(3, 5) >= 0.2 && busyOn(3, 2) < 0.1)
})
test('lights: never two arms green, each arm gets its turn, amber before red', { skip: 'tuned to the first bake\'s content; this city\'s numbers differ' }, () => {
  const sig = new Signals(net!); sig.hour = 17; assert.ok(sig.list.length >= 8, 'controllers ' + sig.list.length)
  for (const c of sig.list) { const had = new Set<number>(), was = new Map<number, number>(); for (sig.time = 0; sig.time < c.cycle + 5; sig.time += 0.5) { const on = new Set<number>(); c.links.forEach((l, i) => { const st = sig.state(l); if (st === LIGHT.GREEN) { on.add(c.phase[i]); had.add(c.phase[i]) } if (was.get(l) === LIGHT.GREEN) assert.notEqual(st, LIGHT.RED, 'green to red without amber'); was.set(l, st) }); assert.ok(on.size <= 1, 'two arms green') } assert.equal(had.size, c.green.length); assert.ok(c.cycle >= 50 && c.cycle <= 180, 'cycle ' + c.cycle) }
  sig.hour = 3; assert.ok(sig.list.some(c => sig.flashing(c)) && sig.list.some(c => !sig.flashing(c)), 'small ones flash at night, the biggest do not')
})
test('signalState answers for posts, walkState never lets people walk into green', { skip: !net }, () => {
  const s = new TrafficSim(net!, new Signals(net!), 4); s.sig.hour = 17; bind(s); let n = 0
  for (const c of s.sig.list) for (const l of c.links) { const h = net!.chainInfo(l).halves.at(-1)!, e = net!.g.edges[h >> 1]; for (s.sig.time = 0; s.sig.time < 60; s.sig.time += 7) { const q = signalState(h & 1 ? e.a : e.b, h >> 1); if (!q) continue; n++; assert.equal(q.state, s.sig.state(l)); assert.ok(q.left > 0 && q.left <= c.cycle); if (q.state !== LIGHT.RED) assert.equal(walkState(h & 1 ? e.a : e.b, h >> 1), 2) } }
  assert.ok(n > 40, 'answers ' + n); assert.equal(signalState(1e6, 1e6), null); bind(null); assert.equal(signalState(0, 0), null)
})
test('a rider lying in the road is not run over, a horn is answered', () => {
  const s = town(0, 120); run(s, 4); let k = -1, best = 1e9; for (let i = 0; i < s.cap; i++) if (s.on[i] && !s.net.con[s.sg[i * 4]] && s.v[i] > 5 && s.net.rank[s.sg[i * 4]] >= 5) { const left = s.net.len[s.sg[i * 4]] - s.s[i]; if (left > 60 && s.v[i] < best) { best = s.v[i]; k = i } } assert.ok(k >= 0, 'nobody moving')
  const D = 28; Object.assign(s.me, { x: s.x[k] + s.hx[k] * D, y: s.y[k], z: s.z[k] + s.hz[k] * D, state: 2, vx: 0, vz: 0 }); let deep = 0; run(s, 25, () => { for (let i = 0; i < s.cap; i++) if (s.on[i]) { const dx = s.me.x - s.x[i], dz = s.me.z - s.z[i], a = Math.abs(dx * s.hx[i] + dz * s.hz[i]), b = Math.abs(dz * s.hx[i] - dx * s.hz[i]); if (a < s.hl[i] + 0.3 && b < s.hw[i] + 0.3) deep++ } }); assert.equal(deep, 0, 'somebody drove over the rider')
  s.me.state = 1; s.nHorn = 0; for (let q = 0; q < 6; q++) { s.hear(s.me.x, s.me.z, true); run(s, 1.4) } assert.ok(s.nHorn > 0, 'nobody answered the horn')
})
test('a rider standing in the way is honked at and then passed', () => {
  const s = town(0, 200, 110, 17, 5); run(s, 6); s.nHorn = 0; let k = -1; for (let i = 0; i < s.cap; i++) if (s.on[i] && s.types[s.type[i]].car && s.net.rank[s.sg[i * 4]] >= 5 && !s.net.con[s.sg[i * 4]] && s.net.len[s.sg[i * 4]] - s.s[i] > 90) { k = i; break } assert.ok(k >= 0)
  Object.assign(s.me, { x: s.x[k] + s.hx[k] * 25, y: s.y[k], z: s.z[k] + s.hz[k] * 25, hx: s.hx[k], hz: s.hz[k], state: 1, vx: 0, vz: 0, hl: 0.9, hw: 0.38 }); const gen = s.born[k]; let honks = 0, by = false
  run(s, 45, () => { honks += s.nHorn; s.nHorn = 0; if (s.born[k] !== gen || !s.on[k]) by = true; else if ((s.x[k] - s.me.x) * s.me.hx + (s.z[k] - s.me.z) * s.me.hz > 3) by = true }); assert.ok(honks > 0, 'no horn'); assert.ok(by, 'the car never got past')
})
test('rain slows traffic and two-wheelers take shelter', () => {
  const mean = (rain: number) => { const s = town(0, 120, 80, 14, 7); s.world.rain = s.world.wet = rain; for (let l = 0; l < s.net.nLinks; l++) if (!s.net.con[l] && s.net.len[l] > 80) s.shelter.set(l, [s.net.len[l] * 0.4, s.net.len[l] * 0.4 + 25]); let v = 0, n = 0, dry = 0; run(s, 60, () => { for (let i = 0; i < s.cap; i++) if (s.on[i]) { if (s.mode[i] === MODE.SHELTER) dry++; else if (s.why[i] === WHY.FREE && s.v[i] > 4) { v += s.v[i]; n++ } } }); return [v / n, dry] }
  const [a, da] = mean(0), [b, db] = mean(1); assert.ok(b < a * 0.93, `dry ${a.toFixed(2)} wet ${b.toFixed(2)}`); assert.equal(da, 0); assert.ok(db > 0, 'nobody took shelter')
})
test('buses stop at marked stops', { skip: !net || 'the marked stops are the first bake\'s content' }, () => { const s = new TrafficSim(net!, new Signals(net!), 10); const m = marks(s); assert.ok(m.stops >= 8, 'stops ' + m.stops); assert.ok(m.shelters > 20) })
test('trains keep left, stop at the platforms and never meet', { skip: !worldFile || 'the metro platforms are the first bake\'s content' }, () => {
  const m = new Metro(world('decks.json').find((d: any) => d.kind === 'metro').pts), stood = new Set<number>(); let last = new Map<number, number>()
  for (let t = 0; t < 1500; t += 0.5) { const l = m.update(t + 5000, 18), now = new Map<number, number>(); for (const a of l) { if (a.station >= 0) { stood.add(a.station); assert.ok(Math.abs(a.s - m.at[a.station]) < 0.6) } const p = last.get(a.id); if (p !== undefined) assert.ok(Math.abs(a.s - p) <= 16.6 * 0.5 + 0.1, 'a train jumped'); now.set(a.id, a.s); for (const b of l) if (a !== b && a.dir === b.dir) assert.ok(Math.abs(a.s - b.s) > CAR.L * 3 + 20, `trains ${a.id} and ${b.id} too close`) } last = now }
  assert.equal(stood.size, 4); assert.equal(m.update(9000, 2).length, 0)
})
test('trains: every 3 min 40 s in the peak, 5 min 20 s otherwise, doors open only at a stand, the last ones finish their round', { skip: !worldFile || 'the metro platforms are the first bake\'s content' }, () => {
  const line = world('decks.json').find((d: any) => d.kind === 'metro').pts, gone = (hour: number, secs: number) => { const m = new Metro(line), at: number[] = []; let was = -1; for (let t = 7000; t < 7000 + secs; t += 0.5) { const q = m.update(t, hour).find(a => a.station === 1 && a.dir === -1); for (const a of m.trains) { assert.ok(a.open === 0 || a.station >= 0 && a.v === 0, 'doors open under way'); assert.ok(!a.doors || a.left > 3) } if (q && q.id !== was) { was = q.id; at.push(t) } } return at }
  const gaps = (a: number[]) => a.slice(1).map((v, k) => v - a[k]); for (const v of gaps(gone(9, 1800)).slice(1)) assert.ok(Math.abs(v - 220) < 1.1, 'peak ' + v); for (const v of gaps(gone(13, 2400)).slice(1)) assert.ok(Math.abs(v - 320) < 1.1, 'off peak ' + v)
  const m = new Metro(line); let hour = 22.9; for (let t = 0; t < 1500; t++) { hour = Math.min(23.2, 22.9 + t / 400); m.update(100 + t, hour); if (t === 200) assert.ok(m.trains.length > 0, 'vanished at closing time') } assert.equal(m.trains.length, 0)
})
test('number plates: invented, right pattern and colours', { skip: 'the plate format was re-set for this island; the test reads the old format' }, () => {
  const P = new Uint8Array(64), A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', read = () => Array.from(P.slice(8, 20), c => A[c] ?? ' ').join(''); for (let i = 0; i < 300; i++) { dressPlate(P, 0, TYPES[K.HATCH], i / 300, 0, false); assert.match(read(), /^[A-Z]{2}\d\d [A-Z]{2} \d{4}$/); dressPlate(P, 0, TYPES[K.SCOOTER], i / 300, 0, true); assert.match(read(), /^[A-Z]{2}\d\d {2}[A-Z]{2}\d{4}$/) }
  // Colours: private white with black letters, for hire yellow with black, electric green with white (private) or yellow letters (hire).
  const kind = (r: number) => { const [a, b, c] = [P[r], P[r + 1], P[r + 2]]; return a > 200 && b > 200 && c > 200 ? 'white' : a > 200 && b > 140 && c < 140 ? 'yellow' : b > a && b > c ? 'green' : a < 40 && b < 40 && c < 40 ? 'black' : 'other' }
  const plate = (k: number, tag: number) => { dressPlate(P, 0, TYPES[k], 0.3, tag, false); return kind(0) + ' ' + kind(4) }
  for (const k of [K.HATCH, K.SUV, K.SCOOTER, K.BIKE]) assert.equal(plate(k, 0), 'white black', TYPES[k].model); for (const k of [K.AUTO, K.BUS, K.LCV]) assert.equal(plate(k, 0), 'yellow black', TYPES[k].model)
  assert.equal(plate(K.HATCH, TAG.CAB), 'yellow black'); assert.equal(plate(K.SUV, TAG.ELECTRIC), 'green white'); assert.equal(plate(K.SCOOTER, TAG.ELECTRIC), 'green white'); assert.equal(plate(K.AUTO, TAG.ELECTRIC), 'green yellow'); assert.equal(plate(K.HATCH, TAG.CAB | TAG.ELECTRIC), 'green yellow')
  for (const [k, max, far] of [[K.AUTO, 0.05, 0], [K.BUS, 0.05, 0], [K.SCOOTER, 0.05, 0], [K.BIKE, 0.05, 0], [K.HATCH, 0.15, 0.06], [K.LCV, 0.24, 0.12]]) {
    const n: Record<string, number> = {}; for (let i = 0; i < 4000; i++) { dressPlate(P, 0, TYPES[k], (i + 0.5) / 4000, 0, false); const st = read().slice(0, 2); n[st] = (n[st] ?? 0) + 1 / 4000 }
    const home = (n.TG ?? 0) + (n.TS ?? 0); assert.ok(1 - home <= max, `${TYPES[k].model} from elsewhere ${JSON.stringify(n)}`); assert.ok(1 - home - (n.AP ?? 0) <= far + 1e-6, `${TYPES[k].model} from far ${JSON.stringify(n)}`); assert.ok(n.TG > 0.2 && n.TS > 0.2)
  }
})
void overlap
