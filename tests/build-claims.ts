// Which plain buildings does a landmark take over?  node tests/build-claims.ts [id ...]     a few seconds, no browser, no slot
// The game does the same sum at every start (src/build/claims.ts). Without an id: every landmark, and what changed against "the folder has an index.ts" (the rule until 25 December).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { Mesher } from '../src/core/mesh.ts'
import { loadWorld } from './ride-world.ts'
import { askLandmarks as ask, leftOut, SETTLED } from '../src/build/claims.ts'
import { covered, names, tops } from '../src/towers/claims.ts'
const dir = new URL('../src/landmarks/', import.meta.url), json = (f: string) => JSON.parse(readFileSync(new URL('../public/world/' + f, import.meta.url), 'utf8')), all = json('buildings/all.json') as any[], T = new Set(json('towers.json').towers.map((t: any) => t.id)), only = process.argv.slice(2)
const { ground, roads, solids } = await loadWorld({ solids: false }), rng = (s: number) => { let a = s || 1; const n = () => (a = Math.imul(a, 48271) >>> 0) / 4294967296; return { next: n, range: (x: number, y: number) => x + (y - x) * n(), int: (k: number) => Math.floor(n() * k), pick: (l: any[]) => l[Math.floor(n() * l.length)], chance: (p: number) => n() < p, weighted: () => 0 } }
const ctx: any = { ground, roads, solids, env: { hour: 16, night: 0 }, quality: { level: 2, p: {} }, params: new URLSearchParams(), rng }
const folders = readdirSync(dir).filter(id => existsSync(new URL(`${id}/index.ts`, dir))), files = (f: string) => Object.fromEntries(folders.filter(id => (!only.length || only.includes(id)) && existsSync(new URL(`${id}/${f}`, dir))).map(id => [`../landmarks/${id}/${f}`, () => import(new URL(`${id}/${f}`, dir).href)]))
for (const id of only) if (!folders.includes(id)) console.log(`${id}: no src/landmarks/${id}/index.ts, it takes over nothing`)
const at = (l: any) => ({ x: l.at[0], z: l.at[1], y: ground.base(l.at[0], l.at[1]) }), draw = (l: any) => { const m = new Mesher(), p = at(l); l.far(m, ctx, p.y); return { built: m.out(), ...p } }, sum = () => ask([...new Set(all.flatMap(b => b.lm ? [b.lm] : []))], files('ids.ts') as any, files('index.ts') as any, ctx.params, draw, (...a) => console.log(...a))
await sum(); const t0 = performance.now(), list = await sum(), t1 = performance.now(), { gone, note } = leftOut(all, list), t2 = performance.now()
for (const c of list) {
  const mod = await import(new URL(`${c.folder}/index.ts`, dir).href), full = { ...c, tops: tops((mod.each ?? [mod.default]).map((l: any) => { const m = new Mesher(), p = at(l); for (const f of [l.near.bind(l), ...l.parts ?? []]) f(m, ctx, p.y); return { built: m.out(), ...p } })) }
  console.log(c.folder + (SETTLED.has(c.folder) ? ' (finished: its buildings go together)' : ''))
  for (const b of all) if (b.lm === c.folder || names(c, b.id)) { const n = covered(c, b), k = covered(full, b), g = gone.has(b.id); console.log(`  ${b.id} h ${b.h} ${b.name ?? ''}: far() covers ${Math.round(n * 100)} %, near() ${Math.round(k * 100)} %: ${T.has(b.id) ? 'a tower, see towers-claims.ts' : g ? 'goes' : 'STAYS'}${g && k < 0.6 ? ' (empty or low from near by: a hole, if something stands there)' : ''}`) }
}
for (const n of note) console.log(n)
if (!only.length) {
  const old = new Set(all.filter(b => b.lm && folders.includes(b.lm)).map(b => b.id)), more = [...gone].filter(i => !old.has(i)), less = [...old].filter(i => !gone.has(i))
  console.log(`left out before ${old.size}, now ${gone.size}; newly left out: ${more.join(' ') || 'none'}; back again: ${less.join(' ') || 'none'}`); console.log('list now:', [...gone].sort().join(' '))
}
console.log(`cost at the start: ${Math.round(t1 - t0)} ms on the page, ${(t2 - t1).toFixed(1)} ms in each worker`)
