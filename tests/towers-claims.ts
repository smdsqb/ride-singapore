// Which towers does a landmark take over?  node tests/towers-claims.ts [id ...]     two seconds, no browser, no slot
// The game does the same sum at every start (src/towers/claims.ts): src/landmarks/<id>/ids.ts names buildings, and a tower goes only if the landmark covers its plan.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { Mesher } from '../src/core/mesh.ts'
import { loadWorld } from './ride-world.ts'
import { claims, covered, handOver, names, tops, type Claim } from '../src/towers/claims.ts'

const dir = new URL('../src/landmarks/', import.meta.url), only = process.argv.slice(2), towers = JSON.parse(readFileSync(new URL('../public/world/towers.json', import.meta.url), 'utf8')).towers as any[], all = JSON.parse(readFileSync(new URL('../public/world/buildings/all.json', import.meta.url), 'utf8')) as any[]
const { ground, roads, solids } = await loadWorld({ solids: false }), rng = (s: number) => { let a = s || 1; const n = () => (a = Math.imul(a, 48271) >>> 0) / 4294967296; return { next: n, range: (x: number, y: number) => x + (y - x) * n(), int: (k: number) => Math.floor(n() * k), pick: (l: any[]) => l[Math.floor(n() * l.length)], chance: (p: number) => n() < p, weighted: () => 0 } }
const ctx: any = { ground, roads, solids, env: { hour: 16, night: 0 }, quality: { level: 2, p: {} }, params: new URLSearchParams(), rng }
for (const id of only) if (!existsSync(new URL(`${id}/ids.ts`, dir))) console.log(`${id}: no src/landmarks/${id}/ids.ts, it takes over nothing`)
const mine = readdirSync(dir).filter(id => existsSync(new URL(`${id}/ids.ts`, dir)) && (!only.length || only.includes(id))), files = (f: string) => Object.fromEntries(mine.filter(id => existsSync(new URL(`${id}/${f}`, dir))).map(id => [`../landmarks/${id}/${f}`, () => import(new URL(`${id}/${f}`, dir).href)]))
const at = (l: any) => ({ x: l.at[0], z: l.at[1], y: ground.base(l.at[0], l.at[1]) }), list = await claims(files('ids.ts'), files('index.ts') as any, ctx.params, l => { const m = new Mesher(), p = at(l); l.far(m, ctx, p.y); return { built: m.out(), ...p } }, (...a) => console.log(...a)), { gone, note } = handOver(towers, list)
for (const c of list) {
  // The full model as well: whatever far() covers must not be empty when the rider comes nearer.
  const mod = await import(new URL(`${c.folder}/index.ts`, dir).href), full: Claim = { ...c, tops: tops((mod.each ?? [mod.default]).map((l: any) => { const m = new Mesher(), p = at(l); for (const f of [l.near.bind(l), ...l.parts ?? []]) f(m, ctx, p.y); return { built: m.out(), ...p } })) }
  console.log(c.folder); for (const t of towers) if (names(c, t.id)) { const n = covered(full, t); console.log(`  ${t.id} ${t.name ?? ''}: far() covers ${Math.round(covered(c, t) * 100)} %, near() ${Math.round(n * 100)} %: ${gone.includes(t.id) ? 'taken over' : 'the tower stays'}${gone.includes(t.id) && n < 0.6 ? ', but there is a HOLE from near by' : ''}`) }
  for (const i of c.ids) if (!towers.some(t => t.id === i || t.id.startsWith(i + '.'))) { const b = all.find(b => b.id === i); console.log(`  ${i}: ${b ? b.lm ? `already left out for landmark ${b.lm}` : 'a plain building, not a tower: it goes with the next bake, by docs/research/landmarks/' + c.folder + '.json' : 'no such building'}`) }
}
for (const n of note) console.log(n)
console.log(`${gone.length} of ${towers.length} towers taken over`)
