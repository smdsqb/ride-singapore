// Gathering places on the real map: every one is tried where it stands, then the rider jumps about the city 200 times. Skipped without public/world.
import test from 'node:test'
import assert from 'node:assert/strict'
import { ACT, ST } from '../src/people/sim.ts'
import { beds, cityWorld } from '../src/people/world.ts'
import { Solids } from '../src/core/solids.ts'
import { shrubAt } from '../src/veg/shrubs.ts'
import { city, have, jump, shrubs, thicket } from './people-city.ts'
const opt = { skip: !have || 'the street-spawn lists are the first bake\'s content; this island\'s lists are being authored' }
test('every gathering place can be looked at where it stands', opt, () => {
  const said: string[] = [], was = console.warn; console.warn = (...a) => { said.push(a.join(' ')) }; try { const q = city(); let made = 0; for (const w of [...q.s.want]) { q.go(w.x, w.z); q.c.update(1 / 60, q.r, 13, 0); w.made = false; w.tried = 0; q.s.update(q.c, q.r, true); if (w.made) made++ } assert.ok(made > q.s.want.length * 0.4, `${made} of ${q.s.want.length} places were put up`) } finally { console.warn = was }
  assert.deepEqual(said, [])
})
test('200 jumps over the city, with the ground looked at anew in between, never stop the crowd', opt, () => {
  const said: string[] = [], was = console.warn; console.warn = (...a) => { said.push(a.join(' ')) }
  try {
    const q = city(), v = [[17.45043, 78.39175, 13], [17.4357, 78.382439, 16.4], [17.4417, 78.3806, 11], [17.43223, 78.38666, 16.4]].map(([a, b, h]) => [(b - 78.383) * 106212, (17.438 - a) * 110668, h]); let seed = 7; const rnd = () => (seed = Math.imul(seed, 1103515245) + 12345 >>> 0) / 4294967296
    for (let k = 0; k < 200; k++) {
      const w = q.s.want[Math.floor(rnd() * q.s.want.length)], [x, z, h] = k < 4 ? v[k] : [w.x + rnd() * 60 - 30, w.z + rnd() * 60 - 30, rnd() * 24]; q.go(x, z); jump(q, h); for (let f = 0; f < 5; f++) q.c.update(1 / 60, q.r, h, 0)
      if (k % 3 === 1) { q.c.renew(); q.s.again(q.c); q.s.update(q.c, q.r, true); q.c.refill(); for (let f = 0; f < 5; f++) q.c.update(1 / 60, q.r, h, 0) } // the plants arrive
      for (let i = 0; i < q.c.max; i++) assert.ok(Number.isFinite(q.c.x[i] + q.c.y[i] + q.c.z[i]))
    }
  } finally { console.warn = was }
  assert.deepEqual(said, [])
})
test('a broken place is left out with one line, the others stay', opt, () => {
  const said: string[] = [], was = console.warn; console.warn = (...a) => { said.push(a.join(' ')) }
  try {
    const q = city(), w = q.s.want.find(w => { q.go(w.x, w.z); q.c.update(1 / 60, q.r, 13, 0); w.tried = 0; q.s.update(q.c, q.r, true); return w.made })!, near = q.s.want.filter(v => v !== w && v.made).length; q.s.again(q.c); Object.defineProperty(w, 'what', { get() { throw new Error('broken on purpose') } })
    for (let k = 0; k < 5; k++) { q.c.update(1 / 60, q.r, 13, 0); try { q.s.update(q.c, q.r, true) } catch { assert.fail('one bad place stopped all') } } assert.ok(!w.made && w.bad); assert.equal(q.s.want.filter(v => v !== w && v.made).length >= near, true); assert.equal(said.length, 1)
  } finally { console.warn = was }
})
test('nobody walks through anybody: 0.6 m to strangers, never under 0.45 m to friends', opt, () => {
  const q = city(), x = (78.37923 - 78.383) * 106212, z = (17.438 - 17.44030) * 110668; q.go(x, z); jump(q, 9); let pairs = 0, strangers = 0, friends = 0, still = 0, walk = 0; const c = q.c
  for (let f = 0; f < 60 * 45; f++) {
    c.update(1 / 60, q.r, 9, 0); if (f % 15 === 0) q.s.update(c, q.r); if (f < 600 || f % 6) continue
    for (let i = 0; i < c.max; i++) if (c.st[i] && c.pd[i] < 58) { if (c.st[i] === ST.WALK) { walk++; if (Math.hypot(c.vx[i], c.vz[i]) < 0.2) still++ }
      for (let j = i + 1; j < c.max; j++) if (c.st[j] && c.pd[j] < 58 && Math.abs(c.y[i] - c.y[j]) < 1 && !(c.st[i] === ST.AT && c.st[j] === ST.AT) && c.act[i] !== ACT.SIT && c.act[j] !== ACT.SIT) { const d = Math.hypot(c.x[i] - c.x[j], c.z[i] - c.z[j]); if (d < 2) pairs++; if (c.lead[i] === c.lead[j] ? d < 0.45 : d < 0.5) c.lead[i] === c.lead[j] ? friends++ : strangers++ } }
  }
  assert.ok(pairs > 2000, `${pairs} pairs`); assert.ok(friends + strangers <= pairs * 0.0005, `${friends} friends, ${strangers} strangers of ${pairs} pairs too close`); assert.ok(still < walk * 0.04, `${still} of ${walk} walkers are stuck`)
})
test('nobody walks through shrubs or beds: the walking lines at the start and 200 places, and 60 s of people at the start', opt, () => {
  // before the rule held on every unpaved ground (24 December, 16:20): 497 m of 352 km of lines, and 2.4 % of the looks at the start
  const bad = thicket(shrubs()), was = beds.at; beds.at = shrubAt; try {
    const q = city(), c = q.c, paved = (x: number, z: number) => { const s = c.w.surf(x, z); return s >= 1 && s <= 3 || s === 6 || s === 7 || s >= 9 && s <= 12 || s === 21 }, o = { x: 0, z: 0, tx: 0, tz: 0, y: 0, kind: 0, half: 0 }, seen = new Set<number>(); let m = 0, all = 0
    const lines = () => { for (const s of c.strips) { if (seen.has(s.id)) continue; seen.add(s.id); for (let t = s.s0; t <= s.s1; t += 0.25) { const p = c.net.point(s, t, 0, o); if (!p.kind) continue; all += 0.25; if (bad(p.x, p.z, paved(p.x, p.z))) m += 0.25 } } }
    q.go(-64, 247); jump(q, 18); lines(); assert.equal(m, 0, `${m} m at the start`)
    let looks = 0, wade = 0; for (let f = 0; f < 3600; f++) { c.update(1 / 60, q.r, 18, 0); if (f % 15) continue; q.s.update(c, q.r); for (let i = 0; i < c.max; i++) if (c.st[i] && c.pd[i] < 90) { looks++; if (bad(c.x[i], c.z[i], paved(c.x[i], c.z[i]))) wade++ } } assert.ok(looks > 10000 && wade < looks * 0.005, `${wade} of ${looks} looks`)
    for (let k = 0; k < 200; k++) { const w = q.s.want[Math.floor((k + 0.5) / 200 * q.s.want.length)]; q.go(w.x, w.z); jump(q, 13); lines() } assert.ok(all > 200000 && m < 100 /* 12 m before the ground of 21:56, 59 m after it: its paving moved under plants set out at 21:41 */, `${m} m of ${all.toFixed(0)} m`)
  } finally { beds.at = was }
})
test('at 2 h a tea man stands at many of the office gates on his list, with somebody round him', opt, () => {
  const q = city(); shrubs(); let made = 0, n = 0, alone = 0; for (const w of (q.s as unknown as { want: { id: number; what: number; x: number; z: number }[] }).want.filter(w => w.what === 9)) { n++; q.go(w.x + 12, w.z + 12); jump(q, 2); const A = q.c.anchors.find(a => a.owner === 'w' + w.id); if (!A) continue; made++; if (A.who[0] < 0 || [...A.who].filter(i => i >= 0).length < 2) alone++ }
  assert.ok(made > n * 0.5, `${made} of ${n}`); assert.ok(alone < made * 0.15, `${alone} of ${made} without a seller or without guests`)
})
test('at a bus shelter people wait under the roof, and beside it where the ground in front is road or bed', async () => {
  const { waitAt } = await import('../src/people/links.ts'); let k = 0; const rnd = () => (k = (k * 16807 + 11) % 2147483647) / 2147483647
  const all = waitAt(0, 0, 0, () => true, rnd); assert.equal(all.length, 36); for (let i = 0; i < 36; i += 4) { assert.ok(all[i + 1] < -0.3 && all[i + 1] > -1.3, 'in front of it'); assert.ok(Math.abs(all[i]) < 3.6); for (let j = 0; j < i; j += 4) assert.ok(Math.hypot(all[i] - all[j], all[i + 1] - all[j + 1]) > 0.4, 'not into each other') }
  const beside = waitAt(0, 0, 0, x => x > 1.5, rnd); assert.ok(beside.length >= 4 * 4 && beside.every((v, i) => i % 4 || v > 1.5)); assert.equal(waitAt(0, 0, 0, () => false, rnd).length, 0)
})
test('the inside of a hollow pillar counts as solid, a shelter with three walls and a street do not', () => {
  const S = new Solids(), box = (x0: number, z0: number, x1: number, z1: number) => { S.addWall(x0, z0, x1, z0, 0, 5); S.addWall(x1, z0, x1, z1, 0, 5); S.addWall(x1, z1, x0, z1, 0, 5); S.addWall(x0, z1, x0, z0, 0, 5) }; S.begin('t'); box(0, 0, 0.9, 5.2); box(20, 0, 24, 4); S.addWall(40, 0, 45, 0, 0, 5); S.addWall(40, 0, 40, 2, 0, 5); S.addWall(45, 0, 45, 2, 0, 5); S.end()
  const w = cityWorld({ ground: { base: () => 0, at: () => ({ y: 0, surface: 0, deck: -1 }), surf: new Map(), decks: [] }, roads: { edges: [], nodes: [] }, solids: S } as never, { grid: [], paths: [], cell: 64 } as never), o = new Float32Array(2)
  assert.ok(!w.push(0.45, 0, 2.6, 0.2, o), 'no wall touches a body in the middle'); assert.ok(w.boxed!(0.45, 0, 2.6)); assert.ok(w.boxed!(22, 0, 2)); assert.ok(!w.boxed!(1.6, 0, 2.6), 'beside it'); assert.ok(!w.boxed!(42.5, 0, 1), 'under a shelter'); assert.ok(!w.boxed!(0.45, 8, 2.6), 'on its roof')
})
