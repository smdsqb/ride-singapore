// Writes data/dossier/clear/knowledge-city-west.json from plants.ts:  node src/landmarks/knowledge-city-west/clear.mjs [out.json]
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
// ground without roads, as the plants bake reads it
const W = new URL('../../../public/world/', import.meta.url).pathname, hm = JSON.parse(readFileSync(W + 'height.json', 'utf8')), hb = readFileSync(W + (hm.file ?? 'height.bin')), H = new Int16Array(hb.buffer, hb.byteOffset, hb.byteLength >> 1)
const base = (x, z) => { const u = (x - hm.x0) / hm.step, v = (z - hm.z0) / hm.step, i = u | 0, j = v | 0, a = u - i, c = v - j, k = j * hm.nx + i; return ((H[k] * (1 - a) + H[k + 1] * a) * (1 - c) + (H[k + hm.nx] * (1 - a) + H[k + hm.nx + 1] * a) * c) / 100 }
const root = new URL('../../..', import.meta.url).pathname, v = await createServer({ root, configFile: false, server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] }, plugins: globalThis.kcwPlugins ?? [] })
try {
  const m = await v.ssrLoadModule('/src/landmarks/knowledge-city-west/plants.ts'), { plants, props } = m.rings(), trees = m.trees({ ground: { base } }), L = a => '[\n' + a.map(q => '  ' + JSON.stringify(q)).join(',\n') + '\n ]'
  const text = `{\n "id": "knowledge-city-west",\n "why": ${JSON.stringify('the landmark draws the stone planter on the median, the terraces, railings, gates and court beds of Knowledge City Road; hedges and flowers in them are real plants')},\n "source": ${JSON.stringify('street views of April 2026 (looked at only; docs/research/corridor-knowledge.md, A 1250 to 1650) and Knowledge_City_2.jpg of 2020; guess: spacing, order of the kinds, everything in the courts')},\n "note": "written by src/landmarks/knowledge-city-west/clear.mjs from plants.ts; do not edit by hand",\n "keepProps": ["street_lamp"],\n "props": ${L(props)},\n "plants": ${L(plants)},\n "trees": ${L(trees)}\n}\n`
  JSON.parse(text); const out = process.argv[2] ?? root + 'data/dossier/clear/knowledge-city-west.json'; writeFileSync(out, text); const n = {}; for (const t of trees) n[t.kind] = (n[t.kind] ?? 0) + 1; console.log(out, trees.length, JSON.stringify(n), 'rings', plants.length, props.length)
} finally { await v.close() }
