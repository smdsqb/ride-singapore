// Collision walls of every landmark: on 2026-12-24 a cosine near zero sent two walls of one of them 13 km across the map, unseen and across 17 roads.
// The calls are checked, not what Solids stores: addWall cuts a wall into pieces of 24 m, and one with a NaN in it is dropped without a word.
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { Solids } from '../src/core/solids.ts'
import { hasWorld, loadWorld, where } from './ride-world.ts'

const LONGEST = 300, X = 2230, Z = 2435
/** Real walls that are longer than LONGEST: landmark, greatest length in metres, reason. Name a wall here, do not raise the limit. */
const LONG: { id: string; upTo: number; why: string }[] = []

class Calls extends Solids {
  faults: string[] = []; walls = 0; circles = 0; longest = 0
  id: string
  constructor(id: string) { super(); this.id = id }
  private look(kind: string, numbers: number[], ends: [number, number][], length: number) {
    const say = (what: string) => this.faults.push(`${this.id}: ${kind} ${what}, at ${where(...ends[0])}: ${numbers.map(v => +v.toFixed(1)).join(' ')}`)
    if (!numbers.every(Number.isFinite)) return void say('with a coordinate that is not a finite number')
    if (length > (LONG.find(l => l.id === this.id)?.upTo ?? LONGEST)) say(`${length.toFixed(0)} m long`)
    if (ends.some(([x, z]) => Math.abs(x) > X || Math.abs(z) > Z)) say('outside the map')
  }
  override addWall(x0: number, z0: number, x1: number, z1: number, lo: number, hi: number) { const l = Math.hypot(x1 - x0, z1 - z0); this.walls++; if (l > this.longest) this.longest = l; this.look('wall', [x0, z0, x1, z1, lo, hi], [[x0, z0], [x1, z1]], l) }
  override addCircle(x: number, z: number, r: number, lo: number, hi: number) { this.circles++; this.look('post', [x, z, r, lo, hi], [[x, z]], 2 * r) }
}

test('the check itself sees a runaway wall, a NaN and a wall outside the map', () => {
  const bad = (f: (s: Calls) => void) => { const s = new Calls('trial'); f(s); return s.faults.length }
  assert.equal(bad(s => s.addWall(0, 0, 20, 0, 0, 3)), 0); assert.equal(bad(s => s.addWall(0, 0, 301, 0, 0, 3)), 1); assert.equal(bad(s => s.addWall(0, NaN, 20, 0, 0, 3)), 1)
  assert.equal(bad(s => s.addWall(0, 0, 20, 0, 0, Infinity)), 1); assert.equal(bad(s => s.addWall(2220, 0, 2240, 0, 0, 3)), 1); assert.equal(bad(s => s.addCircle(0, -2436, 0.3, 0, 3)), 1)
})

test('no landmark has a runaway wall', { skip: !hasWorld && 'public/world is not baked' }, async t => {
  const { ground, roads } = await loadWorld({ solids: false }), dir = new URL('../src/landmarks/', import.meta.url), faults: string[] = []
  const ids = readdirSync(dir).filter(id => existsSync(new URL(`${id}/index.ts`, dir))); assert.ok(ids.length > 10, `only ${ids.length} landmarks found`)
  for (const id of ids) { const s = new Calls(id)
    // One that throws is skipped by the game: then nothing of it stops a wheel.
    try { const l = (await import(new URL(`${id}/index.ts`, dir).href)).default; l.solids?.(s, { ground, roads, solids: s } as any, ground.base(l.at[0], l.at[1])) } catch (e) { faults.push(`${id}: throws ${(e as Error).message}`) }
    t.diagnostic(`${id}: ${s.walls} walls, ${s.circles} posts, longest ${s.longest.toFixed(1)} m`); faults.push(...s.faults) }
  assert.deepEqual(faults, [])
})
