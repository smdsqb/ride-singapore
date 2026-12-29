// How far each kind reaches, by height and direction, measured on the models the game draws (nearest level): for keeping crowns out of the free space over roads and decks.
//   node tools/assets-veg/crowns.mjs     writes tools/assets-veg/crowns.json; run it after every bake of the models
// { step: metres of height, at scale 1; kinds: { key: { r: 8 directions x heights, metres at scale 1; model x axis = direction 0, turning towards z }}}; all variants together, single stray leaves left out (98 %)
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { CHUNK, Packer, decode, unfold, unpack, BARKED } from '../../src/veg/expand.ts'
const A = 'public/assets/veg/', meta = JSON.parse(readFileSync(A + 'veg.json', 'utf8')); BARKED.from = meta.bark0
const raw = gunzipSync(readFileSync(A + 'models.bin.gz')), plants = decode(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), step = 0.5, all = {}
plants.forEach((p, i) => {
  const cap = Math.ceil(p.q[0] / CHUNK) * CHUNK, a = new Uint32Array((cap + 40) * 16), k = new Packer(a); unfold(k, p, 0, meta.fits); const o = new Float64Array(14), bins = all[meta.plants[i].key] ??= Array.from({ length: 8 }, () => [])
  for (let v = 0; v < k.n; v++) { unpack(a, v, o); const h = Math.max(0, Math.floor(o[1] / step)), s = Math.floor(((Math.atan2(o[2], o[0]) / (Math.PI * 2) + 1) % 1) * 8) % 8; (bins[s][h] ??= []).push(Math.hypot(o[0], o[2])) }
})
const kinds = {}; for (const key in all) { const n = Math.max(...all[key].map(b => b.length)); kinds[key] = { r: all[key].map(b => Array.from({ length: n }, (_, h) => { const q = (b[h] ?? []).sort((x, y) => x - y); return q.length ? +q[Math.floor((q.length - 1) * 0.98)].toFixed(2) : 0 })) } }
writeFileSync('tools/assets-veg/crowns.json', JSON.stringify({ step, kinds })); for (const k of ['raintree', 'copperpod', 'neem', 'prosopis', 'mantaly', 'bismarck', 'gulmohar']) console.log(k, 'widest at each metre:', Array.from({ length: Math.ceil(kinds[k].r[0].length / 2) }, (_, h) => Math.max(...kinds[k].r.map(b => Math.max(b[2 * h] ?? 0, b[2 * h + 1] ?? 0)))).join(' '))
