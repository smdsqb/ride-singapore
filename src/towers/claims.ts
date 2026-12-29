// Buildings that a landmark takes over from this folder, at once and without a new bake: src/landmarks/<id>/ids.ts says
//   export const ids = ['w413287727', 'r5167102']
// A tower is left out only while the landmark really stands there: its module loads, its far() runs, and what far() draws covers the tower's plan. Otherwise the tower stays,
// so that a broken, skipped or half-built landmark and a mistyped id leave no hole. `w1` also names the parts of that building ('w1.b'). Check: node tests/towers-claims.ts <id>
import type { Built } from '../core/mesh.ts'
import type { Landmark } from '../landmarks/index.ts'
import type { Tower } from './recipe.ts'
import { inside, type P2 } from './poly.ts'
const CELL = 3, /** share of the plan that must be covered */ COVER = 0.6, /** ... at this share of the tower's height or more */ HIGH = 0.4
export interface Claim { folder: string; ids: string[]; /** x, z of a cell of CELL metres in cell numbers and the highest thing drawn there in world metres, three by three */ tops: Float32Array }
type Load<T> = Record<string, () => Promise<T>>
type Model = { default?: Landmark; each?: Landmark[] }
const folder = (path: string) => path.split('/').at(-2) ?? path
/** Is the system of landmarks there at all, and this one of them? The same rules as in core/registry.ts and landmarks/index.ts. */
const runs = (id: string, q: URLSearchParams) => { const l = (k: string) => (q.get(k) ?? '').split(',').filter(Boolean), only = l('only'), lm = l('lm'); return !l('skip').includes('landmarks') && (!only.length || only.includes('landmarks')) && (!lm.length || lm.includes(id)) }
/** A cell by its two numbers, as one: a string for each made half the work. */
const key = (u: number, v: number) => (u + 32768) * 65536 + v + 32768
/** What a landmark covers, kept by its first model: the towers and the plain buildings ask for the same, and drawing 60 far views twice held up the start. */
export type Known = WeakMap<Landmark, Float32Array>
export const known: Known = new WeakMap()
/** Seen from above: the highest point of a model in every cell. */
export function tops(parts: { built: Built[]; x: number; y: number; z: number }[]) {
  const m = new Map<number, number>()
  for (const { built, x, y, z } of parts) for (const b of built) for (let t = 0; t < b.ni; t += 3) {
    const i = b.index[t] * 3, j = b.index[t + 1] * 3, k = b.index[t + 2] * 3, ax = b.pos[i] + x, az = b.pos[i + 2] + z, bx = b.pos[j] + x, bz = b.pos[j + 2] + z, cx = b.pos[k] + x, cz = b.pos[k + 2] + z, D = (bx - ax) * (cz - az) - (cx - ax) * (bz - az)
    if (!(Math.abs(D) > 1e-4)) continue // upright, or not a number
    const x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz); if (x1 - Math.min(ax, bx, cx) > 2000 || z1 - z0 > 2000) continue
    for (let u = Math.ceil(Math.min(ax, bx, cx) / CELL - 0.5); (u + 0.5) * CELL <= x1; u++) for (let v = Math.ceil(z0 / CELL - 0.5); (v + 0.5) * CELL <= z1; v++) {
      const px = (u + 0.5) * CELL, pz = (v + 0.5) * CELL, q = ((px - ax) * (cz - az) - (cx - ax) * (pz - az)) / D, r = ((bx - ax) * (pz - az) - (px - ax) * (bz - az)) / D; if (q < 0 || r < 0 || q + r > 1) continue
      const h = y + b.pos[i + 1] + q * (b.pos[j + 1] - b.pos[i + 1]) + r * (b.pos[k + 1] - b.pos[i + 1]), c = key(u, v); if (!(m.get(c)! >= h)) m.set(c, h)
    }
  }
  const out = new Float32Array(m.size * 3); let n = 0; for (const [k, h] of m) { out[n++] = Math.floor(k / 65536) - 32768; out[n++] = k % 65536 - 32768; out[n++] = h } return out
}
/** Asks every landmark that has an ids.ts. One that does not load or cannot draw its far view takes nothing over. */
export async function claims(files: Load<{ ids?: readonly string[] }>, models: Load<Model>, q: URLSearchParams, draw: (l: Landmark) => { built: Built[]; x: number; y: number; z: number }, warn: (...a: unknown[]) => void = console.warn, kept?: Known): Promise<Claim[]> {
  const out = await Promise.all(Object.entries(files).map(async ([path, load]): Promise<Claim | null> => {
    const id = folder(path); if (!runs(id, q)) return null
    try {
      const ids = [...(await load()).ids ?? []]; if (!ids.length) return null; const p = Object.keys(models).find(k => folder(k) === id); if (!p) throw new Error('no index.ts yet')
      const m = await models[p](), l = m.each ?? (m.default ? [m.default] : []); if (!l.length) throw new Error('index.ts exports no landmark'); const t = kept?.get(l[0]) ?? tops(l.map(draw)); kept?.set(l[0], t); return { folder: id, ids, tops: t }
    } catch (e) { warn(`[towers] landmark ${id} takes over nothing:`, String(e)); return null }
  }))
  return out.filter(c => c !== null)
}
const maps = new WeakMap<Claim, Map<number, number>>()
const mapOf = (c: Claim) => { let m = maps.get(c); if (!m) { m = new Map(); for (let i = 0; i < c.tops.length; i += 3) m.set(key(c.tops[i], c.tops[i + 1]), c.tops[i + 2]); maps.set(c, m) } return m }
export const names = (c: Claim, id: string) => c.ids.some(i => i === id || id.startsWith(i + '.'))
/** Share of the tower's plan over which the landmark stands at least HIGH times as high as the tower. */
export function covered(c: Claim, t: Pick<Tower, 'p' | 'holes' | 'y' | 'h'>) {
  const X = t.p.map(q => q[0]), Z = t.p.map(q => q[1]), m = mapOf(c), y = t.y + t.h * HIGH, has = (u: number, v: number) => m.get(key(u, v))! >= y; let n = 0, k = 0
  for (let u = Math.floor(Math.min(...X) / CELL); u * CELL <= Math.max(...X); u++) for (let v = Math.floor(Math.min(...Z) / CELL); v * CELL <= Math.max(...Z); v++) { const x = (u + 0.5) * CELL, z = (v + 0.5) * CELL; if (!inside(t.p as P2[], x, z) || t.holes?.some(h => inside(h, x, z))) continue; n++; if (has(u, v)) k++ }
  return n ? k / n : 0
}
/** Sorts the towers into those that stay and those that a landmark has taken over. */
export function handOver<T extends Pick<Tower, 'id' | 'name' | 'p' | 'holes' | 'y' | 'h'>>(list: T[], l: Claim[]) {
  const stay: T[] = [], gone: string[] = [], note: string[] = []
  for (const t of list) { const c = l.filter(c => names(c, t.id)), best = Math.max(0, ...c.map(c => covered(c, t))); if (c.length && best >= COVER) { gone.push(t.id); continue } stay.push(t); if (c.length) note.push(`${t.id} ${t.name ?? ''} stays: ${c.map(c => c.folder).join(', ')} covers ${Math.round(best * 100)} % of its plan at ${HIGH * 100} % of its height, needed ${COVER * 100} %`) }
  return { stay, gone, note }
}
