// Tileable noise for the ground shader, made once in the worker. Four independent channels, each centred on 0.5 with a spread of about 0.17.
import { Rng } from '../core/rng.ts'
export function noiseTexture(n = 256): Uint8Array {
  const out = new Uint8Array(n * n * 4)
  for (let c = 0; c < 4; c++) {
    const f = new Float32Array(n * n); let amp = 1
    for (let cells = 4; cells <= 64; cells *= 2, amp *= 0.62) { // gradient noise, periodic
      const r = new Rng(cells * 31 + c * 977 + 5), gx = new Float32Array(cells * cells), gy = new Float32Array(cells * cells); for (let k = 0; k < cells * cells; k++) { const a = r.next() * Math.PI * 2; gx[k] = Math.cos(a); gy[k] = Math.sin(a) }
      const s = cells / n
      for (let y = 0; y < n; y++) { const v = y * s, j = v | 0, fy = v - j, sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10), j0 = j * cells, j1 = ((j + 1) % cells) * cells
        for (let x = 0; x < n; x++) { const u = x * s, i = u | 0, fx = u - i, sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10), i1 = (i + 1) % cells
          const a = gx[j0 + i] * fx + gy[j0 + i] * fy, b = gx[j0 + i1] * (fx - 1) + gy[j0 + i1] * fy, d = gx[j1 + i] * fx + gy[j1 + i] * (fy - 1), e = gx[j1 + i1] * (fx - 1) + gy[j1 + i1] * (fy - 1), p = a + (b - a) * sx, q = d + (e - d) * sx
          f[y * n + x] += amp * (p + (q - p) * sy) } }
    }
    let m = 0, q = 0; for (const v of f) m += v; m /= f.length; for (const v of f) q += (v - m) ** 2; q = Math.sqrt(q / f.length)
    for (let k = 0; k < f.length; k++) out[k * 4 + c] = Math.max(0, Math.min(255, Math.round((0.5 + (f[k] - m) / q * 0.17) * 255)))
  }
  return out
}
