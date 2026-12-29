// The vehicle files as they stand on the road (y = 0): wheels touch it at every level drawn near, cars have a car's clearance, also with the nose down under full braking.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { MeshoptDecoder } from 'meshoptimizer'
import { readGlb } from '../src/traffic/glb.ts'
import { dive } from '../src/traffic/types.ts'

const dir = new URL('../public/assets/vehicles/', import.meta.url), files = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.glb') && !f.startsWith('player')) : []
const CARS = /^(hatch|sedan|saloon|suv|mpv)/, NAMES = ['lod0', 'lod1', 'lod2', 'near']
/** Body over the road in cm, by class; figures of the vehicles' owner from car listing sites, partly estimates, agreed with the lead. */
const CLASS: [RegExp, number, number][] = [[/^suv_ladder/, 19.5, 23], [/^(suv|mpv)/, 18, 21], [/^(hatch|sedan|saloon)/, 15, 18]]
await MeshoptDecoder.ready
for (const f of files) test(`${f}: wheels on the road, clearance`, () => {
  const b = readFileSync(new URL(f, dir)), id = f.slice(0, -4), bad: string[] = []
  readGlb(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, MeshoptDecoder as any).forEach((g, k) => {
    const wheel = new Map<number, number>(); let body = 9, nose = 9
    for (let i = 0; i < g.pos.length / 3; i++) { const w = g.look[i * 4], y = g.pos[i * 3 + 1], z = g.pos[i * 3 + 2]; if (w > 8) continue /* the leaves of a bus's front door */; if (w) wheel.set(w, Math.min(wheel.get(w) ?? 9, y)); else { body = Math.min(body, y); nose = Math.min(nose, y + Math.sin(dive(-8, false)) * -z) } }
    if (k !== 2) for (const [w, y] of wheel) if (Math.abs(y) > 0.01) bad.push(`${NAMES[k]} wheel ${w} ${(y * 100).toFixed(1)} cm`) // the far level has eight-sided wheels
    if (k === 2 || !CARS.test(id)) return; const c = CLASS.find(q => q[0].test(id))!, cm = body * 100, fits = ([lo, hi]: [number, number]) => cm > lo - 0.05 && cm < hi + 0.05
    if (!fits([c[1], c[2]])) bad.push(`${NAMES[k]} clearance ${(body * 100).toFixed(1)} cm`); if (nose < 0.06) bad.push(`${NAMES[k]} nose ${(nose * 100).toFixed(1)} cm over the road when braking hard`)
  }); assert.deepEqual(bad, [])
})
const near = new URL('near/', dir); for (const f of existsSync(near) ? readdirSync(near).filter(f => f.endsWith('.glb')) : []) test(`near/${f}: wheels on the road, clearance`, () => {
  const b = readFileSync(new URL(f, near)), id = f.slice(0, -4), g = readGlb(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, MeshoptDecoder as any, ['near'])[0], wheel = new Map<number, number>(), bad: string[] = []; let body = 9
  for (let i = 0; i < g.pos.length / 3; i++) { const w = g.look[i * 4], y = g.pos[i * 3 + 1]; if (w > 8) continue; if (w) wheel.set(w, Math.min(wheel.get(w) ?? 9, y)); else body = Math.min(body, y) }
  assert.ok(wheel.size >= 2, 'wheels are parts of their own'); for (const [w, y] of wheel) if (Math.abs(y) > 0.01) bad.push(`wheel ${w} ${(y * 100).toFixed(1)} cm`)
  if (CARS.test(id)) { const c = CLASS.find(q => q[0].test(id))!, cm = body * 100; if (cm < c[1] - 0.05 || cm > c[2] + 0.05) bad.push(`clearance ${cm.toFixed(1)} cm`) } assert.deepEqual(bad, [])
})
