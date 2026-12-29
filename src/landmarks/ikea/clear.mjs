// Writes data/dossier/clear/ikea.json from plantList() in green.ts, keeps its rings:  node src/landmarks/ikea/clear.mjs [out.json]
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const root = new URL('../../..', import.meta.url).pathname, W = root + 'public/world/', hm = JSON.parse(readFileSync(W + 'height.json', 'utf8')), hb = readFileSync(W + (hm.file ?? 'height.bin')), H = new Int16Array(hb.buffer.slice(hb.byteOffset, hb.byteOffset + hb.byteLength))
const base = (x, z) => { const u = (x - hm.x0) / hm.step, v = (z - hm.z0) / hm.step, i = u | 0, j = v | 0, a = u - i, c = v - j, k = j * hm.nx + i; return ((H[k] * (1 - a) + H[k + 1] * a) * (1 - c) + (H[k + hm.nx] * (1 - a) + H[k + hm.nx + 1] * a) * c) / 100 }
const surf = {}, at = (x, z) => { const i = Math.floor(x / 256), j = Math.floor(z / 256), k = i + '_' + j, f = W + `surf/t_${k}.bin`; surf[k] ??= existsSync(f) ? readFileSync(f) : null; return surf[k] ? surf[k][Math.floor((z - j * 256) * 4) * 1024 + Math.floor((x - i * 256) * 4)] : 0 }
const v = await createServer({ root, configFile: false, server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
try {
  const { plantList } = await v.ssrLoadModule('/src/landmarks/ikea/green.ts'), { SURFACES } = await v.ssrLoadModule('/src/core/surfaces.ts'), file = root + 'data/dossier/clear/ikea.json', d = JSON.parse(readFileSync(file, 'utf8'))
  // the bake adds the height of kerbs and footpaths itself
  const trees = plantList({ ground: { base } }).map(({ lift, ...t }) => { const l = Math.round(Math.max(0, lift - (SURFACES[at(t.x, t.z)]?.raise ?? 0)) * 100) / 100; return l ? { ...t, lift: l } : t })
  const L = a => '[\n' + a.map(q => '  ' + JSON.stringify(q)).join(',\n') + '\n ]', n = {}; for (const t of trees) n[t.kind] = (n[t.kind] ?? 0) + 1
  const why = 'the landmark draws its own garden wall, fence, gates and lamps on the plot line; the scattered office wall (wall_it) stands on the same line a second time; the trees, hedges and beds behind that wall are real plants'
  const text = `{\n "id": "ikea",\n "why": ${JSON.stringify(why)},\n "source": ${JSON.stringify(d.source)},\n "note": "written by src/landmarks/ikea/clear.mjs from green.ts; do not edit trees by hand. Eleven of the small trees are placed by ray from photos 435, 437 and 440, the rest follow their spacing; species, the bank to the junction and the spacing of the low plants are guesses",\n "props": ${JSON.stringify(d.props)},\n "keepProps": ${JSON.stringify(d.keepProps)},\n "plants": ${JSON.stringify(d.plants)},\n "trees": ${L(trees)}\n}\n`
  JSON.parse(text); const out = process.argv[2] ?? file; writeFileSync(out, text); console.log(out, trees.length, JSON.stringify(n))
} finally { await v.close() }
