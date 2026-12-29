// Rough granite wall round the planted medians of the inner road, from the crossing at (-262,-125) to the loop at (405,230). Lines traced from the baked ground (public/world/surf).
// photo 65773: coursed blocks, coping painted in white and dark grey-green blocks about 0.55 m long, a small yellow reflector on it every 6 m, round ends.
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { P } from '../mindspace/kit'
import { detail } from '../mindspace/late'
import { BASE, MEDIAN, type Draw } from './site'
import { HIGH } from './walls'
const HALF = 0.19
const ring = (from: number, to: number): Draw => (m, ctx, near) => {
  if (!near) return; const g = BASE(ctx); for (const p of MEDIAN.slice(from, to)) {
    const n = p.length, d = p.map((a, i) => { const b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L, L] as const }); let area = 0; p.forEach((a, i) => { const b = p[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1] }); const s = area > 0 ? 1 : -1
    // Corner points of the outer and the inner face, on the mean of the two normals. Outward of a ring that runs with s > 0 is (dz, -dx).
    const off = (w: number) => p.map((a, i): P => { const u = d[(i + n - 1) % n], v = d[i], x = (u[1] + v[1]) * s, z = -(u[0] + v[0]) * s, l = Math.hypot(x, z) || 1, c = Math.max(0.6, (x * v[1] * s - z * v[0] * s) / l); return [a[0] + x / l * w / c, a[1] + z / l * w / c] }), O = off(HALF), I = off(-HALF); let run = 0, next = 2
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, L = d[i][2], k = Math.max(1, Math.round(L / 9)); for (let c = 0; c < k; c++) { const mix = (r: readonly P[], t: number): P => [r[i][0] + (r[j][0] - r[i][0]) * t, r[i][1] + (r[j][1] - r[i][1]) * t], t0 = c / k, t1 = (c + 1) / k, a = mix(O, t0), b = mix(O, t1), a1 = mix(I, t0), b1 = mix(I, t1), Ya = g(...mix(p, t0)), Yb = g(...mix(p, t1)), ya = Ya, yb = Yb, w = L / k, u0 = run, u1 = run + w, h = HIGH - 0.13
        // s > 0: seen from outside the ring runs right to left, so the quads take the points the other way round.
        const up = (A: P, B: P, y0: number, y1: number, e = 0, ya = Ya, yb = Yb) => { const q = (r: P, y: number): [number, number, number] => [r[0] + d[i][1] * s * e, y, r[1] - d[i][0] * s * e]; if (s > 0) m.quad(q(B, yb + y0), q(A, ya + y0), q(A, ya + y1), q(B, yb + y1), -u1, y0, -u0, y1); else m.quad(q(A, ya + y0), q(B, yb + y0), q(B, yb + y1), q(A, ya + y1), u0, y0, u1, y1) }, top = (y: number) => { if (s > 0) m.quad([b[0], yb + y, b[1]], [a[0], ya + y, a[1]], [a1[0], ya + y, a1[1]], [b1[0], yb + y, b1[1]], -u1, 0, -u0, HALF * 2); else m.quad([a[0], ya + y, a[1]], [b[0], yb + y, b[1]], [b1[0], yb + y, b1[1]], [a1[0], ya + y, a1[1]], u0, 0, u1, HALF * 2) }
        m.look({ tex: TEX.stone_rubble, col: 0x857b6f, rough: 0.95, age: 0.5 }); up(a, b, -0.35, h); up(b1, a1, 0, HIGH, 0, Yb, Ya); m.look({ col: 0xd3d3cc, rough: 0.85, age: 0.55 }); up(a, b, h, HIGH, 0.02); top(HIGH)
        m.look({ tex: PATTERN.bars, pitch: 1.1, fill: 0.5, col: 0x47524d, rough: 0.85, age: 0.5 }, BUCKET.CUT); up(a, b, h, HIGH, 0.028); top(HIGH + 0.006)
        for (; next < run + w; next += 6) { const t = (next - run) / w, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, X = a1[0] + (b1[0] - a1[0]) * t, Z = a1[1] + (b1[1] - a1[1]) * t; detail(m, m => { m.look({ col: 0xe0a91c, rough: 0.5, glow: 0.08 }); m.push().move((x * 3 + X) / 4, ya + (yb - ya) * t + HIGH, (z * 3 + Z) / 4).turn(Math.atan2(d[i][1], d[i][0]) * 180 / Math.PI).box(0, 0, 0, 0.12, 0.09, 0.09); m.pop() }) } run += w } }
  }
}
export const median: [string, Draw][] = [['median 1', ring(0, 2)], ['median 2', ring(2, 3)], ['median 3', ring(3, 4)]]
