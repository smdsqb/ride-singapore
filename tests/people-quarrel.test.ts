// A driver whose car was hit: gets out, comes round the car, argues, staggers, falls, runs, and drives on in the end. Children are never hit.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Crowd, ST, type SimWorld, type Rider } from '../src/people/sim.ts'
import type { NetEdge } from '../src/people/net.ts'
import { PLACE } from '../src/people/day.ts'
import { Quarrels, STAGE, type Spoken, type Wheels } from '../src/people/quarrel.ts'
/** A made-up town: a grid of streets 100 m apart. Every other street is 14 m wide with footpaths, the rest 7 m with dusty shoulders. */
function town(n = 5, step = 100) {
  const nodes: number[][] = [], edges: NetEdge[] = [], id = (i: number, j: number) => i * n + j, big = (k: number) => k % 2 === 0, half = (k: number) => big(k) ? 7 : 3.5
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) nodes.push([i * step, 0, j * step, 0])
  const add = (a: number, b: number, w: number) => { const p = nodes[a], q = nodes[b], pts: [number, number, number][] = []; for (let k = 0; k <= 10; k++) pts.push([p[0] + (q[0] - p[0]) * k / 10, 0, p[2] + (q[2] - p[2]) * k / 10]); edges.push({ id: edges.length, a, b, pts, w, oneway: false, cls: w > 10 ? 'primary' : 'residential', len: step, cum: Float32Array.from(pts.map((_, k) => step * k / 10)), bridge: false, tunnel: false, layer: 0, lanes: w > 10 ? 4 : 2 }) }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i + 1 < n) add(id(i, j), id(i + 1, j), half(j) * 2); if (j + 1 < n) add(id(i, j), id(i, j + 1), half(i) * 2) }
  const surf = (x: number, z: number) => {
    let s = 14
    for (let k = 0; k < n; k++) { const dx = Math.abs(x - k * step), dz = Math.abs(z - k * step), h = half(k), inX = z > -h && z < (n - 1) * step + h, inZ = x > -h && x < (n - 1) * step + h; if (dx < h && inX || dz < h && inZ) return 1; if (dx < h + (big(k) ? 3 : 1.5) && inX || dz < h + (big(k) ? 3 : 1.5) && inZ) s = big(k) ? 6 : 5 }
    return s
  }
  const w: SimWorld = { nodes, edges, surf, height: () => 0, deck: () => -1, deckWalk: () => [0, 0, 0], under: (x, _y, z) => surf(x, z), push: () => false, signal: () => 0, feel: (_x, _z, _c, _b, out) => { out.fill(0); out[PLACE.ROAD] = 1; out[PLACE.OFFICE] = 0.8; out[PLACE.FOOD] = 0.5 } }
  return w
}
const rider = (x = 200, z = 200): Rider => ({ x, y: 0, z, vx: 0, vz: 0, speed: 0, heading: 0, crash: false, free: false, cx: x, cz: z, fx: 0, fz: -1 })
const run = (c: Crowd, r: Rider, secs: number, hour = 13, rain = 0, each?: () => void) => { for (let t = 0; t < secs; t += 1 / 60) { r.x += r.vx / 60; r.z += r.vz / 60; r.cx = r.x; r.cz = r.z; c.update(1 / 60, r, hour, rain); each?.() } }


/** one car standing on the road beside the rider, who is on foot on its left */
function scene(v: Partial<Wheels> = {}) {
  const c = new Crowd(town(), { max: 120, radius: 150 }), r: Rider = { ...rider(198, 230), foot: true }, w: Wheels = { x: 200, y: 0, z: 230, h: 0, hl: 2, hw: .85, v: 0, seat: .3, woman: false, key: 'sedan', two: false, big: false, held: false, ...v }, log: string[] = [], said: Spoken[] = []
  const q = new Quarrels(c, { car: id => id === 10001 ? w : null, hold: () => { if (!w.held) log.push('hold'); w.held = true; return true }, release: () => { w.held = false; log.push('release') }, lift: (_, k) => { w.lies = k < 1 ? w.lies || 1 : 0; if (k >= 1 && log.at(-1) !== 'upright') log.push('upright') }, bail: () => 1, empty: (_, on) => { const s = on ? 'empty' : 'full'; if (log.at(-1) !== s) log.push(s) } }, s => said.push(s))
  const go = (secs: number, until?: () => boolean) => { for (let t = 0; t < secs; t += 1 / 60) { r.cx = r.x; r.cz = r.z; q.update(1 / 60, r); c.update(1 / 60, r, 13, 0); if (until?.()) return true } return false }; run(c, r, 3)
  return { c, r, w, q, go, log, said }
}
test('the driver gets out, walks round the car and argues', () => {
  const { c, r, w, q, go, said } = scene(); q.hitCar(10001, 199, 230); let through = 0; assert.ok(go(12, () => { const k = q.list[0]; if (k?.i >= 0 && Math.abs(c.x[k.i] - w.x) < w.hw - .1 && Math.abs(c.z[k.i] - w.z) < w.hl - .1) through++; return k?.stage === STAGE.ROW }), 'stands in front of the player'); assert.equal(through, 0, 'not through the car')
  const i = q.list[0].i; go(14); assert.ok(Math.hypot(c.x[i] - r.x, c.z[i] - r.z) < 2.6); assert.ok(said.filter(s => s.who === 'Driver').length >= 3 && said.some(s => s.who === 'You'), JSON.stringify(said.map(s => s.who)))
})
test('hit once they stagger, hit twice they fall and run, and when the player is gone they drive on', () => {
  const { c, r, q, go, log } = scene(); q.hitCar(10001, 199, 230); go(12, () => q.list[0]?.stage === STAGE.ROW); const i = q.list[0].i
  assert.ok(q.hitPerson(i, 0, -1, c.x[i], c.z[i])); assert.equal(c.st[i], ST.FALL); assert.ok(go(6, () => c.st[i] === ST.ROW)); assert.equal(q.list[0].stage, STAGE.ROW); assert.ok(q.hitPerson(i, 0, -1, c.x[i], c.z[i])); go(.3); assert.equal(q.hitPerson(i, 0, -1, c.x[i], c.z[i]), false, 'nobody hits somebody who lies'); assert.ok(go(12, () => c.st[i] === ST.ROW), 'gets up'); assert.equal(q.list[0].stage, STAGE.FLEE)
  go(3); assert.ok(Math.hypot(c.x[i] - r.x, c.z[i] - r.z) > 6, 'runs'); r.x = 198; r.z = 330; assert.ok(go(60, () => !q.list.length), 'back in the car'); assert.equal(log.at(-1), 'release')
})
test('left alone they give up after a while and drive on', () => { const { q, go, log } = scene(); q.hitCar(10001, 199, 230); assert.ok(go(75, () => !!log.length && !q.list.length)); assert.equal(log.at(-1), 'release') })
test('riders and bus drivers stay on', () => { for (const v of [{ two: true, key: 'scooter' }, { key: 'bus', big: true }]) { const { q, go, said } = scene(v); q.hitCar(10001, 199, 230); go(2); assert.equal(q.list.length, 0); assert.equal(said.length, 1) } })
test('nobody can hit a child, and people near a blow run', () => {
  const { c, q, go } = scene(); let kids = 0; for (let i = 0; i < c.max; i++) if (c.st[i] && c.child[i]) { kids++; assert.equal(q.hitPerson(i, 0, -1, c.x[i], c.z[i]), false) } const k = [...Array(c.max).keys()].find(i => c.st[i] === ST.WALK && !c.child[i])!; c.child[k] = 1; assert.equal(q.hitPerson(k, 0, -1, c.x[k], c.z[k]), false); void kids
  c.scare(c.x[k], c.z[k], 9); assert.equal(c.st[k], ST.SCATTER); go(6); assert.notEqual(c.st[k], ST.SCATTER)
})

test('punches add up: they stagger first, go down when they have had enough, and it hurts aloud', () => {
  const { c, r, q, go } = scene(); const cries: string[] = []; let drops = 0; q.cry = id => cries.push(id); q.bleed = (_x, _y, _z, _dx, _dz, n) => { drops += n }
  const i = [...Array(c.max).keys()].find(i => c.st[i] === ST.WALK && !c.child[i])!; r.x = 198; let blows = 0, first = 0, last = 0
  for (let t = 0; t < 40 && c.hurt[i] < 1; t += .3) { const s = c.serial[i]; if (q.hitPerson(i, 0, -1, c.x[i], c.z[i], NaN, .6, 1 + blows % 3)) { blows++; assert.ok(c.hurt[i] > last); last = c.hurt[i]; if (!first && c.act[i] === 1) first = blows } go(.3); assert.equal(c.serial[i], s) }
  assert.ok(first >= 3 && first <= 4, `down at blow ${first}`); assert.ok(blows >= 6 && blows < 10, `${blows} blows`); assert.ok(cries.some(k => k === (c.fem[i] ? 'pain_f' : 'pain_m'))); assert.ok(drops > 20)
})
test('those who see it scream, a few of them, and not without end', () => {
  const { c, q, go } = scene(); const cries: string[] = []; q.cry = id => cries.push(id); const n = [...Array(c.max).keys()].filter(i => c.st[i] && !c.child[i]); const x = c.x[n[0]], z = c.z[n[0]]; for (let k = 1; k < 8; k++) { c.x[n[k]] = x + k; c.z[n[k]] = z + 1 }
  q.panic(x, z, 14); q.panic(x, z, 14); go(2.4); assert.ok(cries.length >= 1 && cries.length <= 3, cries.join()); assert.ok(cries.every(k => /^(scream_[fm]|panic)$/.test(k)))
})

/** a rider and somebody behind, thrown off beside the machine; without a pack there are no loose bodies, so they start on their feet */
function thrown(k = 2) {
  const s = scene({ two: true, key: 'scooter', hl: .9, hw: .35 }), { c, q, w } = s; (c as any).thrown = (t: { x: number; y: number; z: number; h: number; fem: boolean }) => c.enlist(t.x, t.y, t.z, t.h, 1, t.fem ? 1 : 0); w.lies = 1
  const seat = (z: number) => ({ x: 201, y: 0, z, h: 0, pitch: 0, roll: 0, vx: 0, vz: 0, clip: 'ride_scooter', phase: 0, fem: false, seed: 1, mesh: 0, look: new Uint8Array(64), lid: 0 }); q.unseat(10001, [seat(230), seat(230.8)].slice(0, k), { x: 200, y: 1, z: 230, dx: 1, dy: 0, dz: 0, power: 1 }); return s
}
test('a rider who was thrown off argues, picks the machine up when the player has gone, and both ride on', () => {
  const { c, r, q, go, log, said } = thrown(); assert.equal(q.list.length, 2); assert.ok(q.list[1].mate); go(3); assert.ok(said.some(s => s.who === 'Rider'), JSON.stringify(said)); r.x = 198; r.z = 275
  assert.ok(go(70, () => !q.list.length), 'gone'); assert.ok(log.indexOf('upright') > 0 && log.indexOf('upright') < log.lastIndexOf('release'), log.join()); assert.equal(log.at(-1), 'release'); void c
})
test('when it burns everybody is out and away from it, and nobody comes back', () => {
  const { c, w, r, q, go, log } = scene(); q.hitCar(10001, 199, 230); go(1); q.bail(10001); assert.equal(q.list.length, 2, 'driver and passenger'); const who = q.list.map(k => k.i); go(5); for (const i of who) assert.ok(Math.hypot(c.x[i] - w.x, c.z[i] - w.z) > 9, 'far enough')
  r.x = 198; r.z = 330; go(12); assert.equal(q.list.length, 0); assert.ok(!log.includes('release')); q.hitCar(10001, 199, 230); go(2); assert.equal(q.list.length, 0, 'an empty car')
})
