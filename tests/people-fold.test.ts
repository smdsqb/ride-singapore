// The table of poses, stood in columns so that a phone's graphics chip takes it.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fold, placeOf, TALL } from '../src/people/fold.ts'
test('every row, and every place between two rows, reads the same as before, and no side is over 2048', () => {
  for (const rows of [1, 394, TALL, TALL + 1, 4941, 6000]) {
    const anim = new Uint16Array(rows * 256); for (let r = 0; r < rows; r++) for (let t = 0; t < 256; t++) anim[r * 256 + t] = r * 7 + t
    const f = fold(anim, rows); assert.ok(f.w <= 2048 && f.h <= 2048, `${f.w} x ${f.h}`); assert.equal(f.data.length, f.w * f.h * 4)
    const at = (r: number, t: number) => { const [u, v] = placeOf(r, t, rows), x = u * f.w - .5, y = v * f.h - .5, y0 = Math.floor(y + 1e-9), k = y - y0, X = Math.round(x); assert.ok(Math.abs(x - X) < 1e-6, 'middle of a texel'); const g = (q: number) => f.data[(Math.min(f.h - 1, q) * f.w + X) * 4]; return g(y0) * (1 - k) + g(y0 + 1) * k }
    for (const r of [0, .5, 393, 393.25, TALL - 1, TALL - .5, TALL, TALL * 2 - .1, 4321.7, 4940, 5999]) if (r <= rows - 1) for (const t of [0, 1, 37, 63]) { const want = Math.min(rows - 1, r) * 7 + t * 4; assert.ok(Math.abs(at(r, t) - want) < .01, `${rows} rows, row ${r}, texel ${t}: ${at(r, t)} not ${want}`) }
  }
})
