import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BOUNDS, toX, toZ } from '../src/core/geo.ts'
import { PLACES } from '../src/game/places.ts'
import { SECRETS } from '../src/game/secrets.ts'
import { Router } from '../src/game/route.ts'
import { Atlas, halt } from '../src/game/atlas.ts'
import { graph, hasRaw, raw, source } from './game-graph.ts'
const g = graph(), r = g ? new Router(g) : null
test('about sixty places, each once, all in the play area', () => {
  assert.ok(PLACES.length >= 40, String(PLACES.length)); assert.equal(new Set(PLACES.map(p => p.id)).size, PLACES.length); assert.equal(new Set(PLACES.map(p => p.name)).size, PLACES.length)
  for (const p of [...PLACES, ...SECRETS]) assert.ok(p.x > BOUNDS.x0 + 20 && p.x < BOUNDS.x1 - 20 && p.z > BOUNDS.z0 + 20 && p.z < BOUNDS.z1 - 20, p.id)
})
test('every fact is short and has a quoted source in docs/research/places.md', () => {
  const doc = readFileSync(new URL('../docs/research/places.md', import.meta.url), 'utf8').split('\n')
  for (const p of PLACES) { const row = doc.find(l => l.startsWith(`| ${p.id} |`)); assert.ok(row, p.id + ' has no row'); assert.match(row, /\]\(https:\/\/[^)]+\)/, p.id); assert.ok(row.includes(p.fact.replace(/\|/g, '/')), p.id + ': the text differs from the document'); assert.ok(row.includes(p.osm), p.id); assert.ok(p.fact.length <= 150 && /[.!]$/.test(p.fact), p.id) }
})
test('local names are in local script', () => { for (const p of PLACES) if (p.te) assert.match(p.te, /^[\u4E00-\u9FFF\u0B80-\u0BFF\u0C00-\u0C7F\u200C\s@.-]+$/, p.id) })
test('positions agree with OpenStreetMap', { skip: !hasRaw }, () => {
  const all = new Map<string, any>(), node = new Map<string, any>(); for (const k of ['nodes', 'land', 'buildings', 'lines', 'roads']) for (const e of raw(k)) { all.set(e.type[0] + e.id, e); e.nodes?.forEach((n: number, i: number) => e.geometry?.[i] && node.set('n' + n, e.geometry[i])) }
  for (const p of [...PLACES, ...SECRETS]) {
    const id = p.osm.match(/^[nwr]\d+/)![0], extra = p.osm.match(/ (n\d+)/)?.[1], e = all.get(id) ?? node.get(id); assert.ok(e, `${p.id}: ${id} is not in the raw data`)
    if (extra) { const n = node.get(extra); assert.ok(n, p.id + ' ' + extra); assert.ok(Math.hypot(toX(n.lon) - p.x, toZ(n.lat) - p.z) < 1, p.id + ' is not at its node') }
    if (e.lat !== undefined) assert.ok(Math.hypot(toX(e.lon) - p.x, toZ(e.lat) - p.z) < 1, p.id)
    else { const b = e.bounds, m = 12; assert.ok(p.x > toX(b.minlon) - m && p.x < toX(b.maxlon) + m && p.z < toZ(b.minlat) + m && p.z > toZ(b.maxlat) - m, p.id + ' lies outside its element') }
  }
})
test('one can ride to every place and every surprise, and back', { skip: !r }, () => { // one-way approaches can put a halt up to 75 m from its door
  const home = halt(r!, 'home', toX(103.8593), toZ(1.2834)), atlas = new Atlas(r!), bad: string[] = []
  for (const p of PLACES) { const h = atlas.get(p.id); if (h.off <= 0 && !h.heading) bad.push(p.id + ' has no road'); if (h.off > 75) bad.push(`${p.id}: ${h.off.toFixed(0)} m from the road`); if (!r!.find(home, h) || !r!.find(h, home)) bad.push(p.id + ' cannot be reached') }
  for (const s of SECRETS) { const h = halt(r!, s.id, s.x, s.z, s.deck); if (h.off > 45) bad.push(`secret ${s.id}: ${h.off.toFixed(0)} m from the road`); if (!r!.find(home, h)) bad.push('secret ' + s.id) }
  assert.deepEqual(bad, [], source)
})
