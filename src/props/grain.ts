// Small tileable surface patterns made in code: relief (rg), brightness (b, 0.5 = unchanged), roughness (a). 256 px each.
export const GRAIN = { none: 0, concrete: 1, wood: 2, worn: 3, granite: 4, cloth: 5, plaster: 6, clutter: 7, sand: 8, brick: 9, zinc: 10 } as const
/** metres per tile */ export const GRAIN_M = [1, 1.6, 0.8, 0.9, 1.7, 0.9, 3.2, 0.5, 1.2, 0.92, 1.3]
const N = 256
export function makeGrain() {
  const L = GRAIN_M.length, out = new Uint8Array(N * N * 4 * L); let s = 1234567; const R = () => { s = Math.imul(s ^ s >>> 15, s | 1); s ^= s + Math.imul(s ^ s >>> 7, s | 61); return ((s ^ s >>> 14) >>> 0) / 4294967296 }
  const noise = (f: number, e = f) => { const g = new Float32Array(f * e); for (let i = 0; i < g.length; i++) g[i] = R(); return (x: number, y: number) => { const u = x / N * f, v = y / N * e, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), I = ((i % f) + f) % f, J = ((j % e) + e) % e, I1 = (I + 1) % f, J1 = (J + 1) % e; return (g[J * f + I] * (1 - p) + g[J * f + I1] * p) * (1 - q) + (g[J1 * f + I] * (1 - p) + g[J1 * f + I1] * p) * q } }
  const n4 = noise(4), n8 = noise(8), n16 = noise(16), n32 = noise(32), n64 = noise(64), n128 = noise(128), fb = (x: number, y: number) => n4(x, y) * 0.4 + n8(x, y) * 0.26 + n16(x, y) * 0.17 + n32(x, y) * 0.1 + n64(x, y) * 0.07, h = new Float32Array(N * N)
  const layer = (l: number, f: (x: number, y: number) => [number, number, number], bump: number) => {
    const b = new Float32Array(N * N), r = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [H, B, Q] = f(x, y); h[y * N + x] = H; b[y * N + x] = B; r[y * N + x] = Q }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (l * N * N + y * N + x) * 4, dx = (h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N]) * bump, dy = (h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]) * bump; out[o] = Math.max(0, Math.min(255, 128 - dx * 127)); out[o + 1] = Math.max(0, Math.min(255, 128 - dy * 127)); out[o + 2] = Math.max(0, Math.min(255, b[y * N + x] * 127.5)); out[o + 3] = Math.max(0, Math.min(255, r[y * N + x] * 127.5)) }
  }
  layer(0, (x, y) => [0, 0.94 + fb(x, y) * 0.12, 1], 0)
  layer(1, (x, y) => { const p = -Math.max(0, Math.min(1, (n64(x, y) - 0.9) * 14)) * 0.5; return [fb(x, y) + p * 0.3 + n128(x, y) * 0.1, 0.74 + fb(x, y) * 0.5 + p * 0.25, 1.05] }, 1.5)
  layer(2, (x, y) => { const pl = Math.floor(y / 32), e = y % 32, gap = e < 1.5 ? -1 : 0, g = Math.sin((y * 1.1 + n16(x * 0.25 + pl * 77, y) * 26) * 0.9) * 0.5; return [gap + g * 0.12 + n128(x * 0.2, y) * 0.2, (0.86 + g * 0.1 + n16(x * 0.3, y + pl * 13) * 0.24 + (R() - 0.5) * 0.04) * (gap ? 0.45 : 1) * (0.86 + ((pl * 37) % 8) * 0.035), 1.05] }, 1.6)
  // paint on steel: chips of 1 to 5 cm where it was knocked, fine scratches, a dull veil of dust
  layer(3, (x, y) => { const f = n8(x, y) * 0.34 + n16(x, y) * 0.3 + n32(x, y) * 0.22 + n64(x, y) * 0.14, c = Math.max(0, Math.min(1, (f - 0.7) * 24)), s = n128(x, y) > 0.9 ? 0.07 : 0; return [c * -0.22 + n64(x, y) * 0.05, 1.01 - c * 0.3 - s + (n4(x, y) - 0.5) * 0.14 + (n32(x, y) - 0.5) * 0.04, 1 + c * 0.5 + (n8(x, y) - 0.5) * 0.2] }, 1.6)
  layer(4, (x, y) => { const sp = n128(x, y), d = sp > 0.72 ? -0.26 : sp < 0.22 ? 0.2 : 0; return [fb(x, y) * 1.4 + n32(x, y) * 0.3, 0.78 + fb(x, y) * 0.42 + d, 1.05] }, 4)
  layer(5, (x, y) => { const w = Math.sin(x / N * 6.283 * 3 + n8(x, y) * 5) * 0.5 + Math.sin(y / N * 6.283 * 2 + n4(x, y) * 6) * 0.5, t = ((x >> 1) + (y >> 1)) & 1; return [w * 0.5, 0.95 + w * 0.07 + (t ? 0.02 : -0.02), 1] }, 3)
  layer(6, (x, y) => { const st = n64(x, 3) * n16(x, y * 0.12); return [fb(x, y) * 0.5 + n128(x, y) * 0.06, 0.82 + fb(x, y) * 0.32 - Math.max(0, st - 0.42) * 0.6, 1.05] }, 1.5)
  layer(7, (x, y) => { const c = n32(x, y), d = n64(x, y); return [c * 1.6 + d * 0.8, 0.55 + c * 0.6 + d * 0.35, 1.1] }, 2.6)
  layer(8, (x, y) => [fb(x, y) * 1.2 + n128(x, y) * 0.3, 0.8 + fb(x, y) * 0.3 + (R() - 0.5) * 0.16, 1.1], 1.8)
  layer(9, (x, y) => { const row = Math.floor(y / 32), X = (x + (row & 1) * 32) % N, m = y % 32 < 4 || X % 64 < 4, id = (row * 7 + Math.floor(X / 64) * 3) % 8; return [m ? -0.6 : n64(x, y) * 0.2, m ? 1.12 : 0.76 + id * 0.045 + n32(x, y) * 0.16, 1.05] }, 1.8)
  // hot-dip zinc gone dull: faint spangle, thin pale and dark runs down the post, a few specks of rust
  const run = noise(48, 4), wide = noise(10, 2), flake = noise(80); layer(10, (x, y) => { const q = flake(x, y), r = run(x, y); return [0, 0.97 + (r - 0.5) * 0.13 + (wide(x, y) - 0.5) * 0.14 + (Math.floor(q * 5) / 5 - 0.4) * 0.07 - (n128(x, y) > 0.965 ? 0.22 : 0), 1.02 + (r - 0.5) * 0.3 + (q - 0.5) * 0.2] }, 0)
  return { data: out, size: N, layers: L }
}
