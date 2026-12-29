#!/usr/bin/env node
// Light and film without a browser, from the game's own code (src/core/env.ts, src/sky/atmo.ts, src/sky/tone.ts).
// colour-card.mjs '[{"id":"x","hour":15,"cloud":0.35,"mist":0.15,"el":[25,8],"az":120}]'  -> per entry: sRGB of a level surface with albedo 0.18 in sun and in open shade
// (no walls, no bounce from neighbours), light in picture units, and the clear sky at the given heights and bearing (default 25 and 8 degrees, away from the sun).
import { registerHooks } from 'node:module'
registerHooks({ resolve: (id, ctx, next) => { try { return next(id, ctx) } catch (e) { if (id.startsWith('.')) return next(id + '.ts', ctx); throw e } } })
const { Env, LIGHT } = await import('../src/core/env.ts'), { AZ, EL, phase, tint } = await import('../src/sky/atmo.ts'), { expose, film } = await import('../src/sky/tone.ts')
const mul = (m, v) => [0, 1, 2].map(r => m[0][r] * v[0] + m[1][r] * v[1] + m[2][r] * v[2]), TO = [[0.6274, 0.0691, 0.0164], [0.3293, 0.9195, 0.0880], [0.0433, 0.0113, 0.8956]], FROM = [[1.6605, -0.1246, -0.0182], [-0.5876, 1.1329, -0.1006], [-0.0728, -0.0083, 1.1187]]
const IN = [[0.856627153315983, 0.137318972929847, 0.11189821299995], [0.0951212405381588, 0.761241990602591, 0.0767994186031903], [0.0482516061458583, 0.101439036467562, 0.811302368396859]], OUT = [[1.1271005818144368, -0.1413297634984383, -0.14132976349843826], [-0.11060664309660323, 1.157823702216272, -0.11060664309660294], [-0.016493938717834573, -0.016493938717834257, 1.2519364065950405]]
/** The same steps as `develop` in tone.ts, on numbers. */
export function develop(c, exposure, f = { gain: film.gain.value, contrast: film.contrast.value, colour: film.colour.value, split: film.split.value }) {
  const x = mul(IN, mul(TO, c.map(v => v * exposure * f.gain))).map(v => Math.min(1, Math.max(0, (Math.log2(Math.max(v, 1e-10)) + 12.47393) / 16.5)))
  let y = x.map(x => Math.max(0, 15.5 * x ** 6 - 40.14 * x ** 5 + 31.96 * x ** 4 - 6.868 * x ** 3 + 0.4298 * x * x + 0.1191 * x - 0.00232)).map(v => { const u = v ** f.contrast, w = Math.max(1 - v, 0) ** f.contrast; return u / (u + w) })
  const l = 0.2126 * y[0] + 0.7152 * y[1] + 0.0722 * y[2]; y = y.map((v, i) => l + (v - l) * f.colour + [1, 0.2, -1][i] * f.split * (l - 0.35))
  return mul(FROM, mul(OUT, y).map(v => Math.max(v, 0) ** 2.2)).map(v => Math.min(1, Math.max(0, v))).map(v => 255 * (v > 0.0031308 ? 1.055 * v ** (1 / 2.4) - 0.055 : 12.92 * v))
}
/** Clear sky at a height and a bearing from the sun, both in degrees, in picture units. */
export function sky(e, el, az) {
  const S = e.air.sky, y = Math.sin(el * Math.PI / 180), x = Math.sqrt(1 - y * y), s = e.sunDir, sh = Math.hypot(s.x, s.z), ca = Math.cos(az * Math.PI / 180), v = Math.sqrt(y) * (EL - 1), u = (1 - ca) / 2 * (AZ - 1), i = Math.min(EL - 2, Math.floor(v)), f = v - i, j = Math.min(AZ - 2, Math.floor(u)), g = u - j, p = phase(y * s.y + x * sh * ca)
  return [0, 1, 2].map(c => { const t = (a, b) => S[(a * AZ + b) * 6 + c] + S[(a * AZ + b) * 6 + 3 + c] * p; return ((t(i, j) * (1 - g) + t(i, j + 1) * g) * (1 - f) + (t(i + 1, j) * (1 - g) + t(i + 1, j + 1) * g) * f) * LIGHT })
}
export function light(q) {
  const e = new Env(); e.rate = 0; if (q.pale !== undefined) e.pale = q.pale; if (q.dusk) e.dusk = q.dusk; e.set({ hour: q.hour, cloud: q.cloud ?? 0.35, ...(q.mist !== undefined ? { mist: q.mist } : {}) }); e.update(0, 0); const up = Math.max(0, e.sunDir.y), am = e.u.ambient.value, d = e.air.dome, l = 0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]
  const warm = tint(Math.asin(e.sunDir.y) * 57.2958, e.pale, e.u.mist.value), shade = d.map(v => (l + (v - l) * warm) * LIGHT * am), sun = ['r', 'g', 'b'].map((k, i) => e.sunColor[k] * e.sunPower * up + shade[i]); return { e, shade, sun, film: expose(Math.asin(e.sunDir.y) * 57.2958, e.pale) }
}
export const card = (q, albedo = 0.18) => { const { e, shade, sun, film } = light(q), out = v => develop(v.map(x => x * albedo / Math.PI), e.exposure, film).map(Math.round).join('/'); return { e, film, sun: out(sun), shade: out(shade), light: sun.map(v => +v.toFixed(2)).join('/'), dark: shade.map(v => +v.toFixed(2)).join('/') } }
if (process.argv[1]?.endsWith('colour-card.mjs') && process.argv[2]) for (const q of JSON.parse(process.argv[2])) { const c = card(q), el = q.el ?? [25, 8]; console.log((q.id ?? '').padEnd(14), `${(+q.hour).toFixed(2)} h`, `sun ${(Math.asin(c.e.sunDir.y) * 57.3).toFixed(0)} deg`, '| card sun', c.sun.padEnd(12), 'shade', c.shade.padEnd(12), '| light', c.light, 'shade', c.dark, '| sky', el.map(h => develop(sky(c.e, h, q.az ?? 150), c.e.exposure, c.film).map(Math.round).join('/')).join('  ')) }
