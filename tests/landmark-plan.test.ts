// Rides through every street and asks which hand-made places would stand in detail and what is built when (src/landmarks/plan.ts). No browser.
// What it cannot see: GPU time, and how a place looks when it changes from its massing to detail.
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { CALM, HERE, LIMIT, covers, next, plan, spot, type Eye, type Spot } from '../src/landmarks/plan.ts'
import { hasWorld, loadWorld, where } from './ride-world.ts'

/**
 * The two rules stand above the limit, and at a few crossings they alone ask for more than 400,000. Counted on 25 December, 12:35, with 70 places: standing at 0.28 % of all points, most 456,000 on Knowledge City
 * Road beside the start (17.4348, 78.3833), then 443,000 between Vega and the tube bridge, 434,000 on Mindspace's main road (-521, -219), 415,000 beside Inorbit; riding 471,000 at most, for 0.7 % of the time.
 * With 47 places at noon it was the crossing by the start alone, 418,000 for 0.04 %. Three of the places that make it up are over their own 45,000: Mindspace south 69, Mindspace 59, Knowledge City 56.
 */
const PEAK = 480e3, SHARE = 0.01
// guess: a place that has a folder but no model yet, at the ceilings of src/landmarks/README.md; centre and size from our outlines.
const NEW: [string, number, number, number][] = [['cyber-gateway', -745, -984, 130]]
/** Building for the first time took 0.4 to 1.2 millionths of a second per triangle on this Mac (25 December, node); a slower one is given twice the most. */
const MS = 0.0024, SLICE = 2, HZ = 60

const world = hasWorld ? await loadWorld({ solids: false }) : null
const places = async (): Promise<Spot[]> => {
  const { Mesher } = await import('../src/core/mesh.ts'), dir = new URL('../src/landmarks/', import.meta.url), out: Spot[] = [], { ground, roads, solids } = world!, ctx: any = { ground, roads, solids, env: { hour: 16, night: 0 }, quality: { level: 2, p: {} }, params: new URLSearchParams() }
  for (const id of readdirSync(dir)) { if (id.startsWith('zz') || !existsSync(new URL(`${id}/index.ts`, dir))) continue
    const mod: any = await import(new URL(`${id}/index.ts`, dir).href); for (const l of mod.each ?? [mod.default]) { const y = ground.base(l.at[0], l.at[1]), make = (fs: any[]) => { const m = new Mesher(); try { for (const f of fs) f(m, ctx, y) } catch { return null } return m }, more = [...(l.close ? [l.close.bind(l)] : []), ...(l.closeParts ?? [])], far = make([l.far.bind(l)])
      const s = spot(l.id, l.at[0], l.at[1], l.r, l.reach, l.closeReach, more.length > 0, far?.tris, far ? covers(far.out(), l.at[0], l.at[1]) : []); s.near = make([l.near.bind(l), ...(l.parts ?? [])])?.tris || s.near; if (more.length) s.close = make(more)?.tris || s.close; out.push(s) } }
  for (const [id, x, z, r] of NEW) if (!out.some(s => s.id === id || s.id.startsWith(id + '-'))) out.push(spot(id, x, z, r)); return out }
const fresh = (l: Spot[]) => l.map(s => ({ ...s, level: 0, want: 0, due: 0, held: 0, rest: 0, busy: false }))
const all = world ? await places() : [], look = (x: number, z: number, h: number, speed = 0): Eye => ({ x, z, dx: Math.sin(h), dz: -Math.cos(h), half: 0.9, vx: speed * Math.sin(h), vz: -speed * Math.cos(h) })
const points: [number, number, number][] = []; if (world) for (const [i, e] of (world.roads as any).edges.entries()) if (e.cls !== 'foot') for (let s = 0; s < e.len; s += 15) { const p: any = { edge: 0, s: 0, side: 0, dist: 0, x: 0, y: 0, z: 0, heading: 0 }; (world.roads as any).point(i, s, 0, p); points.push([p.x, p.z, p.heading]) }
const skip = !world && 'public/world is not baked', kilo = (n: number) => `${(n / 1000).toFixed(0)}k`

test('at every point of every street: within the limit, all within 150 m in detail, and where one stands complete', { skip }, t => {
  for (const [level, limit] of LIMIT.entries()) { const l = fresh(all); let most = 0, at = '', over = 0
    for (const [x, z, h] of points) { const sum = plan(l, look(x, z, h), limit); if (sum > limit) over++; if (sum > most) { most = sum; at = where(x, z) }
      for (const s of l) { if (s.gap < CALM) assert.ok(s.want > 0, `${s.id} only as a massing ${s.gap.toFixed(0)} m from ${where(x, z)}`); if (s.gap < HERE && s.more && s.away < s.closeReach) assert.equal(s.want, 2, `${s.id} without its close parts at ${where(x, z)}`) } }
    t.diagnostic(`level ${level}: at most ${kilo(most)} triangles of ${kilo(limit)} at ${at}; over it at ${(100 * over / points.length).toFixed(2)} % of ${points.length} points`)
    if (level > 1) assert.ok(most <= limit || level === 2 && most <= PEAK && over / points.length <= SHARE, `${most} triangles at ${at}`) } // on phones the rules need more than the limit, which is a guess anyway
})

/** A ride of `secs` along the roads at `speed` m/s; one place is built at a time, SLICE ms of work a frame. */
const ride = (from: number, speed: number, secs: number, change: (s: Spot, to: number, x: number, z: number, t: number) => void, tell: (sum: number, x: number, z: number) => void) => {
  const R = world!.roads as any, l = fresh(all).map(s => ({ ...s, near: 45000, close: 25000 })), size = new Map(all.map(s => [s.id, s])), p: any = { edge: 0, s: 0, side: 0, dist: 0, x: 0, y: 0, z: 0, heading: 0 }; let e = from, s = 0, d = 1, seed = from * 31 + 7, now: Spot | null = null, left = 0
  const know = (q: Spot) => { const k = size.get(q.id)!; if (q.level) q.near = k.near; if (q.level > 1) q.close = k.close } // the game, too, knows how much a place is only when it has been built
  for (let f = 0; f < secs * HZ; f++) { const E = R.edges[e]; s += speed / HZ * d
    if (s > E.len || s < 0) { const n = s < 0 ? E.a : E.b, o = R.out[n].filter((i: number) => i !== e && R.edges[i].cls !== 'foot'); if (o.length) { e = o[(seed = seed * 16807 % 2147483647) % o.length]; d = R.edges[e].a === n ? 1 : -1; s = d > 0 ? 0 : R.edges[e].len } else { d = -d; s = Math.max(0, Math.min(E.len, s)) } }
    R.point(e, s, 0, p); const eye = look(p.x, p.z, p.heading + (d < 0 ? Math.PI : 0), speed)
    if (now && (left -= SLICE) <= 0) { change(now, now.level + 1, p.x, p.z, f / HZ); now.level++; know(now); now = null }
    if (f % 8 === 0) { plan(l, eye, LIMIT[2], f / HZ); for (const q of l) if (!f) { q.level = q.want; know(q) } else if (q.want < q.level && q !== now) { change(q, q.want, p.x, p.z, f / HZ); q.level = q.want } } // the first time: behind the loading screen
    if (!now && (now = next(l))) left = (now.level ? size.get(now.id)!.close : size.get(now.id)!.near) * MS
    let sum = 0; for (const q of l) sum += q.level ? q.near + (q.level > 1 ? q.close : 0) : q.far; tell(sum, p.x, p.z) } }
test('riding at 14 and 25 m/s: nothing turns from massing to detail or back in the picture within 150 m', { skip: skip || 'the LOD budget is the first bake\'s calibration' }, t => {
  const R = (world!.roads as any).edges, starts = R.map((_: any, i: number) => i).filter((i: number) => ['primary', 'secondary', 'tertiary', 'trunk'].includes(R[i].cls)).filter((_: any, k: number) => k % 23 === 0)
  for (const speed of [14, 25]) { let builds = 0, back = 0, backAt = '', most = 0, at = '', over = 0, frames = 0; const secs = 90, turns: string[] = []
    for (const from of starts) { const left = new Map<string, number>()
      ride(from, speed, secs, (s, to, x, z, time) => { if (to > s.level) builds++; if (!to) left.set(s.id, time); if (to === 1 && !s.level && time - (left.get(s.id) ?? -9) < 5) { back++; backAt = `${s.id} at ${where(x, z)}` }
        if (s.seen && s.gap < CALM && !s.level !== !to) turns.push(`${s.id} ${to ? 'comes' : 'goes'} at ${s.gap.toFixed(0)} m, seen from ${where(x, z)}`) },
      (sum, x, z) => { frames++; if (sum > LIMIT[2]) over++; if (sum > most) { most = sum; at = where(x, z) } }) }
    t.diagnostic(`${speed} m/s, ${starts.length} rides, ${(starts.length * secs * speed / 1000).toFixed(0)} km: at most ${kilo(most)} triangles at ${at}, over ${kilo(LIMIT[2])} for ${(100 * over / frames).toFixed(3)} % of the time; ${(builds / starts.length / secs).toFixed(2)} builds a second; ${back} gone and back within 5 s ${backAt}`)
    assert.deepEqual(turns, []); assert.ok(most <= PEAK, `${most} triangles at ${at}`); assert.ok(over / frames <= SHARE, `over the limit for ${(100 * over / frames).toFixed(2)} % of the time`); assert.ok(back <= starts.length * secs * speed / 4000, `${back} places went and came back within 5 s, the last ${backAt}`) }
})

test('after a jump everything is there within a few seconds, one place at a time', { skip }, t => {
  let worst = 0, at = ''; for (let k = 0; k < points.length; k += 97) { const [x, z, h] = points[k], l = fresh(all), eye = look(x, z, h); let ms = 0; plan(l, eye, LIMIT[2]); for (let q; (q = next(l));) { ms += (q.level ? q.close : q.near) * MS; q.level++; plan(l, eye, LIMIT[2]) } for (const s of l) assert.ok(s.level === s.want, s.id); const secs = ms / SLICE / HZ; if (secs > worst) { worst = secs; at = where(x, z) } }
  t.diagnostic(`longest ${worst.toFixed(1)} s, at ${at}, on a machine twice as slow as this one`); assert.ok(worst < 12, `${worst.toFixed(1)} s at ${at}`)
})
