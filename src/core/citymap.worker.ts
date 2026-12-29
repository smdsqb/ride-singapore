// Builds the map for reflections away from the main thread: see citymap.ts.
import { bake, type Heights, type Model } from './citymap.ts'
import { dated } from './dated.ts'
import { open, openJson } from './pack.ts'
const get = async (u: string) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} ${r.status}`); return r.arrayBuffer() }
onmessage = async (e: MessageEvent<{ base: string; g: Heights; models: Model[]; natural: number[][] }>) => {
  try {
    const { base, g, models, natural } = e.data, [houses, towers, veg] = await Promise.all([get(base + dated('world/buildings/all.json')).then(b => openJson(b)), get(base + dated('world/towers.json')).then(b => openJson(b)).then(t => t.towers, () => []), get(base + dated('world/scatter/plants_all.bin')).then(open).catch(() => null)])
    const m = bake(houses, towers, veg, g, models, natural); (postMessage as any)(m, [m.map.buffer, m.looks.buffer, m.roofs.buffer, m.stack.buffer])
  } catch (x) { postMessage({ error: String((x as Error)?.stack ?? x) }) }
}
