// A square of small wind waves that repeats without a seam: slopes in r and g, height in b.
import { Rng } from '../core/rng.ts'
/** Sum of sines whose wave numbers are whole, so every one fits the tile. Spread about the +x direction; energy falls with length. */
export function waveTile(n = 256, waves = 34, seed = 5): { data: Uint8Array<ArrayBuffer>; /** real slope = (byte / 255 - 0.5) * 2 * slope; the tile's root mean square slope is then 1 */ slope: number } {
  const r = new Rng(seed), rnd = () => r.next(), sx = new Float32Array(n * n), sz = new Float32Array(n * n), h = new Float32Array(n * n), sn = new Float32Array(n), cs = new Float32Array(n)
  for (let i = 0; i < n; i++) { sn[i] = Math.sin(i / n * Math.PI * 2); cs[i] = Math.cos(i / n * Math.PI * 2) }
  for (let w = 0; w < waves; w++) {
    const k = 2 + 22 * (w / waves) ** 1.6 * (0.8 + 0.4 * rnd()), a = (rnd() + rnd() + rnd() - 1.5) * 1.15, kx = Math.round(Math.cos(a) * k), kz = Math.round(Math.sin(a) * k), kk = Math.hypot(kx, kz); if (!kk) continue
    const amp = 1 / kk ** 1.55, ph = Math.floor(rnd() * n)
    for (let z = 0, p = 0; z < n; z++) for (let x = 0; x < n; x++, p++) { const q = ((kx * x + kz * z + ph) % n + n) % n, c = cs[q] * amp; sx[p] += c * kx; sz[p] += c * kz; h[p] += sn[q] * amp }
  }
  let m = 0, mh = 0, v = 0; for (let p = 0; p < n * n; p++) { m = Math.max(m, Math.abs(sx[p]), Math.abs(sz[p])); mh = Math.max(mh, Math.abs(h[p])); v += sx[p] ** 2 + sz[p] ** 2 }
  const data = new Uint8Array(n * n * 4), b = (t: number) => Math.round(127.5 + 127.5 * t); for (let p = 0; p < n * n; p++) { data[p * 4] = b(sx[p] / m); data[p * 4 + 1] = b(sz[p] / m); data[p * 4 + 2] = b(h[p] / mh); data[p * 4 + 3] = 255 }
  return { data, slope: m / Math.sqrt(v / (n * n)) }
}
