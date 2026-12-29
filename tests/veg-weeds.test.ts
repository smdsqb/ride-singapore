// Weeds belong on open ground and in the joints along kerbs, walls and paving edges, never in the middle of tiles. Fills the grass of the whole map as the game does (every 5th cell) and counts.
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { file, hasWorld, loadWorld } from './ride-world.ts'
describe('veg weeds', { skip: !hasWorld }, () => {
  it('keeps weeds off paved ground, away from its edges', async () => {
    const { Grass, CELL, STRIDE } = await import('../src/veg/grass.ts'), { SURFACES } = await import('../src/core/surfaces.ts'), w = await loadWorld({ solids: false }), G = w.ground, id = (k: string) => SURFACES.find((s: any) => s.key === k)!.id
    const g: any = new Grass({} as any, [0, 1, 2, 3], [1, 1, 1, 1], 40, 1, 100), b = readFileSync(file('scatter/plants_all.bin')), at = b.indexOf('PAV1'), floor = new Map<string, number>(); if (at > 0) for (let i = 0, a = at + 8; i < b.readUInt32LE(at + 4); i++, a += 36) floor.set(b.readInt16LE(a) + ',' + b.readInt16LE(a + 2), a + 4)
    const laid = (x: number, z: number) => { const i = Math.floor(x * 2), j = Math.floor(z * 2), a = floor.get((i >> 4) + ',' + (j >> 4)); return a !== undefined && (b.readUInt16LE(a + (j & 15) * 2) >> (i & 15) & 1) === 1 }; if (!process.env.OLD) g.paved = laid
    const PAVED = new Set(['asphalt', 'asphalt_old', 'concrete', 'footpath', 'kerb', 'kerb_yb', 'kerb_bw', 'median_hard', 'path', 'plaza', 'plot', 'ballast', 'hole'].map(id)), n = { tufts: 0, tiles: 0, floors: 0, tall: 0 }, where: string[] = [], ctx: any = { ground: G }
    const edge = (x: number, z: number, s: number) => [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].some(([a, c]) => G.surfaceAt(x + a, z + c) !== s)
    for (let cj = -576; cj < 640; cj++) for (let ci = -576 + ((cj * 2) % 5 + 5) % 5; ci < 576; ci += 5) { g.fill(0, ci, cj, ctx); for (let k = 0; k < g.count[0]; k++) { const x = g.data[k * STRIDE], z = g.data[k * STRIDE + 2], H = g.data[k * STRIDE + 5] * g.data[k * STRIDE + 6], s = G.surfaceAt(x, z); n.tufts++
      if (PAVED.has(s)) { if (!edge(x, z, s)) { n.tiles++; where.push(`${x.toFixed(1)} ${z.toFixed(1)}`) } else if (H > 0.32) n.tall++ } if (laid(x, z)) { n.floors++; where.push(`floor ${x.toFixed(1)} ${z.toFixed(1)}`) } } }
    console.log(`# weeds, every 5th cell of ${CELL} m: ${n.tufts} tufts, ${n.tiles} in the middle of paving, ${n.floors} on floors that landmarks lay, ${n.tall} in a joint but over 0.32 m`); assert.ok(n.tufts > 50000); assert.ok(n.tiles + n.floors + n.tall <= 3 /* a position rounded to 32 bits can fall on the other side of a raster line */, where.slice(0, 5).join(', '))
  })
})
