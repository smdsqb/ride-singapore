import type { Mesher, V3 } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { foot, on, rnd, ROCK, sc, uw, type P } from './frame'
import { WIDE } from './road'
import type { Piece } from './blocks'
const mix = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Height of the cut above its foot: 17 m beside the lay-by, less towards the twin block (measured on Knowledge_City_2.jpg, +-2 m). */
export const crest = (u: number) => u < 0 || u > ROCK.len ? 0 : (u < 8 ? 9 + 9 * ss(0, 8, u) : u < 64 ? 18 : u < 80 ? mix(18, 13.5, ss(64, 80, u)) : u < 120 ? mix(13.5, 10, ss(80, 120, u)) : u < 190 ? mix(10, 8, ss(120, 190, u)) : mix(8, 1.5, ss(190, ROCK.len, u))) + (rnd(Math.floor(u / 6)) - 0.5) * 2 * ss(0, 20, u)
/** How far the top of the face lies behind its foot. */
export const lean = (u: number) => mix(2.4, 10, ss(66, 112, u))
/** Depth of the hill behind the face, up to the curved road. */
export const depth = (u: number) => u < 120 ? mix(57.7, 43.7, ss(0, 120, u)) : mix(43.7, 51.7, ss(120, 200, u))
/** Height of the hill at u, w metres behind the foot of the face, and how far back it still is `h` high. */
export const rise = (u: number, w: number) => { const l = lean(u), D = Math.max(l + 6, depth(u)); return w < l ? crest(u) * Math.max(0, w) / l : w >= D ? 0 : crest(u) * Math.cos((w - l) / (D - l) * Math.PI / 2) ** 0.7 }
export const reach = (u: number, h: number) => { const H = crest(u), l = lean(u), D = Math.max(l + 6, depth(u)); return H <= h ? 0 : mix(l, D, Math.acos((h / H) ** (1 / 0.7)) * 2 / Math.PI) }
/** Jointed granite: each block (Voronoi cell in the plane of the cut) is one tilted plane, pushed in or out; cracks run where blocks meet. `d2` is the plane of the next block at the same place. */
interface Block { id: number; d: number; d2: number; c: number; crack: number }
/** The nearest and the second nearest block at (u, v): distance, place in the grid and middle. Kept in numbers, since the rock asks 15,000 times. */
const O = { d: 0, q: 0, r: 0, x: 0, y: 0, e: 0, Q: 0, R: 0, X: 0, Y: 0, a: 0, b: 0 }
function cells(u: number, v: number, su: number, sv: number, k: number) {
  const a = (u + v * 0.25) / su, b = v / sv, i = Math.floor(a), j = Math.floor(b); let d1 = 9, d2 = 9, q1 = 0, r1 = 0, x1 = 0, y1 = 0, q2 = 0, r2 = 0, x2 = 0, y2 = 0
  for (let q = i - 1; q <= i + 1; q++) for (let r = j - 1; r <= j + 1; r++) { const h = rnd(q * 7.1 + r * 3.3 + k), x = q + 0.05 + h * 0.9, y = r + 0.05 + (h * 977 % 1) * 0.9, ex = Math.abs(a - x), ey = Math.abs(b - y), d = Math.max(ex, ey * 0.9) + 0.25 * Math.sqrt(ex * ex + ey * ey); if (d < d1) { d2 = d1; q2 = q1; r2 = r1; x2 = x1; y2 = y1; d1 = d; q1 = q; r1 = r; x1 = x; y1 = y } else if (d < d2) { d2 = d; q2 = q; r2 = r; x2 = x; y2 = y } }
  O.d = d1; O.q = q1; O.r = r1; O.x = x1; O.y = y1; O.e = d2; O.Q = q2; O.R = r2; O.X = x2; O.Y = y2; O.a = a; O.b = b; return d2 - d1
}
const named = (q: number, r: number) => (q + 60) * 64 + r + 8, plane = (q: number, r: number, x: number, y: number, k: number) => { const s = q * 13.7 + r * 5.9 + k; return rnd(s) - 0.5 + (O.a - x) * (rnd(s + 1) - 0.5) * 1.1 + (O.b - y) * (rnd(s + 2) - 0.6) * 1.1 }
function block(u: number, v: number, su: number, sv: number, k: number): Block { const crack = cells(u, v, su, sv, k); return { id: named(O.q, O.r), d: plane(O.q, O.r, O.x, O.y, k), d2: plane(O.Q, O.R, O.X, O.Y, k), c: rnd(O.q * 13.7 + O.r * 5.9 + k + 3), crack } }
/** The large blocks of the face. */
const SU = 6.5, SV = 4.6, idAt = (u: number, v: number) => { cells(u, v, SU, SV, 1); return named(O.q, O.r) }
/** Sampled on the photo: cream-grey faces, rust-brown ones. */
const GREY = [0xa89a8a, 0x988a7d, 0xb8aa98, 0x8b7d70], RUST = [0xaa7850, 0xb2825c, 0x9f7353, 0xab8662]
type P3 = [number, number, number]
type Tri = [number, number, number, number]
/** Draws triangles (a, b, c, group) whose light runs softly across a group and breaks where groups meet, as on weathered rock. `draw` picks the look of a corner and says whether the triangle is drawn at all. */
function soft(m: Mesher, P: readonly (readonly number[])[], T: readonly Tri[], draw: (t: Tri, corner: number) => boolean) {
  const S = new Map<number, number[]>(), key = (i: number, g: number) => i * 8192 + g % 8192, N = T.map(([i, j, k, g]) => { const a = P[i], b = P[j], c = P[k], e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const q of [i, j, k]) { const s = S.get(key(q, g)); if (s) for (let r = 0; r < 3; r++) s[r] += n[r]; else S.set(key(q, g), [n[0], n[1], n[2]]) } return n })
  T.forEach((t, x) => { const n = N[x], l = 0.3 / (Math.hypot(n[0], n[1], n[2]) || 1), V = (i: number) => { const s = S.get(key(i, t[3]))!, k = 0.7 / (Math.hypot(s[0], s[1], s[2]) || 1), p = P[i]; return m.v(p[0], p[1], p[2], n[0] * l + s[0] * k, n[1] * l + s[1] * k, n[2] * l + s[2] * k, 0, 0) }
    if (!draw(t, t[0])) return; const a = V(t[0]); draw(t, t[1]); const b = V(t[1]); draw(t, t[2]); m.tri(a, b, V(t[2])) })
}
/** The cut face from u0 to u1 as a net of nu x nv facets. mode 0 from afar, 1 near. */
interface Face { u0: number; u1: number; nu: number; nv: number; mode: number }
const FAR: Face = { u0: 0, u1: ROCK.len, nu: Math.round(ROCK.len / 11), nv: 3, mode: 0 }, NEAR: Face = { u0: 0, u1: ROCK.len, nu: Math.round(ROCK.len / 2.05), nv: 12, mode: 1 }
/** Column i of a net, from foot to crest; `t` is [u, height, crack]. It depends on nothing but i, so every piece can work out the columns it needs. Near, points beside a crack move onto it, so that the edges of blocks run clean. */
function column(ctx: Ctx, { u0, u1, nu, nv, mode }: Face, i: number): { p: P3[]; t: P3[] } {
  const U = u0 + (u1 - u0) * i / nu, p: P3[] = [], t: P3[] = [], du = (u1 - u0) / nu, edge = i === 0 || i === nu
  for (let k = 0; k <= nv; k++) {
    let u = U, v = Math.max(0.3, crest(u)) * k / nv
    if (mode && !edge) { const c = cells(u, v, SU, SV, 1); if (c < 0.3) { const h = 0.05, x = (cells(u + h, v, SU, SV, 1) - c) / h, y = k && k < nv ? (cells(u, v + h, SU, SV, 1) - c) / h : 0, g = x * x + y * y; if (g > 1e-3) { const l = 0.36 * du, w = Math.sqrt(g), t = Math.min(c / w, l) / w; u -= x * t; v -= y * t } } }
    const A = block(u, v, SU, SV, 1)
    const s = ss(0, 6, u) * ss(0, 16, ROCK.len - u + 6), low = 0.55 + 0.45 * Math.min(1, v / 1.4), join = mode ? Math.max(0, 1 - A.crack / 0.1) : 0, B = mode ? block(u, v, 2.4, 1.9, 50).d : 0
    const D = mode ? ((A.d * (1 - join / 2) + A.d2 * join / 2) * 2.5 + B * 0.4 * (1 - join) - 0.2 - join * 0.22) * s * low : A.d * 1.4 * s, g = foot(ctx, uw(u, 0)), q = uw(u, lean(u) * (k / nv) ** 1.15 - D)
    p.push([q[0], g - (k ? 0 : 1.2) + v, q[1]]); t.push([u, v, join])
  }
  return { p, t }
}
/** Smooth noise 0..1 in two directions. */
const drift = (x: number, y: number, s: number) => { const i = Math.floor(x), j = Math.floor(y), q = (v: number) => v * v * (3 - 2 * v), a = q(x - i), b = q(y - j), h = (p: number, r: number) => rnd(p * 7.3 + r * 13.1 + s); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b }
/** The facets between columns i0 and i1 with those of the neighbours on either side, each with the block it belongs to. `a` is the first column. */
function facets(ctx: Ctx, f: Face, i0: number, i1: number) {
  const a = Math.max(0, i0 - 1), b = Math.min(f.nu, i1 + 1), P: P3[] = [], Q: P3[] = [], T: Tri[] = [], w = f.nv + 1; for (let i = a; i <= b; i++) { const c = column(ctx, f, i); P.push(...c.p); Q.push(...c.t) }
  for (let i = 0; i < b - a; i++) for (let k = 0; k < f.nv; k++) { const [q, r, s, t] = [i * w + k, (i + 1) * w + k, (i + 1) * w + k + 1, i * w + k + 1], id = (e: number, o: number, n: number) => idAt((Q[e][0] + Q[o][0] + Q[n][0]) / 3, (Q[e][1] + Q[o][1] + Q[n][1]) / 3), x0 = id(q, r, s), x1 = id(q, s, t)
    // the diagonal that keeps to one block on either side
    let d = i + a + k & 1; const split = f.mode && x0 !== x1; if (split || !d) { const y0 = id(q, r, t), y1 = id(r, s, t); if (split && y0 === y1) d = 0; else if (f.mode && !split && y0 !== y1) d = 1; if (!d) { T.push([q, r, t, y0], [r, s, t, y1]); continue } }
    T.push([q, r, s, x0], [q, s, t, x1]) }
  return { P, Q, T, a, w }
}
/** Draws the facets between columns i0 and i1, so that the light runs on over the joint of two pieces. */
function skin(m: Mesher, ctx: Ctx, f: Face, i0: number, i1: number) {
  // Weathered granite: the colour goes from cream-grey to rust from block to block and slowly along the face, rust and dark water marks run down it in streaks, joints are darker.
  const mixc = (a: number, b: number, k: number, l: number) => [16, 8, 0].reduce((o, s) => o | Math.min(255, Math.round(((a >> s & 255) * (1 - k) + (b >> s & 255) * k) * l)) << s, 0)
  const { P, Q, T, a, w } = facets(ctx, f, i0, i1); soft(m, P, T, (t, n) => { const c = Math.floor(Math.min(t[0], t[1], t[2]) / w) + a; if (c < i0 || c >= i1) return false; const [u, v, j] = Q[n], g = t[3], rust = Math.max(0, Math.min(1, (drift(u / 13, v / 15, 3) - 0.5) * 1.5 + rnd(g * 3.7) * 1.1 - 0.1 + (drift(u / 2.6, v / 22, 8) - 0.5) * 0.9 + (u > 78 ? 0.12 : 0)))
    m.look({ tex: TEX.granite_rock, tri: true, col: mixc(GREY[g % 4], RUST[(g >> 2) % 4], rust, (0.84 + 0.3 * rnd(g * 1.9)) * (0.78 + 0.44 * drift(u / 1.5, v / 7, 21)) * (1 - 0.16 * j)), rough: 0.92, age: 0.2 }); return true })
}
/** Close by: the open joints between the blocks, dark strips 2 to 12 cm wide along the edges where two blocks meet. guess: how wide, after Knowledge_City_2.jpg. */
function joints(m: Mesher, ctx: Ctx, i0: number, i1: number) {
  const { P, T, a, w } = facets(ctx, NEAR, i0, i1), E = new Map<number, [number, P3]>(); m.look({ col: 0x3a3029, rough: 1, age: 0 })
  for (const t of T) { const [p, q, r] = [P[t[0]], P[t[1]], P[t[2]]], e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], f = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], n: P3 = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= l
    for (let k = 0; k < 3; k++) { const i = Math.min(t[k], t[(k + 1) % 3]), j = Math.max(t[k], t[(k + 1) % 3]), o = E.get(i * 65536 + j); if (!o) { E.set(i * 65536 + j, [t[3], n]); continue }
      const c = Math.floor(i / w) + a; if (o[0] === t[3] || c < i0 || c >= i1 || rnd(o[0] * 1.3 + t[3] * 1.3) < 0.2) continue // tight joints do not show
      const A = P[i], B = P[j], N = [n[0] + o[1][0], n[1] + o[1][1], n[2] + o[1][2]], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], s = [d[1] * N[2] - d[2] * N[1], d[2] * N[0] - d[0] * N[2], d[0] * N[1] - d[1] * N[0]], L = Math.hypot(s[0], s[1], s[2]) || 1, M = 0.05 / (Math.hypot(N[0], N[1], N[2]) || 1)
      const P4 = (p: P3, v: number, g: number): V3 => { const h = g * (0.012 + 0.05 * rnd((v + a * w) * 2.3)) / L; return [p[0] + N[0] * M + s[0] * h, p[1] + N[1] * M + s[1] * h, p[2] + N[2] * M + s[2] * h] }; m.quad(P4(A, i, 1), P4(B, j, 1), P4(B, j, -1), P4(A, i, -1)) } }
}
/** One line over the hill behind the face, from the crest down to the curved road: rounded top with soil and grass between bare slabs. */
function hill(ctx: Ctx, f: Face, i: number): P3[] {
  const near = f.mode > 0, rows = near ? 8 : 3, u = ROCK.len * i / f.nu, H = crest(u), l = lean(u), D = Math.max(l + 6, depth(u)), r: P3[] = [column(ctx, f, i).p[f.nv]]
  for (let k = 1; k <= rows; k++) { const t = k / rows, w = mix(l, D, t), q = uw(u, w), g = foot(ctx, q), e = Math.cos(t * Math.PI / 2) ** 0.7; r.push([q[0], k === rows ? g - 1 : g + H * e + (rnd(i * 3.1 + k * 17) - 0.5) * (near ? 1.6 : 1) * e, q[1]]) }
  return r
}
/** Strips j0 to j1 of the hill; each is `step` columns wide, its front edge follows every column of the face. */
function back(m: Mesher, ctx: Ctx, f: Face, step: number, j0: number, j1: number) {
  const N = Math.floor(f.nu / step) + 1, P: P3[] = [], T: Tri[] = [], a = Math.max(0, j0 - 1), b = Math.min(N - 1, j1 + 1), own = new Set<Tri>(); let w = 0; for (let i = a; i <= b; i++) { const L = hill(ctx, f, i * step); w = L.length; P.push(...L) }
  for (let i = a; i < b; i++) for (let k = 0; k + 1 < w; k++) { const o = (i - a) * w + k, t = block(i * (ROCK.len / N), k * 5, 17, 11, 77).c, g = t > 0.8 ? 3 : t > 0.58 ? 2 : t < 0.3 ? 1 : 0, put = (...n: Tri) => { T.push(n); if (i >= j0 && i < j1) own.add(n) }
    if (k || step === 1) { put(o, o + w, o + w + 1, g); put(o, o + w + 1, o + 1, g); continue } let l = o; for (let e = 1; e <= step; e++) { const r = e === step ? o + w : P.push(column(ctx, f, i * step + e).p[f.nv]) - 1; put(l, r, e > step / 2 ? o + w + 1 : o + 1, g); if (e === Math.floor(step / 2) + 1) put(l, o + w + 1, o + 1, g); l = r } }
  soft(m, P, T, t => { if (!own.has(t)) return false; m.look(t[3] > 1 ? { tex: TEX.granite_rock, tri: true, col: t[3] > 2 ? 0x988877 : 0x8f7c6b, rough: 0.92 } : { tex: TEX.grass_dry, tri: true, col: t[3] ? 0x6f7544 : 0x7f7a4c, rough: 0.95 }); return true })
}
/** The two ends, closed with a fan. */
function ends(m: Mesher, ctx: Ctx, f: Face, last: number) {
  for (const e of [0, 1]) { const r = hill(ctx, f, e ? last : 0), p = column(ctx, f, e ? f.nu : 0).p, q = uw(e ? ROCK.len : 0, 12), P: P3[] = [[q[0], foot(ctx, q) - 1.5, q[1]]], T: Tri[] = []; for (const row of [p, r]) { const o = P.length, flip = row === p ? e : 1 - e; P.push(...row); for (let k = 0; k + 1 < row.length; k++) T.push(flip ? [o + k, 0, o + k + 1, 0] : [0, o + k, o + k + 1, 0]) } soft(m, P, T, () => { m.look({ tex: TEX.granite_rock, tri: true, col: RUST[2], rough: 0.92 }); return true }) }
}
/** A loose block: rounded by weather, flat underneath. */
const boulder = (m: Mesher, x: number, y: number, z: number, r: number, h: number, s: number) => { const N = 9, P: P3[] = [], T: Tri[] = [], R: [number, number][] = [[-0.2, 0.95], [0.34, 1.1], [0.78, 0.92], [0.96, 0.5]]
  R.forEach(([t, f], q) => { for (let i = 0; i < N; i++) { const a = -i / N * Math.PI * 2, k = r * f * (0.68 + 0.55 * rnd(s + i * 3.3) + 0.14 * rnd(s + i * 5.1 + q * 7)); P.push([x + Math.cos(a) * k, y + h * t + (q ? (rnd(s + i + q * 9) - 0.5) * 0.12 * h : 0), z + Math.sin(a) * k * 0.8]) } }); P.push([x + 0.1 * r, y + h, z])
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, g = Math.floor(i / 3); for (let q = 0; q < 3; q++) { const o = q * N; T.push([o + i, o + j, o + N + j, g], [o + i, o + N + j, o + N + i, g]) } T.push([3 * N + i, 3 * N + j, 4 * N, g]) } soft(m, P, T, () => true) }
const slabs = (n: number, parts: number, f: (m: Mesher, ctx: Ctx, a: number, b: number) => void): Piece[] => Array.from({ length: parts }, (_, i) => (m, ctx) => f(m, ctx, Math.round(n * i / parts), Math.round(n * (i + 1) / parts)))
const BUSHES = 44, STEP = 3, STRIPS = Math.floor(NEAR.nu / STEP)
const farRock: Piece[] = [(m, ctx) => { skin(m, ctx, FAR, 0, FAR.nu); back(m, ctx, FAR, 1, 0, FAR.nu); ends(m, ctx, FAR, FAR.nu) }]
const nearRock: Piece[] = [...slabs(NEAR.nu, 9, (m, ctx, a, b) => skin(m, ctx, NEAR, a, b)), ...slabs(STRIPS, 2, (m, ctx, a, b) => back(m, ctx, NEAR, STEP, a, b)), (m, ctx) => ends(m, ctx, NEAR, STRIPS * STEP),
  // Loose blocks on the hill, bushes on ledges and along the crest.
  (m, ctx) => { for (const [u, w, r] of [[40, 9, 2.6], [66, 14, 2], [96, 11, 3], [128, 16, 2.2]]) { const p = uw(u, w); m.look({ tex: TEX.granite_rock, tri: true, col: GREY[1], rough: 0.92 }); boulder(m, p[0], foot(ctx, p) + crest(u) * 0.96, p[1], r, r * 1.05, u) } }]
/** Scrub on ledges and along the crest: [x, height above sea level less 560, z, size]. The bushes are real plants (plants.ts). guess: how many and where, after Knowledge_City_2.jpg. */
export function scrub(ctx: Ctx) { const o: [number, number, number, number][] = []; for (let i = 0; i < BUSHES; i++) { const top = i < 24, u = 6 + 216 * rnd(i * 1.7 + 3), v = top ? 1 : 0.25 + 0.6 * rnd(i * 7.9), k = Math.min(NEAR.nv, Math.round(v * NEAR.nv)); if (crest(u) < 2) continue; const q = column(ctx, NEAR, Math.round(u / ROCK.len * NEAR.nu)).p[k]; o.push([q[0], q[1], q[2], (top ? 0.8 : 0.45) + 0.6 * rnd(i * 4.1)]) } return o }
/** The list is the same length near and far, so that one list serves both. */
export const rock: Piece[] = nearRock.map((f, i) => (m, ctx, near) => near ? f(m, ctx, near) : farRock[i]?.(m, ctx, near))
/** Grey corrugated hoarding 3 m high along the whole foot of the rock, 4 m behind the kerb (street view, April 2026). The food carts and the DANGER board of the photo of 2020 stood in the lay-by behind it and are gone. */
export const HOARD = WIDE ? { u0: 0, u1: 398, n: 28, h: 3 } : { u0: 4, u1: 236, n: 24, h: 3 }
/** Foot of the hoarding, t metres from its south-east end. On the wide road it stands behind the far footpath, s 336 to -62 on c = -20.9 - 0.0093 s (street views of October 2026, facts file). */
export const hoardAt = (t: number): P => WIDE ? sc(336 - t, -20.9 - 0.0093 * (336 - t)) : uw(t, -10.6)
const hoarding: Piece[] = slabs(HOARD.n, WIDE ? 5 : 3, (m, ctx, a, b) => { const d = (HOARD.u1 - HOARD.u0) / HOARD.n; for (let i = a; i < b; i++) { const u = HOARD.u0 + i * d, A = hoardAt(u + d), B = hoardAt(u), y = Math.max(foot(ctx, A), foot(ctx, B)); on(m, A, B, L => {
  m.look({ tex: TEX.corrugated, col: [0xb4b7b6, 0xacafae, 0xbabdbb][Math.floor(rnd(i * 3.3) * 3)], rough: 0.6, metal: 0.15, age: 0.5 }).quad([0, y - 1.2, 0], [L, y - 1.2, 0], [L, y + HOARD.h, 0], [0, y + HOARD.h, 0]).quad([L, y - 1.2, -0.04], [0, y - 1.2, -0.04], [0, y + HOARD.h, -0.04], [L, y + HOARD.h, -0.04])
  m.look({ col: 0x6d7376, rough: 0.6, metal: 0.3 }).box(L / 2, y + HOARD.h - 0.03, 0, L, 0.06, 0.07) }) } })
export const street: Piece[] = hoarding
export const cracks: Piece[] = slabs(NEAR.nu, 6, joints)
/** Close by: the wire net that holds the loose blocks, a hand's breadth in front of the face. Seen from (-221,695) south-eastwards only (corridor survey, April 2026), which is the first 121 m. */
export const net: Piece[] = slabs(34, 4, (m, ctx, a, b) => { const pt = (i: number) => column(ctx, NEAR, i * 2).p.map((q): V3 => [q[0] + ROCK.q[0] * -0.25, q[1], q[2] + ROCK.q[1] * -0.25]); let L = pt(a); m.look({ tex: PATTERN.mesh, pitch: 0.3, fill: 0.035, col: 0x5a554d, rough: 0.8 }, BUCKET.CUT); for (let i = a; i < b; i++) { const R = pt(i + 1), u = i * 3.5; for (let k = 1; k < NEAR.nv; k++) { const v = k * 1.6; m.quad(L[k], R[k], R[k + 1], L[k + 1], u, v, u + 3.5, v + 1.6) } L = R } })
