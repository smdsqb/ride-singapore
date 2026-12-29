#!/usr/bin/env node
// Things that ride on the vehicles, each in a small file of its own (public/assets/vehicles/parts/<id>.glb, nodes lod0..2, same vertex form as the vehicles).
//   node tools/assets-vehicles-parts.mjs [--look]     then `node tools/assets-vehicles.mjs --publish` with no ids rebuilds the manifest (key `parts`)
// Origin: middle of the bottom, front -z. `on` in the manifest: where it stands on each vehicle (metres in that vehicle's frame).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { MeshoptDecoder } from 'meshoptimizer'
import * as L from './assets-vehicles-lib.mjs'
import { letters, line } from './assets-vehicles-decals.mjs'
import { readGlb } from '../src/traffic/glb.ts'
const { C, V, rbox, tube } = L, ROOT = new URL('..', import.meta.url).pathname, OUT = ROOT + 'public/assets/vehicles/', FRAG = ROOT + 'data/raw/vehicles/out/'
/**
 * Insulated box of a food rider: about 0.42 m cube in the rider's colour, red #d4232f or orange #f2701d (docs/research/street/people.md, food rider).
 * guess: lid with zip, black piping, foot, reflecting band, handle. The words are plain, no firm is meant; the real ones carry a brand.
 */
const W = .42, H = .4, D = .4, R = .035
function deliveryBox(l) {
  const BLK = { ...C.matte, col: [.022, .022, .024], r: .7 }, REF = { ...C.matte, col: [.5, .51, .52], r: .3 }, WHITE = { ...C.matte, col: [.72, .72, .7], r: .6 }, slab = (a, b, w, d, c) => rbox([0, (a + b) / 2, 0], [w, b - a, d], c, 0)
  if (l === 2) return [slab(0, H, W, D, C.paint)]
  const at = { b: (u, v, k) => [u, v, D / 2 + fat(u / W * 2, v) + k], l: (u, v, k) => [-W / 2 - fat(u / D * 2, v) - k, v, u], r: (u, v, k) => [W / 2 + fat(u / D * 2, v) + k, v, -u] }
  if (l) return [slab(0, H, W, D, C.paint), slab(0, .045, W + .006, D + .006, BLK), slab(.105, .135, W + .01, D + .01, REF), ...['b', 'l', 'r'].map(k => line(at[k], [[-.12, .235], [.12, .235]], .1, { ...WHITE, col: [.42, .3, .28] }, .004))]
  // outline: rounded rectangle, anticlockwise from above; every point with its outward normal and how much the cloth bulges there
  const N = 4, A = 3, ring = []; for (const [cx, cz, a0, side] of [[1, 1, 0, 0], [-1, 1, 90, 1], [-1, -1, 180, 0], [1, -1, 270, 1]]) { for (let i = 0; i <= A; i++) { const a = (a0 + 90 * i / A) * Math.PI / 180, n = [Math.cos(a), Math.sin(a)]; ring.push([cx * (W / 2 - R) + n[0] * R, cz * (D / 2 - R) + n[1] * R, n[0], n[1], 0]) }
    const e = a0 * Math.PI / 180 + Math.PI / 2, n = [Math.round(Math.cos(e)), Math.round(Math.sin(e))], len = side ? D - 2 * R : W - 2 * R, p = ring.at(-1); for (let i = 1; i < N; i++) { const t = i / N; ring.push([p[0] - n[1] * len * t, p[1] + n[0] * len * t, n[0], n[1], t * 2 - 1]) } }
  ring.forEach((q, i) => { if (i % (A + N) <= A) q[4] = 1 })
  const go = (y, off = 0, shrink = 1) => ring.map(([x, z, a, b, u]) => { const f = off + fat(u, y); return [(x + a * f) * shrink, y, (z + b * f) * shrink] }), wrap = (rows, c, deg = 50) => { const m = L.sheet(rows, c, { closeV: true, deg }); let s = 0; for (let i = 0; i < m.pos.length; i += 3) s += m.nrm[i] * m.pos[i] + m.nrm[i + 2] * m.pos[i + 2]; return s < 0 ? L.flipped(m) : m }
  const crown = (k, y) => ring.map(([x, z]) => [x * k, y, z * k]), o = []
  o.push(wrap([.04, .13, .22, .31, H - .026].map(y => go(y)).concat([[.5, .022], [1, .026]].map(([t, h]) => go(H - .026, -.026 * (1 - Math.sqrt(1 - t * t))).map(q => [q[0], H - .026 + h, q[2]]))), C.paint), wrap([go(H - .026, -.026).map(q => [q[0], H, q[2]]), crown(.5, H + .009), crown(.02, H + .012)], C.paint, 80))
  o.push(wrap([go(0, -.008), go(.008, .003), go(.045, .003), go(.047, -.001)], BLK, 30), wrap([go(.103, -.001), go(.105, .003), go(.135, .003), go(.137, -.001)], REF, 30))
  o.push(tube(go(H - .055, .001), .004, BLK, 4, { closed: true })) // zip
  o.push(tube([[-.07, H + .006, 0], [-.055, H + .03, 0], [.055, H + .03, 0], [.07, H + .006, 0]], [.012, .004], BLK, 6), ...[-.11, .11].map(x => tube([.34, .25, .16, .06].map((y, i) => [x, y, -D / 2 - fat(x / W * 2, y) - (i % 3 ? .012 : .002)]), [.024, .005], BLK, 6)))
  for (const k of ['b', 'l', 'r']) { for (const [t, v] of [['HOT', .245], ['FOOD', .165]]) o.push(...letters(at[k], t, 0, v, .062, WHITE, { t: .012, lift: .003 })); o.push(rbox(at[k](.1, H - .055, .005), k === 'b' ? [.022, .009, .004] : [.004, .009, .022], C.steel, 0)) } // zip pullers
  return o
}
/** How far the cloth stands out at u (-1..1 along a side) and height y. */
function fat(u, y) { return .011 * Math.sin(Math.PI * Math.min(1, Math.max(0, y / H))) * (1 - u * u) }
const PARTS = { delivery_box: { build: deliveryBox, paints: ['#d4232f', '#f2701d'], note: 'Insulated box of a food rider, colours of the two big companies from docs/research/street/people.md, no brand shown; shape a guess.', on: { scooter: .585, bike_commuter: .63, bike_classic: .63 } } }
await MeshoptDecoder.ready; mkdirSync(OUT + 'parts', { recursive: true }); mkdirSync(FRAG, { recursive: true }); const list = []
for (const [id, p] of Object.entries(PARTS)) {
  const nodes = [0, 1, 2].map(l => { const m = L.smooth(L.merge(p.build(l))); m.ao = L.occlusion(m, L.views(m, { n: 90, res: 400, minY: l ? -.35 : -.05 }), { eps: .004, floor: .5 }); return { name: 'lod' + l, mesh: m } }), b = L.box(L.unmerge(nodes[0].mesh)), on = {}
  for (const [v, z] of Object.entries(p.on)) { // stands on the highest point of the seat below it, sunk 6 mm into the cushion
    const f = readFileSync(`${OUT}${v}.glb`), g = readGlb(f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength), MeshoptDecoder)[0]; let y = 0; for (let i = 0; i < g.pos.length; i += 3) if (Math.abs(g.pos[i]) < .1 && g.pos[i + 2] > z - .16 && g.pos[i + 2] < z + .1) y = Math.max(y, g.pos[i + 1]); on[v] = { x: 0, y: +(y - .006).toFixed(3), z } }
  const file = `parts/${id}.glb`, bytes = await L.write(OUT + file, nodes, { paint: p.paints[0], meta: { id } }); list.push({ id, file, size: b.size.map(v => +v.toFixed(3)), lods: nodes.map(n => L.tris(n.mesh)), paints: p.paints, on, bytes, note: p.note }); console.log(JSON.stringify(list.at(-1)))
}
writeFileSync(FRAG + 'parts.list', JSON.stringify(list))
