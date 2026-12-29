// Writes data/dossier/clear/bhooja.json from the walls and beds in plot.ts:  node src/landmarks/bhooja/clear.mjs
import { writeFileSync } from 'node:fs'
await import('../../../tests/ride-world.ts') // teaches node to load the game's sources
const { at, gate, BEDS, GATES, E, N, S, W } = await import('./plot.ts'), G = await import('./garden.ts'), { out } = await import('./frame.ts'), { CLUB } = await import('./club.ts'), r1 = p => p.map(v => Math.round(v * 10) / 10)
const strip = (i, a, b, out, inn) => { const n = Math.max(1, Math.round((b - a) / 30)), q = k => Array.from({ length: n + 1 }, (_, j) => r1(at(i, a + (b - a) * j / n, k))); return [...q(out), ...q(inn).reverse()] }
const gates = GATES.map(g => [[-9, 7], [9, 7], [9, -6], [-9, -6]].map(([x, z]) => r1(gate(g, x, z))))
let seed = 7; const rnd = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647 }, trees = [], mix = (a, b) => a + (b - a) * rnd()
const put = (kind, bed, d, t, h) => { const f = bed.f, b = bed.b; let i = 0, s = d; while (i + 2 < f.length) { const l = Math.hypot(f[i + 1][0] - f[i][0], f[i + 1][1] - f[i][1]); if (s <= l) break; s -= l; i++ } const l = Math.hypot(f[i + 1][0] - f[i][0], f[i + 1][1] - f[i][1]), q = Math.min(1, s / l), m = (p, k) => p[i][k] + (p[i + 1][k] - p[i][k]) * q; const p = [0, 1].map(k => m(f, k) + (m(b, k) - m(f, k)) * t); trees.push({ kind, x: +p[0].toFixed(2), z: +p[1].toFixed(2), h: +h.toFixed(2), heading: Math.floor(rnd() * 360), lift: +(bed.h - 0.12).toFixed(2) }) }
const len = b => b.f.reduce((n, p, i) => i ? n + Math.hypot(p[0] - b.f[i - 1][0], p[1] - b.f[i - 1][1]) : 0, 0)
BEDS.forEach((b, i) => { const L = len(b)
  if (i === 0) { for (let d = 1.5; d < L - 1; d += 3.6) d < L * 0.5 ? put('conocarpus', b, d, 0.55, mix(5, 7)) : put('areca', b, d, 0.55, mix(3.6, 4.8)) }
  if (i === 1) for (let d = 2.4; d < L - 1.5; d += 3.3) put('areca', b, d, 0.6, mix(3.8, 5))
  if (i === 2) for (let d = 2; d < L - 1; d += 4.2) put(d > L - 6 ? 'datepalm' : rnd() < 0.6 ? 'areca' : 'foxtail', b, d, 0.55, mix(3.6, 5))
  if (i > 2) for (let d = 3; d < L - 2; d += 8.5) put(['copperpod', 'mantaly', 'pongamia'][Math.floor(rnd() * 3)], b, d, 0.62, mix(5.5, 8))
  for (let d = 0.6; d < L - 0.4; d += i < 3 ? 0.9 : 1.2) put(i === 1 ? 'ixora' : rnd() < 0.7 ? 'duranta' : 'lantana', b, d, 0.3, mix(0.5, 0.85)) })
// pool court and gardens: palms by the pools, clipped hedges along the private road, a row round every lawn between the towers
const one = (kind, f, u, w, h) => { const p = out(f, u, w); trees.push({ kind, x: +p[0].toFixed(2), z: +p[1].toFixed(2), h: +h.toFixed(2), heading: Math.floor(rnd() * 360) }) }
for (const [u, w] of [[8, 12.5], [8.6, 17], [19.8, 13.5], [20.5, 9.4], [31.8, 9.6], [-4, 12], [-10, 17]]) one(rnd() < 0.5 ? 'datepalm' : 'foxtail', CLUB, u, w, mix(3.2, 4.6))
for (const [u, w] of [[6.8, 9.8], [9.4, 13.4], [18.6, 11.8], [21.4, 14.6], [30.8, 12.2], [32.6, 8.8], [-3, 9.6]]) one('ixora', CLUB, u, w, mix(0.6, 0.9))
for (let u = 45; u < 83; u += 1) { one('duranta', CLUB, u, 13.3, mix(0.75, 0.9)); one('duranta', CLUB, u + 0.4, 26, mix(0.75, 0.9)) }
for (let u = 62; u < 68; u += 1.6) for (let w = -4; w < 2.4; w += 1.8) one(rnd() < 0.6 ? 'lantana' : 'ixora', CLUB, u + rnd(), w + rnd() * 0.6, mix(0.6, 1))
G.COURTS.forEach((f, i) => { for (const [a, b, c, d] of G.LAWNS[i]) { const s = d - c > 20 ? 1.5 : 1.25; for (let e = a + 0.6; e < b - 0.3; e += s) for (const w of [c + 0.55, d - 0.55]) one('duranta', f, e, w, mix(0.5, 0.65)); if (d - c > 20) { for (let w = c + 2; w < d - 1; w += s) for (const e of [a + 0.55, b - 0.55]) one('duranta', f, e, w, mix(0.5, 0.65)); for (let w = c + 7; w < d; w += 13) for (const e of b - a > 12 ? [a + 4, b - 4] : [(a + b) / 2]) one('foxtail', f, e, w, mix(4, 5.5)) } } })
const lawns = G.COURTS.flatMap((f, i) => [...G.LAWNS[i], ...G.PATHS[i], [-4.4, 4.4, -4.4, 4.4]].map(q => G.ring(f, q).map(r1)))
const J = { id: 'bhooja', why: 'the landmark draws its own wall round the plot, planters, gateways, booms, cabins, club gates, lamps and name boards; the scattered office wall, cabins and booms stand on the same line a second time',
  source: 'landmark-builder bhooja, Commons photos of 12 July 2024 (north road, junction with Dallas Centre Road) and the owner\'s pictures 09, 12, 24 and 32, looked at only',
  note: 'written by src/landmarks/bhooja/clear.mjs from plot.ts; do not edit by hand. Seen: palms and big-leaved plants before the club, palms and dense trees west of it, date palm at the junction, a row of trees on Dallas Centre Road. guess: every single place, the species of the trees, everything south of the second gateway, all plants of the pool court and between the towers',
  props: [strip(N, 6, 196, -0.1, 15), strip(E, 0, 366, -0.1, 5.5), strip(S, 2, 188, -1.8, 2.5), strip(W, 2, 366, -0.7, 2.5), ...gates, G.COURT.map(r1), ...lawns], keepProps: ['manhole', 'manhole_sq', 'drain_grate'],
  plants: [strip(N, 6, 196, 0, 7.5), strip(E, 0, 366, 0, 3.4), strip(S, 2, 188, -1.2, 1.2), strip(W, 2, 366, -1, 1.2), ...gates, G.COURT.map(r1), ...lawns], trees }
const L = a => '[\n' + a.map(q => '  ' + JSON.stringify(q)).join(',\n') + '\n ]', text = '{\n' + Object.entries(J).map(([k, v]) => ` ${JSON.stringify(k)}: ${k === 'trees' ? L(v) : JSON.stringify(v)}`).join(',\n') + '\n}\n'
JSON.parse(text); writeFileSync(new URL('../../../data/dossier/clear/bhooja.json', import.meta.url), text); const n = {}; for (const t of trees) n[t.kind] = (n[t.kind] ?? 0) + 1; console.log(trees.length, JSON.stringify(n))
