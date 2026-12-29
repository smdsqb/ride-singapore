import { type Kit, SLOT } from '../kit'
import { GRAIN } from '../grain'
export const G = GRAIN
export const COL = { galv: 0x9aa0a3, dark: 0x3b4044, concrete: 0xa9a49a, yellow: 0xf2c012, black: 0x1b1c1e, white: 0xe9e8e2, red: 0xb91c1c, wood: 0x8a6238, steel: 0xb9bdc0, tin: 0xc2c6c8, rust: 0x7d4a2c, blue: 0x1f5fa8, green: 0x1f6b3e, granite: 0x8c8885, soil: 0x9c6844 }
/** Tapered post with a concrete foot and a base plate. */
export const post = (k: Kit, h: number, r0: number, r1: number, sides = 8, col = COL.galv, foot = 0.22) => { if (foot) k.c(COL.concrete, 0.95, 0, { tex: G.concrete }).box(0, -0.25, 0, foot * 2.4, 0.25 + foot * 0.7, foot * 2.4); const y = foot * 0.7; if (foot) k.c(col, 0.5, 0.6).box(0, y, 0, r0 * 3.4, 0.02, r0 * 3.4); k.c(col, 0.5, 0.55, { tex: G.zinc }).bar([0, y - (foot ? 0 : 0.2), 0], [0, h, 0], r0, r1, sides); if (foot) { k.c(0x55585a, 0.5, 0.7); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.bar([x * r0 * 1.35, y, z * r0 * 1.35], [x * r0 * 1.35, y + 0.06, z * r0 * 1.35], 0.012, 0.012, 5) } return k }
/** Black and white bands of a sign post. */
export const banded = (k: Kit, x: number, z: number, h: number, r = 0.035, step = 0.3, a: number = COL.black, b: number = COL.white, sides = 7) => { for (let y = -0.2, i = 0; y < h; i++) { const t = Math.min(h, (i + 1) * step); k.c(i % 2 ? b : a, 0.6); k.bar([x, y, z], [x, t, z], r, r, sides); y = t } return k }
/** LED street lamp, lens down, reaching to +x from (x, y, z). */
export const led = (k: Kit, x: number, y: number, z: number, dir = 1, l = 0.62) => {
  k.c(0x6b7074, 0.45, 0.5); const w = 0.27, a = x, b = x + dir * l, lo = Math.min(a, b), hi = Math.max(a, b); k.box((lo + hi) / 2, y, z, hi - lo, 0.075, w); k.c(0x565b5f, 0.5, 0.5); for (let i = 0; i < 6; i++) k.box(lo + (hi - lo) * (0.2 + i * 0.1), y + 0.075, z, 0.012, 0.035, w * 0.86)
  k.c(0xfff1d6, 0.3, 0, { glow: 1 }); const c = lo + (hi - lo) * (dir > 0 ? 0.14 : 0.06), d = lo + (hi - lo) * (dir > 0 ? 0.94 : 0.86); k.box((c + d) / 2, y - 0.03, z, d - c, 0.03, w * 0.84, 't'); return k   // the lens stands proud of the housing, so that a lit lamp also shows from the side
}
export const legs = (k: Kit, w: number, d: number, h: number, r = 0.018, y = 0) => { for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.bar([x * w / 2, y, z * d / 2], [x * w / 2, h, z * d / 2], r, r, 5); return k }
/** Bulb hanging on a wire. */
export const bulb = (k: Kit, x: number, y: number, z: number, wire = 0.3) => { k.c(0x222222, 0.8).bar([x, y, z], [x, y + wire, z], 0.004, 0.004, 3); k.c(0xffe2b0, 0.3, 0, { glow: 1 }).ball(x, y - 0.05, z, 0.04, 0.05, 0.04, 6, 4); return k }
/** Round or shaped sign face from the atlas on a plate, facing +z. */
export const plate = (k: Kit, name: string, x: number, y: number, z: number, s: number, shape: 'o' | '^' | 'v' | '#' | '8', back = 0x8d9194) => {
  const p: [number, number][] = shape === '#' ? [[0, 0], [1, 0], [1, 1], [0, 1]] : shape === '^' ? [[0.02, 0.03], [0.98, 0.03], [0.5, 0.96]] : shape === 'v' ? [[0.02, 0.97], [0.5, 0.04], [0.98, 0.97]] : Array.from({ length: shape === '8' ? 8 : 22 }, (_, i) => { const n = shape === '8' ? 8 : 22, a = (i + (shape === '8' ? 0.5 : 0)) / n * 6.28318; return [0.5 + Math.cos(a) * 0.496, 0.5 + Math.sin(a) * 0.496] as [number, number] })
  const at = (q: [number, number], zz: number): [number, number, number] => [x + (q[0] - 0.5) * s, y + q[1] * s, zz], o = { rough: 0.38 }, [u0, v0, u1, v1] = uvOf(name); k.fixed().artLook(o)
  const ids = p.map(q => k.v(...at(q, z + 0.012), 0, 0, 1, u0 + (u1 - u0) * q[0], v0 + (v1 - v0) * q[1])); for (let i = 1; i + 1 < ids.length; i++) k.tri(ids[0], ids[i], ids[i + 1])
  k.c(back, 0.5, 0.5); const jd = p.map(q => k.v(...at(q, z), 0, 0, -1, 0, 0)); for (let i = 1; i + 1 < jd.length; i++) k.tri(jd[0], jd[i + 1], jd[i]); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; k.quad(at(a, z), at(b, z), at(b, z + 0.012), at(a, z + 0.012)) } return k
}
import { RECT, ATLAS } from '../atlas-layout'
export const uvOf = (n: string): [number, number, number, number] => { const r = RECT[n]; if (!r) throw new Error('no picture ' + n); return [r[0] / ATLAS.w, (r[1] + r[3]) / ATLAS.h, (r[0] + r[2]) / ATLAS.w, r[1] / ATLAS.h] }
/** Garden umbrella with coloured panels: pole foot at (x, 0, z). */
export const umbrella = (k: Kit, x: number, z: number, h: number, r: number, a: number, b: number, n = 8, y0 = 0) => {
  k.c(0xc9ccce, 0.4, 0.7).bar([x, y0, z], [x, h + 0.06, z], 0.016, 0.016, 5); const top = h, edge = h - r * 0.34, P = (i: number, q: number): [number, number, number] => { const t = i / n * 6.28318; return [x + Math.cos(t) * r * q, top + (edge - top) * (q * q * 0.55 + q * 0.45), z + Math.sin(t) * r * q] }
  for (let i = 0; i < n; i++) { if (i % 2) k.c(b, 0.9, 0, { tex: G.cloth }); else k.c(a, 0.9, 0, { tex: G.cloth }); k.slot = i % 2 ? 0 : SLOT.TINT; const c: [number, number, number] = [x, top, z]; k.quad(c, P(i + 1, 0.55), P(i + 0.5, 0.56), P(i, 0.55), 0, 0, 1, 1); k.quad(P(i, 0.55), P(i + 0.5, 0.56), P(i + 0.5, 1), P(i, 1)).quad(P(i + 0.5, 0.56), P(i + 1, 0.55), P(i + 1, 1), P(i + 0.5, 1)); const e0 = P(i, 1), e1 = P(i + 1, 1); k.quad([e0[0], e0[1] - 0.09, e0[2]], e0, e1, [e1[0], e1[1] - 0.09, e1[2]]) }
  k.slot = 0; k.c(0x5a4a3a, 1).lathe(x, 0, z, [[r * 0.97, edge], [0.02, top - 0.05]], n); k.slot = 0; return k
}
/** Sack, heap or pile: a lumpy low cone. */
export const mound = (k: Kit, x: number, z: number, r: number, h: number, n = 10, seed = 1, rings = 3, y0 = -0.03) => {
  const R = (i: number, j: number) => { const s = Math.sin(i * 12.9898 + j * 78.233 + seed * 37.7) * 43758.5453; return s - Math.floor(s) }, row: [number, number, number][][] = []
  for (let j = 0; j <= rings; j++) { const q = j / rings; row.push(Array.from({ length: n }, (_, i) => { const t = -i / n * 6.28318 + (j % 2) * 0.2, w = r * (1 - q) * (0.86 + R(i, j) * 0.28); return [x + Math.cos(t) * w, y0 + h * (1 - (1 - q) ** 1.7) * (0.93 + R(i, j + 9) * 0.12), z + Math.sin(t) * w] as [number, number, number] })) }
  for (let j = 0; j < rings; j++) for (let i = 0; i < n; i++) { const a = row[j][i], b = row[j][(i + 1) % n], c = row[j + 1][(i + 1) % n], d = row[j + 1][i]; k.quad(a, b, c, d) } return k
}
