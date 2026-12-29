// What makes cloth look like cloth and hair like hair, for walkers and for the rider: one small tile made at the start (128 x 128, 87 KB with its mipmaps), no file.
//   r, g  slope of soft creases a few centimetres wide and of the grain between them    b  the same as light and dark (0.5 = none)    a  mottling, for skin
// Its mipmaps fade it out with distance by themselves. guess: size and depth of the creases, by eye.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, RGBAFormat, UnsignedByteType } from 'three/webgpu'
import * as TSL from 'three/tsl'
type N = any
const { cross, dFdx, dFdy, dot, float, inverseSqrt, max, positionView, specularColor, specularColorBlended, specularF90, vec3 } = TSL as N, S = 128
/** Tiles over the picture that holds a whole person: one is about 35 cm of cloth. guess */ export const FOLD = 7
let tile: DataTexture | null = null
/** Smooth noise that repeats after `n` cells; `sx`, `sy` stretch the cells into creases. */
const noise = (seed: number, nx: number, ny: number) => {
  const g = new Float32Array(nx * ny); let h = seed; for (let i = 0; i < g.length; i++) { h = (h * 48271) % 2147483647; g[i] = h / 2147483647 }
  const s = (t: number) => t * t * (3 - 2 * t); return (x: number, y: number) => { const a = x / S * nx, b = y / S * ny, i = Math.floor(a), j = Math.floor(b), u = s(a - i), v = s(b - j), at = (p: number, q: number) => g[(q % ny) * nx + p % nx]; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v }
}
export function fabricTile() {
  if (tile) return tile
  const A = noise(11, 4, 7), B = noise(29, 9, 6), C = noise(47, 19, 23), D = noise(83, 64, 64), M = noise(131, 7, 7), h = new Float32Array(S * S), d = new Uint8Array(S * S * 4), b8 = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)))
  // Creases are ridges: sharp above, wide below.
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const r = (v: number) => 1 - Math.abs(2 * v - 1); h[y * S + x] = 0.52 * r(A(x, y)) ** 2 + 0.26 * r(B(x, y)) ** 2 + 0.12 * C(x, y) + 0.1 * D(x, y) }
  let mean = 0; for (const v of h) mean += v / h.length
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = (y * S + x) * 4, at = (i: number, j: number) => h[((y + j + S) % S) * S + (x + i + S) % S]; d[o] = b8(0.5 - (at(1, 0) - at(-1, 0)) * 2.2); d[o + 1] = b8(0.5 - (at(0, 1) - at(0, -1)) * 2.2); d[o + 2] = b8(0.5 + (h[y * S + x] - mean) * 0.9); d[o + 3] = b8(0.55 * M(x, y) + 0.3 * C(x, y) + 0.15 * D(x, y)) }
  const t = tile = new DataTexture(d, S, S, RGBAFormat, UnsignedByteType); t.name = 'fabric'; t.colorSpace = NoColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t
}
/** Tilts `n` (view space, length 1) by the slope `q` along the texture directions of `at`; tangents from the screen (Mikkelsen), nothing stored in the mesh. */
export const tilt = (n: N, at: N, q: N): N => {
  const px = dFdx(positionView), py = dFdy(positionView), ux = dFdx(at), uy = dFdy(at), a = cross(py, n), b = cross(n, px), T = a.mul(ux.x).add(b.mul(uy.x)).toVar(), B = a.mul(ux.y).add(b.mul(uy.y)).toVar(), k = inverseSqrt(max(max(dot(T, T), dot(B, B)), 1e-20))
  return T.mul(q.x.mul(k)).add(B.mul(q.y.mul(k))).add(n).normalize()
}
/** How much a surface mirrors looked at straight on (three.js gives everything 0.04, like plastic) and at a glancing angle (1 there: wet or varnished; loose fibres far less). */
export const dull = (m: N, f0: N, f90: N) => { m.setupSpecular = () => { const c = vec3(f0).toVar(); specularColor.assign(c); specularColorBlended.assign(c); specularF90.assign(float(f90)) } }
