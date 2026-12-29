// Paint on sheet metal: letters, stripes, slots and patches that lie on the front or the back of a vehicle, as flat triangles a few millimetres above it.
// s = 1 back (facing +z), s = -1 front. (u, v) in metres: u to the right as somebody standing in front of that face reads it, v = height over the road.
import * as L from './assets-vehicles-lib.mjs'
const { V } = L

/** at(u, v, lift): the point on the outermost sheet. Triangles are sorted into cells of 4 cm once, so that hundreds of points cost nothing. */
export function surface(parts, s, miss = null) {
  const G = new Map(), Q = .04, T = []
  for (const p of parts) for (let t = 0; t < p.idx.length; t += 3) { const q = [0, 1, 2].map(k => { const i = p.idx[t + k] * 3; return [p.pos[i], p.pos[i + 1], p.pos[i + 2]] }), [a, b, c] = q, d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-10) continue
    const n = T.push([a, b, c, d]) - 1, lo = k => Math.floor(Math.min(a[k], b[k], c[k]) / Q), hi = k => Math.floor(Math.max(a[k], b[k], c[k]) / Q); for (let i = lo(0); i <= hi(0); i++) for (let j = lo(1); j <= hi(1); j++) { const k = i * 4096 + j; G.has(k) ? G.get(k).push(n) : G.set(k, [n]) } }
  const hit = (x, y) => { let z = null; for (const n of G.get(Math.floor(x / Q) * 4096 + Math.floor(y / Q)) || []) { const [a, b, c, d] = T[n], u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; if (u < -1e-6 || w < -1e-6 || u + w > 1 + 1e-6) continue; const q = a[2] + u * (b[2] - a[2]) + w * (c[2] - a[2]); if (z === null || q * s > z * s) z = q } return z }
  const at = (u, v, lift = .003) => { const x = u * s, z = hit(x, v) ?? miss; if (z === null) throw new Error(`no sheet at ${u.toFixed(2)}, ${v.toFixed(2)}`); return [x, v, z + s * lift] }
  return Object.assign(at, { s, hit })
}
/** A filled convex outline, given anticlockwise as the reader sees it. */
export function patch(at, pts, cl, lift) { const p = pts.map(q => at(q[0], q[1], lift)), idx = []; for (let i = 2; i < p.length; i++) idx.push(0, i - 1, i); return L.mesh(p, idx, cl, 40) }
/** A box with rounded ends, long side along u. */
export const slot = (at, u, v, w, h, cl, lift, n = 3) => { const r = h / 2, a = w / 2 - r, o = []; for (const [c, a0] of [[a, -90], [-a, 90]]) for (let i = 0; i <= n; i++) { const t = (a0 + 180 * i / n) * Math.PI / 180; o.push([u + c + Math.cos(t) * r, v + Math.sin(t) * r]) } return patch(at, o, cl, lift) }
export const disc = (at, u, v, r, cl, lift, n = 8) => patch(at, Array.from({ length: n }, (_, i) => [u + r * Math.cos(i / n * 2 * Math.PI), v + r * Math.sin(i / n * 2 * Math.PI)]), cl, lift)
/** A line of even width through the points; corners are mitred. */
export function line(at, pts, w, cl, lift, closed = false) {
  const n = pts.length, dir = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l] }, pos = [], idx = []
  for (let i = 0; i < n; i++) { const a = closed || i ? dir(pts[(i + n - 1) % n], pts[i]) : null, b = closed || i < n - 1 ? dir(pts[i], pts[(i + 1) % n]) : null, d = a && b ? [a[0] + b[0], a[1] + b[1]] : a || b, l = Math.hypot(...d) || 1, m = [-d[1] / l, d[0] / l], q = a && b ? Math.min(1.6, 1 / Math.max(.3, m[0] * -b[1] + m[1] * b[0])) : 1
    for (const k of [1, -1]) pos.push(at(pts[i][0] + m[0] * q * k * w / 2, pts[i][1] + m[1] * q * k * w / 2, lift)) }
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = i * 2, b = (i + 1) % n * 2; idx.push(a, a + 1, b + 1, a, b + 1, b) } return L.mesh(pos, idx, cl, 40)
}
const O = [[.15, 0], [.45, 0], [.6, .2], [.6, .8], [.45, 1], [.15, 1], [0, .8], [0, .2], 0]
const ABC = { A: [[[0, 0], [.3, 1], [.6, 0]], [[.12, .35], [.48, .35]]], C: [[[.6, .82], [.45, 1], [.15, 1], [0, .8], [0, .2], [.15, 0], [.45, 0], [.6, .18]]], D: [[[0, 0], [.35, 0], [.6, .25], [.6, .75], [.35, 1], [0, 1], 0]], E: [[[.55, 0], [0, 0], [0, 1], [.55, 1]], [[0, .52], [.42, .52]]],
  F: [[[0, 0], [0, 1], [.55, 1]], [[0, .52], [.42, .52]]], G: [[[.6, .82], [.45, 1], [.15, 1], [0, .8], [0, .2], [.15, 0], [.45, 0], [.6, .2], [.6, .45], [.36, .45]]], H: [[[0, 0], [0, 1]], [[.6, 0], [.6, 1]], [[0, .5], [.6, .5]]], I: [[[.1, 0], [.1, 1]]], K: [[[0, 0], [0, 1]], [[.58, 1], [0, .42]], [[.2, .6], [.6, 0]]], L: [[[0, 1], [0, 0], [.52, 0]]], M: [[[0, 0], [0, 1], [.36, .3], [.72, 1], [.72, 0]]],
  N: [[[0, 0], [0, 1], [.6, 0], [.6, 1]]], O: [O], P: [[[0, 0], [0, 1], [.42, 1], [.6, .86], [.6, .64], [.42, .5], [0, .5]]], R: [[[0, 0], [0, 1], [.42, 1], [.6, .86], [.6, .64], [.42, .5], [0, .5]], [[.3, .5], [.6, 0]]], S: [[[.6, .85], [.45, 1], [.15, 1], [0, .86], [0, .64], [.15, .53], [.45, .47], [.6, .36], [.6, .14], [.45, 0], [.15, 0], [0, .15]]], T: [[[0, 1], [.6, 1]], [[.3, 1], [.3, 0]]], U: [[[0, 1], [0, .2], [.15, 0], [.45, 0], [.6, .2], [.6, 1]]], Y: [[[0, 1], [.3, .5], [.6, 1]], [[.3, .5], [.3, 0]]], '.': [[[.06, 0], [.06, .12]]], '%': [[[0, 0], [.6, 1]], [[.05, .8], [.2, .8]], [[.4, .2], [.55, .2]]], 1: [[[.08, .8], [.25, 1], [.25, 0]]], 0: [O], 2: [[[0, .8], [.15, 1], [.45, 1], [.6, .82], [.6, .62], [0, 0], [.6, 0]]], 6: [[[.55, .9], [.42, 1], [.15, 1], [0, .8], [0, .2], [.15, 0], [.45, 0], [.6, .17], [.6, .38], [.45, .55], [0, .5]]], X: [[[0, 0], [.6, 1]], [[0, 1], [.6, 0]]], '-': [[[.08, .5], [.52, .5]]] }
const wide = c => c === ' ' ? .4 : c === 'I' ? .2 : c === '.' ? .12 : c === 'M' ? .72 : c === '1' ? .3 : .6
export const measure = (text, h, gap = .22) => [...text].reduce((a, c) => a + (wide(c) + gap) * h, -gap * h)
/** Block capitals of height h, middle at u, foot at v; t = thickness of the strokes, w = width actually painted (wider for an outline behind the letters). */
export function letters(at, text, u, v, h, cl, { t = h * .17, w = t, lift = .004, gap = .22, squeeze = 1 } = {}) {
  let x = u - measure(text, h, gap) * squeeze / 2; const o = []; for (const c of text) { for (const s of ABC[c] || []) { const closed = s.at(-1) === 0, pts = (closed ? s.slice(0, -1) : s).map(([a, b]) => [x + a * h * squeeze, v + t / 2 + b * (h - t)]); o.push(line(at, pts, w, cl, lift, closed)) } x += (wide(c) + gap) * h * squeeze } return o
}
/** Slanted red and white blocks between u0 and u1. */
export function hazard(at, u0, u1, v, h, n, red, white, lift) { const w = (u1 - u0) / n, k = h * .5, o = []; for (let i = 0; i < n; i++) { const a = u0 + i * w, b = a + w, S = q => Math.max(u0, Math.min(u1, q)); o.push(patch(at, [[S(a - k / 2), v - h / 2], [S(b - k / 2), v - h / 2], [S(b + k / 2), v + h / 2], [S(a + k / 2), v + h / 2]], i % 2 ? white : red, lift)) } return o }
/** Lozenge standing on a line in space: c middle, t along, d down (both unit), n outwards. */
export const lozenge = (c, t, d, n, a, b, cl, lift = .003) => { const p = (i, j) => c.map((q, k) => q + t[k] * i + d[k] * j + n[k] * lift), m = L.mesh([p(-a, 0), p(0, b), p(a, 0), p(0, -b)], [0, 1, 2, 0, 2, 3], cl, 30); const f = V.cross(V.sub(m.pos.slice(3, 6), m.pos.slice(0, 3)), V.sub(m.pos.slice(6, 9), m.pos.slice(0, 3))); return V.dot(f, n) < 0 ? L.flipped(m) : m }
