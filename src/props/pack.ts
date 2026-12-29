// All scattered things in one file, `world/scatter/props.bin` (written by pack() in pipeline/scatter_props.py, unpacked here and in tests).
// 'PRP1', number of things, number of tiles; per tile i, j (int16) and count (uint32); then one column after another: extra (float32),
// kind, x, z (1/65535 of a 256 m tile), y (int16, cm), heading (1/65536 turn), scale (1/1000; for cables the length, 1/100 m), seed, second extra (int16, -32768 = none).
import { PROP0 } from '../core/kinds.ts'
export type Row = number[]
const TILE = 256
export class Packed {
  readonly n: number; readonly tiles = new Map<string, [number, number, number, number]>(); private a: Float32Array; private u: Uint16Array[]; private y: Int16Array; private b: Int16Array
  constructor(buf: ArrayBuffer) {
    const d = new DataView(buf); if (d.getUint32(0, true) !== 0x31505250) throw new Error('props.bin: not a PRP1 file'); const n = this.n = d.getUint32(4, true), nt = d.getUint32(8, true); let o = 12, at = 0
    for (let t = 0; t < nt; t++, o += 8) { const i = d.getInt16(o, true), j = d.getInt16(o + 2, true), c = d.getUint32(o + 4, true); this.tiles.set(i + '_' + j, [i, j, at, c]); at += c }
    this.a = new Float32Array(buf, o, n); o += n * 4; const col = () => { const c = new Uint16Array(buf, o, n); o += n * 2; return c }; const kind = col(), x = col(), z = col(); this.y = new Int16Array(buf, o, n); o += n * 2; this.u = [kind, x, z, col(), col(), col()]; this.b = new Int16Array(buf, o, n)
  }
  /** Lines of a tile as [kind, x, y, z, heading, scale or length, seed, extra, second extra]. */
  rows(key: string): Row[] {
    const t = this.tiles.get(key), out: Row[] = []; if (!t) return out; const [i, j, s, c] = t, [k, x, z, h, sc, sd] = this.u
    for (let q = s; q < s + c; q++) { const r = [k[q], (i + x[q] / 65535) * TILE, this.y[q] / 100, (j + z[q] / 65535) * TILE, h[q] * 360 / 65536, sc[q] / (k[q] === PROP0 ? 100 : 1000), sd[q], this.a[q]]; if (this.b[q] !== -32768) r.push(this.b[q]); out.push(r) }
    return out
  }
}
