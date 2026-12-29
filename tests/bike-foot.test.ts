// Off the bike: walking, running, walls, steps and cars in the way, the bat; and what the bat leaves on a vehicle.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AGAIN, BLOW, JOG, LAND, OnFoot, REACH, RUN, STEP, type FootWorld, type Wish } from '../src/bike/onfoot.ts'
import { BLOWS, HURT, Harm, meet, type Spot } from '../src/traffic/harm.ts'
import { KIND } from '../src/traffic/glb.ts'
const DT = 1 / 120, wish = (w: Partial<Wish> = {}): Wish => ({ ahead: 0, right: 0, run: false, lock: false, ...w })
/** flat ground with a step of `up` metres beyond z = -5; walls as rows of the table of solids; vehicles as movers */
function world(up = 0, walls: number[][] = [], cars: number[][] = []): FootWorld {
  const data = new Float32Array(walls.flat()), idx = Int32Array.from(walls.map((_, i) => i)), d = new Float32Array(cars.flat())
  return { ground: { at: (_x: number, z: number) => ({ y: z < -5 ? up : 0 }), lakeY: -50 }, solids: { data, query: () => ({ n: walls.length, idx }) }, movers: { d, n: cars.length, stride: 12 }, bounds: { x0: -500, x1: 500, z0: -500, z1: 500 } } as unknown as FootWorld
}
const go = (f: OnFoot, W: FootWorld, w: Wish, secs: number, each?: () => void) => { let blows = 0; for (let t = 0; t < secs; t += DT) { if (f.step(DT, w, W)) blows++; each?.() } return blows }
const at = () => { const f = new OnFoot(); f.start(0, 0, 0, 0); return f }

test('he walks and runs at the speeds of a person, ahead and to the side', () => {
  const f = at(), W = world(); go(f, W, wish({ ahead: 1 }), 2); assert.ok(Math.abs(f.speed - JOG) < .1, `${f.speed}`); assert.ok(f.z < -3 && Math.abs(f.x) < .05); go(f, W, wish({ ahead: 1, run: true }), 2); assert.ok(Math.abs(f.speed - RUN) < .1); go(f, W, wish(), 1); assert.ok(f.speed < .05)
  const g = at(); go(g, W, wish({ right: 1 }), 2); assert.ok(g.x > 3 && Math.abs(g.z) < .2)
})
test('a kerb is walked up, a wall and a high step stop him', () => {
  const k = at(); go(k, world(.15), wish({ ahead: 1 }), 5); assert.ok(k.z < -7 && Math.abs(k.y - .15) < .02, `${k.z} ${k.y}`)
  const h = at(); go(h, world(STEP + .5), wish({ ahead: 1, run: true }), 4); assert.ok(h.z > -5.05 && h.y < .05, `${h.z} ${h.y}`)
  const w = at(); go(w, world(0, [[0, -10, -3, 10, -3, .1, -1, 3, 0, 0]]), wish({ ahead: 1, run: true }), 4); assert.ok(w.z > -2.73, `${w.z}`)
})
test('a car is solid, and one that drives into him pushes him and says how hard', () => {
  const car = (z: number, vz: number) => [0, 0, z, 0, 2, .9, 1.5, 0, vz, 0, 1200, 10000], f = at(); go(f, world(0, [], [car(-6, 0)]), wish({ ahead: 1 }), 5); assert.ok(f.z > -4 && Math.hypot(f.x, f.z) > 0, `${f.z}`)
  const g = at(), W = world(0, [], [car(-6, 8)]); let most = 0; go(g, W, wish(), 1, () => { W.movers.d[2] += 8 * DT; most = Math.max(most, g.shove) }); assert.ok(most > 6, `${most}`)
})
test('the bat comes out when asked, lands once a swing, and can be put away', () => {
  const f = at(), W = world(); f.draw(); f.hit(); assert.equal(go(f, W, wish(), .3), 0, 'no blow while he takes it out'); assert.equal(go(f, W, wish(), 1), 1); assert.equal(f.want, 1); f.hit(); assert.equal(go(f, W, wish(), BLOW - .03), 0); assert.equal(go(f, W, wish(), .06), 1); go(f, W, wish(), 1); f.draw(); go(f, W, wish(), 1); assert.equal(f.out, 0)
})
test('with empty hands he punches: left, right, hook, one blow each, and the fists come down again', () => {
  const f = at(), W = world(), seen: number[] = []; f.hit(); assert.equal(f.swing as number, 3); assert.equal(go(f, W, wish(), LAND - .02), 0); assert.equal(go(f, W, wish(), .04), 1); assert.equal(f.want, 0)
  // pressed again and again: every press in time gives one blow, the three in turn
  let blows = 0; for (let t = 0; t < 2.7; t += DT) { if (Math.round(t / DT) % 12 === 0) f.hit(); if (f.step(DT, wish(), W)) { blows++; seen.push(f.swing) } } assert.ok(blows >= 8 && blows <= Math.ceil(2.7 / AGAIN) + 1, `${blows} blows`); assert.deepEqual(new Set(seen), new Set([3, 4, 5])); seen.slice(1).forEach((s, i) => assert.equal(s, 3 + (seen[i] - 2) % 3))
  assert.ok(f.guard > .95); go(f, W, wish(), 5); assert.ok(f.guard < .01); assert.ok(f.swing < 0)
  // a press while the bat goes away waits for empty hands
  f.draw(); go(f, W, wish(), 1); f.draw(); f.hit(); assert.equal(f.swing, -1); assert.equal(go(f, W, wish(), 1), 1)
})
test('the step into a punch is as long as asked and stops at a wall', () => {
  const f = at(), W = world(); f.hit(); f.dash = .5; go(f, W, wish(), .4); assert.ok(Math.abs(Math.hypot(f.x, f.z) - .5) < .06, `${f.z}`)
  const g = at(), V = world(0, [[0, -10, -.5, 10, -.5, .1, -1, 3, 0, 0]]); g.hit(); g.dash = .7; go(g, V, wish(), .4); assert.ok(g.z > -.3, `${g.z}`)
})

const spot = (x: number, y: number, z: number, kind: number = KIND.PAINT): Spot => ({ t: 1, x, y, z, dx: 1, dy: 0, dz: 0, kind })
test('dents grow where the bat lands again, but never without end', () => {
  const h = new Harm(), a = {}, [r, lost] = h.take(a, 1); assert.ok(r > 0 && lost === null && h.rowOf(a) === r); h.add(r, spot(-.8, .8, 0), 1); const o = r * BLOWS * 8, deep = () => Math.hypot(h.data[o + 4], h.data[o + 5], h.data[o + 6]), one = deep(); assert.ok(one > .03)
  for (let i = 0; i < 40; i++) h.add(r, spot(-.8, .8, .02), 1); assert.equal(h.count(r), 1); assert.ok(deep() > one && deep() < .16, `${deep()}`); for (let i = 0; i < 40; i++) h.add(r, spot(-.8, .5 + (i % 5) * .3, -2 + i * .1), 1); assert.ok(h.count(r) <= BLOWS); h.clear(r); assert.equal(h.rowOf(a), 0); assert.ok(h.data.every(v => v === 0))
})
test('a pane cracks, then breaks once, and the car hit longest ago is mended when there is no room', () => {
  const h = new Harm(), cars = Array.from({ length: HURT }, () => ({})), [r] = h.take(cars[0], 0); assert.equal(h.add(r, spot(-.8, 1.3, 0, KIND.GLASS), 1), false); assert.equal(h.add(r, spot(-.8, 1.3, .1, KIND.GLASS), 1), true); assert.equal(h.add(r, spot(-.8, 1.3, .1, KIND.GLASS), 1), false)
  let gone: unknown = null; cars.slice(1).forEach((c, i) => { const [, l] = h.take(c, i + 1); if (l) gone = l }); assert.equal(gone, cars[0]); assert.equal(h.rowOf(cars[0]), 0)
})
test('the ray finds the first sheet of a vehicle in its way', () => {
  // two walls at x = -1 (paint) and x = 1, each of two triangles
  const v: number[] = [], P = (x: number) => Math.round(x * 2048) + 32768; for (const x of [-1, 1]) for (const [y, z] of [[0, -2], [2, -2], [2, 2], [0, 2]]) v.push(P(x) | P(y) << 16, P(z) | KIND.PAINT << 20, 0, 0)
  const L = { shapes: [{ lods: [{ i0: 0, ni: 12, g0: 12, ng: 0, v0: 0 }] }], verts: Uint32Array.from(v.map(q => q >>> 0)), index: Uint16Array.from([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]) } as any
  const hit = meet(L, 0, -3, 1, .5, 1, 0, 0, REACH + 1); assert.ok(hit && Math.abs(hit.x + 1) < .01 && Math.abs(hit.t - 2) < .01 && hit.kind === KIND.PAINT); assert.equal(meet(L, 0, -3, 1, .5, 1, 0, 0, 1.5), null); assert.equal(meet(L, 0, -3, 5, .5, 1, 0, 0, 9), null)
})
