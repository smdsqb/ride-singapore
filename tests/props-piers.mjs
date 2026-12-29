// Where the piers of flyovers and of the metro stand, by the same sum as the game (buildDecks in src/ground/deck.ts, run on public/world): the placement script asks this so
// that no furniture stands inside one, and the test asks it again. Prints [x, z, radius, foot, top] for each, or hands them out: import { piers } from './props-piers.mjs'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
export async function piers() {
  await import('./props-loader.mjs'); const { buildDecks } = await import('../src/ground/deck.ts'), at = f => fileURLToPath(new URL('../public/world/' + f, import.meta.url)), json = f => JSON.parse(readFileSync(at(f), 'utf8'))
  const roads = json('roads.json'), j = json('height.json'), b = readFileSync(at(j.file ?? 'height.bin')), H = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
  const height = (x, z) => { const u = Math.max(0, Math.min(j.nx - 1.001, (x - j.x0) / j.step)), v = Math.max(0, Math.min(j.nz - 1.001, (z - j.z0) / j.step)), i = u | 0, k = v | 0, a = u - i, c = v - k, h = (p, q) => H[q * j.nx + p] / 100; return (h(i, k) * (1 - a) + h(i + 1, k) * a) * (1 - c) + (h(i, k + 1) * (1 - a) + h(i + 1, k + 1) * a) * c }
  const under = roads.edges.map(e => ({ pts: e.pts, w: e.w, cls: e.cls, surf: e.surf ?? 1, oneway: e.oneway, flat: !e.bridge && !e.tunnel && !(e.layer > 0), a: e.a, b: e.b })).filter(e => e.flat && e.cls !== 'foot'), p = buildDecks(json('decks.json'), under, height).posts, out = []
  for (let k = 0; k < p.length; k += 5) out.push([p[k], p[k + 1], p[k + 2], p[k + 3], p[k + 4]].map(v => +v.toFixed(2))); return out
}
if (process.argv[1] === fileURLToPath(import.meta.url)) process.stdout.write(JSON.stringify(await piers()))
