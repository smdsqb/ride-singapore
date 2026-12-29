// A plain building gives way to a landmark that stands there, and never leaves a hole (src/build/claims.ts).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesher } from '../src/core/mesh.ts'
import { askLandmarks, leftOut, SETTLED } from '../src/build/claims.ts'

const rec = (id: string, x: number, lm?: string, h = 30) => ({ id, y: 0, h, ...(lm ? { lm: lm as any } : {}), p: [[x - 20, -15], [x + 20, -15], [x + 20, 15], [x - 20, 15]] as [number, number][] })
const block = (x: number, h = 30, w = 40) => (m: Mesher) => { m.look({ col: 0x808080 }).box(x, 0, 0, w, h, 30) }
interface Folder { far?: (m: Mesher) => void; ids?: string[]; index?: () => Promise<any>; file?: () => Promise<any> }
/** What goes when these landmark folders exist beside these buildings. */
const run = async (recs: ReturnType<typeof rec>[], dirs: Record<string, Folder>, q = '') => {
  const files: any = {}, models: any = {}, asked: string[] = [], said: string[] = []
  for (const [id, d] of Object.entries(dirs)) { if (d.ids || d.file) files[`../landmarks/${id}/ids.ts`] = d.file ?? (async () => ({ ids: d.ids })); if (d.far || d.index) models[`../landmarks/${id}/index.ts`] = d.index ?? (async () => ({ default: { id, at: [0, 0], far: (m: Mesher) => { asked.push(id); d.far!(m) } } })) }
  const list = await askLandmarks([...new Set(recs.flatMap(r => r.lm ? [r.lm as string] : []))], files, models, new URLSearchParams(q), l => { const m = new Mesher(); l.far(m, null as any, 0); return { built: m.out(), x: 0, y: 0, z: 0 } }, (...a) => said.push(a.join(' ')))
  const o = leftOut(recs, list); return { gone: [...o.gone].sort().join(' '), note: o.note.length, asked: asked.join(' '), said }
}
const R = [rec('w1', 0, 'skyview'), rec('w2', 100, 'skyview'), rec('w3', 200), rec('w3.b', 300), rec('w33', 400)]
test('a new landmark takes over exactly what it covers', async () => {
  assert.equal((await run(R, { skyview: { far: m => { block(0)(m); block(100)(m) } } })).gone, 'w1 w2')
  const half = await run(R, { skyview: { far: block(0) } }); assert.equal(half.gone, 'w1'); assert.equal(half.note, 1) // the second tower is not built yet: it stays, and says so
})
test('buildings without `lm` go when a landmark names them, with their parts', async () => {
  assert.equal((await run(R, { orion: { ids: ['w3'], far: m => { block(200)(m); block(300)(m) } } })).gone, 'w3 w3.b')
  assert.equal((await run(R, { orion: { ids: ['w3'], far: block(200) } })).gone, 'w3'); assert.equal((await run(R, { orion: { far: block(200) } })).gone, '') // nobody names it
  assert.equal((await run(R, { skyview: { ids: ['w33', 'w999'], far: m => { block(100)(m); block(400)(m) } } })).gone, 'w2 w33') // both ways at once, and a mistyped id
})
test('no hole: missing, broken, empty, half-built, low, shifted or switched off', async () => {
  assert.equal((await run(R, {})).gone, ''); assert.equal((await run(R, { skyview: { ids: ['w3'] } })).gone, '') // no folder; a folder without index.ts
  const bad: Folder[] = [{ index: async () => { throw new Error('syntax') } }, { index: async () => ({}) }, { far: () => { throw new Error('broken') } }, { far: () => { /* nothing yet */ } }, { far: block(0, 30, 12) }, { far: block(0, 8) }, { far: block(600) }, { far: block(0), file: async () => { throw new Error('syntax') } }]
  for (const d of bad) assert.equal((await run(R, { skyview: d })).gone, '', String(d.far ?? d.index))
  for (const q of ['skip=landmarks', 'only=sky,build', 'lm=ikea']) assert.equal((await run(R, { skyview: { far: block(0) } }, q)).gone, '', q)
})
test('one broken landmark does not disturb another, and only those with buildings are asked', async () => {
  const o = await run(R, { skyview: { far: () => { throw new Error('broken') } }, orion: { ids: ['w3'], far: block(200) }, 'cable-bridge': { far: block(0) } }); assert.equal(o.gone, 'w3'); assert.equal(o.asked, 'skyview orion'); assert.equal(o.said.length, 1); assert.match(o.said[0], /^\[build\] landmark skyview/)
})
test('a landmark finished before goes as a whole, but only while its model stands', async () => {
  const L = [rec('a', 0, 'inorbit', 90), rec('b', 100, 'inorbit'), rec('c', 200, 'inorbit', 6)], n = 'inorbit'; assert(SETTLED.has(n))
  const o = await run(L, { [n]: { far: block(100) } }); assert.equal(o.gone, 'a b c'); assert.equal(o.note, 0)
  for (const d of [{ far: () => { throw new Error('broken') } }, { far: () => { /* nothing */ } }, { far: block(600) }, { index: async () => { throw new Error('syntax') } }] as Folder[]) assert.equal((await run(L, { [n]: d })).gone, '')
})
test('in the real world every finished landmark leaves out all of its buildings, as before 25 December', async t => {
  const { existsSync, readFileSync } = await import('node:fs'), f = new URL('../public/world/buildings/all.json', import.meta.url); if (!existsSync(f)) return t.skip('not baked')
  const { loadWorld } = await import('./ride-world.ts'), { ground, roads, solids } = await loadWorld({ solids: false }), all = JSON.parse(readFileSync(f, 'utf8')) as any[], ctx: any = { ground, roads, solids, env: { hour: 16, night: 0 }, quality: { level: 2, p: {} }, params: new URLSearchParams(), rng: () => ({ next: () => 0.5, range: (a: number, b: number) => (a + b) / 2, int: () => 0, pick: (l: any[]) => l[0], chance: () => false, weighted: () => 0 }) }
  const models = Object.fromEntries([...SETTLED].map(id => [`../landmarks/${id}/index.ts`, () => import(`../src/landmarks/${id}/index.ts`)])), said: string[] = []
  const list = await askLandmarks([...SETTLED], {}, models as any, ctx.params, l => { const [x, z] = l.at, y = ground.base(x, z), m = new Mesher(); l.far(m, ctx, y); return { built: m.out(), x, y, z } }, (...a) => said.push(a.join(' ')))
  const want = all.filter(b => SETTLED.has(b.lm)).map(b => b.id).sort(); assert.deepEqual(said, []); assert.deepEqual([...leftOut(all, list).gone].sort(), want); t.diagnostic(`${want.length} buildings`)
})
