// Which plain buildings give way to a landmark. A building goes when a landmark carries it (`lm` in the data) or names it (src/landmarks/<id>/ids.ts) AND the model
// really stands there: module loads, far() runs and covers at least 60 % of the plan at half the height or more. The check itself is shared with the towers
// (src/towers/claims.ts). So a missing, broken or half-built landmark leaves the plain building where it is, never a hole. See for yourself: node tests/build-claims.ts <id>
import type { Landmark } from '../landmarks/index.ts'
import { claims, handOver, names, type Claim, type Known } from '../towers/claims.ts'
import type { BuildingRec } from './styles.ts'
type Rec = Pick<BuildingRec, 'id' | 'name' | 'p' | 'holes' | 'y' | 'dy' | 'h' | 'lm'>
/**
 * Finished before 25 December 2026. They were modelled knowing that everything with their `lm` is gone, and some of it is left empty or built lower on purpose
 * (Inorbit is lower than its recorded height, courts and sheds do not exist). Their buildings go together, as soon as the model covers one of them.
 * A landmark that is finished later comes in here only if `node tests/build-claims.ts <id>` still lists a building that has to go.
 */
export const SETTLED: ReadonlySet<string> = new Set(['cyber-towers', 'ikea', 'inorbit', 'knowledge-city', 'knowledge-city-west', 'knowledge-park', 'metro-stations', 'mindspace', 'mindspace-south', 'orion', 'pit-site', 'tech-park', 'trident'])
const folder = (path: string) => path.split('/').at(-2) ?? path
type Ids = { ids?: readonly string[] }
/** Asks the landmarks that carry a building or have an ids.ts, and no other: far() is not free, and a few start more than their massing. */
export function askLandmarks(carry: readonly string[], files: Record<string, () => Promise<Ids>>, models: Parameters<typeof claims>[1], q: URLSearchParams, draw: (l: Landmark) => Parameters<typeof import('../towers/claims.ts').tops>[0][number], warn: (...a: unknown[]) => void = console.warn, kept?: Known): Promise<Claim[]> {
  const who: Record<string, () => Promise<Ids>> = {}, own = new Set(carry)
  for (const p of Object.keys(models)) { const id = folder(p), f = Object.keys(files).find(k => folder(k) === id); if (f || own.has(id)) who[p.replace(/index\.ts$/, 'ids.ts')] = async () => ({ ids: ['lm:' + id, ...(f ? (await files[f]()).ids ?? [] : [])] }) }
  return claims(who, models, q, draw, (a, ...b) => warn(String(a).replace('[towers]', '[build]'), ...b), kept)
}
/** The ids of the buildings that go, and a line for each that a landmark wants but does not cover. */
export function leftOut(recs: readonly Rec[], list: readonly Claim[]) {
  const by = new Map<string, Rec[]>(); for (const r of recs) if (r.lm) { const l = by.get(r.lm); if (l) l.push(r); else by.set(r.lm, [r]) }
  const all = list.map(c => ({ ...c, ids: [...c.ids, ...(by.get(c.folder) ?? []).map(r => r.id)] })), named = new Set(all.flatMap(c => c.ids)), mine = recs.filter(r => named.has(r.id) || r.id.includes('.') && all.some(c => names(c, r.id)))
  const o = handOver(mine as (Rec & { name?: string })[], all), gone = new Set(o.gone); let note = o.note
  for (const c of list) { const l = by.get(c.folder); if (l && SETTLED.has(c.folder) && l.some(r => gone.has(r.id))) { for (const r of l) gone.add(r.id); note = note.filter(n => !l.some(r => n.startsWith(r.id + ' '))) } }
  return { gone, note }
}
