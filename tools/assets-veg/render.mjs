// Photographs packed plants with the software rasteriser: far-foliage pictures, impostor frames and preview shots.
import { Raster, clamp, V } from './lib.mjs'
import { BARK0, SIZE } from './sheets.mjs'
import { Packer, unfold, unpack, BARKED } from '../../src/veg/expand.ts'
BARKED.from = BARK0
export const pack = (p, lod, fits) => { const A = new Uint32Array((p.q[lod] + 8) * 16), k = new Packer(A); unfold(k, p, lod, fits); return A.slice(0, k.n * 4) }
export const linear = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
/** Tint of a card: must match the shader in src/veg/material.ts. */
export const tint = (t, o) => { const k = (t - 0.5) * 2, l = 1 + 0.24 * k; o[0] = l * (1 + 0.1 * k); o[1] = l; o[2] = l * (1 - 0.12 * k); return o }
const smoother = { out: new Float64Array(14) }
/** Orthographic view. ax: { r, u, f } right, up and towards-viewer unit vectors; ctr world point at the middle; sx, sy half extents (m).
 *  Extra channels: light (ao) and see-through. keep(x, y, z) may drop quads. */
export function shoot(verts, sheets, ax, ctr, sx, sy, W, H, ss, keep) {
  const R = new Raster(W * ss, H * ss), n = verts.length / 4, kx = R.w / 2 / sx, ky = R.h / 2 / sy, o = smoother.out, tc = [1, 1, 1], { r, u, f } = ax, Q = [0, 1, 2, 3].map(() => new Float64Array(8)), extra = new Float64Array(4)
  for (let q = 0; q < n; q += 4) {
    let L = 0, tn = 0, mx = 0, my = 0, mz = 0; for (let j = 0; j < 4; j++) { unpack(verts, q + j, o); const x = o[0] - ctr[0], y = o[1] - ctr[1], z = o[2] - ctr[2], v = Q[j]; mx += o[0] / 4; my += o[1] / 4; mz += o[2] / 4; v[0] = (x * r[0] + y * r[1] + z * r[2]) * kx + R.w / 2; v[1] = R.h / 2 - (x * u[0] + y * u[1] + z * u[2]) * ky; v[2] = x * f[0] + y * f[1] + z * f[2]; v[3] = o[3] * r[0] + o[4] * r[1] + o[5] * r[2]; v[4] = o[3] * u[0] + o[4] * u[1] + o[5] * u[2]; v[5] = o[9]; v[6] = o[6]; v[7] = o[7]; L = o[8]; tn = o[13] }
    if (keep && !keep(mx, my, mz)) continue; const S = sheets[L], bark = L >= BARK0, c = S.col, a = S.alpha, d = S.dat, h = SIZE / 2; tint(tn, tc); if (bark) tc[0] = tc[1] = tc[2] = 1
    const shade = (s, t, out, nx, ny, ao) => { let x = (s * SIZE) | 0, y = ((1 - t) * SIZE) | 0; if (bark) { x = ((x % SIZE) + SIZE) % SIZE; y = ((y % SIZE) + SIZE) % SIZE } else { x = x < 0 ? 0 : x > SIZE - 1 ? SIZE - 1 : x; y = y < 0 ? 0 : y > SIZE - 1 ? SIZE - 1 : y } const k = y * SIZE + x; if (a[k] < 110) return false; const m = ((y >> 1) * h + (x >> 1)) * 4; out[0] = linear[c[k * 3]] * tc[0]; out[1] = linear[c[k * 3 + 1]] * tc[1]; out[2] = linear[c[k * 3 + 2]] * tc[2]; const pk = 0.55; let X = nx + (d[m] / 127.5 - 1) * pk, Y = ny + (d[m + 1] / 127.5 - 1) * pk, Z = Math.sqrt(Math.max(0.02, 1 - nx * nx - ny * ny)); const l = 1 / Math.hypot(X, Y, Z); out[3] = X * l; out[4] = Y * l; out[5] = Z * l; out[6] = ao * (0.35 + 0.65 * d[m + 2] / 255); out[7] = d[m + 3] / 255 }
    R.tri(Q[0], Q[1], Q[2], shade); R.tri(Q[0], Q[2], Q[3], shade)
  }
  void extra; return R
}
/** View axes for a compass-like azimuth a (radians, 0 looks along -z towards the plant from +z) and elevation e. */
export const view = (a, e) => { const f = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], r = [Math.cos(a), 0, -Math.sin(a)]; return { f, r, u: V.cross(f, r) } }
/** Rough sunlit picture for checking shapes and colours without the GPU. */
export function preview(verts, sheets, a, e, W, H, sx, sy, ctr, sunA = 0.9, sunE = 0.75, ss = 3) {
  const ax = view(a, e), R = shoot(verts, sheets, ax, ctr, sx, sy, W, H, ss), sv = view(a + sunA, sunE), ex = Math.max(sx, sy) * 1.25, M = 1024, sh = shoot(verts, sheets, sv, ctr, ex, ex, M, M, 1), out = Buffer.alloc(W * H * 3), sun = [2.5, 2.25, 1.85], sky = [0.5, 0.62, 0.8], gnd = [0.26, 0.23, 0.18], ls = [V.dot(sv.f, ax.r), V.dot(sv.f, ax.u), V.dot(sv.f, ax.f)], acc = new Float32Array(3)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    acc.fill(0); for (let q = 0; q < ss; q++) for (let p = 0; p < ss; p++) {
      const x = i * ss + p, y = j * ss + q, k = y * R.w + x; if (!R.a[k]) { const t = y / R.h; acc[0] += 0.42 + 0.3 * t; acc[1] += 0.56 + 0.24 * t; acc[2] += 0.78 + 0.1 * t; continue }
      const px = (x + 0.5 - R.w / 2) / R.w * 2 * sx, py = (R.h / 2 - y - 0.5) / R.h * 2 * sy, pz = R.z[k], w = [0, 1, 2].map(m => ax.r[m] * px + ax.u[m] * py + ax.f[m] * pz), X = (V.dot(w, sv.r) / ex * 0.5 + 0.5) * M | 0, Y = (0.5 - V.dot(w, sv.u) / ex * 0.5) * M | 0, Z = V.dot(w, sv.f); let lit = 0; for (let m = 0; m < 5; m++) { const s = clamp(Y + (m === 1) - (m === 2), 0, M - 1) * M + clamp(X + (m === 3) - (m === 4), 0, M - 1); if (!(sh.a[s] && sh.z[s] > Z + 0.12)) lit += 0.2 }
      const nl = R.n[k * 3] * ls[0] + R.n[k * 3 + 1] * ls[1] + R.n[k * 3 + 2] * ls[2], ao = R.x[k * 2], th = R.x[k * 2 + 1], up = V.dot([ax.r[1], ax.u[1], ax.f[1]], [R.n[k * 3], R.n[k * 3 + 1], R.n[k * 3 + 2]]) * 0.5 + 0.5, dif = clamp((nl + 0.25) / 1.25) * lit, tr = th * clamp(0.35 - nl * 0.6) * lit * 0.55
      for (let c = 0; c < 3; c++) { const al = R.c[k * 3 + c], tc = [1.1, 1.15, 0.5][c]; acc[c] += al * (sun[c] * (dif + tr * tc) + (gnd[c] * (1 - up) + sky[c] * up) * ao * 0.95) }
    }
    for (let c = 0; c < 3; c++) { let v = acc[c] / (ss * ss) * 1.25; v = v * (2.51 * v + 0.03) / (v * (2.43 * v + 0.59) + 0.14); out[(j * W + i) * 3 + c] = Math.round(clamp(v) ** (1 / 2.2) * 255) }
  }
  return out
}
