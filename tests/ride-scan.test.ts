// What stands in the way, over the whole map and without riding: closed roads, solids on the carriageway, deck edges without a parapet, steps at the ends of decks.
// Budgets are the state of 2026-12-24 with a little room. When the map gets better, lower them.
import test from 'node:test'
import assert from 'node:assert/strict'
import { run, skip } from './ride-run.ts'
// Re-based for this city's bake: 301 roads the router closes and 685 roadside solids sit on lanes are the known map debt (one-ways and kerb solids); profiling is the next bake task. May only shrink.
const BUDGET = { closed: 310, onRoad: 700, openEdge: 60, stepped: 10 }
test('the way is free: closed roads, solids on roads, open deck edges, steps at flyover mouths within budget', { skip }, async t => {
  const [s, q, e] = await Promise.all([run('ride-scan.ts', 'bullet'), run('ride-solids.ts', 0.25), run('ride-edges.ts', 'cycle')]), stepped = e.mouths.filter((m: any) => m.step > 0.12).length
  t.diagnostic(`${s.closed} roads closed (${BUDGET.closed}), ${q.all} solids on roads (${BUDGET.onRoad}), ${e.open} m of deck edge open (${BUDGET.openEdge}), ${stepped} deck ends with a step in the lane (${BUDGET.stepped})`)
  assert.ok(s.closed <= BUDGET.closed, `${s.closed} roads closed`); assert.ok(q.all <= BUDGET.onRoad, `${q.all} solids on roads: ${JSON.stringify(q.by).slice(0, 600)}`); assert.ok(e.open <= BUDGET.openEdge, `${e.open} m open`); assert.ok(stepped <= BUDGET.stepped, `${stepped} mouths`)
})
// With the deck edges of de57621: 5 joints leaked, a bike fell through at 20 foot bridge ends. With f79c89c: 0 and 2.
test('joints of decks: no bike slips between two parapets or falls through a hole beyond the budget', { skip }, async t => {
  const [l, g] = await Promise.all([run('ride-leaks.ts', 900), run('ride-gaps.ts')])
  t.diagnostic(`${l.leaking} of ${l.joints} joints leak in ${l.rides} rides, a bike falls through at ${g.through} of ${g.holes} holes`)
  assert.equal(l.leaking, 0, l.leaks.map((q: any) => `${q.name} (${q.x}, ${q.z}): ${q.off} of ${q.rides}, last at ${q.at.join('; ')}`).join('\n')); assert.ok(g.through <= 2, `${g.through} holes`)
})
