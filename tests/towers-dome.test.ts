// The dome's deck must look outwards, and the squares that leaves come in must add up to all leaves.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Mesher } from '../src/core/mesh.ts'
import { BASE, build, CLOSE, NEAR, plan, walls } from '../src/towers/kit.ts'
import { Leaves } from '../src/towers/green.ts'
import { gatesOf } from '../src/towers/site.ts'
import { clean, ring } from '../src/towers/poly.ts'
import type { Tower } from '../src/towers/recipe.ts'
const list = (JSON.parse(readFileSync(new URL('../public/world/towers.json', import.meta.url), 'utf8')).towers as Tower[]), gy = () => 9
const t = list.find(t => t.r.dome), skip = t ? false : 'towers.json has no dome'

test('retaining wall of the dome faces outwards', { skip }, () => {
  const p = plan(t!, gy), m = new Mesher(), d = t!.r.dome!; build(m, p, BASE, gy)
  const B = m.b[0]; let out = 0, inw = 0
  for (let i = 0; i < B.ni; i += 3) { // big upright triangles that reach below the deck: only the retaining wall has those
    const q = [0, 1, 2].map(j => { const o = B.idx[i + j] * 3; return [B.pos[o], B.pos[o + 1], B.pos[o + 2]] }); if (Math.min(q[0][1], q[1][1], q[2][1]) > d.y - 1) continue
    const u = q[1].map((v, j) => v - q[0][j]), w = q[2].map((v, j) => v - q[0][j]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], x = (q[0][0] + q[1][0] + q[2][0]) / 3, z = (q[0][2] + q[1][2] + q[2][2]) / 3
    const l = Math.hypot(n[0], n[2]); if (l < 0.5) continue; const e = [x + n[0] / l * 0.4, z + n[2] / l * 0.4]; let r = false; for (let a = 0, b = d.deck.length - 1; a < d.deck.length; b = a++) { const A = d.deck[a], C = d.deck[b]; if (A[1] > e[1] !== C[1] > e[1] && e[0] < (C[0] - A[0]) * (e[1] - A[1]) / (C[1] - A[1]) + A[0]) r = !r }
    if (r) inw++; else out++
  }
  assert.ok(out >= d.deck.length, `only ${out} wall triangles found`); assert.equal(inw, 0)
  assert.equal(walls(p, gy).length % 6, 0)
})
test('squares add up to all leaves, and the closest level itself has none', { skip }, () => {
  const p = plan(t!, gy), of = (sq: [number, number, number, number]) => { const m = new Leaves(sq); build(m, p, CLOSE, gy); return m.tris }, E = 40, all = of([-1e9, -1e9, 1e9, 1e9]); let sum = 0
  for (let x = 480; x < 680; x += E) for (let z = 520; z < 760; z += E) sum += of([x, z, x + E, z + E])
  assert.ok(all > 10000, `${all} leaves`); assert.equal(sum, all); const m = new Mesher(); build(m, p, CLOSE, gy); assert.ok(m.tris < 5000, `${m.tris} triangles left on the closest level`)
})
test('no tower asks for more than its share up close', () => {
  for (const id of ['r5167100', 'w1413617252', 'w940530591']) { const q = list.find(t => t.id === id); if (!q) continue; const p = plan(q, gy); for (const [lv, max] of [[NEAR, 45000], [CLOSE, 45000]] as const) { const m = new Mesher(); build(m, p, lv, gy); assert.ok(m.tris < max, `${id} level ${lv}: ${m.tris}`) } }
})
test('no two furnished gates stand in each other', () => {
  for (const t of list) { if (!t.site) continue; const q = gatesOf(ring(clean(t.site.ring)), t.site.gates).filter(g => !g.bare); for (let i = 0; i < q.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(q[i].x - q[j].x, q[i].z - q[j].z) > (q[i].w + q[j].w) / 2 + 1.5, `${t.id} gates ${j} and ${i}`) }
})
