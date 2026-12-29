import { BufferAttribute, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardNodeMaterial, NoColorSpace, SRGBColorSpace, Texture } from 'three/webgpu'
import { attribute, cross, max, normalize, normalWorldGeometry, sqrt, texture, transformNormalToView, vec2, vec3, vec4 } from 'three/tsl'
import { Mesher, type V3 } from '../../core/mesh'
import { geometry } from '../../core/mats'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { ease, type Gr, grid, mix, type P, rubble, walk } from './kit'
// Whole numbers in, 0..1 out: the rock asks for noise some 200,000 times, sines are too slow for that.
const hash = (i: number, j: number, k: number) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
const rnd = (n: number) => hash(Math.floor(n * 10), 7, 3)
const noise = (x: number, y: number, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b }
/**
 * The painted rock face on the hill side of the road to Inorbit, west of the bridge (critic A3). Place and height from the aerial
 * aerial_view_of_durgam_cheruvu_and_hitech_city.jpg, order of the colours from there and from durgam_cheruvu_cable_bridge_hyderabad.jpg. The painting is our own:
 * the same masses and colours in the same order, not a copy. s runs from the bridge end to the mall end, 0..L metres.
 */
export const FOOT: P[] = [[492, 771], [482, 765.5], [470, 757.5], [457.5, 745], [446, 727], [436, 711], [425, 697], [413, 684], [402, 672], [391, 660.5]]
const STEP = 0.4, TALL: P[] = [[0, 1.2], [5, 6], [12, 12], [22, 13.6], [34, 13], [46, 13.4], [54, 14.6], [60, 13], [70, 12], [80, 12.6], [87, 9.5], [93, 5], [100, 4.6], [108, 7.4], [120, 8.6], [132, 8], [143, 6.2], [152, 2]]
const line = (t: readonly P[], x: number) => { let i = 1; while (i < t.length - 1 && t[i][0] < x) i++; const [a, b] = [t[i - 1], t[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))) }
/** Fine steps where the figures are, wider ones on the plain rock at both ends. */
const ALL = walk(FOOT, STEP / 2);
export const PTS = ALL.filter((q, i) => i === ALL.length - 1 || i % (q[4] > 26 && q[4] < 90 ? 2 : 3) === 0), LEN = PTS[PTS.length - 1][4], N = PTS.length
export const high = (s: number) => line(TALL, s) * (0.92 + 0.2 * noise(s / 5.5, 0, 3))
const blob = (s: number, h: number, cs: number, ch: number, a: number, b: number, tilt = 0) => { const c = Math.cos(tilt), n = Math.sin(tilt), x = ((s - cs) * c + (h - ch) * n) / a, y = (-(s - cs) * n + (h - ch) * c) / b; return Math.sqrt(x * x + y * y) }
/** A leaf: pointed at both ends, from (s0, h0) along `tilt`, L long and W wide. Below 1 inside; the second number is the distance to the middle rib. */
const leaf = (s: number, h: number, s0: number, h0: number, L: number, W: number, tilt: number): [number, number, number] => { const c = Math.cos(tilt), n = Math.sin(tilt), u = ((s - s0) * c + (h - h0) * n) / L, v = -(s - s0) * n + (h - h0) * c; return [u < 0 || u > 1 ? 9 : Math.abs(v) / (W * Math.sin(Math.PI * u) ** 0.8 + 1e-3), Math.abs(v), u] }
/** The painting: colour at s metres along and h metres up a wall H metres tall. */
export function paint(s: number, h: number, H: number): number {
  const v = h / H, w = noise(s * 0.55, h * 0.4, 5), rock = mix(0x8f7863, 0x6a594b, noise(s * 0.4, h * 0.6, 8)); let c = rock
  if (s > 7) { // sky with clouds and the fall
    const sky = mix(0x3f9fd8, 0xaed9ec, ease(0.9, 0.15, v) * 0.8 + 0.25 * w), fall = ease(0.42, 0.7, noise(s * 0.62, h * 0.07, 11)) * ease(14, 20, s) * ease(50, 43, s); c = mix(rock, sky, ease(7, 11, s + 2.4 * w) * ease(60, 52, s)); c = mix(c, 0xeef5f7, fall * (0.75 + 0.25 * w)); c = mix(c, 0xf4f8f8, ease(0.34, 0.1, v + 0.12 * w) * ease(15, 20, s) * ease(50, 44, s))
    if (s < 60) c = mix(c, w > 0.5 ? 0x1f7fc4 : 0x2f97d8, ease(0.78, 0.9, v + 0.08 * w) * ease(9, 13, s)) // blue boulders on top
  }
  if (s > 48) { const pale = mix(0xdcdde6, 0xb9b6cc, noise(s * 0.3, h * 0.35, 21)); c = mix(c, mix(pale, 0xf2f2f0, w * 0.6), ease(48, 55, s + 3 * w - (v > 0.78 ? 7 : 0))) }
  if (s > 54 && s < 63) c = mix(c, 0x2390d0, ease(1.1, 0.8, blob(s, h, 57, H - 1.3, 4.2, 1.9))) // great blue boulder
  for (const [cs, ch, a, b, t] of [[30.5, 2.6, 1.3, 2.4, 0.15], [31.4, 5, 0.75, 0.8, 0], [32.4, 3.4, 1.2, 0.5, 0.5]]) c = mix(c, 0x2d2a28, ease(1.12, 0.88, blob(s, h, cs, ch, a, b, t))) // figure on the crag
  c = mix(c, 0x6b5140, ease(1.1, 0.8, blob(s, h, 30, 0.6, 4.5, 1.5)))
  for (const [s0, h0, L, W, t] of [[43, 0.6, 12.5, 2.6, 0.62], [54, 1, 13, 2.8, 1.02], [47, 0.2, 9, 1.8, 0.2]]) { const [q, r, u] = leaf(s, h, s0, h0, L, W, t); if (q < 1.15) { const g = mix(0x1f5f46, 0x3f8f63, 0.5 + 0.5 * Math.sin(u * 34 + r * 2.2)); c = mix(c, r < 0.16 ? 0x9fd0a0 : g, ease(1.12, 0.95, q)) } }
  for (const [cs, ch, a, b, t] of [[70, 3.4, 2.5, 1.35, 0.08], [72.8, 5, 0.55, 1.4, -0.35], [73.6, 6.4, 1, 0.5, 0.2], [68.4, 1.3, 0.32, 1.5, 0], [71.4, 1.3, 0.32, 1.5, 0]]) c = mix(c, 0x4a4650, ease(1.14, 0.86, blob(s, h, cs, ch, a, b, t))) // antelope
  for (const [cs, ch, a, b, t] of [[80, 6.3, 2.5, 3.9, -0.2], [83.4, 9.6, 3.3, 1.5, 0.75], [76.8, 8.6, 3, 1.3, 2.3], [80.6, 11, 1.2, 1.1, 0], [79.2, 1.6, 0.45, 2, 0], [81.2, 1.6, 0.45, 2, 0]]) c = mix(c, noise(s * 1.4, h * 1.4, 31) > 0.6 ? 0xb98a24 : 0xe2b93a, ease(1.12, 0.88, blob(s, h, cs, ch, a, b, t))) // yellow bird
  c = mix(c, 0x3b2d18, ease(1.2, 0.8, blob(s, h, 81.1, 11.3, 0.28, 0.28)))
  if (s > 86) { const e = ease(86, 91, s), hill = 0.55 + 0.28 * Math.sin(s * 0.21) + 0.12 * Math.sin(s * 0.63), snow = 0.62 + 0.3 * noise(s * 0.16, 0, 44); let q = mix(0xa9c4cc, 0xd9e4e4, v); q = mix(q, mix(0x7f8c92, 0xaeb7b8, noise(s * 0.7, h * 0.8, 41)), ease(snow + 0.06, snow - 0.06, v)); q = mix(q, mix(0x4f8f63, 0x8fbf6d, noise(s * 0.5, h * 0.5, 47)), ease(hill * 0.62 + 0.05, hill * 0.62 - 0.05, v)); q = mix(q, 0x2f7f86, ease(0.18, 0.1, v + 0.05 * Math.sin(s * 0.8))); c = mix(c, q, e * ease(152, 143, s)); if (s > 88 && s < 101) c = mix(c, mix(0x55643a, rock, noise(s * 0.8, h, 3)), 0.7) }
  return mix(c, 0x746656, 0.1 + 0.22 * ease(0.12, 0.02, v)) // dust and the bare foot
}
/** Rounded blocks of granite: distance to the middle of the block and to its joint with the next one. */
export const block = (s: number, h: number): [number, number, number] => { const S = 5.4, T = 4.6, a = (s + 4.5 * noise(s / 9, h / 5, 95)) / S, b = (h + 3.6 * noise(s / 7, h / 9, 96)) / T; let d1 = 9, d2 = 9, id = 0; for (let i = Math.floor(a) - 1; i <= Math.floor(a) + 1; i++) for (let j = Math.floor(b) - 1; j <= Math.floor(b) + 1; j++) { const x = (i + 0.05 + 0.9 * hash(i, j, 91) - a), y = (j + 0.05 + 0.9 * hash(i, j, 92) - b) * 0.95, d = Math.sqrt(x * x + y * y); if (d < d1) { d2 = d1; d1 = d; id = hash(i, j, 93) } else if (d < d2) d2 = d } return [d1, d2 - d1, id] }
export const relief = (s: number, h: number) => { const [d, e, id] = block(s, h); return 2.3 * Math.sqrt(Math.max(0, 1 - d * d * 0.9)) + 1.1 * id - 0.7 * ease(0.16, 0.02, e) + 0.5 * noise(s / 1.6, h / 1.5, 71) - 0.7 }
/** The road lies to the right of the way the points run, the hill to its left. */
const rock = (g: Gr, k: number, v: number): V3 => { const [x, z, dx, dz, s] = PTS[k], H = high(s), h = v * H, f = Math.min(1, s / 6, (LEN - s) / 6), o = (relief(s, h) - 1.6) * Math.max(0.15, f) - 0.24 * h - 0.6 * v ** 6, y = g.base(x, z); return [x - dz * o, y - 0.7 + h * (1 + 0.7 / Math.max(H, 1)), z + dx * o] }
/** Broken stone and a low pale kerb wall between the rock and the footpath. */
export function foot(m: Mesher, g: Gr) {
  const F = PTS.map(([x, z, dx, dz]): P => [x - dz * 1.6, z + dx * 1.6]); rubble(m, g, F, { every: 1.15, wide: 2.2, r: 0.42, seed: 23, col: 0x8d7a67 })
  m.look({ tex: TEX.stone_rubble, col: 0xbfb6a3, rough: 0.9 }); m.sweep(PTS.filter((_, i) => i % 4 === 0 && PTS[i][4] > 14 && PTS[i][4] < 88).map(([x, z, dx, dz]): V3 => { const X = x - dz * 3.2, Z = z + dx * 3.2; return [X, g.base(X, Z), Z] }), [[-0.2, -0.4], [-0.2, 0.55], [0.2, 0.55], [0.2, -0.4]], false)
}
/** The whole rock with wider meshes: `every` columns, `rows` high, drawn `back` metres inside the fine one. */
export function body(m: Mesher, g: Gr, every: number, rows: number, back: number) {
  const K = PTS.map((_, i) => i).filter(i => i % every === 0 || i === N - 1), p = (k: number, t: number): V3 => { const q = rock(g, k, t), [, , dx, dz] = PTS[k]; return [q[0] + dz * back, q[1] - back * 0.5 * t, q[2] - dx * back] }
  grid(m, Array.from({ length: rows + 1 }, (_, i) => K.map(k => p(k, i / rows))), { look: (i, j) => { const s = PTS[K[j]][4], H = high(s); m.look({ tex: TEX.granite_rock, tri: true, col: paint(s, i / rows * H, H), rough: 0.9 }) } })
  m.look({ tex: TEX.granite_rock, tri: true, col: 0x7d6c5b }); grid(m, [K.map(k => p(k, 1)), K.map((k): V3 => { const q = p(k, 1), [, , dx, dz] = PTS[k], x = q[0] + dz * 9, z = q[2] - dx * 9; return [x, g.base(x, z) - 0.3 - back * 0.4, z] })])
}
export const far = (m: Mesher, g: Gr) => body(m, g, 9, 6, 0), /** Behind the painted mesh, never seen: throws the shadow of the rock. */ middle = (m: Mesher, g: Gr) => body(m, g, 6, 7, 3)
/** Columns and rows of the painted wall. */
const COLS = PTS.map((_, i) => i).filter(i => i % 3 === 0 || i === N - 1), UP = 13, BACK = [1.6, 4, 7.5, 12]
/**
 * The wall as it is seen: one mesh with the picture of bake/mural.mjs over it. Colours of the common material are flat on each triangle, so a painting needs its own;
 * it borrows the grain of the granite, the lamp light and the roughness from there. The picture lies in s (along) and h over the height of the wall, the relief too.
 */
let paper: Promise<MeshStandardNodeMaterial> | null = null
async function material(ctx: Ctx) {
  const load = async (file: URL, srgb: boolean) => { const q = await fetch(file); if (!q.ok) throw new Error(`${file.pathname} ${q.status}`); const t = new Texture(await createImageBitmap(await q.blob(), { colorSpaceConversion: 'none' })); t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.needsUpdate = true; t.name = 'painted rock' + (srgb ? '' : ' relief'); return t }
  const [pic, rel] = await Promise.all([load(new URL('./mural.webp', import.meta.url), true), load(new URL('./mural_n.webp', import.meta.url), false)])
  const kit = ctx.mats.nodes() as any, a: any = attribute('paint', 'vec3'), uv: any = a.xy, c: any = (texture(pic, uv) as any).rgb, face: any = c.mul(a.z.oneMinus()).add(vec3(0.19, 0.145, 0.1).mul(a.z))
  const e: any = (texture(rel, uv) as any).xy.mul(2).sub(1).mul(a.z.oneMinus()), N0: any = normalize(normalWorldGeometry), T: any = normalize(cross(vec3(0, 1, 0), N0)), B: any = cross(N0, T), z: any = sqrt(max((vec2(1, 0) as any).x.sub(e.x.mul(e.x)).sub(e.y.mul(e.y)), 0.04))
  const mat = new MeshStandardNodeMaterial(); mat.name = 'painted rock'; const M = mat as any; const grain: any = kit.color.rgb.dot(vec3(0.3, 0.6, 0.1)).mul(0.36).add(0.6); M.colorNode = vec4(face.mul(grain), 1); M.emissiveNode = kit.emissive.mul(face); M.roughnessNode = kit.rough; M.metalnessNode = vec3(0).x
  M.normalNode = normalize((transformNormalToView(N0.mul(z).add(T.mul(e.x)).add(B.mul(e.y))) as any).add(kit.normal).sub(transformNormalToView(N0) as any)); return mat
}
export async function painted(ctx: Ctx, at0: P, y0: number): Promise<Group> {
  const G = new Group(); G.name = 'durgam-lake painted rock'; if (typeof document === 'undefined') return G; const mat = await (paper ??= material(ctx))
  const m = new Mesher(), g = ctx.ground as unknown as Gr, at: number[] = [], id: number[][] = []; m.push().move(-at0[0], -y0, -at0[1]).look({ tex: TEX.granite_rock, col: 0xffffff, rough: 0.86, bump: 1, age: 0 })
  const put = (p: V3, n: V3, u: number, v: number, bare: number) => { at.push(u, v, bare); return m.v(p[0], p[1], p[2], n[0], n[1], n[2], u * LEN / 2, v * 6) }
  for (let i = 0; i <= UP; i++) id.push(COLS.map(k => { const [, , dx, dz, s] = PTS[k], v = i / UP, up = 0.24 + 1.5 * v ** 8; return put(rock(g, k, v), [-dz, up, dx], s / LEN, 1 - v, 0) }))
  BACK.forEach((d, i) => id.push(COLS.map(k => { const p = rock(g, k, 1), [, , dx, dz, s] = PTS[k], x = p[0] + dz * d, z = p[2] - dx * d, q = g.base(x, z), t = (i + 1) / BACK.length; return put([x, i === BACK.length - 1 ? q - 0.4 : Math.max(q + 0.15, p[1] * (1 - t * t) + q * t * t + 0.5 * (noise(s / 3, i) - 0.5)), z], [-dz * 0.4, 1, dx * 0.4], s / LEN, 0.004, Math.min(1, 0.45 + i)) })))
  for (let i = 0; i + 1 < id.length; i++) for (let j = 0; j + 1 < COLS.length; j++) m.tri(id[i][j], id[i][j + 1], id[i + 1][j + 1]).tri(id[i][j], id[i + 1][j + 1], id[i + 1][j])
  const geo = geometry(m.out()[0]); geo.setAttribute('paint', new BufferAttribute(new Float32Array(at), 3))
  const w = new Mesh(geo, mat); w.name = 'durgam-lake painted rock'; w.receiveShadow = true; w.matrixAutoUpdate = false; G.add(w); G.userData.tris = m.b[0].ni / 3; return G
}
