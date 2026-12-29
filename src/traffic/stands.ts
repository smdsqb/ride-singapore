// Where vehicles wait round the landmarks: auto stands, app cabs, drop-off lanes, rows of parked two-wheelers. The places come from
// src/landmarks/*/marks.ts (form: src/people/marks.ts). On a road that traffic uses they become stands: vehicles of the simulation come,
// wait, move up and leave. Everywhere else, and for kinds whose riders have walked off, they are vehicles that stay. Pure: runs in node tests.
import { hash2 } from '../core/rng.ts'
import { places, type Found, type Mark } from '../people/marks.ts'
import type { Net } from './net.ts'
import { K } from './types.ts'

/** A row of places along the left kerb of a link, the front one first. */
export interface Stand { key: string; kind: string; link: number; x: number; z: number; /** where the front axle stops, metres along the link */ at: Float32Array; /** who stands there or is on the way, -1 nobody */ who: Int16Array; m: Mark; /** has been filled since the player came near */ full: boolean }
/** A vehicle that stays. h in radians; `road`: it stands on the driven part, so traffic has to go round it. */
export interface Still { x: number; z: number; y?: number; h: number; type: number; seed: number; road: boolean; /** with a delivery box */ box: boolean }
export interface Row { x: number; z: number; m: Mark; list: Still[] }

/** guess: metres from front to front, seconds the front one stays, and how likely one that could come does (auto, cab, other car, bus). */
export const WAIT: Record<string, { gap: number; lo: number; hi: number; auto: number; cab: number; car: number; bus: number }> = {
  autos: { gap: 3.3, lo: 8, hi: 55, auto: 0.7, cab: 0, car: 0, bus: 0 },
  cabs: { gap: 5.4, lo: 15, hi: 90, auto: 0, cab: 0.6, car: 0, bus: 0 }, officeCabs: { gap: 5.4, lo: 15, hi: 90, auto: 0, cab: 0.7, car: 0, bus: 0 },
  drop: { gap: 5.8, lo: 10, hi: 35, auto: 0.3, cab: 0.6, car: 0.3, bus: 0 }, buses: { gap: 13, lo: 20, hi: 60, auto: 0, cab: 0, car: 0, bus: 1 },
}
/** For the kinds that stay: metres between two places, and whether they stand side by side. */
const STAY: Record<string, { gap: number; beside: boolean }> = { cars: { gap: 2.6, beside: true }, twoWheelers: { gap: 0.8, beside: true }, delivery: { gap: 0.85, beside: true }, trucks: { gap: 5, beside: false } }
/** What stands at a place of this kind; u is 0 to 1. Models of a kind follow each other in TYPES. */
export function typeFor(kind: string, u: number): number {
  if (kind === 'autos') return K.AUTO; if (kind === 'buses') return K.BUS; if (kind === 'trucks') return K.LCV; if (kind === 'delivery') return u < 0.6 ? K.SCOOTER : K.BIKE; if (kind === 'twoWheelers') return u < 0.5 ? K.SCOOTER : u < 0.93 ? K.BIKE : K.BIKE + 1
  return u < 0.4 ? K.HATCH : u < 0.68 ? K.SEDAN : u < 0.8 ? K.SEDAN + 1 : u < 0.9 ? K.SUV : K.SUV + 3
}
/** Sorts the marks into stands on links and rows that stay. */
export function sortMarks(net: Net, found: Found[]): { stands: Stand[]; rows: Row[] } {
  const stands: Stand[] = [], rows: Row[] = [], near: number[] = [], stamp = new Int32Array(net.nLinks), p = { x: 0, y: 0, z: 0, tx: 0, tz: 0, lo: 0, hi: 0, slope: 0 }; let tick = 0, no = 0
  for (const { kind, key, m } of found) {
    if (kind === 'gate') continue; const a = m.h * Math.PI / 180, hx = Math.sin(a), hz = -Math.cos(a), W = WAIT[kind]; let link = -1, at = 0, off = 0.5, on = false; near.length = 0; net.linksNear(m.x, m.z, 30, near, stamp, ++tick)
    for (const l of near) {
      if (net.con[l]) continue; let b = 1e9, s = 0, d = 0, y = 0, lo = 0, hi = 0, c = 0; for (let q = 0; q <= net.len[l]; q += 0.5) { net.at(l, q, 0, p); const D = Math.hypot(p.x - m.x, p.z - m.z); if (D < b) { b = D; s = q; d = (m.x - p.x) * -p.tz + (m.z - p.z) * p.tx; y = p.y; lo = p.lo; hi = p.hi; c = p.tx * hx + p.tz * hz } }
      if (m.y !== undefined && Math.abs(y - m.y) > 2 || b > Math.abs(d) + 0.6) continue; const o = Math.max(lo - d, d - hi, 0); if (o > 0.5) continue; on = true; if (c > 0.8 && o < off) { off = o; link = l; at = s }
    }
    if (W && link >= 0) {
      const gap = m.gap ?? W.gap, front = Math.min(at + (m.n - 1) / 2 * gap, net.len[link] - 4), spots: number[] = []
      for (let k = 0; k < m.n; k++) { const s = front - k * gap; if (s < 6) break; if (!stands.some(q => q.link === link && q.at.some(v => Math.abs(v - s) < (gap + (q.m.gap ?? WAIT[q.kind].gap)) / 2))) spots.push(s) }
      if (spots.length) { stands.push({ key, kind, link, x: m.x, z: m.z, at: Float32Array.from(spots), who: new Int16Array(spots.length).fill(-1), m, full: false }); continue }
    }
    const S = STAY[kind] ?? { gap: W?.gap ?? 5, beside: false }, xy = places(m, S.gap, S.beside ? m.h + 90 : m.h), list: Still[] = [], id = 7001 + no++
    for (let k = 0; k * 2 < xy.length; k++) { const u = (q: number) => hash2(id, k * 8 + q) / 4294967296; if (kind !== 'trucks' && u(1) < 0.1) continue; list.push({ x: xy[k * 2], z: xy[k * 2 + 1], y: m.y, h: a + (S.beside ? (u(2) - 0.5) * 0.2 : (u(2) - 0.5) * 0.05), type: typeFor(kind, u(3)), seed: u(4), road: on, box: kind === 'delivery' }) }
    if (list.length) rows.push({ x: m.x, z: m.z, m, list })
  }
  return { stands, rows }
}
