import test from 'node:test'
import assert from 'node:assert/strict'
import { Ground, type Deck } from '../src/core/ground.ts'
import { SURF } from '../src/core/surfaces.ts'
// Flat ground at 0 m. An underpass runs east-west 6 m down, boxed over between x = 100 and 140. A flyover crosses at 7 m.
const make = () => {
  const g = new Ground(), n = 65
  g.setHeights({ x0: 0, z0: 0, nx: n, nz: n, step: 4 }, new Int16Array(n * n))
  const deck = (id: string, kind: string, y: number, z: number): Deck => ({ id, kind, name: id, pts: [[20, y, z], [120, y, z], [220, y, z]], w: 8, thick: 1 })
  g.setDecks([deck('under', 'underpass', -6, 100), deck('over', 'flyover', 7, 100)])
  const s = new Uint8Array(1024 * 1024).fill(SURF.asphalt)
  for (let z = 96; z < 104; z += 0.25) for (let x = 20; x < 220; x += 0.25) if (x < 100 || x >= 140) s[z * 4 * 1024 + x * 4] = SURF.hole
  for (let z = 200; z < 204; z += 0.25) for (let x = 0; x < 250; x += 0.25) s[z * 4 * 1024 + x * 4] = SURF.footpath
  g.surf.set('0_0', s); return g
}
test('a rider on the road above a covered underpass stays on the road', () => { const h = make().at(120, 100, 0); assert.equal(h.y, 0); assert.equal(h.deck, -1) })
test('a rider inside the box stays inside it', () => { const h = make().at(120, 100, -6); assert.equal(h.y, -6); assert.equal(h.deck, 0) })
test('the open trench has no ground, whichever way one comes', () => { const g = make(); assert.equal(g.at(60, 100, -6).y, -6); assert.equal(g.at(60, 100, 0).y, -6) })
test('the flyover is reached only from its own height', () => { const g = make(); assert.equal(g.at(120, 100, 7).y, 7); assert.equal(g.at(120, 100, 3).y, 0); assert.equal(g.at(120, 100).y, 7) })
test('kerbs raise the ground', () => assert.ok(Math.abs(make().at(50, 202, 0).y - 0.17) < 1e-6))
test('a wheel sunk below everything comes back to the lowest surface, never to nothing', () => { const g = make(); assert.equal(g.at(50, 50, -5).y, 0); assert.equal(g.at(60, 100, -30).y, -6); assert.equal(g.at(120, 100, -30).y, -6) })
// The best of twenty rounds: a busy machine slows some rounds, never all of them.
test('cost: a million lookups', t => {
  const g = make(); let k = 0, best = 1e9
  for (let r = 0; r < 20; r++) { const s = performance.now(); for (let i = 0; i < 5e4; i++) k += g.at(20 + i % 200, 90 + i % 20, 0).y; best = Math.min(best, performance.now() - s) }
  const ns = best / 5e4 * 1e6; assert.ok(Number.isFinite(k)); t.diagnostic(`${ns.toFixed(0)} ns a lookup`); assert.ok(ns < 1500)
})
test('a sloping deck with long segments and bends has no step and no hole, right out to its edges', () => {
  const g = new Ground(), n = 65; g.setHeights({ x0: 0, z0: 0, nx: n, nz: n, step: 8 }, new Int16Array(n * n))
  const pts: [number, number, number][] = [[20, 10, 250], [140, 17.2, 250], [255, 10.3, 285], [340, 4, 370]], w = 10
  g.setDecks([{ id: 'd', kind: 'flyover', name: 'd', pts, w, thick: 1 }])
  for (const off of [-4.9, -2, 0, 2, 4.9]) { // ride parallel to the middle line; the corners of the offset line lie on the dividing lines
    const line = pts.map((p, i) => { const u = (a: number[], b: number[]) => { const x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z); return [x / l, z / l] }, a = u(pts[Math.max(0, i - 1)], pts[Math.max(1, i)]), b = u(pts[Math.min(pts.length - 2, i)], pts[Math.min(pts.length - 1, i + 1)]), mx = a[0] + b[0], mz = a[1] + b[1], c = (mx * a[0] + mz * a[1]); return [p[0] - mz / c * off, p[2] + mx / c * off] })
    let last = NaN
    for (let i = 0; i + 1 < line.length; i++) { const L = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); for (let s = 0; s < L; s += 0.05) { const f = s / L, h = g.at(line[i][0] + (line[i + 1][0] - line[i][0]) * f, line[i][1] + (line[i + 1][1] - line[i][1]) * f); assert.equal(h.deck, 0, `hole at ${i} + ${s.toFixed(2)} m, ${off} m off the middle`); if (last === last) assert.ok(Math.abs(h.y - last) < 0.008, `step of ${(h.y - last).toFixed(3)} m at ${i} + ${s.toFixed(2)} m, ${off} m off`); last = h.y } }
  }
})
