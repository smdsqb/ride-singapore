// Collision walls of Cyber Towers stay on its own plot: on 2026-12-24 a cosine near zero sent two of them 13 km across the map.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadWorld, tags, TAG0 } from './ride-world.ts'

// 200 m: the landmark also builds the square north of the tower, 146 to 161 m from the drum.
test('no Cyber Towers solid leaves the plot', async () => {
  const { solids: S } = await loadWorld(), d = S.data, own = TAG0 + tags.indexOf('landmark cyber-towers'), at = [-200, -1381.3]
  let n = 0; const bad: string[] = []
  for (let o = 0; o + 9 < d.length; o += 10) { if (d[o + 8] !== own) continue
    n++; const [x0, z0, x1, z1] = d.slice(o + 1, o + 5), wall = d[o] !== 1, far = Math.max(Math.hypot(x0 - at[0], z0 - at[1]), wall ? Math.hypot(x1 - at[0], z1 - at[1]) : 0)
    if (!(far < 200)) bad.push(`${far.toFixed(0)} m from the drum: ${[...d.slice(o, o + 8)].map(v => v.toFixed(1)).join(' ')}`) }
  assert.ok(n > 50, `only ${n} solids found`); assert.deepEqual(bad, [])
})
