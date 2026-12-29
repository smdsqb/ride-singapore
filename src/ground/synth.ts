// A made-up tile in the CONTRACTS formats: a two-lane road with kerbs, a shoulder, footpath, lawn, plaza and paint. For tests, and for looking at the
// material when public/world is not there (?synth=1). Never used with real data.
import { SURF } from '../core/surfaces.ts'
export function synthHeight(x: number, z: number) { return Math.sin(x / 90) * 0.7 + Math.cos(z / 120) * 0.9 }
const across = [ // x from, x to, surface, height
  [0, 60, 'soil', 0], [60, 96, 'grass', 0], [96, 108, 'plaza', 0], [108, 111, 'footpath', 0.17], [111, 111.18, 'kerb_bw', 0.17], [111.18, 121, 'asphalt', 0], [121, 121.2, 'kerb_yb', 0.2], [121.2, 122.8, 'median', 0.2], [122.8, 123, 'kerb_yb', 0.2],
  [123, 133, 'asphalt', 0], [133, 136, 'shoulder', 0], [136, 170, 'plot', 0], [170, 175.5, 'asphalt_old', 0], [175.5, 177, 'shoulder', 0], [177, 200, 'scrub', 0], [200, 204, 'concrete', 0], [204, 230, 'rock', 0], [230, 256, 'dirt', 0]] as const
export function synthTile(i: number, j: number): { ground: ArrayBuffer; paint: ArrayBuffer; surf: Uint8Array } {
  const V: number[][] = [], I: number[] = [], PV: number[][] = [], PI: number[] = [], X = i * 256, Z = j * 256, step = 4
  const strip = (vv: number[][], ii: number[], x0: number, x1: number, y0: number, y1: number, s: number, u0: number, u1: number, z0: number, z1: number, wear: number, nx = 0, along = false) => {
    const n = Math.max(1, Math.round((z1 - z0) / step)); for (let k = 0; k <= n; k++) { const z = z0 + (z1 - z0) * k / n, h = (x: number) => synthHeight(X + x, Z + z); const b = vv.length; vv.push([x0, h(x0) + y0, z, s, 255, nx, 0, along ? (z * 4) % 256 : u0, wear], [x1, h(x1) + y1, z, s, 255, nx, 0, along ? (z * 4) % 256 : u1, wear]); if (k) ii.push(b - 2, b, b - 1, b - 1, b, b + 1) }
  }
  let py = 0
  for (const [a, b, k, h] of across) {
    if (h !== py) { const up = h > py; strip(V, I, a, a, py, h, SURF[(up ? k : 'kerb_yb')], 0, 0, 0, 256, 0, up ? -127 : 127, true); py = h }
    const road = k.startsWith('asphalt') || k === 'concrete' || k === 'dirt', n = road ? 1 : Math.max(1, Math.round((b - a) / 8))
    for (let q = 0; q < n; q++) { const x0 = a + (b - a) * q / n, x1 = a + (b - a) * (q + 1) / n; strip(V, I, x0, x1, h, h, SURF[k], road ? 255 : Math.min(255, (x0 - a) * 64), road ? 0 : Math.min(255, (x1 - a) * 64), 0, 256, 150, 0, k.startsWith('kerb')) }
  }
  for (const c of [116.1, 128]) for (let z = 1; z < 252; z += 9) strip(PV, PI, c - 0.07, c + 0.07, 0.006, 0.006, 1, 0, 255, z, z + 3, 70)
  for (const c of [111.6, 120.7, 123.4, 132.6]) strip(PV, PI, c - 0.06, c + 0.06, 0.006, 0.006, c === 120.7 || c === 123.4 ? 2 : 1, 0, 255, 0, 256, 100)
  for (let x = 111.8; x < 120.5; x += 1) strip(PV, PI, x, x + 0.5, 0.006, 0.006, 1, 0, 255, 60, 64, 110)
  const pack = (v: number[][], ix: number[]) => { let lo = 1e9, hi = -1e9; for (const p of v) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]) } const s = Math.max(hi - lo, 0.01) / 65535, wide = v.length > 65535, b = new ArrayBuffer(20 + v.length * 12 + ix.length * (wide ? 4 : 2)), d = new DataView(b); d.setUint32(0, 0x31524748, true); d.setUint32(4, v.length, true); d.setUint32(8, ix.length, true); d.setFloat32(12, lo, true); d.setFloat32(16, s, true)
    v.forEach((p, k) => { const o = 20 + k * 12; d.setUint16(o, Math.round(p[0] / 256 * 65535), true); d.setUint16(o + 2, Math.round(p[2] / 256 * 65535), true); d.setUint16(o + 4, Math.round((p[1] - lo) / s), true); d.setUint8(o + 6, p[3]); d.setUint8(o + 7, p[4]); d.setInt8(o + 8, p[5]); d.setInt8(o + 9, p[6]); d.setUint8(o + 10, Math.round(p[7])); d.setUint8(o + 11, p[8]) })
    const at = 20 + v.length * 12; ix.forEach((q, k) => wide ? d.setUint32(at + k * 4, q, true) : d.setUint16(at + k * 2, q, true)); return b }
  const surf = new Uint8Array(1024 * 1024); for (let x = 0; x < 1024; x++) { const m = (x + 0.5) / 4, s = across.find(a => m >= a[0] && m < a[1])!, id = SURF[s[2]]; for (let z = 0; z < 1024; z++) surf[z * 1024 + x] = id }
  return { ground: pack(V, I), paint: pack(PV, PI), surf }
}
