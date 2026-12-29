// How far each level of detail of a plant reaches, and which plants a shadow map can see. Used by index.ts and by tests/veg-count.mjs, which counts what these limits cost.
const lim = (a: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, a))
/** H: height of the plant (m), d: distance (m). near: full model up to here, mid: middle model up to here, then the far picture; gone: heights at which the picture ends. shade: level that casts the near shadows, -1 none. */
export interface Limits { near(H: number): number; mid(H: number): number; gone: number; shade(H: number, d: number): number }
const old: Limits = { near: H => lim(H * 2.1, 9, 26), mid: H => lim(H * 6.4, 20, 66), gone: 330, shade: (H, d) => H < 0.5 || (H < 1 && d > 30) || (H < 2.2 && d > 60) ? -1 : d < Math.max(14, H * 2.6) ? 1 : 2 }
/** Trial of 25 December, by parts: `?veg=cut` takes all but the looks (paint in paint.ts, patch in grass.ts), `?veg=near,mid,shade` some.
 *  near: full models end at three quarters of the distance; mid: far pictures begin sooner; shade: crowns cast with their coarse level sooner; less: only the first three quarters of a caster's pieces (the last quarter holds half the area and 4 % of the cover);
 *  sort: near plants first, and casters near the sun first, so that the depth test throws out what lies behind; cull: the near shadow map gets only what it can see (on by default since 28 December 2026, `?veg=whole` without); pic: trees cast into the middle map as single pictures. */
export const PARTS = {
  near: (H: number) => lim(H * 1.6, 7, 19),
  mid: (H: number) => lim(H * 4.8, 16, 48),
  shade: (H: number, d: number) => H < 0.5 || (H < 1 && d > 24) || (H < 2.2 && d > 45) ? -1 : d < Math.max(7, H * 1.1) ? 1 : 2,
}
export const has = (on: ReadonlySet<string>, part: string) => on.has('cut') || on.has(part)
export const limits = (on: ReadonlySet<string>): Limits => ({ ...old, ...Object.fromEntries(Object.entries(PARTS).filter(([k]) => has(on, k))) })
/** Share of a caster's pieces that is drawn with `less`; height from which a tree casts into the middle map as a picture with `pic`. */
export const LESS = 0.75, PICTURED = 2.6
/** Direction the sunlight comes from at an hour of 30 October, as in core/env.ts. */
export const sunDir = (hour: number): [number, number, number] => { const L = 17.44 * Math.PI / 180, h = (hour - 12) / 12 * Math.PI, d = -13.85 * Math.PI / 180; return [-Math.cos(d) * Math.sin(h), Math.max(0.035, Math.sin(L) * Math.sin(d) + Math.cos(L) * Math.cos(d) * Math.cos(h)), -(Math.cos(L) * Math.sin(d) - Math.sin(L) * Math.cos(d) * Math.cos(h))] }
/** The plane across the light: how x, y and z count towards its two axes [sx, sz, ux, uy, uz]. The first is level, as in the near map of core/shadows.ts. */
export function sunAxes(x: number, y: number, z: number, o = new Float64Array(5)) { const l = Math.hypot(x, z) || 1, sx = -z / l, sz = x / l, k = 1 / (Math.hypot(x, y, z) || 1); o[0] = sx; o[1] = sz; o[2] = -sz * y * k; o[3] = (sz * x - sx * z) * k; o[4] = sx * y * k; return o }
/** Does a ball of radius `rad` at (a, b, c), seen from the centre of a square shadow map, fall into the map of half width r? Maps other than the near one are turned by up to half a radian. */
export const inCascade = (o: Float64Array, a: number, b: number, c: number, rad: number, r: number, turned = r > 30) => { const u = a * o[0] + c * o[1], v = a * o[2] + b * o[3] + c * o[4], w = r + rad; return turned ? u * u + v * v < (r * 1.415 + rad) ** 2 : u < w && u > -w && v < w && v > -w }
