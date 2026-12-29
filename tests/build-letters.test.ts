// The shared lettering: every glyph is made of faces that look forward, keeps between its lines, and is as wide as it says.
import assert from 'node:assert/strict'
import test from 'node:test'
import { letters, textWidth, words, wordsWidth } from '../src/build/letters.ts'
const probe = () => { const o = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, area: 0, back: 0, quads: 0, m: null as any }; o.m = { quad(a: number[], b: number[], c: number[], d: number[]) { o.quads++; const q = [a, b, c, d]; for (const p of q) { assert.ok(p.every(Number.isFinite)); o.x0 = Math.min(o.x0, p[0]); o.x1 = Math.max(o.x1, p[0]); o.y0 = Math.min(o.y0, p[1]); o.y1 = Math.max(o.y1, p[1]) } if (a[2] === b[2] && b[2] === c[2]) { let v = 0; for (let i = 0; i < 4; i++) v += q[i][0] * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * q[i][1]; if (v < -1e-9) o.back++; o.area += v / 2 } return this } }; return o }
test('capitals: faces forward, between the lines', () => { for (const c of 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789') for (const w of [0.1, 0.15, 0.2, 0.25]) { const p = probe(); letters(p.m, c, 0, 0, 0, 1, 0.08, w); assert.equal(p.back, 0, c); assert.ok(p.area > 0.05, c); assert.ok(p.y0 > -0.03 && p.y1 < 1.03, `${c} ${w}: ${p.y0} ${p.y1}`); assert.ok(p.x1 - p.x0 < textWidth(c, 1) + w * 2.4, `${c} ${w}`) } })
test('words: stems reach the lines, back faces only when asked, width as stated', () => {
  for (const c of 'abcdefghijklmnopqrstuvwxyz') for (const w of [0.13, 0.25]) { const p = probe(); words(p.m, c, 0, 0, 0, 1, { w }); assert.equal(p.back, 0, c); assert.ok(p.y0 > -0.32 && p.y1 < 1.05, `${c} ${p.y0} ${p.y1}`) }
  const flat = probe(), solid = probe(), closed = probe(), T = 'Homefurnishing 10-21'; words(flat.m, T, 0, 0, 0, 1); words(solid.m, T, 0, 0, 0, 1, { d: 0.1 }); words(closed.m, T, 0, 0, 0, 1, { d: 0.1, back: true }); assert.ok(flat.quads * 2.4 < solid.quads); assert.equal(solid.back, 0); assert.ok(closed.back > 0)
  assert.ok(Math.abs(flat.x1 - flat.x0 - wordsWidth(T, 1)) < 0.25)
  const mid = probe(); words(mid.m, T, 0, 0, 0, 1, { mid: true }); assert.ok(Math.abs(mid.x0 + mid.x1) < 0.12)
})
