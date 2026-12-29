#!/usr/bin/env node
// Writes src/sky/noise.bin: a tileable 64x64x64 texture with two bytes a voxel.
//   R  Perlin-Worley mix, the billowy base shape of clouds
//   G  Worley noise in three finer octaves, eats at the edges
// Run once: node tools/heavy.mjs cpu -- node src/sky/bake-noise.mjs
import { writeFileSync } from 'node:fs'
const N = 64, out = new Uint8Array(N * N * N * 2)
let s = 12345; const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const mod = (a, n) => ((a % n) + n) % n, fade = t => t * t * t * (t * (t * 6 - 15) + 10), mix = (a, b, t) => a + (b - a) * t, clamp = v => Math.min(1, Math.max(0, v))
const worley = f => { const p = new Float32Array(f * f * f * 3); for (let i = 0; i < p.length; i++) p[i] = rnd(); return (x, y, z) => {
  x *= f; y *= f; z *= f; const cx = Math.floor(x), cy = Math.floor(y), cz = Math.floor(z); let m = 9
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const o = (mod(cz + k, f) * f * f + mod(cy + j, f) * f + mod(cx + i, f)) * 3, dx = cx + i + p[o] - x, dy = cy + j + p[o + 1] - y, dz = cz + k + p[o + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d }
  return 1 - Math.min(1, Math.sqrt(m)) } }
const perlin = f => { const g = new Float32Array(f * f * f * 3); for (let i = 0; i < g.length; i += 3) { const a = rnd() * 6.2832, b = rnd() * 2 - 1, c = Math.sqrt(1 - b * b); g[i] = c * Math.cos(a); g[i + 1] = c * Math.sin(a); g[i + 2] = b } return (x, y, z) => {
  x *= f; y *= f; z *= f; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = x - X, b = y - Y, c = z - Z, u = fade(a), v = fade(b), w = fade(c)
  const d = (i, j, k) => { const o = (mod(Z + k, f) * f * f + mod(Y + j, f) * f + mod(X + i, f)) * 3; return g[o] * (a - i) + g[o + 1] * (b - j) + g[o + 2] * (c - k) }
  return mix(mix(mix(d(0, 0, 0), d(1, 0, 0), u), mix(d(0, 1, 0), d(1, 1, 0), u), v), mix(mix(d(0, 0, 1), d(1, 0, 1), u), mix(d(0, 1, 1), d(1, 1, 1), u), v), w) } }
const P = [4, 8, 16, 32].map(perlin), W = [4, 8, 16].map(worley), D = [8, 16, 32].map(worley), R = new Float32Array(N * N * N), G = new Float32Array(N * N * N)
for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o++) {
  const a = x / N, b = y / N, c = z / N; let p = 0, amp = 1; for (const f of P) { p += f(a, b, c) * amp; amp *= 0.55 }
  p = clamp(p * 0.62 + 0.5); const w = W[0](a, b, c) * 0.625 + W[1](a, b, c) * 0.25 + W[2](a, b, c) * 0.125
  R[o] = w + (1 - w) * Math.abs(p * 2 - 1) * 0.55 * (p > 0.5 ? 1 : 0.4) + (p - 0.5) * 0.5; G[o] = D[0](a, b, c) * 0.625 + D[1](a, b, c) * 0.25 + D[2](a, b, c) * 0.125
}
// Stretch each channel so its values spread evenly between the 1st and 99th percentile.
for (const [ch, k] of [[R, 0], [G, 1]]) { const q = Float32Array.from(ch).sort(), lo = q[Math.floor(q.length * 0.01)], hi = q[Math.floor(q.length * 0.99)]; for (let i = 0; i < ch.length; i++) out[i * 2 + k] = Math.round(clamp((ch[i] - lo) / (hi - lo)) * 255); console.log('channel', k, lo.toFixed(3), hi.toFixed(3)) }
writeFileSync(new URL('./noise.bin', import.meta.url), out); console.log('noise.bin', out.length)
