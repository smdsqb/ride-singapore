// How far do the paving and floors that landmarks DRAW lie above the ground that wheels and feet stand on?  node tests/landmark-floors.ts [id ...]
// People and wheels sink into every sheet that lies higher than the ground under it. Looks straight down on each model at 0.5 m and keeps, in every cell, the highest
// flat face between 3 and 30 cm above ground.at(). Kerbs, planters and steps are in that band too: judge the large even areas, not single cells. No browser, no slot.
import { existsSync, readdirSync } from 'node:fs'
import { Mesher } from '../src/core/mesh.ts'
import { loadWorld, where } from './ride-world.ts'

const S = 0.5, LOW = 0.03, HIGH = 0.3, BLOCK = 10, dir = new URL('../src/landmarks/', import.meta.url)
const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter(id => !id.startsWith('zz') && existsSync(new URL(`${id}/index.ts`, dir)))
const rng = (s: number) => { let a = s || 1; const n = () => (a = Math.imul(a, 48271) >>> 0) / 4294967296; return { next: n, range: (x: number, y: number) => x + (y - x) * n(), int: (k: number) => Math.floor(n() * k), pick: (l: any[]) => l[Math.floor(n() * l.length)], chance: (p: number) => n() < p, weighted: () => 0 } }
const { ground, roads, solids } = await loadWorld({ solids: false }), ctx: any = { ground, roads, solids, env: { hour: 16, night: 0 }, quality: { level: 2, p: {} }, params: new URLSearchParams(), rng }
for (const id of ids) {
  const l = (await import(new URL(`${id}/index.ts`, dir).href)).default, y0 = ground.base(l.at[0], l.at[1]), m = new Mesher()
  try { for (const f of [l.near?.bind(l), ...(l.parts ?? []), l.close?.bind(l), ...(l.closeParts ?? [])]) if (f) f(m, ctx, y0) } catch (e) { console.log(`${id}: throws ${(e as Error).message}`); continue }
  const cell = new Map<string, number>()
  for (const b of m.b as any[]) for (let t = 0; t < b.ni; t += 3) {
    const p = (k: number) => { const i = b.idx[t + k] * 3; return [b.pos[i] + l.at[0], b.pos[i + 1] + y0, b.pos[i + 2] + l.at[1]] }, A = p(0), B = p(1), C = p(2)
    const D = (B[0] - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (B[2] - A[2]), ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2]
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (ny < 0.95 * Math.hypot(nx, ny, nz) || Math.abs(D) < 1e-6) continue // flat and facing up
    for (let j = Math.ceil(Math.min(A[2], B[2], C[2]) / S - 0.5); (j + 0.5) * S <= Math.max(A[2], B[2], C[2]); j++) for (let i = Math.ceil(Math.min(A[0], B[0], C[0]) / S - 0.5); (i + 0.5) * S <= Math.max(A[0], B[0], C[0]); i++) {
      const x = (i + 0.5) * S, z = (j + 0.5) * S, u = ((x - A[0]) * (C[2] - A[2]) - (C[0] - A[0]) * (z - A[2])) / D, v = ((B[0] - A[0]) * (z - A[2]) - (x - A[0]) * (B[2] - A[2])) / D; if (u < 0 || v < 0 || u + v > 1) continue
      const y = A[1] + uy * u + vy * v, d = y - ground.at(x, z, y).y; if (d < LOW || d > HIGH) continue
      const k = i + ',' + j, o = cell.get(k); if (o === undefined || d > o) cell.set(k, d)
    }
  }
  const band = [0, 0, 0, 0], block = new Map<string, number[]>(); for (const [k, d] of cell) { const [i, j] = k.split(',').map(Number), q = Math.floor((i + 0.5) * S / BLOCK) + ',' + Math.floor((j + 0.5) * S / BLOCK); band[d < 0.05 ? 0 : d < 0.1 ? 1 : d < 0.2 ? 2 : 3] += S * S; let e = block.get(q); if (!e) block.set(q, e = []); e.push(d) }
  // a sheet: at least 40 m2 of a block of 100 m2, 5 cm or more at its middle value
  const worst = [...block].map(([q, d]) => { const [i, j] = q.split(',').map(Number); d.sort((a, b) => a - b); return { x: (i + 0.5) * BLOCK, z: (j + 0.5) * BLOCK, m2: d.length * S * S, mid: d[d.length >> 1] } }).filter(w => w.m2 >= 40 && w.mid >= 0.05).sort((a, b) => b.mid * b.m2 - a.mid * a.m2)
  console.log(`${id}: m2 above the ground by 3-5 cm ${band[0].toFixed(0)}, 5-10 cm ${band[1].toFixed(0)}, 10-20 cm ${band[2].toFixed(0)}, 20-30 cm ${band[3].toFixed(0)}; blocks with a raised sheet ${worst.length}`)
  for (const w of worst.slice(0, 5)) console.log(`   (${w.x}, ${w.z}) ${where(w.x, w.z)}: ${w.m2.toFixed(0)} of 100 m2, ${(w.mid * 100).toFixed(0)} cm`)
}
