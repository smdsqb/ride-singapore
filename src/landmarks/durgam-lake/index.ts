import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import * as bank from './bank'
import * as gate from './gate'
import { type Gr, type P, world } from './kit'
import { Afloat, fountain } from './lake'
import { mat, BEDS } from './mats'
import * as mural from './mural'
import * as north from './north'
import * as pen from './peninsula'
import * as pier from './pier'
import { solidsOf } from './solids'
import * as south from './south'
import * as west from './west'
/**
 * Durgam Cheruvu, the lake under the cable bridge: only the shores, what stands on them and what floats. The water is drawn by src/water from
 * public/world/water.json. Eleven places, each loaded for itself (`each`), so that fine geometry exists only near the rider; the default holds all of them for
 * tools/accuracy.mjs. Everything is modelled in world metres. Dossier: docs/research/landmarks/durgam-lake.md.
 */
type F = (m: Mesher, g: Gr) => void
interface Place { id: string; name: string; at: P; r: number; reach: number; closeReach?: number; far: F[]; near: F[]; close?: F[] }
const hedgeOf = (i: number): F => (m, g) => { north.hedges(m, g, i / 4, (i + 1) / 4) }, span = (k: number) => Array.from({ length: k }, (_, i) => i)
const sheet = (k: keyof typeof BEDS, c: number, half?: 0 | 1): F => (m, g) => mat(m, g, BEDS[k], c, half)
export const PLACES: Place[] = [
  { id: 'gate', name: 'Durgam Cheruvu Lake Front gate', at: [612, 212], r: 28, reach: 230, closeReach: 75, far: [gate.far], near: [gate.walls, gate.walls2, gate.roof, gate.bed, gate.plinth, gate.paving, gate.around], close: [gate.ticket, gate.leaves, gate.board, gate.sign, gate.trim] },
  { id: 'west', name: 'Lake walk, west shore', at: [592, 440], r: 130, reach: 100, closeReach: 30, far: [west.far], near: [west.way, west.green], close: [west.pergola, west.kerb, west.strip, west.entrance, west.outfall, west.spit] },
  { id: 'south', name: 'Red walk and pitched bank below Inorbit Mall Road', at: [622, 618], r: 56, reach: 280, closeReach: 80, far: [south.far], near: [south.stone(0, 0.5), south.stone(0.5, 1), south.way, south.green, south.drain], close: [south.trim] },
  { id: 'bank', name: 'Pitched bank south of the west pylon', at: [605, 795], r: 45, reach: 280, closeReach: 90, far: [bank.far, sheet('FOOT', 6)], near: [sheet('FOOT', 4), bank.stoneA, bank.stoneB, bank.way, bank.green, bank.upper], close: [bank.foot, bank.works] },
  { id: 'isle', name: 'Gazebo island', at: [653, 742], r: 40, reach: 310, closeReach: 110, far: [bank.farIsle, sheet('BAY', 6)], near: [sheet('BAY', 4), bank.island, bank.causeway, bank.pierMound, bank.gazebo], close: [bank.stones, bank.moundStones, bank.drift, bank.landing, bank.chain] },
  { id: 'mural', name: 'Painted rock at the west ramp', at: [440, 712], r: 72, reach: 620, closeReach: 110, far: [mural.far], near: [mural.middle], close: [mural.foot] },
  { id: 'north', name: 'North shore', at: [775, 245], r: 150, reach: 190, closeReach: 15, far: [north.far], near: [north.nw, ...[[657, 740], [740, 822], [822, 913]].map(([a, b]): F => (m, g) => north.main(m, g, a, b)), north.side, ...span(4).map(hedgeOf), north.lampsOf, north.landing], close: [north.benches, north.toe, north.drain, ...span(3).map((i): F => (m, g) => north.walkway(m, g, i / 3, (i + 1) / 3))] },
  { id: 'jetty', name: 'Jetty and houseboat', at: [915, 440], r: 62, reach: 330, closeReach: 90, far: [pen.far], near: [pen.basin, (m, g) => pen.fence(m, g), pen.paving, pen.moored, pen.yard, (m, g) => pen.shore(m, g)], close: [(m, g) => pen.fence(m, g, true), ...span(4).map((i): F => (m, g) => pen.shore(m, g, i)), pen.craft, pen.clutter, pen.statue] },
  { id: 'pier', name: 'East pier with the boat shed', at: [845, 680], r: 62, reach: 330, closeReach: 100, far: [pier.far], near: [pier.shed, pier.platform, pier.slip, pier.fleet], close: [pier.edge, pier.floats, pier.bank] },
  { id: 'mats', name: 'Water hyacinth, west shore', at: [645, 424], r: 155, reach: 160, far: [sheet('NORTH', 8), sheet('SPIT', 8)], near: [sheet('NORTH', 5), sheet('SPIT', 4.8, 0), sheet('SPIT', 4.8, 1)] },
  { id: 'open', name: 'Fountain and boats', at: [790, 460], r: 230, reach: 260, far: [], near: [fountain] },
]
const part = (at: P, f: F): Part => world(at, f), afloat = new Map<string, Afloat>()
const landmark = (p: Place): Landmark => {
  const at: [number, number] = [p.at[0], p.at[1]], near = p.near.map(f => part(at, f)), close = (p.close ?? []).map(f => part(at, f)), moving = p.id === 'open'
  return { id: `durgam-lake-${p.id}`, name: p.name, at, r: p.r, reach: p.reach, closeReach: p.closeReach, near: near[0], parts: near.slice(1), close: close[0], closeParts: close.slice(1), far: (m, ctx, y) => { for (const f of p.far) part(at, f)(m, ctx, y) }, solids: (s, ctx) => solidsOf(p.id, s, ctx.ground),
    ...p.id === 'mural' ? { extra: (ctx: Ctx, y: number) => mural.painted(ctx, at, y) } : moving ? { extra: (ctx: Ctx, y: number) => { const a = new Afloat(ctx, at, y); afloat.set(p.id, a); return a.all }, update: (dt: number, ctx: Ctx) => afloat.get(p.id)?.step(dt, ctx) } : {} }
}
export const each: Landmark[] = PLACES.map(landmark)
const C: [number, number] = [745, 520], every = (k: 'near' | 'close') => PLACES.flatMap(p => p[k] ?? []).map(f => part(C, f)), N = every('near'), K = every('close')
export default { id: 'durgam-lake', name: 'Durgam Cheruvu', at: C, r: 460, near: N[0], parts: N.slice(1), close: K[0], closeParts: K.slice(1), far: (m, ctx, y) => { for (const p of PLACES) for (const f of p.far) part(C, f)(m, ctx, y) }, solids: (s, ctx) => { for (const p of PLACES) solidsOf(p.id, s, ctx.ground) } } satisfies Landmark
