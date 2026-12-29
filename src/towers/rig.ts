// Large plant on a roof whose place was read off a photo: steel deck with cross bracing and rows of coolers, bundle of generator flues in a
// lattice frame, silver tank, plant room. Everything else on roofs is placed by roof.ts.
import { BASE, FAR, metal, NEAR, solid, type K } from './facade.ts'
import { disc } from './ground.ts'
import { local } from './roof.ts'
import type { V3 } from '../core/mesh.ts'
export interface RigR { kind: 'deck' | 'flues' | 'tank' | 'room'; /** middle, metres east and south */ at: [number, number]; /** along the building, across it, height */ w: number; d: number; h: number; /** metres its foot lies below the main roof */ low?: number; /** coolers in a row, flues */ n?: number }
/** `ux`, `uz`: direction of the wall the plant stands along. */
export function rig(k: K, q: RigR, roof: number, ux: number, uz: number) {
  const m = k.m, y = roof - (q.low ?? 0), { w, d, h } = q, far = k.lv === FAR, base = k.lv === BASE, near = k.lv === NEAR; if (!far && !base && !near) return
  local(k, q.at[0], y, q.at[1], ux, uz, () => {
    if (q.kind === 'room') { if (!near) { solid(k, 0xeeeeea, 0.7, 0, { age: 0.4 }); m.box(0, 0, 0, w, h, d); return } metal(k, 0x5c6468); m.box(w * 0.36, 0, d / 2 + 0.02, 1, 2.1, 0.05); solid(k, 0xd4d5d1, 0.7); m.box(0, h, 0, w + 0.3, 0.16, d + 0.3, ''); return }
    if (q.kind === 'tank') { const r = Math.min(w, d) / 2; if (!near) { metal(k, 0xb9bec0, { rough: 0.3 }); m.lathe(0, 0, 0, [[r, 0], [r, h - r * 0.35], [r * 0.7, h - 0.12], [0.02, h]], far ? 8 : 20); if (base) m.box(r * 0.95, 0, -r * 0.2, r * 0.8, h * 0.9, r * 1.1) } else { metal(k, 0x8f9597); for (let e = 1.6; e < h - 1; e += 1.6) m.lathe(0, e, 0, [[r + 0.01, 0], [r + 0.05, 0.03], [r + 0.01, 0.06]], 20); for (const e of [-0.22, 0.22]) m.bar([e, 0, r + 0.12], [e, h + 0.8, r + 0.12], 0.025, 0.025, 4); for (let e = 0.3; e < h; e += 0.35) m.bar([-0.22, e, r + 0.12], [0.22, e, r + 0.12], 0.012, 0.012, 4) } return }
    if (q.kind === 'flues') { // upright pipes with flared ends, held by level frames; two of them behind cross bracing on the right
      const n = q.n ?? 8, p = w / n, X = (i: number) => -w / 2 + (i + 0.5) * p; if (far) { solid(k, 0xc9cbca, 0.6); for (let i = 0; i < n; i += 2) m.box(X(i) + p / 2, 0, 0, p * 1.1, h, d * 0.6) ; return }
      if (base) { solid(k, 0xe6e7e5, 0.5, 0.1, { age: 0.25 }); for (let i = 0; i < n; i++) for (const z of [-d / 2 + 0.35, d / 2 - 0.35]) m.bar([X(i), 0, z], [X(i), h - 0.9, z], p * 0.2, p * 0.2, 7); for (let i = 0; i < n; i++) for (const z of [-d / 2 + 0.35, d / 2 - 0.35]) m.bar([X(i), h - 0.9, z], [X(i), h, z], p * 0.22, p * 0.36, 8)
        for (const x of [-w / 2, w * 0.18, w / 2]) for (const z of [-d / 2, d / 2]) m.box(x, 0, z, 0.24, h - 2.2, 0.24, ''); for (let j = 1; j * 2.6 < h - 1.6; j++) { for (const z of [-d / 2, d / 2]) m.box(0, j * 2.6, z, w, 0.18, 0.16, ''); for (const x of [-w / 2, w / 2]) m.box(x, j * 2.6, 0, 0.16, 0.18, d, '') } }
      if (near) { solid(k, 0xdcdddb, 0.5, 0.1); const z = d / 2 + 0.02; for (let j = 0; (j + 1) * 2.6 < h - 1.6; j++) { const a = j * 2.6, b = a + 2.6; m.bar([w * 0.18, a, z], [w / 2, b, z], 0.05, 0.05, 5); m.bar([w * 0.18, b, z], [w / 2, a, z], 0.05, 0.05, 5) } solid(k, 0x2a2c2d, 0.9); for (let i = 0; i < n; i++) for (const e of [-d / 2 + 0.35, d / 2 - 0.35]) disc(m, X(i), h - 0.03, e, p * 0.33, true, 8) }
      return
    }
    // deck: columns, edge beams, crosses in every other field, coolers in two rows on top
    const f = Math.max(2, Math.round(w / 7.6)), t = 0.34, P = (i: number) => -w / 2 + i * w / f, n = q.n ?? 12
    if (!near) { solid(k, 0xe9eae8, 0.55, 0.1, { age: 0.25 }); for (const z of [-d / 2, d / 2]) { m.box(0, h - 0.5, z, w + t, 0.5, t, ''); if (base) for (let i = 0; i <= f; i++) m.box(P(i), 0, z, t, h - 0.5, t) } for (const x of [-w / 2, w / 2]) m.box(x, h - 0.5, 0, t, 0.5, d, '')
      solid(k, 0xaeb1af, 0.8); m.box(0, h - 0.62, 0, w, 0.14, d, ''); solid(k, 0x3a3e41, 0.9); m.box(0, 0, 0, w - 2.4, h - 0.62, d - 2.4)
      if (base) { solid(k, 0xe9eae8, 0.55, 0.1); for (const z of [-d / 2, d / 2]) for (let i = 0; i < f; i += 2) for (const e of [0, 1]) { const a: V3 = [P(i) + 0.2, e ? h - 0.6 : 0.1, z], b: V3 = [P(i + 1) - 0.2, e ? 0.1 : h - 0.6, z]; m.bar(a, b, 0.09, 0.09, 5) } } }
    for (const z of [-d * 0.24, d * 0.24]) for (let i = 0; i < (far ? 1 : n); i++) { const c = far ? w * 0.8 : w * 0.8 / n, x = far ? 0 : -w * 0.4 + (i + 0.5) * c; if (!near) { solid(k, 0xe4e6e4, 0.5, 0.1, { age: 0.3 }); m.box(x, h + 0.3, z, c * 0.86, 1.9, 2.4) } else { solid(k, 0x55595b, 0.8); for (const e of [-1, 1]) m.box(x, h + 0.55, z + e * 1.21, c * 0.66, 1.1, 0.03); solid(k, 0xf0f1ef, 0.5); m.lathe(x, h + 2.2, z, [[c * 0.4, 0], [c * 0.36, 0.3], [c * 0.4, 0.5]], 10); solid(k, 0x25282a, 0.8); disc(m, x, h + 2.45, z, c * 0.36, true, 10) } }
  })
}
