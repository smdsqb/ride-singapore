// Proving ground for the shared materials. Only there with `lm=zz-test` in the URL; the real city never sees it.
import type { Landmark } from '..'
import type { Mesher } from '../../core/mesh'
import { BUCKET, GLASS, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { SOLIDS } from '../../core/texindex'
import { NodeMaterial } from 'three/webgpu'
import { vec4 } from 'three/tsl'
const on = () => new URLSearchParams(location.search).get('lm') === 'zz-test'
/** A plain tower of glass, `bays` by `deep`, with a plinth, mullions if asked, and a roof. */
export function tower(m: Mesher, x: number, z: number, w: number, d: number, floors: number, glass: (m: Mesher) => void, bay = 1.5, fh = 4, mull = false) {
  const y0 = 4.5, y1 = y0 + floors * fh, u = Math.round(w / bay), k = Math.round(d / bay), X = w / 2, Z = d / 2; m.push().move(x, 0, z)
  m.look({ col: 0xb9ab98, rough: 0.5 }).box(0, 0, 0, w + 0.6, y0, d + 0.6); glass(m)
  m.quad([-X, y0, Z], [X, y0, Z], [X, y1, Z], [-X, y1, Z], 0, 0, u, floors).quad([X, y0, Z], [X, y0, -Z], [X, y1, -Z], [X, y1, Z], u, 0, u + k, floors).quad([X, y0, -Z], [-X, y0, -Z], [-X, y1, -Z], [X, y1, -Z], u + k, 0, 2 * u + k, floors).quad([-X, y0, -Z], [-X, y0, Z], [-X, y1, Z], [-X, y1, -Z], 2 * u + k, 0, 2 * u + 2 * k, floors)
  m.look({ col: 0xa9a59c, rough: 0.9 }).box(0, y1, 0, w + 0.3, 1.2, d + 0.3); m.look({ col: 0x8d8b86 }).box(w * 0.1, y1 + 1.2, 0, w * 0.3, 4, d * 0.4)
  if (mull) { m.look({ col: 0x9aa0a4, rough: 0.35, metal: 0.9 }); for (let i = 0; i <= u; i++) { const q = -X + i * bay; m.box(q, y0, Z + 0.07, 0.06, y1 - y0, 0.14).box(q, y0, -Z - 0.07, 0.06, y1 - y0, 0.14) } for (let i = 0; i <= k; i++) { const q = -Z + i * bay; m.box(X + 0.07, y0, q, 0.14, y1 - y0, 0.06).box(-X - 0.07, y0, q, 0.14, y1 - y0, 0.06) } }
  m.pop()
}
const near = (m: Mesher, _ctx: Ctx) => {
  if (!on()) return
  m.look({ col: 0x6f6b64, rough: 0.95, age: 0 }).box(0, -1, 0, 900, 1, 900)
  const kinds = Object.entries(GLASS); kinds.forEach(([, g], i) => tower(m, -120 + i * 30, 40, 24, 18, 6 + (i * 5) % 9, q => q.glass(g[0], g[1], 0.5, i * 7, { joints: i % 3 }), 1.5, 4, i % 3 === 0))
  tower(m, 0, -60, 60, 24, 14, q => q.glass(...GLASS.blue, 0.5, 40), 1.5, 4, true); tower(m, -80, -60, 40, 24, 10, q => q.glass(...GLASS.blueGreen, 0.5, 41, { joints: 3, spandrel: 0.3 }), 3, 4)
  // Two big walls for tests/mats-perf.mjs: glass on the left, plaster on the right.
  m.glass(...GLASS.blue, 0.5, 77, { joints: 2 }).quad([-90, 0, -300], [90, 0, -300], [90, 80, -300], [-90, 80, -300], 0, 0, 120, 20); m.look({ tex: 18, col: 0xd9cdb8, age: 0.6 }).box(260, 0, -300.5, 140, 80, 1)
  Object.entries(PATTERN).forEach(([, t], i) => { m.look({ tex: t, col: [0x39424a, 0x8a8f94, 0x2f5d3a, 0x9aa09c, 0x3c7a4a, 0xb8b2a6][i], pitch: [0.12, 0.1, 0.08, 0.06, 0.02, 0.05][i], fill: [0.16, 0.45, 0.1, 0.09, 0.4, 0.6][i], metal: i === 3 ? 0.8 : 0, rough: 0.5 }, BUCKET.CUT).quad([-30 + i * 8, 0, 60], [-23 + i * 8, 0, 60], [-23 + i * 8, 1.8, 60], [-30 + i * 8, 1.8, 60]); m.look({ col: 0x555555 }).box(-26.5 + i * 8, 1.8, 60, 7, 0.06, 0.06) })
  tower(m, 70, -60, 30, 24, 7, q => q.glass(...GLASS.clear, 0.5, 42, { rooms: ROOMS.flat, spandrel: 0.1, joints: 2 }), 2, 3.2)
  // Every texture layer: a wall, a floor in front of it, a ball (by world position), and the wall again painted in a colour of our own. Two rows of 18.
  for (const t of SOLIDS) {
    const x = -102 + (t.id % 18) * 12, z = 150 + Math.floor(t.id / 18) * 24; m.push().move(x, 0, z)
    m.look({ tex: t.id, age: 0.5 }).box(-2.6, 0, 0, 5, 4, 0.4).box(0, -0.98, 3.4, 10.4, 1, 6).look({ tex: t.id, age: 0.2, tri: true }).lathe(-2.6, 0.02, 3, [[0.02, 0], [0.5, 0.12], [0.8, 0.45], [0.9, 0.9], [0.8, 1.35], [0.5, 1.68], [0.02, 1.8]], 24)
    m.look({ tex: t.id, col: 0x7fa08a, age: 0.9 }).box(2.6, 0, 0, 5, 4, 0.4).pop()
  }
  // Metals and coloured panels, new and old; then lamps and signs from weak to strong.
  const metals: [number, number, number, number][] = [[0xc9ccce, 0.35, 1, 23], [0xe9eaea, 0.4, 0, 23], [0x3a3f45, 0.4, 0.6, 23], [0xa7acb0, 0.25, 1, 0], [0xb0aca4, 0.5, 1, 28], [0x8c2f2a, 0.45, 0, 23], [0xb58a4a, 0.3, 1, 0], [0xd8dade, 0.12, 1, 0]]
  metals.forEach(([col, rough, metal, tex], i) => { m.look({ col, rough, metal, tex, age: 0.1 }).box(-60 + i * 7, 0, 100, 6, 5, 0.4).look({ col, rough, metal, tex, age: 0.9 }).box(-60 + i * 7, 5.2, 100, 6, 3, 0.4).look({ col, rough, metal }).lathe(-60 + i * 7, 0, 103, [[0.02, 0], [0.5, 0.12], [0.8, 0.45], [0.9, 0.9], [0.8, 1.35], [0.5, 1.68], [0.02, 1.8]], 32) })
  ;[0.1, 0.25, 0.5, 0.75, 1].forEach((glow, i) => { m.look({ col: 0xffffff, glow }).box(6 + i * 6, 3, 100, 5, 1.2, 0.2).look({ col: 0xd8262c, glow }).box(6 + i * 6, 1.5, 100, 5, 1.2, 0.2).look({ col: 0x1f5fd0, glow }).box(6 + i * 6, 0, 100, 5, 1.2, 0.2) })
  // Print, spandrels, joints and rooms at walking height.
  for (let i = 0; i < 10; i++) { const o = [{ frit: 1 }, { frit: 2 }, { frit: 3 }, { spandrel: 0.35 }, { spandrel: 0, joints: 2 }, { rooms: ROOMS.flat }, { rooms: ROOMS.shop }, { rooms: ROOMS.lobby }, { rooms: ROOMS.empty }, { rooms: ROOMS.dark }][i], x = 45 + i * 13; const g = i < 5 ? GLASS.grey : GLASS.clear; m.glass(g[0], g[1], 0.7, 100 + i, o).quad([x, 0, 100], [x + 12, 0, 100], [x + 12, 8, 100], [x, 8, 100], 0, 0, 8, 2); m.look({ col: 0x777777 }).box(x + 6, 0, 99.8, 12, 8, 0.3) }
}
const l: Landmark = { id: 'zz-test', name: 'Test', at: [0, 0], r: 60,
  far() { if (on()) { const b = new NodeMaterial(); b.name = 'black'; b.lights = b.fog = false; b.colorNode = vec4(0, 0, 0, 1); (globalThis as unknown as { __black: NodeMaterial }).__black = b } },
  near,
}
export default l
