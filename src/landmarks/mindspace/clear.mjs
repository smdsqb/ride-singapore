// Writes the shrubs and climbers of greens.ts into data/dossier/clear/mindspace.json. Rings and the nine solved trees of that file stay as they are; only entries with a lift are replaced.
//   node src/landmarks/mindspace/clear.mjs [out.json]     Run it again whenever the ground is baked anew: a lift counts from the baked surface.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createServer } from 'vite'
const root = new URL('../../..', import.meta.url).pathname, W = root + 'public/world/', hm = JSON.parse(readFileSync(W + 'height.json', 'utf8')), hb = readFileSync(W + (hm.file ?? 'height.bin')), H = new Int16Array(hb.buffer, hb.byteOffset, hb.byteLength >> 1), tiles = {}
const base = (x, z) => { const u = (x - hm.x0) / hm.step, v = (z - hm.z0) / hm.step, i = u | 0, j = v | 0, a = u - i, c = v - j, k = j * hm.nx + i; return ((H[k] * (1 - a) + H[k + 1] * a) * (1 - c) + (H[k + hm.nx] * (1 - a) + H[k + hm.nx + 1] * a) * c) / 100 }
const surface = (x, z) => { const i = Math.floor(x / 256), j = Math.floor(z / 256), k = i + '_' + j; if (!(k in tiles)) { const f = `${W}surf/t_${k}.bin`; tiles[k] = existsSync(f) ? readFileSync(f) : null } return tiles[k] ? tiles[k][Math.floor((z - j * 256) * 4) * 1024 + Math.floor((x - i * 256) * 4)] : 0 }
const RAISE = Object.fromEntries([...readFileSync(root + 'src/core/surfaces.ts', 'utf8').matchAll(/id: (\d+), key: '\w+', raise: ([\d.]+)/g)].map(m => [m[1], +m[2]]))
const v = await createServer({ root, configFile: false, server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
try {
  const { planting } = await v.ssrLoadModule('/src/landmarks/mindspace/greens.ts'), file = root + 'data/dossier/clear/mindspace.json', j = JSON.parse(readFileSync(file, 'utf8')), r = q => Math.round(q * 100) / 100
  const add = planting().map(p => ({ kind: p.kind, x: r(p.x), z: r(p.z), h: r(p.h), ...p.heading === undefined ? {} : { heading: p.heading }, lift: r(p.y - base(p.x, p.z) - (RAISE[surface(p.x, p.z)] ?? 0)) })), n = {}; for (const t of add) n[t.kind] = (n[t.kind] ?? 0) + 1
  j.trees = [...j.trees.filter(t => t.lift === undefined), ...add]
  writeFileSync(process.argv[2] ?? file, '{\n' + Object.entries(j).map(([k, x]) => ` ${JSON.stringify(k)}: ` + (Array.isArray(x) && typeof x[0] === 'object' ? '[\n' + x.map(e => '  ' + JSON.stringify(e)).join(',\n') + '\n ]' : JSON.stringify(x))).join(',\n') + '\n}\n')
  console.log(add.length, JSON.stringify(n), 'lift', Math.min(...add.map(t => t.lift)), 'to', Math.max(...add.map(t => t.lift)))
} finally { await v.close() }
