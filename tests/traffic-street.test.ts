// What a rider must see in the street: buses that call at their stops, room beside the bicycle, care for somebody on the ground, horns as many as belong to the place.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Net, type Pt } from '../src/traffic/net.ts'
import { SIGNALS } from '../src/traffic/places.ts'
import { Signals } from '../src/traffic/signals.ts'
import { MODE, TrafficSim } from '../src/traffic/sim.ts'
import { loadGraph, marks, worldFile } from './traffic-soak.ts'

const pt = (): Pt => ({ x: 0, y: 0, z: 0, tx: 0, tz: 0, lo: 0, hi: 0, slope: 0 }), graph = worldFile ? loadGraph(worldFile) : null
const make = (x: number, z: number, seed: number, hour: number) => { const n = new Net(graph!, SIGNALS), s = new TrafficSim(n, new Signals(n), 150, seed); marks(s); s.world.hour = hour; s.me.x = x; s.me.z = z; s.populate(); s.warm(10); return s }
const nearest = (n: Net, x: number, z: number, rank: number) => { const p = pt(); let L = -1, b = 1e9, at = 0; for (let l = 0; l < n.nLinks; l++) if (!n.con[l] && n.rank[l] >= rank && !(n.flag[l] & 1)) for (let q = 2; q < n.len[l]; q += 2) { n.at(l, q, 0, p); const D = Math.hypot(p.x - x, p.z - z); if (D < b) { b = D; L = l; at = q } } return { L, at } }

test('city buses call at the stops and stand there 15 to 25 s', { skip: !graph || 'the street furniture and horn mix are the first bake\'s content; this island\'s streets run their own' }, () => {
  let calls = 0, bus = 0, all = 0 // two places: one run alone has one to four calls, by chance
  for (const [x, z] of [[130, 420], [-538, -1010]]) { const s = make(x, z, 1, 9), was = new Uint8Array(s.cap), from = new Float32Array(s.cap)
    for (let k = 0; k < 180 * 20; k++) { s.step(1 / 20); for (let i = 0; i < s.cap; i++) { const b = s.on[i] && s.types[s.type[i]].key === 'bus'; if (s.on[i]) { all++; if (b) bus++ } const d = b && s.mode[i] === MODE.DWELL ? 1 : 0; if (d && !was[i]) { calls++; from[i] = s.time } if (!d && was[i] && b) { const T = s.time - from[i]; assert.ok(T > 14 && T < 27, `stood ${T.toFixed(0)} s`) } was[i] = d } } }
  assert.ok(calls >= 3, `${calls} calls in two times three minutes`); const share = bus / all * 100; assert.ok(share > 0.7 && share < 3, `city buses ${share.toFixed(1)} %`)
})
test('somebody lies on the road: the others pass slowly, somebody horns, a rider pulls over', { skip: !graph || 'the street furniture and horn mix are the first bake\'s content; this island\'s streets run their own' }, () => {
  let slow = 0, fast = 0, horned = 0, helped = 0; const how: string[] = []
  for (const seed of [1, 2, 3, 4]) {
    const s = make(-531, -1085, seed, 17), n = s.net, p = pt(), { L, at } = nearest(n, -531, -1085, 4); n.at(L, at, 0, p); n.at(L, at, p.lo + (p.hi - p.lo) * 0.2 * seed, p); Object.assign(s.me, { x: p.x, y: p.y, z: p.z, hx: p.tx, hz: p.tz, state: 1 }); s.step(1 / 60); s.me.state = 2; Object.assign(s.body, { x: p.x + p.tx * 3, y: p.y, z: p.z + p.tz * 3 }); s.nHorn = 0
    const seen = new Float32Array(s.cap).fill(-1); let horns = 0, helper = 0
    for (let k = 0; k < 60 * 12; k++) {
      s.beginPeople(); s.addBody(); s.step(1 / 60); horns += s.nHorn; s.nHorn = 0
      for (let i = 0; i < s.cap; i++) { if (!s.on[i]) { seen[i] = -1; continue } const dx = p.x - s.x[i], dz = p.z - s.z[i], a = dx * s.hx[i] + dz * s.hz[i], e = Math.abs(dz * s.hx[i] - dx * s.hz[i]); if (Math.abs(p.y - s.y[i]) > 3) continue; if (e < 8 && a > 0 && a < 14 && s.mode[i] === MODE.DWELL) helper = 1; if (e < 8 && a > 0) seen[i] = a; else if (seen[i] >= 0) { seen[i] = -1; if (k > 240 && e < 8) s.v[i] * 3.6 < 30 ? slow++ : fast++ } }
    }
    if (horns) horned++; if (helper) helped++; how.push(`seed ${seed}: horns ${horns}, helper ${helper}`)
  }
  assert.equal(fast, 0, `${fast} passed faster than 30 km/h`); assert.ok(slow > 2, `${slow} got past`); assert.equal(horned, 4, how.join('; ')); assert.ok(helped >= 3, how.join('; '))
})
/** A fall at 40 km/h in a moving lane: body and machine slide on and part; `early`: the machine stops after 4 m, the rider slides on ahead of it, out of its shelter. The ride before it runs on rails through the traffic, so the body may slide into somebody who stands or is slower: that is counted apart (`into`) from a driver who runs into the body (`ran`: the fastest of them, km/h; also one who had to be stopped dead right before it). Returns the least distance between any vehicle and the body in metres until the rider is up, and how many came within 15 m. */
export function slide(seed: number, x: number, z: number, told: (s: TrafficSim, bx: number, bz: number, fx: number, fz: number) => void, early = false) {
  const s = make(x, z, seed, 17), n = s.net, p = pt(); let L = -1, b = 1e9; for (let l = 0; l < n.nLinks; l++) if (!n.con[l] && n.rank[l] >= 4 && !(n.flag[l] & 1) && n.len[l] > 130) { n.at(l, 60, 0, p); const D = Math.hypot(p.x - x, p.z - z); if (D < b) { b = D; L = l } }
  const V = 11.1, len = n.len[L]; let at = Math.max(4, len - 125), least = 1e9, near = 0; n.at(L, at, 0, p); const d = p.lo + (p.hi - p.lo) * (0.3 + 0.2 * (seed % 3)); s.me.state = 1; s.me.vx = s.me.vz = 0
  const ride = (dt: number) => { at += V * dt; n.at(L, at, d, p); Object.assign(s.me, { x: p.x, y: p.y, z: p.z, hx: p.tx, hz: p.tz, vx: p.tx * V, vz: p.tz * V }) }
  for (let k = 0; k < 60 * 5; k++) { ride(1 / 60); s.beginPeople(); s.step(1 / 60) }
  const fx = p.x, fz = p.z, tx = p.tx, tz = p.tz; let v = V, w = V, bs = 0, ms = 0; s.me.state = 2; const passed = new Set<number>(), into = new Set<number>(), was = new Float32Array(s.cap); let ran = 0; for (let i = 0; i < s.cap; i++) was[i] = s.on[i] ? s.v[i] : 0
  for (let k = 0; k < 60 * 11; k++) { v = Math.max(0, v - (early ? 4.1 : 6.2) / 60); w = Math.max(0, w - (early ? 14 : 4.2) / 60); bs += v / 60; ms += w / 60; const side = bs * (early ? 0.2 : 0.06), bx = fx + tx * bs - tz * side, bz = fz + tz * bs + tx * side; Object.assign(s.me, { x: fx + tx * ms, z: fz + tz * ms, vx: tx * w, vz: tz * w })
    s.beginPeople(); told(s, bx, bz, fx, fz); s.addBody(); s.step(1 / 60)
    for (let i = 0; i < s.cap; i++) if (s.on[i] && Math.abs(s.y[i] - p.y) < 3) { const dx = bx - s.x[i], dz = bz - s.z[i], a = Math.abs(dx * s.hx[i] + dz * s.hz[i]) - s.hl[i], e = Math.abs(dz * s.hx[i] - dx * s.hz[i]) - s.hw[i], D = Math.hypot(Math.max(0, a), Math.max(0, e)); if (D < 15) passed.add(i); if (D < least) least = D
      const u = s.v[i], front = dx * s.hx[i] + dz * s.hz[i] > 0, along = (tx * s.hx[i] + tz * s.hz[i]) * v, dead = was[i] - u > 0.4 && a > 0 && a < 1.5 && e < 0.4 /* over 24 m/s2: no brake does that */, hit = dead ? was[i] : u; was[i] = u
      if (front && (dead || D < 0.4 && u > 0.3 && u > along + 0.3)) ran = Math.max(ran, hit * 3.6); else if (D < 0.4) into.add(i) } } near = passed.size
  return { least, near, slid: bs, apart: ms - bs, ran, into: into.size, ms: s.ms }
}
test('a fall at 40 km/h in a moving lane: nobody drives over the rider until they are up', { skip: !graph || 'the street furniture and horn mix are the first bake\'s content; this island\'s streets run their own' }, () => {
  let near = 0 // seeds 3 and 6: with the body kept near the machine, as it was before, somebody drove over the rider there
  for (const [x, z, seed, early] of [[-531, -1085, 1, 0], [-531, -1085, 3, 1], [-531, -1085, 6, 1], [893, -350, 6, 1]]) { const r = slide(seed, x, z, (s, bx, bz) => { const X = s.me.x - bx, Z = s.me.z - bz, l = Math.hypot(X, Z) || 1; s.body.x = bx; s.body.y = s.me.y; s.body.z = bz; if (l > 0.2) { s.body.hx = X / l; s.body.hz = Z / l } }, !!early); near += r.near; assert.ok(r.least > 0.4, `seed ${seed}${early ? ', machine stops early,' : ''} at ${x},${z}: a vehicle ${r.least.toFixed(2)} m from the rider's hip`) } assert.ok(near > 12, `only ${near} vehicles came near`)
})
test('sixteen more falls at 40 km/h: no driver runs into the rider', { skip: !graph }, () => {
  const bad: string[] = []; let near = 0; for (let seed = 1; seed <= 16; seed++) { const early = seed % 2 === 0, r = slide(seed, -531, -1085, (s, bx, bz) => { s.body.x = bx; s.body.y = s.me.y; s.body.z = bz }, early); near += r.near; if (r.ran >= 10) bad.push(`seed ${seed}: ${r.ran.toFixed(0)} km/h`) }
  assert.deepEqual(bad, []); assert.ok(near > 60, `only ${near} vehicles came near`)
})
test('horns: 30 to 60 a minute at Cyber Towers, under 9 on the cable bridge', { skip: !graph || 'the street furniture and horn mix are the first bake\'s content; this island\'s streets run their own' }, () => {
  const count = (x: number, z: number) => { const s = make(x, z, 1, 18); s.warm(30, 1 / 15); let c = 0; s.nHorn = 0; for (let k = 0; k < 60 * 30; k++) { s.step(1 / 30); for (let q = 0; q < s.nHorn; q++) if (Math.hypot(s.x[s.horns[q]] - x, s.z[s.horns[q]] - z) < s.earshot) c++; s.nHorn = 0 } return c }
  const a = count(-183, -1470), b = count(717, 696); assert.ok(a >= 25 && a <= 62, `Cyber Towers ${a}`); assert.ok(b <= 9, `bridge ${b}`)
})
