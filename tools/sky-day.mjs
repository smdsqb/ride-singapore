#!/usr/bin/env node
// The sun, the clear sky and the exposure over the day in numbers, without a browser and from the game's own code, beside the sources in docs/research.
// sky-day.mjs sun                 sun path of the game against the NOAA solar equations for the game's date (30 October) and for 25 December
// sky-day.mjs stages [--mist m] [--dusk]   sky near the sun and opposite, a white wall, a grey card in shade, by sun height; `!` marks a sky that gets lighter while the sun sinks
// sky-day.mjs photo [--dusk]      heights that have been read from an open photo, with ours beside them
// sky-day.mjs day                 haze, light and exposure by the hour
import { card, develop, sky } from './colour-card.mjs'
const { sunAt, LIGHT } = await import('../src/core/env.ts'), { NIGHT } = await import('../src/sky/dome.ts'), { smooth } = await import('../src/core/geo.ts'), { DUSK } = await import('../src/sky/atmo.ts')
const R = Math.PI / 180, LAT = 17.44, LON = 78.38
/** NOAA solar equations for these towers at a clock hour (IST): degrees; `app` is the height with refraction. */
export function noaa(date, h) {
  const T = (Date.parse(date + 'T00:00:00Z') / 864e5 + 2440587.5 + (h - 5.5) / 24 - 2451545) / 36525, L = (280.46646 + T * 36000.76983) % 360, M = 357.52911 + T * 35999.05029, e = 0.016708634 - T * 0.000042037, om = (125.04 - 1934.136 * T) * R
  const C = Math.sin(M * R) * (1.914602 - T * 0.004817) + Math.sin(2 * M * R) * 0.019993 + Math.sin(3 * M * R) * 0.000289, ob = 23.439291 - 0.0130042 * T + 0.00256 * Math.cos(om), d = Math.asin(Math.sin(ob * R) * Math.sin((L + C - 0.00569 - 0.00478 * Math.sin(om)) * R)), y = Math.tan(ob / 2 * R) ** 2
  const E = 4 / R * (y * Math.sin(2 * L * R) - 2 * e * Math.sin(M * R) + 4 * e * y * Math.sin(M * R) * Math.cos(2 * L * R) - 0.5 * y * y * Math.sin(4 * L * R) - 1.25 * e * e * Math.sin(2 * M * R)), noon = 12 + (82.5 - LON) / 15 - E / 60, H = (h - noon) * 15 * R
  const alt = Math.asin(Math.sin(LAT * R) * Math.sin(d) + Math.cos(LAT * R) * Math.cos(d) * Math.cos(H)) / R, az = (Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(LAT * R) - Math.cos(d) * Math.sin(LAT * R) * Math.cos(H)) / R + 360) % 360
  return { alt, az, noon, decl: d / R }
}
const find = (f, a, b) => { const s = f(a) > 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) > 0 === s) a = m; else b = m } return a }, hm = h => `${Math.floor(h + 1 / 120)}.${String(Math.floor((h + 1 / 120) % 1 * 60)).padStart(2, '0')}`, game = h => Math.asin(sunAt(h).y) / R
/** Clock hour of the game at which the sun stands `alt` degrees high. */
export const hourAt = (alt, evening) => evening ? find(h => game(h) - alt, 12, 23.9) : find(h => game(h) - alt, 0.1, 12)
/** Clear sky as the dome shows it: the air, then the glow of the city as the sun goes down, then endless haze in the lowest four degrees. City factor left out. */
export function dome(e, el, az) {
  const alt = Math.asin(e.sunDir.y) / R, dark = smooth(-3, -10, alt), on = e.dusk ? Math.max(dark, smooth(DUSK.city[0], DUSK.city[1], alt)) : dark, low = 0.8 + 0.6 * e.u.mist.value, y = Math.sin(el * R), glow = y => [0, 1, 2].map(c => NIGHT.high[c] + NIGHT.low[c] * Math.exp(-NIGHT.fall * y) * low), at = (el, y) => sky(e, el, az).map((v, c) => v * (1 - dark) + glow(y)[c] * on)
  const x = (Math.cos(az * R) + 1) / 2, w = glow(0.02), h = ['r', 'g', 'b'].map((k, c) => { const a = e.u.hazeAway.value[k], s = e.u.hazeSun.value[k]; return (a + (s - a) * x * x) * (1 - dark) + w[c] * on + e.u.hazeGlow.value[k] * (1 - dark) * lobe(e, y, az) }), k = smooth(0.004, 0.075, y); return at(el, y).map((v, c) => h[c] + (v - h[c]) * k)
}
const hg = (c, g) => (1 - g * g) / (4 * Math.PI * (1 + g * g - 2 * g * c) ** 1.5), lobe = (e, y, az) => { const c = y * e.sunDir.y + Math.sqrt(1 - y * y) * Math.hypot(e.sunDir.x, e.sunDir.z) * Math.cos(az * R); return hg(c, 0.8) * 0.62 + hg(c, 0.2) * 0.38 }
/** Everything the table shows for one hour. */
export function row(hour, q = {}) {
  const c = card({ hour, pale: 1, ...q }), e = c.e, out = v => develop(v, e.exposure, c.film).map(Math.round), up = Math.sqrt(1 - Math.min(1, e.sunDir.y ** 2)), am = c.dark.split('/').map(Number)
  return { e, sky: (el, az) => out(dome(e, el, az)), wall: out(['r', 'g', 'b'].map((k, i) => (e.sunColor[k] * e.sunPower * up + am[i] * 0.6) * 0.8 / Math.PI)), shade: c.shade }
}
const S = v => v.join('/').padEnd(12), L = v => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2], mode = process.argv[1]?.endsWith('sky-day.mjs') ? process.argv[2] : ''
if (mode === 'sun') {
  for (const d of ['2026-10-30', '2026-12-25']) { const at = (t, m) => find(h => noaa(d, h).alt - t, m ? 3 : 12, m ? 12 : 22), n = noaa(d, 12).noon; console.log(d, `noon ${hm(n)} at ${noaa(d, n).alt.toFixed(1)} deg | civil dawn ${hm(at(-6, 1))} rise ${hm(at(-0.833, 1))} bearing ${noaa(d, at(-0.833, 1)).az.toFixed(0)} | under 6 deg until ${hm(at(6, 1))}, from ${hm(at(6, 0))} | set ${hm(at(-0.833, 0))} bearing ${noaa(d, at(-0.833, 0)).az.toFixed(0)}, civil dusk ${hm(at(-6, 0))}, nautical ${hm(at(-12, 0))}`) }
  let wa = 0, wz = 0; for (let h = 5; h <= 19; h += 0.25) { const s = sunAt(h), o = noaa('2026-10-30', h); wa = Math.max(wa, Math.abs(game(h) - o.alt)); if (o.alt > -7) wz = Math.max(wz, Math.abs((Math.atan2(s.x, -s.z) / R + 360) % 360 - o.az)) } console.log(`game against 30 October, 5 to 19 h: height within ${wa.toFixed(2)} deg, bearing within ${wz.toFixed(2)} deg`)
}
if (mode === 'photo') {
  const say = (what, el, photo, ours) => console.log('  ' + String(el).padEnd(24), 'photo', photo.join('/').padEnd(12), 'ours', S(ours), 'off by', Math.round(Math.sqrt(photo.reduce((s, v, i) => s + (v - ours[i]) ** 2, 0) / 3))), D = +process.argv.includes('--dusk')
  const block = (title, r, rows) => { console.log(title); for (const [name, el, az, photo] of rows) say(title, `${name} ${el} deg`, photo, r.sky(el, az)) }
  // Heights in the pictures: horizon row and the lens of a phone (26 mm); good to a few degrees. Phones disagree on blue by more than that.
  for (const [day, mist] of [['ordinary day', undefined], ['clear day', 0.08]]) { const q = mist === undefined ? {} : { mist, cloud: 0.12 }
    block(`21 December 8.18 h, sun ${noaa('2026-12-21', 8.3).alt.toFixed(1)} deg, ${day} (kv_1208519917)`, row(hourAt(noaa('2026-12-21', 8.3).alt, false), q), [['high', 35, 120, [138, 191, 231]]])
    block(`9 December 17.05 h, sun ${noaa('2026-12-09', 17.083).alt.toFixed(1)} deg, ${day} (kv_1202985205)`, row(hourAt(noaa('2026-12-09', 17.083).alt, true), q), [['high', 35, 120, [187, 227, 254]], ['horizon', 4, 120, [192, 201, 199]]]) }
  block('Sunset at Durgam Cheruvu, sun 3 deg', row(hourAt(3, true), { dusk: D }), [['high, away', 32, 75, [113, 121, 144]], ['above the sun', 30, 12, [202, 180, 158]], ['near the sun', 14, 12, [210, 171, 135]], ['horizon under the sun', 3, 12, [153, 123, 103]], ['horizon, away', 3, 75, [97, 96, 97]]])
  block("Sunset over Hyderabad's Thub, clock unknown, sun about -5 deg", row(hourAt(-5, true), { dusk: D }), [[28.4, [82, 81, 89]], [23.7, [99, 97, 106]], [18.6, [126, 122, 135]], [13.1, [162, 156, 165]], [8.5, [187, 173, 169]], [5, [209, 168, 142]], [3, [230, 145, 100]], [2.1, [227, 120, 82]], [1.4, [199, 105, 81]]].map(([el, c]) => ['over the glow', el, 12, c]))
  block('Night, five photos, 20 h', row(20, { dusk: D }), [[26, [36, 36, 42]], [17.5, [39, 39, 45]], [13, [45, 44, 51]], [8.6, [53, 52, 59]], [4.2, [66, 65, 73]], [2, [78, 77, 84]]].map(([el, c]) => ['night sky', el, 90, c]))
}
if (mode === 'day') {
  // Contrast left at a distance, `seen` as in dome.ts (the first metres hide in a camera's black); visual range = 3.9 / loss.
  console.log('hour  sun | loss per km | range | contrast left at 0.3, 1, 2, 4 km | light on level ground: sun side, shade | exposure, film gain')
  for (const q of [{}, { mist: 0.08, cloud: 0.12 }]) { console.log(q.mist ? 'clear day' : 'ordinary day'); for (const h of [5, 6.3, 7, 8, 10, 12, 14, 16, 17, 17.7, 18.5, 20, 23]) { const c = card({ hour: h, pale: 1, ...q }), b = c.e.haze / 1.3 * 1000; console.log(h.toFixed(1).padStart(4), game(h).toFixed(0).padStart(4), '|', b.toFixed(3), '|', (3.9 / b).toFixed(0).padStart(3), 'km |', [0.3, 1, 2, 4].map(d => (100 * Math.exp(-b * d * 1.25 * d / (d + 0.06))).toFixed(0) + '%').join(' ').padEnd(18), '|', c.light, c.dark, '|', c.e.exposure.toFixed(2), c.film.gain.toFixed(2)) } }
}
if (mode === 'stages') {
  const m = process.argv.indexOf('--mist'), q = { ...(m > 0 ? { mist: +process.argv[m + 1] } : {}), dusk: +process.argv.includes('--dusk') }
  for (const eve of [true, false]) { console.log(`${eve ? 'evening' : 'morning'}: sun, hour | towards the sun at 3, 8, 20 deg | away at 3, 8, 20 deg | overhead | white wall | card in shade | exposure`); const was = []
    for (const alt of [10, 6, 3, 1, 0, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10, -12]) { const h = hourAt(alt, eve), r = row(h, q), v = [[3, 10], [8, 10], [20, 10], [3, 170], [8, 170], [20, 170], [80, 170]].map(p => r.sky(...p)), t = v.map((c, i) => { const up = alt < 3 && was[i] !== undefined && L(c) > was[i] + 1; was[i] = L(c); return S(c) + (up ? '!' : ' ') }); console.log(String(alt).padStart(4), h.toFixed(2).padStart(5), '|', t.slice(0, 3).join(''), '|', t.slice(3, 6).join(''), '|', t[6], '|', S(r.wall), '|', r.shade.padEnd(11), '|', r.e.exposure.toFixed(2)) } }
}
