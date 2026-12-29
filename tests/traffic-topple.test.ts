import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { MeshoptDecoder } from 'meshoptimizer'
import { BLOWS, char, graze, Harm, HURT, meet, meetsRider, TORN } from '../src/traffic/harm.ts'
import { KIND } from '../src/traffic/glb.ts'
import { loadLibrary } from '../src/traffic/library.ts'
import { Fall, Hop, outline } from '../src/traffic/topple.ts'

const file = (p: string) => readFileSync(new URL('../public/' + p, import.meta.url)), assets: any = { json: async (p: string) => JSON.parse(file(p).toString()), bin: async (p: string) => { const b = file(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) } }
const L = await loadLibrary(assets, MeshoptDecoder as any, [], null), TWO = L.shapes.map((s, k) => ({ s, k })).filter(q => q.s.two), run = (f: { step(dt: number): void; live: boolean }, secs: number, each?: () => void) => { let t = 0; for (; t < secs && f.live; t += 1 / 60) { f.step(1 / 60); each?.() } return t }
/** lowest point of the outline over flat ground */
const low = (h: Float64Array, f: Fall) => { let m = 9; for (let k = 0; k < h.length; k += 2) m = Math.min(m, f.y + h[k + 1] * Math.cos(f.a) - h[k] * Math.sin(f.a)); return m }

test('a blow throws every two-wheeler over, away from the blow, and it comes to rest on its side on the ground', () => {
  for (const { s, k } of TWO) for (const side of [1, -1]) for (const lean of [0, -.13]) for (const power of [.6, 1]) {
    const h = outline(L, k), f = new Fall(h, lean); let deepest = 0; f.hit(side, power, .5, .2); const t = run(f, 6, () => { deepest = Math.min(deepest, low(h, f)) }), what = `${s.id} ${side} ${lean} ${power}: a ${f.a.toFixed(2)} u ${f.u.toFixed(2)} f ${f.f.toFixed(2)} yaw ${f.yaw.toFixed(2)} t ${t.toFixed(2)} low ${low(h, f).toFixed(3)} deepest ${deepest.toFixed(3)}`
    assert.equal(f.live, false, what); assert.equal(Math.sign(f.a), side, what); assert.equal(f.side, side); assert.ok(Math.abs(f.a) > .95 && Math.abs(f.a) < 1.6, what); assert.ok(Math.abs(low(h, f)) < .012, what); assert.ok(deepest > -.06, what); assert.ok(t > .5 && t < 3.5, what)
    const slid = Math.hypot(f.u, f.f); assert.ok(slid < 1.2 && Math.abs(f.yaw) < .8, what); if (process.env.SHOW) console.log(what)
  }
})
test('it falls faster the nearer it is to the ground, and never jumps', () => {
  const f = new Fall(outline(L, TWO[0].k), 0); f.hit(1, 1, 0, 0); let was = f.a, y = f.y; run(f, 6, () => { assert.ok(Math.abs(f.a - was) < .3 && Math.abs(f.y - y) < .12, `${was} ${f.a}, ${y} ${f.y}`); was = f.a; y = f.y })
})
test('it can be hit where it lies, and be lifted again without leaving the ground', () => {
  const h = outline(L, TWO[1].k), f = new Fall(h, -.13, 0); f.hit(1, 1, 0, 0); run(f, 6); const a = f.a; f.hit(-1, 1, .3, 0); assert.ok(f.live); run(f, 6); assert.ok(f.lying && Math.sign(f.a) === Math.sign(a), `${f.a}`)
  let was = Math.abs(f.a); for (let k = 0; k <= 1.0001; k += .05) { f.lift(k); assert.ok(Math.abs(f.a) <= was + 1e-6 && Math.abs(low(h, f)) < 1e-6, `${k} ${f.a} ${low(h, f)}`); was = Math.abs(f.a) } assert.ok(f.up && Math.abs(f.a) < 1e-9)
  let n = 0; while (!f.home(.02) && n < 500) n++; assert.ok(n < 500); f.hit(-1, 1, 0, 0); assert.equal(f.up, false); run(f, 6); assert.ok(f.a < -.9)
})
test('on a slope it lies on the slope', () => { const flat = new Fall(outline(L, TWO[0].k), 0), hill = new Fall(outline(L, TWO[0].k), 0); hill.floor(0, .2); flat.hit(1, 1, 0, 0); hill.hit(1, 1, 0, 0); run(flat, 6); run(hill, 6); assert.ok(flat.a - hill.a > .1 && flat.a - hill.a < .3, `${flat.a} ${hill.a}`) })
test('a swing within reach always lands on a two-wheeler', () => {
  for (const { s, k } of TWO) { let thin = 0; for (let z = -s.L / 2 + .15; z <= s.L / 2 - .15; z += .1) for (const y of [.6, .8]) { const e = meet(L, k, -1.2, y, z, 1, 0, 0, 1.75), g = graze(L, k, -1.2, y, z, 1, 0, 0, 1.75, .3); if (!e) thin++; assert.ok(e || g, `${s.id} ${y} ${z.toFixed(2)}`) } if (process.env.SHOW) console.log(s.id, 'plain ray misses', thin) }
  assert.equal(graze(L, TWO[0].k, -1.2, .7, 3, 1, 0, 0, 1.75, .3), null)
})
test('a swing at the rider counts, one over the head does not', () => { const c = { x: 0, y: .75, z: .2 }; assert.ok(Math.abs(meetsRider(c, -1, 1.1, .2, 1, 0, 0, 1.75) - .76) < .01); assert.equal(meetsRider(c, -1, 1.8, .2, 1, 0, 0, 1.75), -1); assert.equal(meetsRider(c, -1, 1.1, 1.2, 1, 0, 0, 1.75), -1); assert.equal(meetsRider(c, 1, 1.1, .2, 1, 0, 0, 1.75), -1) })
test('a two-wheeler bends further than a car; torn parts, scrapes and fire are remembered and mended', () => {
  const h = new Harm(), s = { t: 1, x: -.2, y: .8, z: 0, dx: 1, dy: 0, dz: 0, kind: KIND.PAINT }, [a] = h.take('car', 0), [b] = h.take('two', 0), deep = (r: number) => Math.hypot(...h.data.subarray(r * BLOWS * 8 + 4, r * BLOWS * 8 + 7)); h.add(a, s, 1); h.add(b, s, 1, true); assert.ok(deep(b) > deep(a) * 1.2, `${deep(a)} ${deep(b)}`)
  h.tear(b, TORN.ML); h.tear(b, TORN.PLATE); h.scrape(b, -1); assert.equal(h.torn(b), TORN.ML | TORN.PLATE); assert.equal(h.torn(a), 0); h.clear(b); assert.equal(h.torn(b), 0); h.clear(a); assert.ok(h.data.every(v => v === 0))
})
test('a burnt-out car is dented all round, has no lamps and no panes, and keeps its row before others', () => {
  const h = new Harm(), car = L.shapes.findIndex(s => /hatch/.test(s.id)), [r] = h.take('wreck', 0); char(h, r, L, car); assert.ok(h.burnt(r) && h.count(r) >= 6, `${h.count(r)}`); assert.ok(h.dark(r, .6, .7, -1.8)); const pane = { t: 1, x: -.8, y: 1.3, z: 0, dx: 1, dy: 0, dz: 0, kind: KIND.GLASS }; assert.equal(h.add(r, pane, 2), false)
  for (let i = 1; i < HURT * 2; i++) h.take('c' + i, i); assert.equal(h.rowOf('wreck'), r); const [, lost] = new Harm().take('x', 0); assert.equal(lost, null)
  const n = new Harm(); for (let i = 1; i < HURT; i++) n.take(i, i); const [, gone] = n.take('new', 99, w => (w as number) < 5); assert.equal(gone, 5)
})
test('a car that blows up hops about a metre, comes down within a second or so and stands level again', () => {
  for (const [up, lo, hi] of [[4.6, .9, 1.25], [2.7, .25, .5]]) { const q = new Hop(2, .85); let top = 0, air = 0, worst = 0; q.burst(up, .2, -.35, .2); const t = run(q, 8, () => { top = Math.max(top, q.y); if (q.y > .1) air += 1 / 60; worst = Math.min(worst, q.y) }), what = `top ${top.toFixed(2)} air ${air.toFixed(2)} t ${t.toFixed(2)} worst ${worst.toFixed(2)} y ${q.y.toFixed(3)} roll ${q.roll.toFixed(3)}`; if (process.env.SHOW) console.log(what); assert.ok(top > lo && top < hi, what); assert.ok(air < 1.3, what); assert.ok(!q.live && Math.abs(q.y) < .01 && Math.abs(q.roll) < .02 && Math.abs(q.pitch) < .02, what); assert.ok(worst > -.25, what) }
})
test('in a row it leans on the next one that stands, and lies on one that has fallen', () => {
  for (const { s, k } of TWO) { const h = outline(L, k), free = new Fall(h, -.13), wall = new Fall(h, -.13), pile = new Fall(h, -.13); wall.next = { at: .53, up: Infinity }; pile.next = { at: .65, up: .3 }; for (const f of [free, wall, pile]) { f.hit(-1, 1, 0, 0); run(f, 6) }
    const what = `${s.id} free ${free.a.toFixed(2)} wall ${wall.a.toFixed(2)} pile ${pile.a.toFixed(2)}`; if (process.env.SHOW) console.log(what); assert.ok(!wall.live && wall.touch && wall.a > -.9 && wall.a < .01, what); assert.ok(!pile.live && pile.a > free.a + .05 && pile.a < -.6, what); let far = 0; for (let q = 0; q < h.length; q += 2) far = Math.max(far, -(wall.u + h[q] * Math.cos(wall.a) + h[q + 1] * Math.sin(wall.a))); assert.ok(far < .64, `${what} reaches ${far.toFixed(2)}`) }
})
