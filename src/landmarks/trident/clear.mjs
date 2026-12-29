// Writes data/dossier/clear/trident.json (room and planting round the hotel) and the view list:  node src/landmarks/trident/clear.mjs
import { writeFileSync } from 'node:fs'
const { loadWorld } = await import('../../../tests/ride-world.ts') // also teaches node to load the game's sources
const { wp, dist } = await import('./frame.ts'), G = await import('./grounds.ts'), { RAMP, PAV } = await import('./wing.ts'), { RING } = await import('./medicover.ts'), { MAR } = await import('./maritan.ts')
const w = await loadWorld({ solids: false }), r1 = p => p.map(v => Math.round(v * 10) / 10), poly = l => l.map(([u, o]) => r1(wp(u, o))), box = (a, b, c, d) => poly([[a, c], [b, c], [b, d], [a, d]])
let seed = 11; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647 }, mix = (a, b) => a + (b - a) * rnd(), pick = l => l[Math.floor(rnd() * l.length)], trees = []
const OK = new Set([5, 14, 15, 16, 17, 18]) // shoulder, plot, soil, grass, scrub, rock: never on a drive, a footpath or the road
const { surfaceAt } = { surfaceAt: (x, z) => w.ground.at(x, z).surface?.id ?? w.ground.at(x, z).surface }
let lost = 0; const one = (kind, u, o, h, heading = Math.floor(rnd() * 360)) => { const p = wp(u, o); if (!OK.has(Number(surfaceAt(p[0], p[1])))) { lost++; return } trees.push({ kind, x: +p[0].toFixed(2), z: +p[1].toFixed(2), h: +h.toFixed(2), heading }) }
const HEAD = Math.round((Math.atan2(-0.4167, -0.909) * 180 / Math.PI + 360) % 360)
// date palms between drive and wall, their feet read off picture 28
for (const [u, o] of [[4.6, 17.7], [9, 19.5], [13, 21.3], [18.6, 22.6], [24.3, 24.2], [31.6, 25.5], [37.6, 27.2], [44, 28.6], [50.5, 30]]) one('datepalm', u, o, mix(4.6, 6.2))
// clipped hedge inside the stone wall along the footpath (picture 28 and street frames)
for (let u = -2; u < 107; u += 0.86) if (![...G.LOUVRE, G.STEPS].some(([a, b]) => u > a - 0.4 && u < b + 0.4)) one('hedge', u, G.at(u) - 0.95, mix(1.3, 1.6), HEAD)
// the clipped hedge before the gatehouse and the one on the bed wall along the drive (picture 28)
for (let u = -16; u < -12; u += 0.86) one('hedge', u, 7.75, 1.1, HEAD); for (let u = -2.4; u < 10.6; u += 0.86) one('hedge', u, 11.9 + Math.max(0, u) * 0.19, 1.15, HEAD)
// trees and bushes between the drive and the wall in the south, dense at the foot of the ramp
for (let u = 58; u < 106; u += 3.6) { one(pick(['any-dense', 'any-small', 'pongamia']), u, G.at(u) - mix(3.4, 6), mix(4.2, 6.8)); one('duranta', u + 1.5, G.at(u) - mix(2.2, 7), mix(0.8, 1.5)) }
const edge = u => { let i = 0; while (i < RAMP.length - 2 && RAMP[i + 1][0] < u) i++; const [a, b] = RAMP[i], [c, d] = RAMP[i + 1]; return b + (d - b) * (u - a) / (c - a) }
for (let u = 109; u < 204; u += 3.1) { one(pick(['any-dense', 'any-dense', 'pongamia', 'any-round-dark']), u, edge(u) + mix(2.2, 5), mix(4.8, 7.5)); one(pick(['lantana', 'duranta', 'castor']), u + 1.4, edge(u) + mix(1, 4), mix(0.8, 1.6)) }
// beds along the hotel: under the north box, behind the low wall of the south box, round the north foot
for (let u = 26; u < 44; u += 1.05) { one(pick(['duranta', 'lantana', 'ixora']), u, mix(6.4, 7.2), mix(0.6, 1.2)); one(pick(['duranta', 'areca', 'lantana']), u + 0.5, mix(7.8, 9.2), mix(0.7, 1.4)) }
for (let u = 67; u < 103; u += 1.1) { one(pick(['duranta', 'lantana', 'bougpink']), u, mix(15, 16), mix(0.8, 1.5)); one(pick(['duranta', 'duranta', 'ixora']), u + 0.5, mix(16.8, 18), mix(0.7, 1.2)) }
for (const [u, o] of [[2.4, -5.8], [1.6, -10.2], [2.6, -14.6], [0.8, -18.6]]) one('any-small', u, o, mix(3.6, 4.8)); for (let o = -20; o < -3; o += 1.2) { one(pick(['duranta', 'lantana', 'areca']), mix(-1.6, -0.4), o, mix(0.7, 1.4)); one(pick(['duranta', 'potareca', 'ixora']), mix(0.8, 3), o + 0.6, mix(0.6, 1.2)) }
// garden side: a belt of trees between podium and internal road that hides the foot of the long glass box, and the edge of the rock garden behind the road (picture 29)
for (let u = 4; u < 104; u += 4.3) one(pick(['any-dense', 'any-dense', 'neem', 'pongamia']), u, mix(-30.6, -29.6), mix(6, 8.6)); for (let u = 6; u < 103; u += 1.7) one(pick(['duranta', 'lantana', 'castor']), u, mix(-30.6, -28.8), mix(0.8, 1.8))
for (let u = -2; u < 112; u += 6.4) one(pick(['any-dense', 'prosopis', 'any-round-dark', 'neem']), u, mix(-46, -39.5), mix(5, 8.5))
for (let u = 112; u < 160; u += 5.5) one(pick(['any-small', 'any-dense', 'prosopis']), u, mix(-29.5, -24), mix(3.6, 6.2))
for (const [u, o] of [[-21.4, 14], [-27.5, 11.5], [-28.6, 1], [-12.6, 13.4], [-14.5, 17.5]]) one(pick(['any-small', 'any-dense']), u, o, mix(3.8, 5.6))
const strip = (f, d0, d1, u0, u1) => { const n = 12, a = Array.from({ length: n + 1 }, (_, i) => u0 + (u1 - u0) * i / n); return poly([...a.map(u => [u, f(u) + d0]), ...a.reverse().map(u => [u, f(u) + d1])]) }
const house = [box(-1, 105, -29, 15), box(108, 212, -1, 27), box(173, 212, -37, 0), box(PAV.u0 - 1, PAV.u1 + 1, PAV.o0 - 1, PAV.o1 + 1), strip(edge, -14, 1, 108, 206), box(-28, -1, 2, 14.4), strip(G.at, -2.2, 0.5, -3, 107.8), RING.map(r1), MAR.map(r1), [[-510.5, -986.5], [-529, -953.5], [-523, -950.8], [-505, -983]].map(r1)]
const J = { id: 'trident', why: 'the landmark draws hotel, podium, boxes, pool, south building with its ramp, garden pavilion, stone wall, gatehouse, switch frame, sign and board itself; bikes, stalls and scattered trees do not stand in them', source: 'data/raw/apple/27, 28, 29 (owner\'s aerial views, cameras solved, +-2 m, looked at only) and street frames of KartaView 3058882',
  note: 'written by src/landmarks/trident/clear.mjs; do not edit by hand. Read off the pictures: the palms\' feet, the hedge behind the wall, where trees stand dense. guess: kind and height of every single plant', props: house, keepProps: ['manhole', 'manhole_sq', 'drain_grate'], plants: [box(-1, 105, -31, 24), strip(G.at, -14, -0.4, -3, 107.8), box(108, 212, -1, 27), box(173, 212, -37, 0), box(PAV.u0 - 1, PAV.u1 + 1, PAV.o0 - 1, PAV.o1 + 1), strip(edge, -14, 7, 108, 206), box(-28, -1, 2, 14.4), RING.map(r1), MAR.map(r1)], trees }
const L = a => '[\n' + a.map(q => '  ' + JSON.stringify(q)).join(',\n') + '\n ]', text = '{\n' + Object.entries(J).map(([k, v]) => ` ${JSON.stringify(k)}: ${k === 'trees' ? L(v) : JSON.stringify(v)}`).join(',\n') + '\n}\n'
JSON.parse(text); writeFileSync(new URL('../../../data/dossier/clear/trident.json', import.meta.url), text); const n = {}; for (const t of trees) n[t.kind] = (n[t.kind] ?? 0) + 1; console.log(trees.length, 'left out, not on earth:', lost, JSON.stringify(n))
// view list: from (u, o) towards (u, o)
const v = (name, from, to, alt, fov, pitch, hour) => { const h = (Math.atan2(to[0] - from[0], -(to[1] - from[1])) * 180 / Math.PI + 360) % 360; return { ll: `${(17.438 - from[1] / 110668).toFixed(6)},${(78.383 + from[0] / 106212).toFixed(6)},${Math.round(h)}`, alt, fov, pitch, out: `shots/trident-${name}.png`, hour } }
const views = [v('road-north', wp(-24, 33), wp(40, -5), 1.7, 65, 14, 10), v('road-north-night', wp(-24, 33), wp(40, -5), 1.7, 65, 14, 19.8), v('gate', wp(-9, 26), wp(8, -6), 1.7, 65, 12, 10), v('box', wp(28, 16), wp(24, 0), 1.7, 75, 14, 10), v('road-middle', wp(75, 47), wp(45, 4), 1.7, 70, 20, 16), v('south', wp(150, 53), wp(105, 10), 1.7, 65, 16, 10),
  v('garden-road', wp(-14, -30), wp(50, -22), 1.7, 65, 14, 16), v('garden-air', wp(-60, -95), wp(45, -12), 60, 50, -12, 16), v('air-east', wp(-70, 130), wp(60, 0), 70, 50, -14, 10), v('maritan', [-332, -1238], [-362, -1216], 1.7, 65, 14, 10), v('far', wp(-260, 60), wp(30, 0), 1.7, 40, 6, 10), v('clinic', [-548, -972], [-514, -966], 1.7, 70, 14, 16), v('clinic-north', [-524, -1006], [-512, -968], 1.7, 70, 14, 10), v('clinic-night', [-548, -972], [-514, -966], 1.7, 70, 14, 19.8)]
const vt = '[\n' + views.map(q => ' ' + JSON.stringify(q)).join(',\n') + '\n]\n'; for (const f of ['docs/handover/trident.views.json', 'shots/trident.json']) writeFileSync(new URL('../../../' + f, import.meta.url), vt); console.log(views.length, 'views'); void dist
