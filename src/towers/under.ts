// Towers still going up: bare frame, props, net, hoist, and the crane (its slewing half is a model of its own).
import { BUCKET, PATTERN } from '../core/mesh.ts'
import type { Mesher } from '../core/mesh.ts'
import { BASE, clad, CLOSE, FAR, metal, NEAR, solid, type K } from './facade.ts'
import { cap } from './ground.ts'
import { local } from './roof.ts'
import { face, ledge, post, rail } from './wall.ts'
import { at, boxOf, distTo, inside, type P2, type Ring } from './poly.ts'
import { rnd, shade } from './recipe.ts'
const GREY = 0xa19c93
/** Slabs and columns from y0 upwards. The core stands a storey above the last slab. */
export function skeleton(k: K, g: Ring, y0: number, n: number, fh: number, net: number, edge = 0) {
  const m = k.m, top = y0 + n * fh, b = boxOf(g.p), far = k.lv === FAR
  if (far) { const nf = Math.max(1, Math.round(n / 2)), H = top - y0; for (const R of g.runs) { solid(k, 0x3c3a38, 0.95); face(m, R, 0, R.L, y0, top, -1.2); clad(k, GREY, 'concrete', { tex: 0 }); for (let f = 0; f <= nf; f++) face(m, R, 0, R.L, Math.max(y0, y0 + f * H / nf - 0.5), y0 + f * H / nf, 0); if (edge) { solid(k, shade(edge, -0.15), 0.95); for (let f = 1; f <= nf; f++) face(m, R, 0, R.L, y0 + f * H / nf - 0.4, y0 + f * H / nf + 1.6, 0.5); clad(k, GREY, 'concrete', { tex: 0 }) } const c = Math.max(1, Math.round(R.L / 14)); for (let i = 0; i <= c; i++) post(m, R, R.L * i / c, 1, y0, top, -0.4, -0.3) } clad(k, GREY, 'concrete', { tex: 0 }); cap(m, g.p, top); return }
  const inner: P2[] = []; for (let u = -b.hw + 4; u < b.hw; u += 8) for (let v = -b.hd + 4; v < b.hd; v += 8) { const x = b.x + b.ux * u - b.uz * v, z = b.z + b.uz * u + b.ux * v; if (inside(g.p, x, z) && distTo(g.p, x, z) > 2.5) inner.push([x, z]) }
  if (k.lv === BASE) {
    clad(k, GREY, 'concrete'); for (let f = 1; f <= n; f++) { const y = y0 + f * fh; for (const R of g.runs) face(m, R, 0, R.L, y - 0.28, y, 0); cap(m, g.p, y); cap(m, g.p, y - 0.28, false) }
    for (const R of g.runs) { const c = Math.max(1, Math.round(R.L / 7)); if (R.L > 2) for (let i = 0; i <= c; i++) { const s = Math.min(R.L - 0.7, Math.max(0.7, R.L * i / c)); post(m, R, s, 0.6, y0, top + 0.02, -1, -0.35); face(m, R, s - 0.3, s + 0.3, y0, top, -1, 99, 0, 0, 1, 1, true) } }
    for (const [x, z] of inner) local(k, x, y0, z, b.ux, b.uz, () => m.box(0, 0, 0, 0.6, n * fh, 0.6, 'tb')); const cw = Math.min(6, b.hw * 0.4), cd = Math.min(4, b.hd * 0.4); local(k, b.x, y0, b.z, b.ux, b.uz, () => m.box(0, 0, 0, cw * 2, n * fh + fh * 0.9, cd * 2, 'b'))
    // Net along every slab edge, on brackets that stand out; the last storeys are hooded completely.
    if (edge) for (const R of g.runs) for (let f = 1; f <= n; f++) { const y = y0 + f * fh, hood = f > n - 3; m.look({ tex: PATTERN.net, pitch: 0.05, fill: 0.72, col: shade(edge, (rnd(k.seed, 660 + R.id, f) - 0.5) * 0.3), rough: 0.9, age: 0.5 }, BUCKET.CUT); face(m, R, 0, R.L, y - (hood ? fh - 0.3 : 0.5), y + 1.15, hood ? 1 : 0.9); clad(k, GREY, 'concrete', { tex: 0 }); rail(m, R, 0, R.L, y - 0.24, y - 0.02, 0, 0.85) }
    // Green safety net in patches, as it is really hung; brick infill on the lower floors.
    for (const R of g.runs) { const c = Math.max(1, Math.round(R.L / 6)); for (let i = 0; i < c; i++) for (let f = 0; f < n; f++) { const e = rnd(k.seed, 600 + R.id, i * 7 + (f >> 2)), a = R.L * i / c, w = R.L * (i + 1) / c, y = y0 + f * fh; if (e < net) { m.look({ tex: PATTERN.net, pitch: 0.05, fill: 0.62, col: 0x2f7d4f, rough: 0.9, age: 0.5 }, BUCKET.CUT); face(m, R, a + 0.05, w - 0.05, y + 0.1, y + fh + 0.05, 0.45 + rnd(k.seed, 640, i + f * 3) * 0.12) } else if (f < n * 0.45 && e > 0.55 && i % 5 !== 2) { solid(k, 0xa9a39a, 0.95, 0, { tex: k.tex.brick && k.seed & 1 ? k.tex.brick : 0, age: 0.2 }); face(m, R, a + 0.3, w - 0.3, y, y + fh - 0.28, -0.5); solid(k, 0x26282a, 0.9); face(m, R, a + (w - a) * 0.3, a + (w - a) * 0.7, y + 0.9, y + 2.3, -0.49) } } }
  }
  if (k.lv === NEAR) {
    metal(k, 0x8a6a3a, { rough: 0.8, metal: 0.3 }); const y = top - fh; for (const [x, z] of inner) for (const [u, v] of [[2, 0], [-2, 0], [0, 2], [2, 2], [4, 2]] as const) if (inside(g.p, x + u, z + v)) m.bar([x + u, y, z + v], [x + u, top - 0.28, z + v], 0.035, 0.035, 4)
    metal(k, 0x7a4a34, { rough: 0.9, metal: 0.2 }); for (const [x, z] of inner) for (const [u, v] of [[0.2, 0.2], [-0.2, 0.2], [0.2, -0.2], [-0.2, -0.2]]) m.bar([x + u, top, z + v], [x + u, top + 1.1, z + v], 0.016, 0.016, 3)
    for (const R of g.runs) { const c = Math.max(1, Math.round(R.L / 7)); for (let i = 0; i <= c; i++) { const p = at(R, Math.min(R.L - 0.7, Math.max(0.7, R.L * i / c)), -0.7); for (const u of [-0.2, 0.2]) m.bar([p[0] + u, top, p[1]], [p[0] + u, top + 1.2, p[1]], 0.016, 0.016, 3) } metal(k, 0xc9a227, { metal: 0.3 }); for (let f = Math.floor(n * 0.5); f <= n; f++) for (const e of [0.55, 1.05]) rail(m, R, 0, R.L, y0 + f * fh + e, y0 + f * fh + e + 0.04, -0.12, -0.08, false, true, false); metal(k, 0x7a4a34, { rough: 0.9, metal: 0.2 }) }
    // Passenger hoist on the longest wall
    const R = g.runs.reduce((a, c) => c.L > a.L ? c : a), s = R.L * 0.32, [x, z, nx, nz] = at(R, s, 0.9); local(k, x, y0, z, nz, -nx, () => { metal(k, 0xb5482c, { metal: 0.3 }); for (const [u, v] of [[0.35, 0.35], [-0.35, 0.35], [0.35, -0.35], [-0.35, -0.35]]) m.box(u, 0, v, 0.08, n * fh + 3, 0.08, 'b'); for (let y = 0; y < n * fh + 2; y += 1.5) { m.box(0, y, 0.35, 0.7, 0.05, 0.05); m.box(0, y, -0.35, 0.7, 0.05, 0.05) } solid(k, 0xd9a92a, 0.6, 0.2); m.box(1.2, n * fh * 0.62, 0, 1.4, 2.4, 1.6); solid(k, 0x2b2f31, 0.8); m.box(1.2, n * fh * 0.62 + 1, 0.81, 1, 0.9, 0.02) })
  } void ledge; void CLOSE
}
/** Fixed mast of the crane beside the tower; returns nothing, but notes where the slewing half sits. */
export function craneMast(k: K, x: number, z: number, y0: number, top: number, jib: number) {
  const m = k.m, w = 0.95, col = [0xd9a520, 0xc8452c, 0xe6e4dc][k.seed % 3]; if (k.lv === FAR) { metal(k, col, { metal: 0.2 }); m.box(x, y0, z, 0.9, top - y0, 0.9, 'b'); return }
  if (k.lv === 5) { k.out.cranes.push(x, top, z, jib, rnd(k.seed, 640)); k.out.lights.push(x, top + 7.6, z, 0.3) }
  if (k.lv !== BASE) return; metal(k, col, { metal: 0.25, rough: 0.55 }); for (const [u, v] of [[w, w], [w, -w], [-w, w], [-w, -w]]) m.box(x + u, y0, z + v, 0.2, top - y0, 0.2, 'b'); const n = Math.round((top - y0) / 2.2), h = (top - y0) / n
  for (let i = 0; i < n; i++) { const a = y0 + i * h, b = a + h, f = i % 2 ? 1 : -1; m.bar([x - w * f, a, z + w], [x + w * f, b, z + w], 0.06, 0.06, 3).bar([x - w * f, a, z - w], [x + w * f, b, z - w], 0.06, 0.06, 3).bar([x + w, a, z - w * f], [x + w, b, z + w * f], 0.06, 0.06, 3).bar([x - w, a, z - w * f], [x - w, b, z + w * f], 0.06, 0.06, 3) }
  solid(k, GREY, 0.95); m.box(x, y0 - 1, z, 5, 1.4, 5)
}
/** The half that turns: cab, jib along +x, counter-jib, ties, trolley and hook. Origin on the slewing ring. */
export function craneJib(m: Mesher, L = 48) {
  const lat = (x0: number, x1: number, h: number, w: number) => { const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 2)), s = (x1 - x0) / n; m.bar([x0, 0.2, w], [x1, 0.2, w], 0.07, 0.07, 4).bar([x0, 0.2, -w], [x1, 0.2, -w], 0.07, 0.07, 4).bar([x0, 0.2 + h, 0], [x1, 0.2 + h * 0.8, 0], 0.08, 0.07, 4); for (let i = 0; i < n; i++) { const a = x0 + i * s, c = a + s / 2, b = a + s; for (const e of [w, -w]) m.bar([a, 0.2, e], [c, 0.2 + h * 0.9, 0], 0.035, 0.035, 3).bar([c, 0.2 + h * 0.9, 0], [b, 0.2, e], 0.035, 0.035, 3); m.bar([a, 0.2, w], [b, 0.2, -w], 0.03, 0.03, 3) } }
  m.look({ col: 0xd9a520, rough: 0.55, metal: 0.25, age: 0.4 }); m.box(0, -0.6, 0, 2.4, 0.8, 2.4, ''); lat(1.2, L, 1.5, 0.65); lat(-1.2, -14, 1.1, 0.65); m.bar([-0.6, 0.2, 0.6], [0, 7.4, 0], 0.1, 0.07, 4).bar([0.6, 0.2, 0.6], [0, 7.4, 0], 0.1, 0.07, 4).bar([-0.6, 0.2, -0.6], [0, 7.4, 0], 0.1, 0.07, 4).bar([0.6, 0.2, -0.6], [0, 7.4, 0], 0.1, 0.07, 4)
  m.look({ col: 0x4c5052, rough: 0.6, metal: 0.6 }); m.bar([0, 7.3, 0], [L * 0.62, 1.7, 0], 0.035, 0.035, 4).bar([0, 7.3, 0], [L * 0.3, 1.8, 0], 0.035, 0.035, 4).bar([0, 7.3, 0], [-12.5, 1.3, 0], 0.04, 0.04, 4)
  m.look({ col: 0x9d978d, rough: 0.95 }); for (let i = 0; i < 4; i++) m.box(-13.4 + i * 0.85, -1.9, 0, 0.7, 2.4, 1.3, ''); m.look({ col: 0xf0efe9, rough: 0.5 }); m.box(1.7, -1.7, 1.5, 1.6, 1.9, 1.3, ''); m.look({ col: 0x1f2a30, rough: 0.2 }); m.box(2.52, -1.1, 1.5, 0.04, 1.1, 1.1); m.box(1.7, -1.1, 2.17, 1.3, 1, 0.04)
  const t = L * 0.58; m.look({ col: 0x3b3f41, rough: 0.6, metal: 0.5 }); m.box(t, -0.35, 0, 1.4, 0.5, 1.2, ''); m.bar([t - 0.25, -0.3, 0], [t - 0.1, -26, 0], 0.03, 0.03, 3).bar([t + 0.25, -0.3, 0], [t + 0.1, -26, 0], 0.03, 0.03, 3); m.look({ col: 0xd9a520, rough: 0.5 }); m.box(t, -26.9, 0, 0.5, 0.9, 0.4, ''); m.look({ col: 0x8a8278, rough: 0.9 }); m.box(t, -29, 0, 2.4, 0.5, 1.2, '')
}
