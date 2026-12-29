// An automatic rider for the real map: chains roads into long rides, steers along them like a careful player, and notes everything that should not happen.
import { Bike, EV, MODE } from '../src/bike/physics.ts'
import { VEHICLES, type VehicleId } from '../src/bike/params.ts'
import type { OnRoad, RoadGraph } from '../src/core/roads.ts'
import { what, type RideWorld } from './ride-world.ts'

export const DT = 1 / 120, IDS: VehicleId[] = ['cycle', 'scooter', 'bullet']
export interface Arc { e: number; back: boolean }
export interface Fault { kind: string; by: string; id: string; x: number; y: number; z: number; h: number; v: number; edge: number; /** metres from the line it meant to ride */ off: number; note?: string }
const turn = (a: number, b: number) => { const d = b - a; return d - Math.round(d / (2 * Math.PI)) * 2 * Math.PI }
const P: OnRoad = { edge: 0, s: 0, side: 0, dist: 0, x: 0, y: 0, z: 0, heading: 0 }

/** Every road in both directions, joined end to end as far as it goes: no turning on the spot, new roads first, straight on rather than round a corner. */
export function rides(R: RoadGraph, longest = 2600, ok: (e: number) => boolean = () => true): Arc[][] {
  const at = R.nodes.map(() => [] as Arc[]), used = new Set<number>(), key = (a: Arc) => a.e * 2 + (a.back ? 1 : 0), all: Arc[] = []
  for (const e of R.edges) if (e.cls !== 'foot' && e.len > 1 && ok(e.id)) for (const back of [false, true]) { const a = { e: e.id, back }; at[back ? e.b : e.a].push(a); all.push(a) }
  const end = (a: Arc, out: boolean) => { const e = R.edges[a.e], p = out === a.back ? [e.pts[0], e.pts[1]] : [e.pts[e.pts.length - 2], e.pts[e.pts.length - 1]], h = Math.atan2(p[1][0] - p[0][0], -(p[1][2] - p[0][2])); return a.back ? h + Math.PI : h }, res: Arc[][] = []
  for (const first of all) {
    if (used.has(key(first))) continue; const r = [first]; used.add(key(first)); let L = R.edges[first.e].len
    while (L < longest) { const a = r[r.length - 1], e = R.edges[a.e], n = a.back ? e.a : e.b, h = end(a, true); let best: Arc | null = null, bd = 2.7; for (const b of at[n]) { if (used.has(key(b)) || b.e === a.e) continue; const d = Math.abs(turn(h, end(b, false))); if (d < bd) { bd = d; best = b } } if (!best) break; used.add(key(best)); r.push(best); L += R.edges[best.e].len }
    res.push(r)
  }
  return res
}
/** Where on the road the three keep: the bicycle near the kerb, the scooter in the middle of its lane, the motorbike near the centre line. */
export const lane = (w: number, oneway: boolean, id: VehicleId) => { const h = w / 2; if (w < 3.4) return 0; if (oneway) return id === 'cycle' ? -(h - 1.1) : id === 'scooter' ? -Math.min(0.6, h - 1.1) : Math.min(h - 1.1, 2.4); return id === 'cycle' ? -(h - 0.9) : id === 'scooter' ? -h / 2 : -Math.min(h / 2, 0.8) }
export interface Line { x: number[]; y: number[]; z: number[]; e: number[]; cum: number[]; cap: number[] }
/** The line to ride: lanes, with rounded corners at the junctions, and how fast each point may be taken. */
export function lineOf(R: RoadGraph, r: Arc[], id: VehicleId): Line {
  const l: Line = { x: [], y: [], z: [], e: [], cum: [], cap: [] }, put = (x: number, y: number, z: number, e: number) => { const n = l.x.length; if (n && Math.hypot(x - l.x[n - 1], z - l.z[n - 1]) < 0.25) return; l.x.push(x); l.y.push(y); l.z.push(z); l.e.push(e) }
  const pt = (a: Arc, s: number) => { const e = R.edges[a.e], o = lane(e.w, e.oneway, id); R.point(a.e, a.back ? e.len - s : s, a.back ? -o : o, P); return [P.x, P.y, P.z, a.back ? P.heading + Math.PI : P.heading] as const }
  let from = 0
  r.forEach((a, i) => {
    const e = R.edges[a.e], b = r[i + 1]; let cut = 0, next = 0
    if (b) { const f = R.edges[b.e], d = Math.abs(turn(pt(a, e.len)[3], pt(b, 0)[3])), q = d < 0.25 ? 5 : Math.max(e.w, f.w) / 2 + 1.5; cut = Math.min(q, e.len * 0.45); next = Math.min(q, f.len * 0.45) }
    for (let s = from; s < e.len - cut; s += 2) { const p = pt(a, s); put(p[0], p[1], p[2], a.e) } const p = pt(a, e.len - cut); put(p[0], p[1], p[2], a.e)
    if (b) { // corner: a curve pulled towards the place where the two lanes cross
      const q = pt(b, next), ux = Math.sin(p[3]), uz = -Math.cos(p[3]), vx = Math.sin(q[3]), vz = -Math.cos(q[3]), den = ux * vz - uz * vx, gap = Math.hypot(q[0] - p[0], q[2] - p[2]); let t = Math.abs(den) > 0.15 ? ((q[0] - p[0]) * vz - (q[2] - p[2]) * vx) / den : gap / 2; t = Math.max(0, Math.min(gap * 1.2, t)); const cx = p[0] + ux * t, cz = p[2] + uz * t, n = Math.max(2, Math.ceil(gap))
      for (let k = 1; k < n; k++) { const f = k / n, g = 1 - f; put(g * g * p[0] + 2 * g * f * cx + f * f * q[0], p[1] + (q[1] - p[1]) * f, g * g * p[2] + 2 * g * f * cz + f * f * q[2], f < 0.5 ? a.e : b.e) }
    } from = next
  })
  // one point a metre, then rounded a little: nobody rides along the corners of a polygon
  { const q = { x: [l.x[0]], y: [l.y[0]], z: [l.z[0]], e: [l.e[0]] }; for (let i = 1; i < l.x.length; i++) { const L = Math.hypot(l.x[i] - l.x[i - 1], l.z[i] - l.z[i - 1]), k = Math.max(1, Math.round(L)); for (let j = 1; j <= k; j++) { const f = j / k; q.x.push(l.x[i - 1] + (l.x[i] - l.x[i - 1]) * f); q.y.push(l.y[i - 1] + (l.y[i] - l.y[i - 1]) * f); q.z.push(l.z[i - 1] + (l.z[i] - l.z[i - 1]) * f); q.e.push(l.e[i]) } }
    for (let it = 0; it < 4; it++) for (const a of [q.x, q.z]) { let was = a[0]; for (let i = 1; i + 1 < a.length; i++) { const v = a[i]; a[i] = 0.25 * was + 0.5 * v + 0.25 * a[i + 1]; was = v } } l.x = q.x; l.y = q.y; l.z = q.z; l.e = q.e }
  const n = l.x.length; l.cum = new Array(n).fill(0); for (let i = 1; i < n; i++) l.cum[i] = l.cum[i - 1] + Math.hypot(l.x[i] - l.x[i - 1], l.z[i] - l.z[i - 1])
  const V = id === 'cycle' ? 7 : id === 'scooter' ? 12 : 15; for (let i = 0; i < n; i++) l.cap[i] = Math.min(V, (R.edges[l.e[i]].kmh || 30) / 3.6 * 1.1)
  for (let i = 1; i + 1 < n; i++) { let a = i, b = i; while (a > 0 && l.cum[i] - l.cum[a] < 4) a--; while (b < n - 1 && l.cum[b] - l.cum[i] < 4) b++; const d = Math.abs(turn(Math.atan2(l.x[i] - l.x[a], -(l.z[i] - l.z[a])), Math.atan2(l.x[b] - l.x[i], -(l.z[b] - l.z[i])))); if (d > 0.04) { const v = Math.max(1.7, Math.sqrt(0.16 * 9.81 * Math.max(1.5, (l.cum[b] - l.cum[a]) / 2 / d))); for (let k = a; k <= b; k++) l.cap[k] = Math.min(l.cap[k], v) } }
  if (n) l.cap[n - 1] = 1.5; for (let i = n - 2; i >= 0; i--) l.cap[i] = Math.min(l.cap[i], Math.sqrt(l.cap[i + 1] ** 2 + 2 * 1.5 * (l.cum[i + 1] - l.cum[i])))
  return l
}
/** The steering wish that gives a curvature (1/m, right positive) at a speed: the inverse of what Bike makes of the stick. */
export function steerFor(b: Bike, k: number, v: number) {
  const p = b.P, au = Math.max(0.3, Math.abs(v)), k0 = 1 / (p.rMin + p.rGrow * au), k1 = 9.81 * Math.min(Math.tan(p.leanStrike), 0.6) / Math.max(au * au, 0.05), w = Math.max(-1, Math.min(1, k * Math.sqrt(k0 * k0 + k1 * k1) / (k0 * k1))); return Math.sign(w) * (Math.sqrt(0.4225 + 1.4 * Math.abs(w)) - 0.65) / 0.7
}
const segD = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => { const ex = bx - ax, ez = bz - az, L = ex * ex + ez * ez, t = L > 0 ? Math.max(0, Math.min(1, ((px - ax) * ex + (pz - az) * ez) / L)) : 0; return Math.hypot(px - ax - ex * t, pz - az - ez * t) }

/** Looks over the rider's shoulder after every step. */
export class Watch {
  faults: Fault[] = []; off = 0; metres = 0; steps = 0; hits = 0; lastHit = ''; lastHitT = -9; private t = 0; private px = 0; private py = 0; private pz = 0; private pv = 0; private quiet = 0; private seen = new Map<string, number>()
  private W: RideWorld; private b: Bike; private id: VehicleId; private sunk = 0
  constructor(W: RideWorld, b: Bike, id: VehicleId) { this.W = W; this.b = b; this.id = id }
  /** After a jump that we made ourselves. */
  moved() { const o = this.b.out; this.px = o.x; this.py = o.y; this.pz = o.z; this.pv = Math.hypot(o.vx, o.vz); this.quiet = 0.4; this.sunk = 0; this.lastHit = ''; this.lastHitT = -9 }
  add(kind: string, by: string, edge: number, note?: string) {
    const o = this.b.out, k = `${kind} ${by} ${Math.round(o.x / 6)} ${Math.round(o.z / 6)}`, n = this.seen.get(k) ?? 0; this.seen.set(k, n + 1); if (n) return
    this.faults.push({ kind, by, id: this.id, x: +o.x.toFixed(1), y: +o.y.toFixed(2), z: +o.z.toFixed(1), h: o.heading, v: +o.speed.toFixed(1), edge, off: +this.off.toFixed(1), note })
  }
  /** Call once after every step. Returns true when the bike came back from a fall by itself. */
  look(edge: number): boolean {
    const { b, W } = this, o = b.out, p = b.P; this.t += DT; this.steps++; this.quiet -= DT; let back = false, knock = false
    for (let i = 0; i < o.eventCount; i++) {
      const e = o.events[i]
      if (e.type === EV.HIT) { this.hits++; knock = true; this.lastHit = what(e.a, e.b); this.lastHitT = this.t } else if (e.type === EV.KERB) knock = true
      else if (e.type === EV.CRASH) { const cause = ['', 'wall', 'mover', 'lowside', 'flip', 'kerb', 'landing', 'water'][e.a]; this.add('fall: ' + cause, (cause === 'wall' || cause === 'mover') && this.t - this.lastHitT < 0.5 ? this.lastHit : cause === 'kerb' ? `step ${((o.events[i - 1]?.b) || 0).toFixed(2)}` : '-', edge, `v ${e.v.toFixed(1)}`) }
      else if (e.type === EV.LAND && !e.b && e.a > 0.45 && e.v > 2.5) this.add('drop', '-', edge, `${e.v.toFixed(1)} m/s after ${e.a.toFixed(2)} s in the air`)
      else if (e.type === EV.RECOVER) back = true
    } b.clearEvents()
    if (back) { this.moved(); return true }
    const d = Math.hypot(o.x - this.px, o.z - this.pz), v = Math.hypot(o.vx, o.vz); if (o.mode === MODE.RIDE) this.metres += d
    if (this.quiet < 0) {
      if (d > 0.6) this.add('jump', '-', edge, `${d.toFixed(2)} m in one step`)
      if (o.mode === MODE.RIDE && Math.abs(o.y - this.py) > 0.12 + d * 0.6) this.add('height jump', '-', edge, `${(o.y - this.py).toFixed(2)} m in one step`)
      if (!knock && this.t - this.lastHitT > 0.2 && v - this.pv > 0.9) this.add('thrown', '-', edge, `${this.pv.toFixed(1)} to ${v.toFixed(1)} m/s in one step`)
      if (o.vy > 5) this.add('thrown up', '-', edge, `${o.vy.toFixed(1)} m/s`)
    }
    if (v > 45) this.add('too fast', '-', edge, `${v.toFixed(0)} m/s`)
    if (this.steps % 12 === 0) { // below ground, or inside something
      const s = Math.sin(o.heading), c = Math.cos(o.heading), g = W.ground.at(o.x, o.z, o.y + 0.1).y, g2 = W.ground.base(o.x, o.z); if (o.mode === MODE.RIDE && g - o.y > 0.35) this.add('under', '-', edge, `${(g - o.y).toFixed(2)} m under what is there`); else if (o.deck < 0 && g2 - o.y > 0.6 && W.ground.surfaceAt(o.x, o.z) !== 21 && o.air < 0.1) this.add('under', 'ground', edge, `${(g2 - o.y).toFixed(2)} m`)
      let deep = 0, into = 0; const S = W.solids, f = p.L / 2 + p.Rf - p.rc, bk = p.L / 2 + p.Rr - p.rc, n = S.query(o.x, o.z, 1.5), q = S.data; for (let i = 0; i < n.n; i++) { const k = n.idx[i] * 10; if (q[k + 7] < o.y + p.climb + 0.05 || q[k + 6] > o.y + p.height - 0.1) continue; let m = 9; for (const l of [-bk, -bk / 2, 0, f / 2, f]) m = Math.min(m, segD(o.x + s * l, o.z - c * l, q[k + 1], q[k + 2], q[k + 3], q[k + 4]) - q[k + 5]); if (p.rc - m > 0.12) { deep = p.rc - m; into = q[k + 8]; break } }
      // Coming down on a wall from above, the bike slides off it at 2.4 m/s: 0.2 s is enough for that. Staying in it is a fault.
      if (!deep) this.sunk = 0; else if ((this.sunk += 12) === 36) this.add('inside', what(-1, into), edge, `${deep.toFixed(2)} m deep for 0.3 s`)
    }
    this.px = o.x; this.py = o.y; this.pz = o.z; this.pv = v; return false
  }
}
/** For rides among traffic: called before every step; the speed one may ride just now; and falls that run their course until the bike comes back by itself. */
export interface Company { step(): void; cap(): number }
/** Rides one line from end to end. After a fall or 5 s without progress the bike is put back 8 m further on, and the ride goes on. */
export function rideLine(W: RideWorld, b: Bike, id: VehicleId, l: Line, w: Watch, co?: Company, seconds = 900) {
  const n = l.x.length; if (n < 3) return; const I = b.input, o = b.out; I.analogue = true; I.assist = 1; I.sprint = 0; I.hop = false
  let i = 0, best = 0, since = 0, off = 0; const put = (k: number, v: number) => { k = Math.min(n - 2, k); i = k; b.reset(W.world, l.x[k], l.z[k], Math.atan2(l.x[k + 1] - l.x[k], -(l.z[k + 1] - l.z[k])), l.y[k] + 0.35, v); w.moved(); best = l.cum[k]; since = 0; off = 0 }
  put(0, 3); const skip = () => { let k = i; while (k < n - 2 && l.cum[k] < Math.max(best, l.cum[i]) + 8) k++; if (k >= n - 2) return false; put(k, 2); return true }
  for (let q = 0; q < 120 * seconds; q++) {
    // nearest point of the line ahead of the last one, then a point to aim at
    let m = i, md = 1e9; for (let k = i; k < n && l.cum[k] - l.cum[i] < 9; k++) { const d = Math.hypot(l.x[k] - o.x, l.z[k] - o.z); if (d < md) { md = d; m = k } } i = m; if (l.cum[n - 1] - l.cum[i] < 2.2) return
    const v = o.speed, la = 2.2 + 0.8 * Math.max(0, v); let a = i; while (a < n - 1 && l.cum[a] < l.cum[i] + la) a++; const dx = l.x[a] - o.x, dz = l.z[a] - o.z, D = Math.max(1, Math.hypot(dx, dz)), al = turn(o.heading, Math.atan2(dx, -dz)), cap = Math.min(l.cap[i], l.cap[Math.min(n - 1, a)] + 1.5, md > 1.5 ? 4 : 99, co ? co.cap() : 99)
    I.steer = steerFor(b, 2 * Math.sin(Math.max(-1.5, Math.min(1.5, al))) / D, v); const e = cap - v; I.throttle = Math.max(0, Math.min(1, 0.3 + e * 0.9)); I.brake = e < -0.7 ? Math.min(1, -e * 0.3) : 0
    co?.step(); b.step(DT, W.world); const E = l.e[i]; w.off = md; w.look(E)
    if (co && o.mode === MODE.CRASH) { for (let k = 0; k < 120 * 9 && b.out.mode === MODE.CRASH; k++) { co.step(); b.step(DT, W.world); w.look(E) } if (!skip()) return; continue }
    if (o.mode === MODE.CRASH) { if (!skip()) return; continue }
    if (l.cum[i] > best + 0.8) { best = l.cum[i]; since = 0 } else since += DT
    if (Math.abs(o.y - l.y[i]) > 1.1 && md < 3) { off += DT; if (off > 0.3) { w.add('wrong level', '-', E, `${(o.y - l.y[i]).toFixed(1)} m off the road's own height`); if (!skip()) return; continue } } else off = 0
    if (md > 7) { w.add('lost', w.lastHit || '-', E, `${md.toFixed(1)} m from the line`); if (!skip()) return; continue }
    if (since > 5) { w.add('stuck', w.lastHit || '-', E, `slope ${((l.y[Math.min(n - 1, i + 2)] - l.y[Math.max(0, i - 1)]) / Math.max(1, l.cum[Math.min(n - 1, i + 2)] - l.cum[Math.max(0, i - 1)]) * 100).toFixed(0)} %`); if (!skip()) return }
  }
  if (!co) w.add('never arrived', '-', l.e[i])
}
export { VEHICLES }
