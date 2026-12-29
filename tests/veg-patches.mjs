// How weeds stand on open ground: single tufts or patches (?veg=patch). Greenness is left at its middle value. Fills the cells round some places as the game does and counts; no browser.
//   node tests/veg-patches.mjs [picture.svg]
import { writeFileSync } from 'node:fs'
import { loadWorld } from './ride-world.ts'
const { Grass, CELL, STRIDE } = await import('../src/veg/grass.ts'), w = await loadWorld({ solids: true }), PLACES = { flyover: [985, 602], shore: [872, 640], wood: [1385, 1204], bare: [-190, 900] }, R = 40, ctx = { ground: w.ground, solids: w.solids }; let svg = '', row = 0
for (const [name, [X, Z]] of Object.entries(PLACES)) for (const patch of [false, true]) {
  const g = new Grass({}, [0, 1, 2, 3], [1, 1, 1, 1], 40, 1, 100); g.patch = patch; const pts = [], t0 = performance.now(); let cells = 0
  for (let cj = Math.floor((Z - R) / CELL); cj < (Z + R) / CELL; cj++) for (let ci = Math.floor((X - R) / CELL); ci < (X + R) / CELL; ci++) { g.fill(0, ci, cj, ctx); cells++; for (let k = 0; k < g.count[0]; k++) { const o = k * STRIDE; pts.push([g.data[o], g.data[o + 2], g.data[o + 5] * g.data[o + 6], Math.floor(g.data[o + 4])]) } }
  const ms = (performance.now() - t0) / cells, by = new Map(); for (const p of pts) { const k = Math.floor(p[0]) + ',' + Math.floor(p[1]); by.set(k, (by.get(k) ?? 0) + 1) } const m = 4 * R * R, mean = pts.length / m; let v = 0; for (const n of by.values()) v += (n - mean) ** 2; v = (v + (m - by.size) * mean * mean) / m
  let alone = 0; for (const p of pts) { let n = 0; for (const q of pts) if (q !== p && (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < 0.36) n++; if (n < 2) alone++ }
  let foot = 0; for (const p of pts) if (g.wall(w.solids, p[0], w.ground.base(p[0], p[1]), p[1], 0.8)) foot++
  console.log(`${name.padEnd(8)} ${patch ? 'patches' : 'now    '} ${String(pts.length).padStart(5)} tufts, ${(100 * by.size / m).toFixed(0).padStart(3)} % of the square metres hold any, unevenness ${(v / mean).toFixed(1)} (1 = thrown at random), ${(100 * alone / pts.length).toFixed(0)} % stand alone, ${foot} at the foot of a wall, ${ms.toFixed(3)} ms a cell`)
  if (name !== 'bare') svg += `<g transform="translate(${+patch * 300 + 150},${row * 300 + 150}) scale(3.6)">` + pts.map(p => `<circle cx="${(p[0] - X).toFixed(1)}" cy="${(p[1] - Z).toFixed(1)}" r="${Math.max(0.15, p[2] * 0.6).toFixed(2)}" fill="${['#5a8a3a', '#7a8f3f', '#b7a566', '#3f5f38'][p[3]] ?? '#000'}"/>`).join('') + '</g>'; if (patch) row++
}
if (process.argv[2]) writeFileSync(process.argv[2], `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><rect width="600" height="900" fill="#b98a66"/>${svg}</svg>`)
