// The writing half of src/core/pack.ts, used by tools/pack-dist.mjs: finds for every column of a table the way of writing it that gzip makes smallest. The result always gives back the same bytes
// (or, for JSON, the same values); pack-dist unpacks each file with the game's own reader and compares before it writes.
import { gzipSync } from 'node:zlib'
import { BYTES, JSON1 } from '../src/core/pack.ts'
const size = b => gzipSync(b, { level: 6 }).length
/** A column of whole numbers as bytes: see `column` in src/core/pack.ts for the ways. */
function write(v, w, way, x) {
  const n = v.length, o = Buffer.alloc(n * w), mask = w === 4 ? 0xffffffff : (1 << 8 * w) - 1, bits = 32 - 8 * w; let top = 0
  for (let i = 0; i < n; i++) {
    let e = v[i]; if (way === 4) { e = top - v[i]; if (v[i] >= top) top = v[i] + 1 }
    else if (way) { const p = way === 1 ? i ? v[i - 1] : 0 : way === 3 ? i >= x ? v[i - x] : 0 : i % x ? i >= x ? v[i - 1] + v[i - x] - v[i - x - 1] : v[i - 1] : i ? v[i - x] : 0; e = (v[i] - p) << bits >> bits; if (w > 1) e = e << 1 ^ e >> 31 }
    e = (e & mask) >>> 0; for (let j = 0; j < w; j++) o[j * n + i] = e >>> 8 * j
  }
  return o
}
const best = (v, w, ways) => ways.map(([way, x]) => ({ way, x, d: write(v, w, way, x) })).map(c => ({ ...c, size: size(c.d) })).sort((a, b) => a.size - b.size)[0]
const pull = (b, at, step, n, w) => { const o = w === 1 ? new Uint8Array(n) : w === 2 ? new Uint16Array(n) : new Int32Array(n); for (let i = 0, p = at; i < n; i++, p += step) o[i] = w === 1 ? b[p] : w === 2 ? b.readUInt16LE(p) : b.readInt32LE(p); return o }
/** `parts`: { at, n, step, w: [bytes of each column], ways } in the order of the file; what no part covers is taken over as it is. */
export function packBytes(b, parts) {
  const cols = [], plain = (at, n) => { if (n > 0) cols.push({ at, step: 1, n, w: 1, way: 0, x: 0, d: b.subarray(at, at + n) }) }; let end = 0
  for (const p of parts) { plain(end, p.at - end); let k = 0; for (const w of p.w) { const c = best(pull(b, p.at + k, p.step, p.n, w), w, p.ways ?? [[0, 0], [1, 0]]); cols.push({ at: p.at + k, step: p.step, n: p.n, w, ...c }); k += w } if (k !== p.step) throw new Error('columns do not fill the row'); end = p.at + p.n * p.step }
  plain(end, b.length - end); const h = Buffer.alloc(12 + cols.length * 20); h.writeUInt32LE(BYTES, 0); h.writeUInt32LE(b.length, 4); h.writeUInt32LE(cols.length, 8)
  cols.forEach((c, i) => [c.at, c.step, c.n, c.w | c.way << 8, c.x].forEach((v, j) => h.writeUInt32LE(v, 12 + i * 20 + j * 4))); return Buffer.concat([h, ...cols.map(c => c.d)])
}
/** What is known about the files, by path under dist: the parts of each. Others are left to plain gzip. */
export function parts(path, b, json) {
  const corner = [[0, 0], [1, 0], [3, 3], [4, 0]]
  if (/^world\/(ground|paint)\/t_/.test(path) && b.readUInt32LE(0) === 0x31524748) { const nv = b.readUInt32LE(4), ni = b.readUInt32LE(8), w = nv > 65535 ? 4 : 2; return b.length === 20 + nv * 12 + ni * w ? [{ at: 20, n: nv, step: 12, w: [2, 2, 2, 1, 1, 1, 1, 1, 1] }, { at: 20 + nv * 12, n: ni, step: w, w: [w], ways: corner }] : null }
  if (path === 'world/height.bin') { const nx = json('world/height.json').nx; return [{ at: 0, n: b.length / 2, step: 2, w: [2], ways: [[2, nx]] }] }
  if (path === 'assets/people/people-mesh.bin.gz') { const m = json('assets/people/people.json').mesh; return [{ at: 0, n: m.vertices, step: m.stride, w: Array(m.stride).fill(1) }, { at: m.indexOffset, n: m.indices, step: 2, w: [2], ways: corner }] }
  const anim = /^assets\/people\/(\w+)-anim\.bin\.gz$/.exec(path); if (anim) { const a = json(`assets/people/${anim[1]}.json`).anim, row = b.length / a.rows / 2; if (Number.isInteger(row)) return [{ at: 0, n: b.length / 2, step: 2, w: [2], ways: [[0, 0], [3, 4], [3, row]] }] }
  const step = { 'assets/audio/places.bin.gz': 14, 'assets/ui/footprints.bin': 4 }[path]; if (step) return [{ at: 0, n: Math.floor(b.length / step), step, w: Array(step).fill(1) }]
  return null
}

const flat = l => l.every(v => v === l[0] && !Object.is(v, -0))
/** Describes a list of values and adds its columns to `out`. */
function kind(l, out) {
  if (l.length && typeof l[0] !== 'object' && flat(l) || l.length && l.every(v => v === null)) return ['c', l[0]]
  const what = v => v === null ? 'null' : Array.isArray(v) ? 'list' : typeof v, kinds = [...new Set(l.map(what))]
  if (kinds.length > 1) { const w = kind(l.map(v => kinds.indexOf(what(v))), out); return ['u', w, kinds.map(k => { const q = l.filter(v => what(v) === k); return [q.length, kind(q, out)] })] }
  if (!l.length) return ['t', []]
  if (kinds[0] === 'number') {
    for (let s = 1; s <= 1e6; s *= 10) { const v = l.map(q => Math.round(q * s)); if (!v.every((q, i) => Math.abs(q) < 2 ** 31 && Object.is((q | 0) / s, l[i]))) continue; let m = 0; for (const q of v) m = Math.max(m, q < 0 ? -q : q + 1); const w = m <= 128 ? 1 : m <= 32768 ? 2 : 4, c = best(v, w, [[0, 0], [1, 0]]); out.push(c.d); return ['n', s, w, c.way, c.x] }
    const o = Buffer.alloc(l.length * 8), t = Buffer.alloc(8); l.forEach((v, i) => { t.writeDoubleLE(v); for (let j = 0; j < 8; j++) o[j * l.length + i] = t[j] }); out.push(o); return ['f']
  }
  if (kinds[0] === 'string') { const d = [...new Set(l)]; return d.length > l.length * 0.7 ? ['t', l] : ['s', d, kind(l.map((m => v => m.get(v))(new Map(d.map((v, i) => [v, i])))), out)] }
  if (kinds[0] === 'boolean') { out.push(Buffer.from(l.map(Number))); return ['b'] }
  if (kinds[0] === 'list') { const n = l[0].length; if (n && n < 9 && l.every(v => v.length === n)) return ['T', Array.from({ length: n }, (_, i) => kind(l.map(v => v[i]), out))]; const w = kind(l.map(v => v.length), out), all = l.flat(1); return ['a', w, kind(all, out), all.length] }
  const sets = [], at = new Map(), which = l.map(v => { const k = Object.keys(v), s = JSON.stringify(k); let i = at.get(s); if (i === undefined) { at.set(s, i = sets.length); sets.push(k) } return i }), w = sets.length > 1 ? kind(which, out) : 0, cols = {}
  for (const q of new Set(sets.flat())) { const c = l.filter(v => q in v).map(v => v[q]); cols[q] = [c.length, kind(c, out)] } return ['o', sets, w, cols]
}
export function packJson(value) { const out = [], text = Buffer.from(JSON.stringify(kind([value], out))), h = Buffer.alloc(8); h.writeUInt32LE(JSON1, 0); h.writeUInt32LE(text.length, 4); return Buffer.concat([h, text, ...out]) }
