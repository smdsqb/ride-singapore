// Where landmarks lay their own floor over the baked ground: tiles, slabs, steps, kerb tops. The surface raster knows nothing of it, so weeds and shrubs would grow through it.
//   node tools/heavy.mjs cpu -- node tools/assets-veg/paving.ts        rerun after landmarks changed; pipeline/scatter_plants.py reads tools/assets-veg/paved.bin
// Builds every landmark by its own code as the game does, takes the faces that look up and lie between 1 cm under and 45 cm over the ground, and marks their 0.5 m cells.
// paved.bin: per 8 m block with anything in it i16 bx, i16 bz and 16 rows of u16, bit i = cell i of the row; blocks sorted.
import { existsSync, readdirSync, writeFileSync } from 'node:fs'
import { loadWorld } from '../../tests/ride-world.ts'
const w = await loadWorld({ solids: false }), src = (f: string) => import(new URL('../../src/' + f, import.meta.url).href), { Mesher } = await src('core/mesh.ts'), { TEX } = await src('core/texindex.ts'), { env } = await src('core/env.ts').catch(() => ({ env: {} }))
const green = new Set(Object.entries(TEX as Record<string, number>).filter(([k]) => /grass|soil|mud|leaf|leaves|hedge|lawn|scrub|water|dirt|gravel|rock/.test(k)).map(([, v]) => v)), blocks = new Map<string, Uint16Array>(), G = w.ground, only = process.argv.slice(2).filter(a => !a.startsWith('--'))
const mark = (i: number, j: number) => { const bx = i >> 4, bz = j >> 4, k = bx + ',' + bz; let b = blocks.get(k); if (!b) blocks.set(k, b = new Uint16Array(16)); b[j & 15] |= 1 << (i & 15) }
const ctx: any = { ground: G, roads: w.roads, solids: w.solids, env, quality: {}, mats: {}, scene: {}, renderer: {} }
for (const id of readdirSync(new URL('../../src/landmarks/', import.meta.url))) {
  if (id === 'zz-test' || only.length && !only.includes(id) || !existsSync(new URL(`../../src/landmarks/${id}/index.ts`, import.meta.url))) continue
  const mod = await src(`landmarks/${id}/index.ts`), t0 = performance.now(); let faces = 0, bad = 0, cells = 0
  for (const l of mod.each ?? [mod.default]) {
    const y0 = G.base(l.at[0], l.at[1]), m = new Mesher(); for (const f of [l.near, ...(l.parts ?? []), l.close, ...(l.closeParts ?? [])]) if (f) try { f.call(l, m, ctx, y0) } catch (e) { if (!bad++) console.log('  ', id, String(e).slice(0, 140)) }
    for (const b of m.out()) { if (!b) continue; const P = b.pos, A = b.att, I = b.index
      for (let q = 0; q < b.ni; q += 3) { const a = I[q], c = I[q + 1], d = I[q + 2], ux = P[c * 3] - P[a * 3], uy = P[c * 3 + 1] - P[a * 3 + 1], uz = P[c * 3 + 2] - P[a * 3 + 2], vx = P[d * 3] - P[a * 3], vy = P[d * 3 + 1] - P[a * 3 + 1], vz = P[d * 3 + 2] - P[a * 3 + 2]
        const ny = uz * vx - ux * vz, len = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx); if (Math.abs(ny) < 0.85 * len || Math.abs(ny) < 0.01 || A[a * 16 + 1] < 90 || green.has((A[a * 16 + 12] + 127) % 127)) continue
        const X = [P[a * 3], P[c * 3], P[d * 3]].map(v => v + l.at[0]), Z = [P[a * 3 + 2], P[c * 3 + 2], P[d * 3 + 2]].map(v => v + l.at[1]), Y = [P[a * 3 + 1], P[c * 3 + 1], P[d * 3 + 1]].map(v => v + y0), i0 = Math.floor(Math.min(...X) * 2), i1 = Math.floor(Math.max(...X) * 2), j0 = Math.floor(Math.min(...Z) * 2), j1 = Math.floor(Math.max(...Z) * 2), D = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]); let hit = false
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + 0.5) / 2, z = (j + 0.5) / 2, p = ((Z[1] - Z[2]) * (x - X[2]) + (X[2] - X[1]) * (z - Z[2])) / D, r = ((Z[2] - Z[0]) * (x - X[2]) + (X[0] - X[2]) * (z - Z[2])) / D; if (p < -1e-3 || r < -1e-3 || p + r > 1.001) continue
          const over = p * Y[0] + r * Y[1] + (1 - p - r) * Y[2] - G.base(x, z); if (over > -0.01 && over < 0.45) { mark(i, j); hit = true; cells++ } }
        if (hit) faces++
      } }
  }
  console.log(`${id}: ${faces} floor faces, ${Math.round(cells / 4)} m2 with overlaps, ${bad} pieces failed, ${Math.round(performance.now() - t0)} ms`)
}
const keys = [...blocks.keys()].map(k => k.split(',').map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]), out = Buffer.alloc(keys.length * 36); let area = 0
keys.forEach(([x, z], n) => { out.writeInt16LE(x, n * 36); out.writeInt16LE(z, n * 36 + 2); blocks.get(x + ',' + z)!.forEach((r, i) => { out.writeUInt16LE(r, n * 36 + 4 + i * 2); for (let b = r; b; b &= b - 1) area++ }) })
if (!only.length) writeFileSync(new URL('./paved.bin', import.meta.url), out); console.log(`${keys.length} blocks, ${area / 4} m2, ${out.length} bytes`)
