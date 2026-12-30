// A landmark takes a tower over at once, and never leaves a hole (src/towers/claims.ts).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Mesher } from '../src/core/mesh.ts'
import { claims, handOver } from '../src/towers/claims.ts'

const tower = (id: string, x: number, h = 60) => ({ id, y: 10, h, p: [[x - 20, -15], [x + 20, -15], [x + 20, 15], [x - 20, 15]] as [number, number][] }), towers = [tower('w1', 0), tower('w1.b', 100), tower('w2', 200), tower('w12', 300)]
const house = (x: number, w = 40, h = 60) => (m: Mesher) => { m.look({ col: 0x808080 }).box(x, 0, 0, w, h, 30) }
/** What stays if a folder says `ids` and draws `far`. */
const left = async (ids: string[], far: ((m: Mesher) => void) | null, q = '', more: { ids?: () => Promise<any>; index?: () => Promise<any> } = {}) => {
  const said: string[] = [], l = { id: 'x', at: [0, 0], far } as any
  const c = await claims({ '../landmarks/x/ids.ts': more.ids ?? (async () => ({ ids })) }, far || more.index ? { '../landmarks/x/index.ts': more.index ?? (async () => ({ default: l })) } : {}, new URLSearchParams(q), l => { const m = new Mesher(); l.far(m, null as any, 10); return { built: m.out(), x: 0, y: 10, z: 0 } }, (...a) => said.push(a.join(' '))), o = handOver(towers, c)
  return { stay: o.stay.map(t => t.id).join(' '), said: [...said, ...o.note].length }
}
const ALL = 'w1 w1.b w2 w12'
test('a landmark that stands there takes over its towers and no other', async () => {
  assert.deepEqual(await left(['w1'], house(0)), { stay: 'w1.b w2 w12', said: 1 }) // the part w1.b is not covered, so it stays and says so
  assert.deepEqual(await left(['w1'], m => { house(0)(m); house(100)(m) }), { stay: 'w2 w12', said: 0 }); assert.deepEqual(await left(['w2'], house(200)), { stay: 'w1 w1.b w12', said: 0 })
})
test('no hole: everything stays when the landmark is broken, half-built, missing or somewhere else', async () => {
  for (const far of [() => { throw new Error('broken') }, () => { /* draws nothing */ }, house(0, 12), house(0, 40, 20), house(500)]) assert.deepEqual(await left(['w1'], far), { stay: ALL, said: far.length || String(far).includes('nothing') ? 2 : 1 })
  assert.equal((await left(['w1'], null)).stay, ALL); assert.equal((await left(['w1'], house(0), '', { index: async () => { throw new Error('syntax') } })).stay, ALL); assert.equal((await left(['w1'], house(0), '', { index: async () => ({}) })).stay, ALL)
  assert.equal((await left(['w1'], house(0), '', { ids: async () => { throw new Error('syntax') } })).stay, ALL); assert.equal((await left(['w1'], m => { m.look({ col: 0 }).quad([NaN, 0, 0], [1, NaN, 0], [NaN, 1, 0], [0, 1, NaN]) })).stay, ALL)
})
test('no hole: the towers stay when landmarks are switched off', async () => {
  for (const q of ['skip=landmarks', 'skip=props,landmarks', 'only=sky,towers', 'lm=ikea']) assert.equal((await left(['w1', 'w2'], m => { house(0)(m); house(100)(m); house(200)(m) }, q)).stay, ALL, q)
  for (const q of ['skip=props', 'only=towers,landmarks', 'lm=ikea,x']) assert.equal((await left(['w2'], house(200), q)).stay, 'w1 w1.b w12', q)
})
test('a landmark as large as the tower is accepted for every real tower, one shifted by its own width for hardly any', { skip: (JSON.parse((await import('node:fs')).readFileSync(new URL('../public/world/towers.json', import.meta.url), 'utf8')).towers.length ? false : 'no landmark towers in this bake yet') }, async t => {
  const { existsSync, readFileSync } = await import('node:fs'), f = new URL('../public/world/towers.json', import.meta.url); if (!existsSync(f)) return t.skip('towers.json is not baked')
  const { loadWorld } = await import('./ride-world.ts'), { ground } = await loadWorld({ solids: false }), { TEX } = await import('../src/core/texindex.ts'), { FAR, build, plan } = await import('../src/towers/kit.ts'), { covered, tops } = await import('../src/towers/claims.ts')
  const gy = (x: number, z: number) => ground.base(x, z), real = JSON.parse(readFileSync(f, 'utf8')).towers as any[], low: string[] = []; let moved = 0
  for (const q of real) { const m = new Mesher(); build(m, plan(q, gy), FAR, gy, TEX as any); const built = m.out(), X = q.p.map((v: number[]) => v[0]), w = Math.max(...X) - Math.min(...X), c = (x: number) => covered({ folder: 'x', ids: [q.id], tops: tops([{ built, x, y: 0, z: 0 }]) }, q); if (c(0) < 0.7 /* 0.6 is needed */) low.push(`${q.id} ${q.name ?? ''} ${Math.round(c(0) * 100)} %`); if (c(w) >= 0.6) moved++ }
  t.diagnostic(`${real.length} towers, below 70 %: ${low.join(', ') || 'none'}; ${moved} accepted although shifted`); assert.deepEqual(low, []); assert.ok(moved < real.length * 0.05, `${moved}`)
})
