// Grows everything and writes public/assets/veg.  node bake.mjs [--only neem,peepal] [--look out.png] [--write]
import { mkdirSync, existsSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { serialize, deserialize } from 'node:v8'
import sharp from 'sharp'
import { clamp, resolve, V, bleed, half } from './lib.mjs'
import { SHEETS, BARKS, CLUMPS, LAYER, BARK0, SIZE, bakeSheet, bakeBark, seedOf, pack as packSheet } from './sheets.mjs'
import { occlude, clumps } from './grow.mjs'
import { SPECIES, FAR } from './species.mjs'
import { pack, shoot, view, preview } from './render.mjs'
import { encode } from '../../src/veg/expand.ts'
const arg = k => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1] ?? '' }, ROOT = new URL('../../', import.meta.url).pathname, CACHE = ROOT + 'data/build/veg', t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a); mkdirSync(CACHE, { recursive: true })
// leaf sheets, cached until sheets.mjs changes
const src = new URL('./sheets.mjs', import.meta.url).pathname, lib = new URL('./lib.mjs', import.meta.url).pathname, cf = CACHE + '/sheets.v8'; let sheets
if (existsSync(cf) && statSync(cf).mtimeMs > Math.max(statSync(src).mtimeMs, statSync(lib).mtimeMs)) sheets = deserialize(readFileSync(cf)); else { sheets = []; SHEETS.forEach((s, i) => { sheets[LAYER[s[0]]] = bakeSheet(s[0], s[2], seedOf(i)) }); CLUMPS.forEach(c => { sheets[LAYER['c_' + c]] = null }); BARKS.forEach(b => { sheets[LAYER[b[0]]] = { ...bakeBark(b[1]), fit: { x0: 0, x1: 1, y0: 0, y1: 1 } } }); writeFileSync(cf, serialize(sheets)); log('sheets') }
const FROND = new Set(['royalfrond', 'cocofrond', 'arecafrond', 'bisfrond']); for (const f of FROND) sheets[LAYER[f]].fit = { x0: -0.5, x1: 0.5, y0: 0, y1: 1 }
const fits = sheets.map(s => s ? s.fit : { x0: -1, x1: 1, y0: 0, y1: 2 }), cover = sheets.map(s => s ? s.cover : 0.5), only = arg('only')?.split(','), plants = [], blankSheet = () => ({ col: new Uint8Array(SIZE * SIZE * 3), alpha: new Uint8Array(SIZE * SIZE), dat: new Uint8Array(SIZE * SIZE).fill(128), fit: { x0: -1, x1: 1, y0: 0, y1: 2 }, cover: 0 }); CLUMPS.forEach(c => { sheets[LAYER['c_' + c]] = blankSheet() })
let sp = 0
for (const [name, s] of Object.entries(SPECIES)) {
  sp++; if (only && !only.includes(name)) continue; let R = 0
  for (let v = 0; v < s.n; v++) {
    const p = s.make(name, sp * 1000 + v * 37 + 5), far = FAR[name]; p.centres.length > 250 && log('too many centres', name)
    if (p.spots && far) { occlude(p, fits, cover)
      if (!R) { // photograph a piece of the outer crown for the far cards
        const vs = pack(p, 0, fits); let best = null, H = p.H; R = name === 'ashoka' ? 0.6 : clamp(H * 0.125, 0.6, 1.4)
        const S = p.spots.filter(q => q[1] > H * 0.5); let bc = -1; for (let i = 0; i < 60; i++) { const c = S[(i * 97) % S.length]; let n = 0; for (const q of p.spots) if (V.len(V.sub(q, c)) < R * 0.8) n++; if (n > bc) { bc = n; best = c } }
        const out = V.norm(V.sub(best, p.mid)), f = V.norm([out[0], 0.25, out[2]]), r = V.norm(V.cross([0, 1, 0], f)), u = V.cross(f, r), R2 = (x, y, z) => { const d = V.sub([x, y, z], best), a = V.dot(d, r) / R, b = V.dot(d, u) / R, e = V.dot(d, f) / R; const ang = Math.atan2(b, a), edge = 0.8 + 0.1 * Math.sin(ang * 5 + 1) + 0.07 * Math.sin(ang * 8 + 2); return a * a + b * b < edge * edge && Math.abs(e) < 0.5 }
        const im = resolve(shoot(vs, sheets, { r, u, f }, best, R, R, SIZE, SIZE, 3, R2), 3), ao = new Float32Array(SIZE * SIZE); let mean = 0, k = 0; for (let i = 0; i < ao.length; i++) if (im.a[i] > 0.05) { mean += im.x[i * 2]; k++ } mean /= k || 1; for (let i = 0; i < ao.length; i++) ao[i] = clamp(im.x[i * 2] / mean * 0.8, 0.25, 1); im.t.fill(1); const L = LAYER['c_' + far]; sheets[L] = { ...packSheet(im, ao), fit: { x0: -1, x1: 1, y0: 0, y1: 2 } }; cover[L] = sheets[L].cover
      }
      clumps(p, sp * 77 + v, LAYER['c_' + far], R, { level: s.sp?.level ? 0.75 : 0 }) } else { delete p.spots; delete p.mid }
    occlude(p, fits, cover); plants.push(p)
  }
  const last = plants.at(-1); log(name, 'x' + s.n, 'quads', [0, 1, 2].map(l => pack(last, l, fits).length / 16).join('/'), 'H', last.H.toFixed(1), 'tubes', last.tubes.length, 'cards', last.cards.length, far(name))
}
function far(n) { return FAR[n] ? 'far cover ' + cover[LAYER['c_' + FAR[n]]].toFixed(2) : '' }
if (arg('look') !== null) { // one row per plant: levels 0 1 2 side by side
  const W = +(arg('w') ?? 420), H = +(arg('h') ?? 420), lods = (arg('lods') ?? '0,1,2').split(',').map(Number), list = plants.filter((p, i) => arg('all') !== null || i === 0 || plants[i - 1].name !== p.name), cols = lods.length, per = Math.max(1, +(arg('per') ?? 1)), tiles = []
  for (let i = 0; i < list.length; i++) for (let l = 0; l < cols; l++) { const p = list[i], v = pack(p, lods[l], fits); let x = 0, y = 0; const o = new Float64Array(14), { unpack } = await import('../../src/veg/expand.ts'); for (let k = 0; k < v.length / 4; k++) { unpack(v, k, o); x = Math.max(x, Math.hypot(o[0], o[2])); y = Math.max(y, o[1]) } const s = Math.max(x * H / W, y / 2) * 1.04, z = +(arg('zoom') ?? 1), im = preview(v, sheets, +(arg('az') ?? 0.4), +(arg('el') ?? 0.06), W, H, s * W / H / z, s / z, [0, +(arg('cy') ?? 0.5) * y, 0], +(arg('sun') ?? 0.9), 0.75, 3); tiles.push({ input: await sharp(im, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer(), left: (i % per) * cols * W + l * W, top: Math.floor(i / per) * H }) }
  await sharp({ create: { width: W * cols * Math.min(per, list.length), height: H * Math.ceil(list.length / per), channels: 3, background: '#999' } }).composite(tiles).png().toFile(arg('look')); log('look', arg('look'))
}
if (process.argv.includes('--write')) await (await import('./write.mjs')).default({ plants, sheets, fits, cover, ROOT, log, encode, gzipSync, shoot, view, resolve, bleed, half, pack })
void BARK0
