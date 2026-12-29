// Writes data/dossier/clear/dallas-cut.json: bare ground under the rock, bushes and small trees on top of it.  node src/landmarks/dallas-cut/clear.mjs
// `lift` is the top of the rock over the ground of public/world: run it again whenever the ground of the cutting is baked anew. guess: kinds, number and single places of the plants; that the top is scrubby is seen in aerials 33 and 34.
import { writeFileSync } from 'node:fs'
const { loadWorld } = await import('../../../tests/ride-world.ts'), { ground } = await loadWorld({ solids: false }), ctx = { ground }
const { WEST, EAST, outline, onTop } = await import('./rock.ts'), { rnd, UP } = await import('./frame.ts'), { BARS, spots } = await import('./street.ts'), { BOULDERS, TIP, TRACK } = await import('./stones.ts')
const r1 = p => p.map(v => +v.toFixed(1)), rings = [], trees = []
for (const c of [WEST, EAST]) { const { front, back } = outline(ctx, c, 24); for (let i = 0; i + 1 < front.length; i++) rings.push([front[i], front[i + 1], back[i + 1], back[i]].map(r1)) }
const strip = (l, w) => l.slice(1).forEach((b, i) => { const a = l[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / L * w, z = -(b[0] - a[0]) / L * w; rings.push([[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]].map(r1)) })
strip(TRACK, 3.6); strip(TIP, 9); strip([UP.at(2, 9.6), UP.at(20, 9.6), UP.at(41, 9.6)], 1.2); strip([UP.at(44, 7.4), UP.at(49, 7.4)], 2)
for (const [x, z, a, w] of BOULDERS) { const r = Math.max(a, w) + 1; rings.push([[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]].map(r1)) }
for (const [t, r] of [[spots.WT, 2.4], [spots.ET, 2.4], [spots.GA, 0.9], [spots.GB, 0.6]]) rings.push([[t[0] - r, t[1] - r], [t[0] + r, t[1] - r], [t[0] + r, t[1] + r], [t[0] - r, t[1] + r]].map(r1))
strip([spots.WT, spots.WS], 1.6); strip([spots.ET, spots.ES], 1.6)
for (const [k, c, n] of [[0, WEST, 150], [1, EAST, 60]]) for (let i = 0; i < n; i++) { const s = i + k * 1000, u = 8 + (c.way.len - 16) * rnd(s * 1.7 + 2), t = 0.04 + 0.9 * rnd(s * 2.9 + 1), [x, y, z] = onTop(ctx, c, u, t), q = rnd(s * 4.3), kind = q < 0.5 ? 'lantana' : q < 0.72 ? 'castor' : q < 0.93 ? 'prosopis' : 'neem', h = { lantana: 1.1, castor: 1.8, prosopis: 2.8, neem: 3.6 }[kind] * (0.8 + 0.5 * rnd(s * 6.1)); trees.push({ kind, x: +x.toFixed(1), z: +z.toFixed(1), h: +h.toFixed(2), lift: +(y - ground.base(x, z) - 0.1).toFixed(2) }) }
// green strip between the footpath and the foot of the rock on the west side
for (let i = 0; i < 60; i++) { const [x, z] = UP.at(56 + i * 3.9, 6.5 + 0.2 * rnd(i)); trees.push({ kind: i % 3 ? 'duranta' : 'lantana', x: +x.toFixed(1), z: +z.toFixed(1), h: 0.7 }) }
const out = { id: 'dallas-cut', why: 'rock faces with their tops, haul track, rubble, boulders, foot bridge and gantry are drawn by the landmark; scattered trees and stalls would stand inside them', source: "src/landmarks/dallas-cut/clear.mjs from rock.ts, street.ts and stones.ts; owner's aerials 33 and 34 looked at only", props: rings, plants: rings, trees }
writeFileSync(new URL('../../../data/dossier/clear/dallas-cut.json', import.meta.url), '{\n' + Object.entries(out).map(([k, v]) => ` ${JSON.stringify(k)}: ` + (Array.isArray(v) ? '[\n  ' + v.map(q => JSON.stringify(q)).join(',\n  ') + '\n ]' : JSON.stringify(v))).join(',\n') + '\n}\n')
console.log(trees.length, 'plants', rings.length, 'rings; lift up to', Math.max(...trees.map(t => t.lift ?? 0)), 'from', Math.min(...trees.map(t => t.lift ?? 0)))
