// Random riding against walls, posts, kerbs, moving boxes, slopes and a flyover. Run by bike-fuzz.test.ts in up to 4 processes:
//   node tests/bike-fuzz.ts <first seed> <runs>
// Prints one JSON line with counts of everything that must never happen.
import { SURFACES } from '../src/core/surfaces.ts'
import { Bike, CAUSE, MODE, type GroundHit, type World } from '../src/bike/physics.ts'
import { DT, IDS, Solids, Movers } from './bike-lib.ts'
import { Rng } from '../src/core/rng.ts'

const first = +process.argv[2] || 0, runs = +process.argv[3] || 100, verbose = process.argv[4] === '-v'
const bad = { nan: 0, tunnel: 0, inside: 0, sunk: 0, fault: 0, roof: 0 }, worst = { overlap: 0, sink: 0 }, stat = { runs: 0, steps: 0, crashed: 0, lowside: 0 }, notes: string[] = []
const seg = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => { const ex = bx - ax, ez = bz - az, L = ex * ex + ez * ez, t = L > 0 ? Math.max(0, Math.min(1, ((px - ax) * ex + (pz - az) * ez) / L)) : 0; return Math.hypot(px - ax - ex * t, pz - az - ez * t) }
const cross = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number, dx: number, dz: number) => { const s = (x: number, z: number, x1: number, z1: number, x2: number, z2: number) => (x1 - x) * (z2 - z) - (z1 - z) * (x2 - x); return s(ax, az, bx, bz, cx, cz) * s(ax, az, bx, bz, dx, dz) < 0 && s(cx, cz, dx, dz, ax, az) * s(cx, cz, dx, dz, bx, bz) < 0 }
const bikes = Object.fromEntries(IDS.map(i => [i, new Bike(i)])) as Record<string, Bike>

for (let seed = first; seed < first + runs; seed++) {
  const g = new Rng(seed * 7919 + 13), rnd = (a: number, b: number) => a + (b - a) * g.next(), id = IDS[seed % 3], b = bikes[id]
  // ground: slope, waves, kerbs, one step that nobody may climb (0.4 to 3 m; from 0.9 m for the bicycle, whose hop of 0.42 m can put a wheel on a 0.67 m ledge), and a deck 5 to 7 m up across the middle
  const kind = seed % 5, sx = rnd(-0.08, 0.08), sz = rnd(-0.08, 0.08), kx = rnd(3, 14), kh = rnd(0.05, 0.2), cliff = kind === 3 ? rnd(8, 25) : 1e9, ch = rnd(id === 'cycle' ? 0.9 : 0.4, 3), deckY = kind === 4 ? rnd(5, 7) : 1e9, r: GroundHit = { y: 0, nx: 0, ny: 1, nz: 0, surface: 1, deck: -1 }, surf = g.next() < 0.6 ? 1 : Math.floor(rnd(1, 19))
  const base = (x: number, z: number) => sx * x + sz * z + (kind === 2 ? 0.25 * Math.sin(x * 0.23) * Math.cos(z * 0.19) : 0), low = (x: number, z: number) => base(x, z) + (kind === 1 && Math.abs(x) > kx ? kh : 0) + (z < -cliff ? ch : 0)
  const ground = { at(x: number, z: number, hint = 1e9) { const y0 = low(x, z), top = hint + 0.6, d = Math.abs(z) < 6 ? deckY + sx * x : 1e9; r.deck = d <= top && d > y0 ? 0 : -1; r.y = r.deck === 0 ? d : y0; const dx = r.deck === 0 ? sx : (base(x + 0.5, z) - base(x - 0.5, z)), dz = r.deck === 0 ? 0 : (base(x, z + 0.5) - base(x, z - 0.5)), l = 1 / Math.sqrt(dx * dx + dz * dz + 1); r.nx = -dx * l; r.ny = l; r.nz = -dz * l; r.surface = surf; return r } }
  const S = new Solids(), walls: number[][] = [], posts: number[][] = [], onDeck = kind === 4 && g.next() < 0.5
  const heading = rnd(-Math.PI, Math.PI), dirx = Math.sin(heading), dirz = -Math.cos(heading), v0 = g.next() < 0.5 ? rnd(10, 120) / 3.6 : rnd(0, 40) / 3.6
  if (kind !== 4) {
    // one wall ahead at a random angle, a closed box around everything, a few random walls and posts
    const d = rnd(4, 30), a = heading + Math.PI / 2 + rnd(-1.45, 1.45), cx = dirx * d, cz = dirz * d, L = rnd(2, 40); walls.push([cx - Math.sin(a) * L, cz + Math.cos(a) * L, cx + Math.sin(a) * L, cz - Math.cos(a) * L])
    for (let i = 0; i < 4; i++) walls.push([[-60, -60, 60, -60], [60, -60, 60, 60], [60, 60, -60, 60], [-60, 60, -60, -60]][i])
    for (let i = 0, n = Math.floor(rnd(0, 6)); i < n; i++) { const x = rnd(-40, 40), z = rnd(-40, 40), t = rnd(0, 6.28), l = rnd(1, 15); if (seg(0, 0, x, z, x + Math.cos(t) * l, z + Math.sin(t) * l) > 3) walls.push([x, z, x + Math.cos(t) * l, z + Math.sin(t) * l]) }
    for (let i = 0, n = Math.floor(rnd(0, 8)); i < n; i++) { const x = rnd(-30, 30), z = rnd(-30, 30); if (Math.hypot(x, z) > 3) posts.push([x, z, rnd(0.05, 0.6)]) }
    for (const w of walls) S.addWall(w[0], w[1], w[2], w[3], -50, 50); for (const p of posts) S.addCircle(p[0], p[1], p[2], -50, 50)
  }
  const M = new Movers(), mv: number[][] = []; for (let i = 0, n = seed % 4 === 0 ? Math.floor(rnd(1, 6)) : 0; i < n; i++) { const x = rnd(-30, 30), z = rnd(-30, 30); if (Math.hypot(x, z) > 7) { const h = rnd(-3.1, 3.1), v = rnd(0, 18); mv.push([x, z, h, rnd(0.3, 5), rnd(0.25, 1.25), v, rnd(60, 9000), g.next() < 0.3 ? 1 : 0]) } }
  const w: World = { ground, solids: S, movers: M, wet: g.next() < 0.7 ? 0 : g.next() }
  b.setVehicle(id); b.reset(w, 0, 0, heading, onDeck ? 100 : 1, v0); const I = b.input, o = b.out; I.analogue = g.next() < 0.5; I.assist = g.next() < 0.7 ? 1 : g.next(); I.brakeF = I.brakeR = 0; I.reverse = false
  let next = 0, px = o.x, pz = o.z, was = 0; const P = b.P, sec = 4
  for (let k = 0; k < sec * 120; k++) {
    if (k >= next) { next = k + Math.floor(rnd(5, 160)); I.throttle = g.next() < 0.6 ? 1 : g.next(); I.brake = g.next() < 0.2 ? 1 : 0; I.steer = g.next() < 0.35 ? 0 : I.analogue ? rnd(-1, 1) : Math.sign(g.next() - 0.5); I.sprint = g.next() < 0.3 ? 1 : 0; I.hop = g.next() < 0.15; I.brakeR = g.next() < 0.05 ? 1 : 0; I.brakeF = g.next() < 0.03 ? 1 : 0; I.reverse = g.next() < 0.03 }
    M.clear(); for (const m of mv) { m[0] += Math.sin(m[2]) * m[5] * DT; m[1] -= Math.cos(m[2]) * m[5] * DT; M.add(m[0], 0, m[1], m[2], m[3], m[4], 2, Math.sin(m[2]) * m[5], -Math.cos(m[2]) * m[5], m[7], m[6], 5) } M.flip()
    b.step(DT, w); stat.steps++
    if (![o.x, o.y, o.z, o.heading, o.pitch, o.roll, o.steer, o.speed, o.qx, o.qy, o.qz, o.qw, o.riderX, o.riderY, o.riderZ, o.gVert, o.rpm, o.wheelFy].every(Number.isFinite)) { bad.nan++; break }
    const recovered = Array.from({ length: o.eventCount }, (_, i) => o.events[i].type).includes(9); if (o.eventCount > 12 || recovered) b.clearEvents()
    // the body axis never crosses a wall and keeps its distance; nothing moves through a wall from one step to the next
    const s = Math.sin(o.heading), c = Math.cos(o.heading), hf = P.L / 2 + P.Rf - P.rc, hb = P.L / 2 + P.Rr - P.rc, fx = o.x + s * hf, fz = o.z - c * hf, bx = o.x - s * hb, bz = o.z + c * hb
    let over = 0, tun = false; for (const a of walls) { if (cross(fx, fz, bx, bz, a[0], a[1], a[2], a[3]) || (!recovered && cross(px, pz, o.x, o.z, a[0], a[1], a[2], a[3]))) tun = true; over = Math.max(over, P.rc - Math.min(seg(fx, fz, a[0], a[1], a[2], a[3]), seg(bx, bz, a[0], a[1], a[2], a[3]), seg(a[0], a[1], fx, fz, bx, bz), seg(a[2], a[3], fx, fz, bx, bz))) } for (const p of posts) over = Math.max(over, P.rc + p[2] - seg(p[0], p[1], fx, fz, bx, bz))
    if (tun) { bad.tunnel++; if (notes.length < 12) notes.push(`tunnel seed ${seed} step ${k} mode ${o.mode}`); break } if (over > worst.overlap) worst.overlap = over; if (over > 0.05) { bad.inside++; if (notes.length < 12) notes.push(`inside seed ${seed} step ${k} ${over.toFixed(3)} mode ${o.mode}`); break }
    // never below the ground, never thrown on top of a cliff or a deck
    const g0 = low(o.x, o.z), sink = Math.max(ground.at(o.x + s * P.L / 2, o.z - c * P.L / 2, o.wheelFy - P.Rf).y - (o.wheelFy - P.Rf), ground.at(o.x - s * P.L / 2, o.z + c * P.L / 2, o.wheelRy - P.Rr).y - (o.wheelRy - P.Rr))
    if (o.mode === MODE.RIDE && kind !== 1 && kind !== 3 && o.pitch < 0.5 && o.pitch > -0.5 && sink < 0.5) { if (sink > worst.sink) worst.sink = sink; if (sink > 0.055 + 2 * (SURFACES.find(q => q.id === surf)?.rough ?? 0.002)) { bad.sunk++; if (notes.length < 12) notes.push(`squash seed ${seed} step ${k} ${sink.toFixed(3)}`); break } }
    if (Math.min(o.wheelFy - P.Rf, o.wheelRy - P.Rr) < g0 - (kind === 1 ? 0.3 : kind === 3 ? ch + 0.3 : 0.2) - Math.abs(Math.sin(o.pitch)) * P.L) { bad.sunk++; if (notes.length < 12) notes.push(`sunk seed ${seed} step ${k} mode ${o.mode} ${(o.wheelFy - P.Rf - g0).toFixed(2)}`); break }
    if (kind === 3 && !recovered && z0ok(o.z, pz, cliff) && o.air < 0.02 && o.y > g0 - 0.2) { bad.roof++; if (notes.length < 12) notes.push(`climbed ${ch.toFixed(2)} seed ${seed} step ${k}`); break }
    if (kind === 4 && !onDeck && o.deck === 0 && o.mode === 0) { bad.roof++; if (notes.length < 12) notes.push(`deck seed ${seed} step ${k}`); break }
    if (o.mode === MODE.CRASH && was === 0) { stat.crashed++; if (o.cause === CAUSE.LOWSIDE) stat.lowside++ } was = o.mode; px = o.x; pz = o.z
  }
  stat.runs++; if (b.faults) { bad.fault += b.faults; b.faults = 0; notes.push('fault seed ' + seed) }
}
function z0ok(z: number, pz: number, cliff: number) { return z < -cliff - 0.05 && pz >= -cliff - 0.05 }
console.log(JSON.stringify({ bad, worst, stat, notes }))
