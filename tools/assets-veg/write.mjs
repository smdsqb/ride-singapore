// Writes public/assets/veg: models, leaf sheets, impostors, table.
import { copyFileSync, renameSync, existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { serialize, deserialize } from 'node:v8'
import sharp from 'sharp'
import { SIZE, LAYER, BARK0, pack as packSheet } from './sheets.mjs'
import { clamp } from './lib.mjs'
import { CHUNK, unpack } from '../../src/veg/expand.ts'
const FILES = n => [n + '-col.webp', n + '-cut.webp', n + '-dat.webp'], SS = 4
const FW = 128, AZ = 8, ELS = [0.07, 0.72] // frame size, turns, elevations (4 and 41 degrees)
export default async function ({ plants, sheets, fits, ROOT, log, encode, gzipSync, shoot, view, resolve, pack }) {
  const live = ROOT + 'public/assets/veg/', dir = ROOT + 'data/build/veg/out/'; mkdirSync(dir, { recursive: true }); mkdirSync(live, { recursive: true }); const bin = encode(plants), gz = gzipSync(bin, { level: 9 }); writeFileSync(dir + 'models.bin.gz', gz); log('models', bin.length, '->', gz.length)
  const sheetOut = async (name, list, w, h, cols, q) => { const rows = Math.ceil(list.length / cols), W = w * cols, H = h * rows, col = Buffer.alloc(W * H * 3, 90), cut = Buffer.alloc(W * H), dat = Buffer.alloc(W * H, 128), hw = w >> 1, hh = h >> 1
    list.forEach((s, i) => { const x0 = i % cols * w, y0 = Math.floor(i / cols) * h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, o = (y0 + y) * W + x0 + x; col[o * 3] = s.col[k * 3]; col[o * 3 + 1] = s.col[k * 3 + 1]; col[o * 3 + 2] = s.col[k * 3 + 2]; cut[o] = s.alpha[k] } for (let y = 0; y < hh; y++) for (let x = 0; x < hw; x++) for (let c = 0; c < 4; c++) dat[(y0 + y + (c >> 1) * hh) * W + x0 + x + (c & 1) * hw] = s.dat[(y * hw + x) * 4 + c] })
    const raw = (b, c) => sharp(b, { raw: { width: W, height: H, channels: c }, limitInputPixels: false }); await raw(col, 3).webp({ quality: q[0], effort: 5, smartSubsample: true }).toFile(dir + name + '-col.webp'); const grey = (b, k, v) => raw(b, 1).webp({ quality: v, effort: 5 }).toFile(dir + `${name}-${k}.webp`); await grey(cut, 'cut', q[1]); await grey(dat, 'dat', q[2])
    const err = async (b, f) => { const o = await sharp(dir + f, { limitInputPixels: false }).extractChannel(0).raw().toBuffer(); let s = 0, n = 0; for (let i = 0; i < b.length; i += 61) { s += (o[i] - b[i]) ** 2; n++ } return Math.sqrt(s / n).toFixed(1) }; log(name, W + 'x' + H, FILES(name).map(f => f + ' ' + statSync(dir + f).size).join(', '), 'error of 255: cut', await err(cut, name + '-cut.webp'), 'dat', await err(dat, name + '-dat.webp')) }
  await sheetOut('leaf', sheets, SIZE, SIZE, 8, [72, 40, 28])
  const o = new Float64Array(14), imps = [], meta = []
  for (const p of plants) {
    const v = pack(p, 0, fits); let r = 0, y0 = 1e9, y1 = 0; for (let k = 0; k < v.length / 4; k++) { unpack(v, k, o); r = Math.max(r, Math.hypot(o[0], o[2])); y1 = Math.max(y1, o[1]); y0 = Math.min(y0, o[1]) } y0 = Math.max(-0.05, y0); r *= 1.02; y1 *= 1.01
    // same model and same leaf pictures give the same far pictures: kept in data/build/veg
    const h = createHash('sha1').update(v).update(`${FW} ${AZ} ${ELS} ${SS} 2`); for (const l of new Set(Array.from({ length: v.length / 16 }, (_, k) => v[k * 16 + 1] >>> 16 & 255))) h.update(sheets[l].col).update(sheets[l].alpha).update(sheets[l].dat); const cf = `${ROOT}data/build/veg/imp_${h.digest('hex').slice(0, 16)}.v8`; meta.push({ key: p.name, box: [r, y0, y1].map(q => +q.toFixed(3)), H: +p.H.toFixed(2) }); if (existsSync(cf)) { imps.push(deserialize(readFileSync(cf))); continue }
    const W = FW * AZ, H = FW * ELS.length, im = { w: W, h: H, c: new Float32Array(W * H * 3), a: new Float32Array(W * H), n: new Float32Array(W * H * 3), z: new Float32Array(W * H), t: new Float32Array(W * H).fill(1), x: new Float32Array(W * H * 2) }, ao = new Float32Array(W * H)
    ELS.forEach((e, ej) => { for (let a = 0; a < AZ; a++) { const sy = (y1 - y0) / 2 * Math.cos(e) + r * Math.sin(e), R = resolve(shoot(v, sheets, view(a / AZ * Math.PI * 2, e), [0, (y0 + y1) / 2, 0], r, sy, FW, FW, SS), SS); for (let y = 0; y < FW; y++) for (let x = 0; x < FW; x++) { const s = y * FW + x, d = (ej * FW + y) * W + a * FW + x; im.a[d] = R.a[s]; ao[d] = clamp(R.x[s * 2]); im.x[d * 2 + 1] = R.x[s * 2 + 1]; for (let c = 0; c < 3; c++) { im.c[d * 3 + c] = R.c[s * 3 + c]; im.n[d * 3 + c] = R.n[s * 3 + c] } } } })
    const out = packSheet(im, ao); writeFileSync(cf, serialize(out)); imps.push(out); log('far pictures', p.name)
  }
  await sheetOut('imp', imps, FW * AZ, FW * ELS.length, 2, [60, 24, 18])
  const count = {}; meta.forEach(m => { m.v = count[m.key] ??= 0; count[m.key]++ })
  writeFileSync(dir + 'veg.json', JSON.stringify({ size: SIZE, cols: 8, layers: Object.keys(LAYER), fits: fits.map(f => Object.fromEntries(Object.entries(f).map(([k, q]) => [k, +q.toFixed(4)]))), bark0: BARK0, imp: { w: FW * AZ, h: FW * ELS.length, cols: 2, n: imps.length, els: ELS }, plants: meta, grass: ['lawn', 'grass', 'grassdry', 'weeds'] }))
  const total = ['models.bin.gz', 'veg.json', ...['leaf', 'imp'].flatMap(FILES)].reduce((s, f) => s + statSync(dir + f).size, 0); log('download MB', (total / 1e6).toFixed(2))
  // Everything is finished before anything is put in place: the game never sees half a set.
  if (!process.argv.includes('--stage')) { for (const f of ['models.bin.gz', ...['leaf', 'imp'].flatMap(FILES), 'veg.json']) copyFileSync(dir + f, live + f + '.new'); for (const f of ['models.bin.gz', ...['leaf', 'imp'].flatMap(FILES), 'veg.json']) renameSync(live + f + '.new', live + f); log('in place') }; void CHUNK
}
