// The plot: compound wall or railing, gate with cabin and barrier, driveway, planting beds, flags, visitor board, basement ramp.
import { BUCKET, PATTERN, ROOMS } from '../core/mesh.ts'
import { BASE, clad, CLOSE, FAR, metal, NEAR, solid, type K } from './facade.ts'
import { BLOOM, bush, hedge, TONES } from './green.ts'
import { board, sign, words } from './names.ts'
import { local } from './roof.ts'
import { block, face, ledge, post, rail } from './wall.ts'
import { at, clean, distTo, inside, ring, type P2, type Ring, type Run } from './poly.ts'
import { hex, rnd, shade } from './recipe.ts'
export interface GatePos { R: Run; s: number; w: number; x: number; z: number; nx: number; nz: number; /** only an opening, where a drive passes */ bare: boolean; /** end of the gate where the cabin stands: -1 before it, 1 behind it, 0 none */ cab: number; /** room for the name wall */ plate: boolean }
/** Is there room for the name wall beside this gate? */
export const hasPlate = (q: GatePos) => !q.bare && q.plate && q.s - q.w / 2 > 5.4
/** Finds each gate on the plot outline. */
export function gatesOf(g: Ring, gates: readonly (readonly number[])[]): GatePos[] {
  const o: GatePos[] = []; for (const q of gates) { let best: GatePos | null = null, bd = 9; for (const R of g.runs) for (const e of R.segs) { const t = Math.max(0, Math.min(e.L, (q[0] - e.ax) * e.dx + (q[1] - e.az) * e.dz)), x = e.ax + e.dx * t, z = e.az + e.dz * t, d = Math.hypot(x - q[0], z - q[1]), bare = q[2] < 0, w = bare ? Math.min(q[3], R.L) : Math.min(q[3] ?? 7, R.L - 2.4); if (d < bd && (bare || w > 3.4)) { bd = d; const lim = bare ? 0 : 0.9, s = Math.max(w / 2 + lim, Math.min(R.L - w / 2 - lim, e.s + t)), p = at(R, s, 0); best = { R, s, w, x: p[0], z: p[1], nx: p[2], nz: p[3], bare, cab: q[4] === undefined ? (s - w / 2 > 4 ? -1 : 1) : q[4] & 1 ? -1 : q[4] & 2 ? 1 : 0, plate: q[4] === undefined || (q[4] & 4) > 0 } } } if (best) { const b = best; if (o.some(p => !p.bare && Math.hypot(p.x - b.x, p.z - b.z) < (p.w + b.w) / 2 + 1.6)) b.bare = true /* two ways in at one corner share the first one's barriers */; o.push(b) } } return o
}
/** Pieces of the compound wall between gates, about 3 m long, stepping with the ground. */
export function panels(k: Pick<K, 'gy'>, R: Run, gates: GatePos[]) {
  const free: [number, number][] = []; let s = 0; for (const g of gates.filter(q => q.R === R).sort((a, b) => a.s - b.s)) { free.push([s, g.s - g.w / 2]); s = Math.max(s, g.s + g.w / 2) } free.push([s, R.L]); const o: { a: number; b: number; lo: number; hi: number }[] = []
  for (const [a, b] of free) { if (b - a < (free.length > 1 ? 1.2 : 0.4)) continue; // no stub between an opening and a corner: a lane runs there
    const n = Math.max(1, Math.round((b - a) / 3)); for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, A = at(R, p, 0), ya = k.gy(A[0], A[1]), B = at(R, q, 0), yb = k.gy(B[0], B[1]); o.push({ a: p, b: q, lo: Math.min(ya, yb), hi: Math.max(ya, yb) }) } } return o
}
export function site(k: K, bld: readonly P2[], door: { x: number; z: number; nx: number; nz: number; y: number } | null, name: string, use: string) {
  const t = k.t, r = k.r.site ?? {}, m = k.m; if (!t.site || k.lv !== NEAR && k.lv !== CLOSE) return; const g = ring(clean(t.site.ring, false, 0.3)), gates = gatesOf(g, t.site.gates), kind = r.kind ?? (use === 'apartments' ? 'wall' : 'rail'), col = hex(r.col, [0xd9d2c2, 0xcfc9bd, 0xc9b896, 0xb9b4ac, 0xe2dccf][k.seed % 5]), build = k.r.state === 'construction'
  const near = k.lv === NEAR
  if (r.wall !== false) for (const R of g.runs) for (const p of panels(k, R, gates)) {
    if (build) { if (near) { solid(k, k.seed & 1 ? 0x2f6fa8 : 0xb9bdb8, 0.5, 0.3, { tex: k.tex.corrugated ?? 0, age: 0.6 }); face(m, R, p.a, p.b, p.lo - 0.2, p.hi + 2.5, 0.03); face(m, R, p.a, p.b, p.lo - 0.2, p.hi + 2.5, -0.03, 99, 0, 0, 1, 1, true); metal(k, 0x6c6258, { rough: 0.8 }); post(m, R, p.a, 0.07, p.lo - 0.2, p.hi + 2.5, -0.12, -0.04) } continue }
    if (near) {
      const solidWall = kind === 'wall', h = solidWall ? 1.9 : 0.6; clad(k, col, 'plaster', { tex: k.tex.plaster_stained ?? 0, age: 0.6 }); face(m, R, p.a, p.b, p.lo - 0.4, p.hi + h, 0.1, p.hi + h); face(m, R, p.a, p.b, p.lo - 0.4, p.hi + h, -0.1, p.hi + h, 0, 0, 1, 1, true); clad(k, shade(col, -0.25), 'plaster', { tex: 0 }); rail(m, R, p.a, p.b, p.hi + h, p.hi + h + 0.09, -0.16, 0.16); face(m, R, p.a, p.b, p.hi + h, p.hi + h + 0.09, -0.16, 99, 0, 0, 1, 1, true)
      post(m, R, p.a + 0.14, 0.28, p.lo - 0.4, p.hi + (solidWall ? h + 0.24 : 1.95), -0.16, 0.16, 99, true); face(m, R, p.a, p.a + 0.28, p.lo - 0.4, p.hi + (solidWall ? h + 0.24 : 1.95), -0.16, 99, 0, 0, 1, 1, true)
      if (!solidWall) { m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.2, col: 0x2f3437, rough: 0.5, metal: 0.4 }, BUCKET.CUT); face(m, R, p.a + 0.28, p.b, p.hi + h + 0.09, p.hi + 1.85, 0) }
    } else { if (kind === 'wall') { solid(k, shade(col, -0.12), 0.85); for (const e of [0.2, 0.5, 0.8]) face(m, R, p.a + (p.b - p.a) * e - 0.35, p.a + (p.b - p.a) * e + 0.35, p.hi + 0.5, p.hi + 1.6, 0.104); if (k.seed % 3 === 0) { metal(k, 0x6b6f70); for (const e of [0.12, 0.3, 0.48]) rail(m, R, p.a, p.b, p.hi + 1.99 + e, p.hi + 2.0 + e, -0.01, 0.01, false, false, false) } } else { metal(k, 0x2f3437); for (const e of [0.75, 1.8]) rail(m, R, p.a + 0.28, p.b, p.hi + e, p.hi + e + 0.05, -0.03, 0.03) } }
  }
  gates.forEach((q, i) => q.bare || gate(k, q, i, col, name, build, r.cabin !== false && i === 0)); if (build || !near) return
  // Driveway from the gate to the door, laid on the ground.
  if (door && gates[0]) { const q = gates[0], pts: P2[] = [], tx = door.x + door.nx * 5.5, tz = door.z + door.nz * 5.5, L = Math.hypot(tx - q.x, tz - q.z), n = Math.ceil(L / 2.2); let blocked = false; for (let i = 0; i <= n && !blocked; i++) { const x = q.x + (tx - q.x) * i / n, z = q.z + (tz - q.z) * i / n; if (i > 1 && (inside(bld, x, z) || distTo(bld, x, z) < 2.6)) blocked = true; else pts.push([x, z]) } if (pts.length > 2) road(k, pts, Math.min(6, q.w), 0x7d7a74) }
  if (r.flags && door) for (let i = 0; i < r.flags; i++) { const x = door.x + door.nx * 9 - door.nz * (8 + i * 2.2), z = door.z + door.nz * 9 + door.nx * (8 + i * 2.2); if (inside(t.site.ring, x, z) && distTo(bld, x, z) > 2) flag(k, x, z, i) }
}
function road(k: K, p: P2[], w: number, col: number) {
  const m = k.m, y = (x: number, z: number) => k.gy(x, z) + 0.045; solid(k, col, 0.85, 0, { tex: k.tex.paver_zigzag ?? 0, age: 0.5 }); let pa = 0, pb = 0
  for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * w / 2, nz = (b[0] - a[0]) / L * w / 2, u = i * 2.2, A = m.v(p[i][0] + nx, y(p[i][0] + nx, p[i][1] + nz), p[i][1] + nz, 0, 1, 0, 0, u), B = m.v(p[i][0] - nx, y(p[i][0] - nx, p[i][1] - nz), p[i][1] - nz, 0, 1, 0, w, u); if (i) m.tri(pa, B, A).tri(pa, pb, B); pa = A; pb = B }
}
function flag(k: K, x: number, z: number, i: number) {
  const m = k.m, y = k.gy(x, z), H = 9 - (i ? 0.8 : 0); metal(k, 0xd2d5d6); m.bar([x, y, z], [x, y + H, z], 0.06, 0.035, 8); m.lathe(x, y + H, z, [[0.07, 0], [0.09, 0.07], [0.01, 0.15]], 8); const C = i === 0 ? [0xe8862a, 0xf2f2ee, 0x2b7d3f] : [[0x24538c, 0x24538c, 0x24538c], [0xe9e9e4, 0xe9e9e4, 0xe9e9e4]][i % 2]
  for (let b = 0; b < 3; b++) { m.look({ col: C[b], rough: 0.9, tex: k.tex.fabric ?? 0, age: 0 }); for (let j = 0; j < 6; j++) { const f = (t: number) => Math.sin(t * 1.35 + i) * 0.12 * t / 2, a = j * 0.3, c = a + 0.3, y1 = y + H - 0.1 - b * 0.4, P = (s: number, yy: number) => [x + s * 0.92, yy - s * 0.09, z + s * 0.3 + f(s)] as const; m.quad(P(a, y1 - 0.4), P(c, y1 - 0.4), P(c, y1), P(a, y1)); m.quad(P(c, y1 - 0.4), P(a, y1 - 0.4), P(a, y1), P(c, y1)) } }
}
function gate(k: K, q: GatePos, i: number, col: number, name: string, build: boolean, cabin: boolean) {
  const m = k.m, { R, s, w } = q, y = k.gy(q.x, q.z), a = s - w / 2, b = s + w / 2, near = k.lv === NEAR
  if (near) {
    if (build) { metal(k, 0x2f6fa8, { metal: 0.2 }); post(m, R, a, 0.2, y - 0.3, y + 3.4, -0.1, 0.1); post(m, R, b, 0.2, y - 0.3, y + 3.4, -0.1, 0.1); solid(k, 0xd9dcdc, 0.5, 0.2, { tex: k.tex.corrugated ?? 0 }); face(m, R, a + 0.1, a + w * 0.45, y + 0.1, y + 2.6, 0.05); face(m, R, a + 0.1, a + w * 0.45, y + 0.1, y + 2.6, 0, 99, 0, 0, 1, 1, true); m.look({ col: 0xe8c22a, rough: 0.6 }); block(m, R, a, b, y + 2.9, y + 3.4, -0.06, 0.06); sign(k, R, s, y + 3, 0.28, 'SAFETY FIRST', 0x16181a, false, 0.08, 0.02, true); return }
    clad(k, shade(col, -0.45), 'stone'); for (const e of [a - 0.35, b + 0.35]) { if (e < 0.8 || e > R.L - 0.8) continue; const c = Math.max(0.36, Math.min(R.L - 0.36, e)); post(m, R, c, 0.56, y - 0.4, y + 2.45, -0.28, 0.28); face(m, R, c - 0.28, c + 0.28, y - 0.4, y + 2.45, -0.28, 99, 0, 0, 1, 1, true); clad(k, shade(col, -0.2), 'stone', { tex: 0 }); block(m, R, c - 0.34, c + 0.34, y + 2.45, y + 2.55, -0.34, 0.34); face(m, R, c - 0.34, c + 0.34, y + 2.45, y + 2.55, -0.34, 99, 0, 0, 1, 1, true); clad(k, shade(col, -0.45), 'stone') }
    const T = i ? undefined : k.t.tenants; if ((name || T) && hasPlate(q)) { clad(k, 0x2d2f31, 'stone'); const e = a - 3.2, hw = 2.3; block(m, R, e - hw, e + hw, y - 0.4, y + 1.9, 0.12, 0.5); m.look({ col: 0xf2efe6, rough: 0.4, glow: 0.55, age: 0 }); if (name) sign(k, R, e, y + 0.95, 0.42, name, 0xf2efe6, true, 0.52, 0.05, true, 4.2); if (T) board(k, R, e, y + 1.9, T.length > 4 ? 4.6 : 3.2, T, 0.2, true) }
    // sliding gate, pushed open along the inside of the wall
    metal(k, 0x33383b); if (b + w * 0.92 < R.L) { m.look({ tex: PATTERN.bars, pitch: 0.14, fill: 0.24, col: 0x2d3235, rough: 0.5, metal: 0.5 }, BUCKET.CUT); face(m, R, b, b + w * 0.92, y + 0.15, y + 1.95, -0.42); metal(k, 0x2d3235); for (const e of [0.1, 1.0, 1.9]) rail(m, R, b, b + w * 0.92, y + e, y + e + 0.07, -0.46, -0.38, true) }
    // barriers: the way in stands open, the way out is down
    const boom = (c: number, dir: number, up: boolean) => { const [x, z] = at(R, c, -1.6), g = y; local(k, x, g, z, q.nz, -q.nx, () => { m.look({ col: 0xe4b21c, rough: 0.5, age: 0.3 }); m.box(0, 0, 0, 0.32, 1.02, 0.36); m.look({ col: 0x222426, rough: 0.6 }); m.box(0, 1.02, 0, 0.36, 0.08, 0.4); const L = w * 0.42, n = 7, t = up ? 1.36 : 0.02; for (let j = 0; j < n; j++) { m.look({ col: j % 2 ? 0xc3271f : 0xf0f0ec, rough: 0.45, glow: 0.06, age: 0.1 }); const p = (f: number) => [dir * Math.cos(t) * L * f, 0.88 + Math.sin(t) * L * f, 0.24] as const; m.bar(p(j / n), p((j + 1) / n), 0.045, 0.045, 5) } }) }
    boom(a + 0.35, 1, i % 2 === 0); boom(b - 0.35, -1, i % 2 === 1)
    solid(k, 0xd8b52a, 0.8); road(k, [at(R, s, 0.9), at(R, s, 0.2), at(R, s, -0.5)].map(e => [e[0], e[1]] as P2), w - 0.4, 0x8a867e)
    if (cabin && q.cab) { const e = q.cab < 0 ? a - 1.7 : b + 1.7, [x, z] = at(R, Math.max(1.4, Math.min(R.L - 1.4, e)), -2.1), g = k.gy(x, z); local(k, x, g, z, q.nz, -q.nx, () => { clad(k, 0xe6e2d8, 'plaster', { tex: 0 }); m.box(0, -0.3, 0, 2.2, 1.25, 2); m.box(0, 2.0, 0, 2.2, 0.45, 2); for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.box(u * 1.03, 0.9, v * 0.93, 0.14, 1.15, 0.14); m.glass(0xcfdcd8, 0.15, 1, k.seed, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }); m.quad([-1.05, 0.95, 0.96], [1.05, 0.95, 0.96], [1.05, 2, 0.96], [-1.05, 2, 0.96], 0, 0, 1, 1); m.quad([1.05, 0.95, -0.96], [-1.05, 0.95, -0.96], [-1.05, 2, -0.96], [1.05, 2, -0.96], 0, 0, 1, 1); m.quad([1.06, 0.95, 0.96], [1.06, 0.95, -0.96], [1.06, 2, -0.96], [1.06, 2, 0.96], 0, 0, 1, 1); m.quad([-1.06, 0.95, -0.96], [-1.06, 0.95, 0.96], [-1.06, 2, 0.96], [-1.06, 2, -0.96], 0, 0, 1, 1); clad(k, 0x5a6266, 'acp', { tex: 0 }); m.box(0, 2.45, 0, 2.9, 0.16, 2.7, ''); m.look({ col: 0xfff2d8, glow: 0.8, rough: 0.6, age: 0 }); m.box(0, 2.4, 1.1, 1.2, 0.05, 0.12, '') }) }
    return
  }
  if (k.lv === CLOSE && !build && (b + 1.2 < R.L - 0.6 || !hasPlate(q))) { // board for visitors, never in front of the name wall
    const e = b + 1.2 < R.L - 0.6 ? b + 1.3 : a - 1.3, [x, z] = at(R, Math.max(0.7, Math.min(R.L - 0.7, e)), 0.55), g = k.gy(x, z); local(k, x, g, z, q.nz, -q.nx, () => {
      metal(k, 0x6e7476); m.box(-0.5, 0, 0, 0.06, 2.1, 0.06); m.box(0.5, 0, 0, 0.06, 2.1, 0.06); m.look({ col: 0xd9dcdd, rough: 0.4, metal: 0.6, age: 0.2 }); m.box(0, 1.03, 0.02, 1.24, 1.04, 0.05); m.look({ col: i ? 0x8a1f1f : 0x173f73, rough: 0.5, age: 0.3, glow: 0.05 }); m.quad([-0.6, 1.05, 0.047], [0.6, 1.05, 0.047], [0.6, 2.05, 0.047], [-0.6, 2.05, 0.047])
      const T: [string, number, number, number][] = i ? [['SERVICE GATE', 1.84, 0.1, 0xf4f4f0], ['Goods vehicles 10 am to 5 pm', 1.64, 0.055, 0xf4f4f0], ['Switch on hazard lights', 1.52, 0.055, 0xf4f4f0], ['Speed limit 10 km/h', 1.4, 0.055, 0xf4f4f0], ['No parking in front of the gate', 1.22, 0.055, 0xf2c94c]] : [['VISITORS', 1.68, 0.09, 0xf2c94c], ['Report at the security cabin', 1.52, 0.055, 0xf4f4f0], ['Carry a photo ID', 1.41, 0.055, 0xf4f4f0], ['Two-wheelers: helmet required', 1.3, 0.055, 0xf4f4f0], ['Speed limit 10 km/h', 1.19, 0.055, 0xf4f4f0]]
      m.look({ col: 0xf4f4f0, rough: 0.5, age: 0, glow: 0.05 }); if (!i) words(m, 'సందర్శకులు', 0, 1.85, 0.05, 0.1, 1.06, true); let any = false; for (const [t, y1, h, c] of T) { m.look({ col: c, rough: 0.5, age: 0, glow: 0.05 }); any = words(m, t, 0, y1, 0.05, h, 1.08) || any } if (!any) { m.box(0, 1.84, 0.048, 0.8, 0.09, 0.006); for (let j = 0; j < 5; j++) m.box(0, 1.68 - j * 0.12, 0.048, 0.8, 0.04, 0.006) }
    })
  } void NEAR; void rnd; void ledge
}
/** Hedges and flower beds along the foot of a wall, with gaps for doors. */
export function beds(k: K, R: Run, gaps: [number, number][], y: number, plot: readonly P2[] | null, d0 = 0.5) {
  if (k.lv !== NEAR && k.lv !== CLOSE || R.L < 5) return; const m = k.m, w = 1.1; let s = 0.6
  while (s < R.L - 2) {
    const q = Math.round(s), e = Math.min(R.L - 0.6, s + 3 + rnd(k.seed, 820 + R.id, q) * 2.5), hit = gaps.some(g => e > g[0] && s < g[1]), p = at(R, (s + e) / 2, d0 + w + 0.4)
    if (!hit && e - s > 1.5 && (!plot || inside(plot, p[0], p[1])) && Math.abs(k.gy(p[0], p[1]) - y) < 2.4) {
      const yy = k.gy(p[0], p[1]), h = 0.45 + rnd(k.seed, 821, q) * 0.4, tone = TONES[Math.floor(rnd(k.seed, 822, q) * 3.3)], loose = rnd(k.seed, 823, q)
      if (k.lv === NEAR) { clad(k, 0x8f8a80, 'stone', { tex: 0 }); block(m, R, s, e, yy - 0.5, yy + 0.28, d0, d0 + w); solid(k, 0x5d4636, 0.98, 0, { tex: k.tex.soil_red ?? 0, age: 0 }); ledge(m, R, s + 0.1, e - 0.1, yy + 0.285, d0 + 0.1, d0 + w - 0.1) }
      if (loose < 0.68) hedge(k, R, s + 0.14, e - 0.14, yy + 0.24, h, d0 + 0.14, d0 + w - 0.14, q + k.seed % 97, tone, { leaves: true, bloom: loose < 0.3 ? BLOOM[k.seed & 3] : 0 })
      else { const n = Math.max(1, Math.round((e - s) / 0.85)); for (let i = 0; i < n; i++) { const [x, z] = at(R, s + (e - s) * (i + 0.5) / n, d0 + w / 2 + (rnd(k.seed, 824 + i, q) - 0.5) * 0.24), r = 0.3 + rnd(k.seed, 830 + i, q) * 0.14; bush(k, x, yy + 0.2, z, r, r * (1.7 + 0.7 * loose), q + i * 1.7, i % 3 === 1 ? TONES[2] : tone, { leaves: 170, bloom: i % 2 ? BLOOM[(k.seed + i) & 3] : 0 }) } }
    } s = e + 0.4
  }
}
/** Mouth of the basement ramp in the foot of a wall: dark opening, height bar, kerbs, a mirror. */
export function ramp(k: K, R: Run, s: number, y: number) {
  const m = k.m, w = 5.6, a = s - w / 2, b = s + w / 2; if (a < 0.4 || b > R.L - 0.4) return; const p = at(R, s, 1.2), g = k.gy(p[0], p[1]), y0 = Math.min(g, y)
  if (k.lv === NEAR) { solid(k, 0x101214, 0.95, 0, { age: 0 }); face(m, R, a, b, y0 - 0.2, y0 + 2.7, 0.07); clad(k, 0xb7b1a6, 'concrete', { tex: 0 }); post(m, R, a - 0.15, 0.3, y0 - 0.4, y0 + 2.95, 0, 0.5); post(m, R, b + 0.15, 0.3, y0 - 0.4, y0 + 2.95, 0, 0.5); rail(m, R, a - 0.3, b + 0.3, y0 + 2.7, y0 + 3.15, 0, 0.55, true); sign(k, R, s, y0 + 2.8, 0.24, 'PARKING', 0xf6f6f0, true, 0.57, 0.03, true) }
  if (k.lv === CLOSE) { for (let i = 0; i < 10; i++) { m.look({ col: i % 2 ? 0x1a1a1a : 0xe3b51d, rough: 0.6, age: 0.3 }); face(m, R, a + w * i / 10, a + w * (i + 1) / 10, y0 + 2.46, y0 + 2.62, 0.62); post(m, R, i < 5 ? a - 0.15 : b + 0.15, 0.31, y0 + (i % 5) * 0.22, y0 + (i % 5 + 1) * 0.22, 0.4, 0.51) } solid(k, 0xc3271f, 0.5); const q = at(R, b + 0.5, 0.35); m.bar([q[0], y0 + 2.1, q[1]], [q[0] + 0.02, y0 + 2.12, q[1]], 0.3, 0.3, 14, true) }
}
void BASE
