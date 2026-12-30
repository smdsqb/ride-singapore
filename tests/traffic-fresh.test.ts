// A vehicle is dressed once in its life, keeps its number when somebody gets in, and no train is heard that is not there. Run: node --test tests/traffic-fresh.test.ts
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Fresh, KNOWN, NEW, SEATED } from '../src/traffic/fresh.ts'
import { Metro, Rolling } from '../src/traffic/metro.ts'
import { Net } from '../src/traffic/net.ts'
import { SIGNALS } from '../src/traffic/places.ts'
import { Signals } from '../src/traffic/signals.ts'
import { MODE, TrafficSim } from '../src/traffic/sim.ts'
import { TYPES } from '../src/traffic/types.ts'
import { loadGraph, worldFile } from './traffic-soak.ts'

const street = () => { const n = new Net(loadGraph(worldFile!), SIGNALS), s = new TrafficSim(n, new Signals(n), 150, 4); s.world.hour = 18; Object.assign(s.me, { x: -200, y: 0, z: -1500, state: 1 }); s.populate(); return s }
test('every vehicle is new once and known in all other frames, whatever its kind', { skip: !worldFile }, () => {
  const s = street(), f = new Fresh(s.cap), lives = new Map<string, number>(), kinds = new Set<string>(); let frames = 0
  for (let k = 0; k < 300; k++) { s.step(1 / 60); for (let i = 0; i < s.cap; i++) if (s.on[i]) { frames++; if (f.ask(s, i) !== KNOWN) { const q = i + '/' + s.born[i]; lives.set(q, (lives.get(q) ?? 0) + 1); kinds.add(TYPES[s.type[i]].model) } } }
  assert.ok(frames > 15000 && kinds.size > 8, frames + ' ' + [...kinds].join()); for (const [q, n] of lives) assert.equal(n, 1, `vehicle ${q} was dressed ${n} times in 300 frames`)
})
test('somebody gets into an auto: same vehicle, same number', { skip: !worldFile }, () => {
  const s = street(), f = new Fresh(s.cap); s.step(1 / 60); for (let i = 0; i < s.cap; i++) if (s.on[i]) f.ask(s, i)
  let n = 0; for (let i = 0; i < s.cap; i++) if (s.on[i] && (TYPES[s.type[i]].key === 'auto' || TYPES[s.type[i]].car)) { const id = f.id(i); s.mode[i] = MODE.DWELL; s.standOf[i] = 0; assert.ok(s.board(i, 2)); assert.equal(f.ask(s, i), SEATED); assert.equal(f.ask(s, i), KNOWN); assert.equal(f.id(i), id); n++ } assert.ok(n > 10, 'cars and autos ' + n)
  const i = s.on.findIndex(v => v > 0), id = f.id(i); s.born[i] += 1; assert.equal(f.ask(s, i), NEW); assert.notEqual(f.id(i), id); assert.equal(f.place(id), -1); assert.equal(f.place(f.id(i)), i); assert.equal(f.place(3), -1)
})
const decks = new URL('../public/world/decks.json', import.meta.url)
test('the sound of a train ends with the train, also when the clock jumps', { skip: !existsSync(decks) || !((j => j.decks ?? j)(JSON.parse(readFileSync(decks, 'utf8'))).some((d: any) => d.kind === 'metro')) }, () => {
  const j = JSON.parse(readFileSync(decks, 'utf8')), m = new Metro((j.decks ?? j).find((d: any) => d.kind === 'metro').pts), live = new Set<number>(); let next = 1, begun = 0
  const a = { loopAt: () => { live.add(next); begun++; return next++ }, move: (h: number) => assert.ok(live.has(h)), level: (h: number) => assert.ok(live.has(h)), stop: (h: number) => assert.ok(live.delete(h), 'stopped twice') }, r = new Rolling()
  const heard = (hour: number, t: number, x: number, z: number) => { const all = m.update(t, hour); r.step(all, a, x, z); const near = all.filter(q => Math.hypot(q.x - x, q.z - z) < 330).length; assert.equal(live.size, near, `${live.size} sounds for ${near} trains at ${t.toFixed(1)} s`); assert.equal(r.count, near) }
  const end = m.point(40, 0), x = end.x, z = end.z; for (let k = 0; k < 6000; k++) heard(18, 1000 + k / 4, x, z); const b = begun; for (let k = 0; k < 40; k++) heard(k & 1 ? 9 : 21, 2500 + k * 37, x, z); heard(18, 9000, 1e6, 1e6); assert.ok(b > 3 && begun > b, `trains heard ${b}, ${begun}`); assert.equal(live.size, 0)
})
