// Writes data/dossier/clear/t-hub.json: bare ground and plants for T-Hub, T-Works, Dallas Center and the Image Tower site.  node src/landmarks/t-hub/clear.mjs
// Beds, rows and frames are those of hubsite.ts and works.ts; keep both in step. guess: kinds, heights and single places; rows, beds and the island are read from aerial 01 (+-3 m).
import { writeFileSync } from 'node:fs'
const F = { hub: [-402.4, 426.1, -49], tower: [-319.4, 243.6, -49], works: [-531.3, 281.3, 39.07], dallas: [-497.9, 539.6, -8.46] }
const wd = (f, x, z) => { const [ox, oz, t] = F[f], c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180); return [+(ox + x * c - z * s).toFixed(1), +(oz + x * s + z * c).toFixed(1)] }
const rect = (f, x0, x1, z0, z1) => [wd(f, x0, z0), wd(f, x1, z0), wd(f, x1, z1), wd(f, x0, z1)]
let seed = 7; const rnd = () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296
const trees = [], put = (f, kind, x, z, h, o = {}) => { const [X, Z] = wd(f, x, z); trees.push({ kind, x: X, z: Z, h: +(h * (0.92 + rnd() * 0.16)).toFixed(2), ...o }) }
/** A row from a to b, `gap` apart; hedges are turned along it. */
const row = (f, kind, a, b, gap, h, o = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / gap)), A = wd(f, ...a), B = wd(f, ...b), head = Math.round((Math.atan2(B[0] - A[0], -(B[1] - A[1])) * 180 / Math.PI + 360) % 360); for (let i = 0; i <= n; i++) put(f, kind, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, h, { heading: head, ...o }) }
// planted bank towards Knowledge City Road: clipped hedge along the road, lower flowering rows up to the lawn
row('hub', 'hedge', [-66.6, -18.8], [-66.6, 19.2], 0.9, 1.15); row('hub', 'hedge', [-65.7, -18.8], [-65.7, 19.2], 0.9, 1.1); row('hub', 'duranta', [-64.2, -18.6], [-64.2, 19], 0.95, 0.9); row('hub', 'duranta', [-62.8, -18.6], [-62.8, 19], 0.95, 0.8); row('hub', 'ixora', [-61.3, -18.4], [-61.3, 18.8], 1, 0.6)
row('hub', 'hedge', [-57, 20.2], [-31, 20.2], 0.9, 1); row('hub', 'hedge', [-57, 21.1], [-31, 21.1], 0.9, 1)                       // along the drive on the south-east side
for (const z of [-8.3, 17.3]) row('hub', 'hedge', [-44.5, z], [-38.8, z], 0.9, 1)                                                          // both sides of the pavilion's door
for (const [a, b] of [[-44, -29], [-26, -13], [4, 16], [19, 31], [34, 45]]) { for (let x = a + 2.6; x < b - 1.5; x += 3.3) put('hub', 'foxtail', x, -23.4, 6.2, { lift: 0.45 }); for (const z of [-24.3, -22.5]) row('hub', 'duranta', [a + 1.8, z], [b - 1.8, z], 0.95, 0.65, { lift: 0.45 }) }
for (const [a, b] of [[-10.4, 1.9], [6.1, 18.5]]) row('hub', 'duranta', [26.2, a], [26.2, b], 0.9, 0.7, { lift: 0.35 })              // trough at the foot of the north-east glass
// car park: small trees in the strips, ground cover between them, hedge towards the lane of T-Works with one gap
const ROWS = [-48, -32.5, -15.5, 1, 18.3, 35.9, 50.4, 58.6]
ROWS.forEach((x, i) => { if (i < 7) for (let z = -82; z < -53; z += 4.8) put('hub', 'any-small', x, z, 3.9, { thin: true }); row('hub', 'lantana', [x, -83.6], [x, -54.4], 1.5, 0.5); if ([1, 3, 5].includes(i)) for (const z of [-85.1, -52.9]) row('hub', 'lantana', [x - 5, z], [x + 5, z], 1.3, 0.6) })
for (const [a, b] of [[-35, 1], [6, 62]]) for (const z of [-101, -101.9]) row('hub', 'hedge', [a, z], [b, z], 0.9, 1.1)
// garden before T-Works: hedge along the road and along the drive, 15 round small trees on the island
row('works', 'hedge', [21, 14], [71, 60.5], 0.9, 1.1); row('works', 'hedge', [20.4, 14.7], [70.4, 61.2], 0.9, 1.1); row('works', 'hedge', [75.2, 14], [75.2, 48], 0.9, 1)
for (let i = 0; i < 15; i++) put('works', 'any-small', 35 + (i % 5) * 4.6 + rnd() * 1.8, 26.4 + Math.floor(i / 5) * 5 + rnd() * 1.6, 3.4)
row('dallas', 'hedge', [27.5, 12], [27.5, 66], 0.9, 1)
const plot = [wd('hub', -70, -28), wd('hub', 76.5, -28), wd('hub', 76.5, 41.5), wd('hub', -36, 41.5), wd('hub', -36, 53), wd('hub', -64, 53), wd('hub', -64, 41.5), wd('hub', -70, 34)]
const strips = ROWS.map((x, i) => [1, 3, 5].includes(i) ? rect('hub', x - 6.2, x + 6.2, -86.6, -51.4) : rect('hub', x - 1.6, x + 1.6, -86.6, -51.4)), booths = [rect('hub', -62.5, -54.5, -81.6, -74.8), rect('hub', -68.4, -64, -61.4, -57.4)]
const garden = [wd('works', 17, 11), wd('works', 76, 11), wd('works', 76, 65), wd('works', 72, 65)], works = [rect('works', -21.5, 75, -44.5, 11)], dallas = [rect('dallas', -4.5, 26, -8.5, 73.5)]
// the building site: podium, row building, precast yard, workers' sheds
const site = [rect('tower', -114, 54, -61, 89), rect('tower', -23, -16, -66, -60), rect('tower', 54, 118, -63, 106), rect('tower', -120.5, -72, -161, -88), rect('tower', -120.5, -79, -176, -161)]
// open plot (plot.ts, picture 36): closed scrub in the corner at the flyover, along the deck and along the road, bushes in the red earth between. guess: kinds and every single place
const open = [[121, -36], [116.4, -100], [111.8, -164], [100.6, -179], [80, -184.6], [-47, -184.6], [-70, -178], [-70, -66], [52, -66], [54, -63], [100, -62]].map(q => wd('tower', ...q))
const CLAY = [[56, -100], [26, -94], [-17, -104], [-57, -120], [-47, -152], [3, -165], [41, -168], [49, -140], [58, -119]], inRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c }
const TRAIL = [[-20, -120], [-3, -141], [8, -152], [30, -161.5], [41, -175], [42, -184]], off = (x, z) => Math.min(...TRAIL.slice(1).map((b, i) => { const a = TRAIL[i], t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2))); return Math.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1])) }))
const BARE = [[72.5, -146.2, 9], [7, -178, 10], [17, -178, 9], [-3, -178, 7], [25, -165, 6], [42, -159.5, 5.5], [63, -80, 5], [-29, -117, 2.5], [-48, -79, 3.4], [-88, -70, 6], [70, -92, 5.5]], bush = []
for (let i = 0; i < 9000; i++) {
  const x = -68 + rnd() * 184, z = -182.5 + rnd() * 113, W = wd('tower', x, z); if (!inRing(open, W[0], W[1]) || BARE.some(b => Math.hypot(x - b[0], z - b[1]) < b[2]) || off(x, z) < 1.6 || z > -72 && x < 100) continue
  const clay = inRing(CLAY, x, z), u = rnd(), gap = clay ? 11 : 3.5; if (bush.some(b => Math.hypot(x - b[0], z - b[1]) < Math.min(gap, b[2]))) continue; bush.push([x, z, gap])
  const kind = clay ? (u < 0.6 ? 'lantana' : 'castor') : u < 0.52 ? 'prosopis' : u < 0.7 ? 'castor' : u < 0.95 ? 'lantana' : 'neem'; put('tower', kind, x, z, kind === 'prosopis' ? 3 + rnd() * 2.2 : kind === 'neem' ? 5 : kind === 'castor' ? 1.8 : 1.2)
}
const all = [plot, ...strips, ...booths, garden, ...works, ...dallas, ...site, open]
const out = {
  id: 't-hub', why: 'forecourt, planters, car park strips, garden, cabins, substation and the building site are drawn by the landmark; scattered stalls, poles and plants would stand in them, in the drives and inside the podium',
  source: 'src/landmarks/t-hub/clear.mjs from the frames in frame.ts; aerial pictures 01, 25 and 26 looked at only, camera solved, +-3 m; guess: kinds, heights and single places of the plants',
  props: all, keepProps: [], plants: [...all, rect('hub', -36.5, 63.5, -103, -99.8), rect('dallas', 26, 29, 11, 67)], trees,
}
writeFileSync(new URL('../../../data/dossier/clear/t-hub.json', import.meta.url), '{\n' + Object.entries(out).map(([k, v]) => ` ${JSON.stringify(k)}: ` + (Array.isArray(v) && v.length ? '[\n  ' + v.map(q => JSON.stringify(q)).join(',\n  ') + '\n ]' : JSON.stringify(v))).join(',\n') + '\n}\n')
console.log(`${trees.length} plants, ${all.length} cleared rings`)
