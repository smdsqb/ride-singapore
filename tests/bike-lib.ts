// Shared by the bike tests: small made-up worlds, a runner with recording, a plain SVG plotter.
import { writeFileSync } from 'node:fs'
import { Bike, type GroundHit, type World } from '../src/bike/physics.ts'
import type { VehicleId } from '../src/bike/params.ts'
import { Solids } from '../src/core/solids.ts'
import { Movers } from '../src/core/movers.ts'

export const DT = 1 / 120
export const IDS: VehicleId[] = ['cycle', 'scooter', 'bullet']
/** Ground from a height function; surface 1 is asphalt. The hit object is reused, as in the game. */
export function ground(f: (x: number, z: number) => number = () => 0, surface = 1) {
  const r: GroundHit = { y: 0, nx: 0, ny: 1, nz: 0, surface, deck: -1 }
  return { at(x: number, z: number) { const e = 0.5, dx = (f(x + e, z) - f(x - e, z)) / (2 * e), dz = (f(x, z + e) - f(x, z - e)) / (2 * e), steep = Math.abs(dx) + Math.abs(dz) > 0.5, l = steep ? 1 : 1 / Math.sqrt(dx * dx + dz * dz + 1); r.y = f(x, z); r.nx = steep ? 0 : -dx * l; r.ny = l; r.nz = steep ? 0 : -dz * l; r.surface = surface; r.deck = -1; return r } }
}
export function world(o: Partial<World> = {}): World { return { ground: ground(), solids: null, movers: null, wet: 0, ...o } }
export { Solids, Movers, Bike }

export interface Sample { t: number; x: number; y: number; z: number; v: number; roll: number; steer: number; pitch: number; yaw: number; rate: number; mode: number; gLat: number; gVert: number; slipF: number; slipR: number; suspF: number; rpm: number; gear: number; heading: number }
/** Run for `sec`, call `drive` before each step, record every step. */
export function run(b: Bike, w: World, sec: number, drive: (t: number, b: Bike) => void, rec: Sample[] = []) {
  const n = Math.round(sec / DT), o = b.out
  for (let i = 0; i < n; i++) { const t = i * DT; drive(t, b); b.step(DT, w); rec.push({ t: t + DT, x: o.x, y: o.y, z: o.z, v: o.speed, roll: o.roll, steer: o.steer, pitch: o.pitch, yaw: o.yawRate, rate: o.rollRate, mode: o.mode, gLat: o.gLat, gVert: o.gVert, slipF: o.slipF, slipR: o.slipR, suspF: o.suspF, rpm: o.rpm, gear: o.gear, heading: o.heading }) }
  return rec
}
/** Holds a speed with throttle and brake. */
export const hold = (b: Bike, v: number) => { const e = v - b.out.speed, i = b.input; i.throttle = Math.max(0, Math.min(1, 0.35 + e * 1.2)); i.sprint = e > 0.6 ? 1 : 0; i.brake = e < -0.8 ? 0.4 : 0 }
export function clear(b: Bike) { const i = b.input; i.throttle = i.brake = i.steer = i.sprint = i.brakeF = i.brakeR = 0; i.hop = i.reverse = false; i.analogue = false; i.assist = 1 }
export const deg = (r: number) => r * 180 / Math.PI

/** Stacked line charts. */
export function plot(file: string, title: string, rows: { name: string; unit: string; lines: { y: number[]; color?: string; label?: string }[] }[], x: number[], xlab = 's') {
  const W = 1000, H = 150, L = 70, T = 34, col = ['#1f6feb', '#d1242f', '#1a7f37', '#8250df']; let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W + 20}" height="${T + rows.length * (H + 26) + 14}" font-family="Helvetica" font-size="12"><rect width="100%" height="100%" fill="#fff"/><text x="${L}" y="20" font-size="15" font-weight="bold">${title}</text>`
  const x0 = x[0], x1 = x[x.length - 1], X = (v: number) => L + (v - x0) / (x1 - x0) * (W - L)
  rows.forEach((r, i) => {
    const y0 = T + i * (H + 26) + 8; let lo = Infinity, hi = -Infinity; for (const l of r.lines) for (const v of l.y) { if (v < lo) lo = v; if (v > hi) hi = v } if (hi - lo < 1e-9) { hi += 1; lo -= 1 } const p = (hi - lo) * 0.06; lo -= p; hi += p; const Y = (v: number) => y0 + H - (v - lo) / (hi - lo) * H
    s += `<rect x="${L}" y="${y0}" width="${W - L}" height="${H}" fill="#f6f8fa" stroke="#d0d7de"/>`; for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4; s += `<line x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="#d8dee4"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(2)}</text>` }
    if (lo < 0 && hi > 0) s += `<line x1="${L}" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="#8c959f"/>`; for (let k = 0; k <= 10; k++) { const v = x0 + (x1 - x0) * k / 10; s += `<text x="${X(v)}" y="${y0 + H + 14}" text-anchor="middle" fill="#57606a">${v.toFixed(1)}</text>` }
    s += `<text x="${L + 8}" y="${y0 + 16}" font-weight="bold">${r.name} (${r.unit})</text>`; r.lines.forEach((l, j) => { const c = l.color ?? col[j % 4]; let d = ''; const st = Math.max(1, Math.floor(l.y.length / 3000)); for (let k = 0; k < l.y.length; k += st) d += (d ? 'L' : 'M') + X(x[k]).toFixed(1) + ' ' + Y(l.y[k]).toFixed(1); s += `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.3"/>`; if (l.label) s += `<text x="${W - 12 - (r.lines.length - 1 - j) * 110}" y="${y0 + 16}" text-anchor="end" fill="${c}">${l.label}</text>` })
  })
  writeFileSync(file, s + `<text x="${W}" y="${T + rows.length * (H + 26) + 8}" text-anchor="end">${xlab}</text></svg>`)
}
