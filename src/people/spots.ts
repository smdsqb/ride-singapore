// Turns the map's gathering places into anchors (stalls, bus stops, gates, viewpoints, shelter) and doors (gates, stations, malls) round
// the rider, and drops them again when they are far behind. Pure: node can run it.
import { ACT, ANCHOR, SELLS, anchor, type Anchor, type Crowd } from './sim.ts'
import { PLACE } from './day.ts'
import { isRoad, walkable, type Pt, type Strip } from './net.ts'
import { PULL, type PlaceData } from './world.ts'
interface Want { id: number; what: number; x: number; z: number; w: number; name: string; made: boolean; tried: number; /** its making failed once: left out for good */ bad?: boolean; /** only at these hours */ hours?: readonly [number, number]; /** other points to try, dry ones under a flyover */ alt?: [number, number][] }
/** Things that stand there with people: the night tea man's bicycle, a stack of milk crates. */
export interface SetPiece { what: 'cycle' | 'stack'; x: number; y: number; z: number; /** radians */ h: number; owner: string; /** its people are gone; it goes when nobody looks */ over: boolean }
const W = { TEA: 0, BUS: 1, GATE: 2, CAB: 3, METRO: 4, MALL: 5, SHOP: 6, UNDER: 7, SWEEP: 8, NIGHT: 9, MILK: 10 } as const
export interface Decks { decks: readonly { kind: string; w: number; pts: readonly (readonly [number, number, number])[] }[]; base(x: number, z: number): number }
/** A bus shelter; h: where one looks who sits in it; on: people wait there; bare: nobody can stand there. */
export interface Shelter { x: number; z: number; h: number; on: boolean; bare: boolean; tries: number; /** nine metres wide instead of five */ long?: boolean }
export class Spots {
  want: Want[] = []; private n = 0; private cur = 0; private p: Pt = { x: 0, z: 0, tx: 0, tz: 0, y: 0, kind: 0, half: 0 }; private o = new Float32Array(2); private views = new Set<number>()
  constructor(c: Crowd, P: PlaceData, g: Decks) {
    const add = (what: number, x: number, z: number, w = 1, name = '') => this.want.push({ id: this.n++, what, x, z, w, name, made: false, tried: 0 }); void c
    for (const q of P.grid) { const x = (q[0] + 0.5) * P.cell, z = (q[1] + 0.5) * P.cell; if (q[2] >= 3) add(W.TEA, x, z, Math.min(1, q[2] / 10)); if (q[2] >= 8) add(W.TEA, x + 22, z - 18, 0.7); if (q[3] >= 5) add(W.SHOP, x - 9, z + 7, Math.min(1, q[3] / 20)) }
    for (const b of P.bus) add(W.BUS, b[0], b[1], 1, b[2]); for (const b of P.gates) { add(W.GATE, b[0], b[1], b[2] ? 1 : 0.25); if (b[2]) add(W.CAB, b[0], b[1]) } for (const b of P.metro) add(W.METRO, b[0], b[1], 1, b[2]); for (const b of PULL) if (b.place === PLACE.MALL) add(W.MALL, b.x, b.z, b.w, b.name)
    // sweepers work the main footpaths before the offices open (docs/research/street/people.md)
    for (const b of [...P.bus, ...P.metro]) add(W.SWEEP, b[0] + 14, b[1] - 9); P.gates.forEach((b, i) => { if (b[2] && i % 3 === 0) add(W.SWEEP, b[0], b[1]) })
    // dry places under flyovers and the metro
    for (const d of g.decks) { if (d.kind === 'underpass' || d.kind === 'foot' || d.kind === 'cable' || d.w < 6) continue; let run = 0; for (let i = 1; i < d.pts.length; i++) { const a = d.pts[i - 1], b = d.pts[i]; run += Math.hypot(b[0] - a[0], b[2] - a[2]); if (run > 30 && b[1] - g.base(b[0], b[2]) > 4) { run = 0; add(W.UNDER, b[0], b[2]); const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l, alt: [number, number][] = []; for (const o of [3.2, -3.2, 5.5, -5.5, 8, -8, 10.5, -10.5]) if (Math.abs(o) < d.w / 2 - 0.6) alt.push([b[0] + nx * o, b[2] + nz * o]); this.want[this.want.length - 1].alt = alt } } }
    // After one at night a man with a tea can on his bicycle serves the guards (people.md section on the hours, an estimate); before seven milk crates are carried from the kerb to the shops. guess: which gates and which shops
    let g1 = 0; for (const b of P.gates) if (b[2] && g1++ % 5 === 1) { add(W.NIGHT, b[0], b[1]); this.want[this.want.length - 1].hours = [0.8, 4.7] } P.grid.forEach((q, i) => { if (q[3] >= 4 && i % 2 === 0) { add(W.MILK, (q[0] + 0.5) * P.cell - 9, (q[1] + 0.5) * P.cell + 7); this.want[this.want.length - 1].hours = [5.1, 6.9] } })
  }
  /** Looks at a few places a call; `all` looks at every one (after a jump). */
  update(c: Crowd, r: { x: number; z: number; cx?: number; cz?: number; fx?: number; fz?: number }, all = false) {
    const looks = (x: number, z: number) => !all && c.time > c.settled && r.fx !== undefined && (x - r.cx!) * r.fx + (z - r.cz!) * r.fz! > -4 && Math.hypot(x - r.x, z - r.z) < 90, h = c.hour
    for (let k = this.sets.length - 1; k >= 0; k--) { const q = this.sets[k]; if (q.over && !looks(q.x, q.z)) { this.sets.splice(k, 1); this.changed++ } }
    const near = c.R + 25, far = c.R + 90; let k = all ? this.want.length : Math.min(60, this.want.length)
    while (k-- > 0) { const w = this.want[this.cur = (this.cur + 1) % this.want.length], d = Math.hypot(w.x - r.x, w.z - r.z); if (w.hours) { const live = h >= w.hours[0] && h < w.hours[1]; if (w.made && !live) { c.close('w' + w.id); for (const q of this.sets) if (q.owner === 'w' + w.id) q.over = true; w.made = false; w.tried = 6 } if (!live && d < far || !w.made && looks(w.x, w.z)) continue } if (!w.made && !w.bad && d < near && w.tried < 6) { w.tried++; try { if (this.make(c, w)) w.made = true } catch (e) { w.bad = true; c.removeOwner('w' + w.id); console.warn(`[people] place ${w.id} (${w.name || 'no name'}) at ${w.x.toFixed(0)}, ${w.z.toFixed(0)} left out: ${(e as Error).message}`) } } else if (d > far && (w.made || w.tried)) { if (w.made) { c.removeOwner('w' + w.id); for (const q of this.sets) if (q.owner === 'w' + w.id) q.over = true } w.made = false; w.tried = 0 } }
    // viewpoints along bridge footpaths
    for (const s of c.strips) if (s.elevated && !this.views.has(s.id) && s.s1 - s.s0 > 30) { this.views.add(s.id); for (let q = s.s0 + 14; q < s.s1 - 10; q += 34 + 30 * c.rnd()) { const p = c.net.point(s, q, 0, this.p), a = out(p, s); if (this.near(this.rails, p.x, p.z, 26) || c.w.deck(p.x, p.z, p.y) < 0 /* only where there is a bridge under one's feet, and so a rail */) continue; this.put(c, anchor(ANCHOR.VIEW, p.x + Math.sin(a) * p.half * 0.8, p.y, p.z - Math.cos(a) * p.half * 0.8, a, PLACE.BRIDGE, () => c.rnd(), 'v' + s.id), true) } }
    if (this.views.size > 40) { for (const id of this.views) c.removeOwner('v' + id); this.views.clear() }
  }
  sets: SetPiece[] = []; /** counts up when `sets` changes */ changed = 0
  /** Viewpoints a landmark has marked itself; invented ones keep away from them. */
  private rails: [number, number][] = []
  marked(c: Crowd, l: [number, number][]) { this.rails = l; for (const id of this.views) c.removeOwner('v' + id); this.views.clear() }
  /** bus shelters, by links.ts; a stop of the map with one of them near by has its people there */ shelters: Shelter[] = []
  /** real stalls and real gates, told by links.ts; invented ones keep away from them */ real: [number, number][] = []; gated: [number, number][] = []; /** doors and stairs a landmark has marked (kind `exit`); invented ones keep away */ exits: [number, number][] = []
  /** Forgets what was put up, so that it is placed anew. */
  again(c: Crowd) { for (const w of this.want) { if (w.made) c.removeOwner('w' + w.id); w.made = false; w.tried = 0 } for (const id of this.views) c.removeOwner('v' + id); this.views.clear(); this.sets.length = 0; this.changed++ }
  private near(l: [number, number][], x: number, z: number, r: number) { for (const p of l) if (Math.abs(p[0] - x) < r && Math.abs(p[1] - z) < r) return true; return false }
  private put(c: Crowd, a: Anchor, keep = false): boolean {
    // leave out the places that are inside something or on the road; without enough of them there is no anchor
    const S: number[] = []; for (let k = 0; k < a.cap; k++) { const x = a.slot[k * 4], z = a.slot[k * 4 + 1], f = c.w.surf(x, z), staff = k === 0 && (a.kind === ANCHOR.TEA || a.kind === ANCHOR.CART); if (!staff && (c.w.push(x, a.y, z, 0.2, this.o) || c.w.soft?.(x, z) || !keep && !walkable(f))) { if (k === 0 && a.kind !== ANCHOR.BUS && a.kind !== ANCHOR.SHELTER && a.kind !== ANCHOR.CAB) return false; continue } S.push(x, z, a.slot[k * 4 + 2], a.slot[k * 4 + 3]) }
    if (S.length < 4 || (a.kind === ANCHOR.TEA || a.kind === ANCHOR.BUS) && S.length < 12) return false; a.cap = S.length / 4; S.push(0, 0, 0, 0); a.slot = new Float32Array(S); a.who = new Int16Array(a.cap).fill(-1); c.anchors.push(a); return true
  }
  private make(c: Crowd, w: Want): boolean {
    const own = 'w' + w.id, rnd = () => c.rnd(), id = c.stripAt(w.x, w.z, w.what === W.METRO || w.what === W.MALL ? 70 : 38); if (id < 0) return false
    const s = c.net.get(id)!, p = c.net.point(s, c.foundAt, 0, this.p), a = out(p, s), px = p.x, pz = p.z, py = c.w.height(px, pz, p.y), ox = Math.sin(a), oz = -Math.cos(a), at = (q: number, al = 0) => [px + ox * q + p.tx * al, pz + oz * q + p.tz * al] as const; if (s.elevated) return false
    if (w.what === W.TEA || w.what === W.SHOP) {
      if (this.near(this.real, w.x, w.z, 34)) return true
      // no stall is known here: people stand about with their tea in front of the shops, without a vendor
      for (const q of [2.6, 1.8, 3.4]) { const [x, z] = at(q); if (!walkable(c.w.surf(x, z)) || c.w.push(x, py, z, 0.8, this.o)) continue; const A = anchor(ANCHOR.TEA, x + ox * 1.7, py, z + oz * 1.7, a + Math.PI, w.what === W.TEA ? PLACE.FOOD : PLACE.SHOP, rnd, own, w.w > 0.6 ? 2 : 1); A.kind = ANCHOR.SEAT; const S = Array.from(A.slot.subarray(4)); A.cap--; A.slot = new Float32Array(S); if (w.what === W.SHOP) for (let k = 0; k < A.cap; k++) A.slot[k * 4 + 3] = ACT.CIRCLE; return this.put(c, A) } return false
    }
    if (w.what === W.BUS) { for (const b of this.shelters) if (!b.bare && Math.abs(b.x - w.x) < 40 && Math.abs(b.z - w.z) < 40) { if (!b.on) w.tried = 0; return b.on } const [x, z] = at(Math.min(0.6, p.half)); return this.put(c, anchor(ANCHOR.BUS, x, py, z, a + Math.PI, PLACE.BUS, rnd, own)) }
    if (w.what === W.GATE) { const dx = px - w.x, dz = pz - w.z, d = Math.hypot(dx, dz), y = c.w.height(w.x, w.z, py); if (d > 30) return false; const h = d > 1 ? Math.atan2(dx, -dz) : a + Math.PI; if (w.w > 0.5 && !this.near(this.gated, w.x, w.z, 14)) this.put(c, anchor(ANCHOR.GATE, w.x + Math.cos(h) * 2.2, y, w.z + Math.sin(h) * 2.2, h, PLACE.OFFICE, rnd, own)); if (d > 4) c.doors.push({ x: w.x - Math.sin(h) * 2.5, y, z: w.z + Math.cos(h) * 2.5, place: w.w > 0.5 ? PLACE.OFFICE : PLACE.HOME, w: w.w > 0.5 ? 0.6 : 0.12, queue: 0, next: 0, owner: own }); return true }
    if (w.what === W.SWEEP) return this.put(c, anchor(ANCHOR.SWEEP, px + ox * p.half * 0.3, py, pz + oz * p.half * 0.3, Math.atan2(p.tx, -p.tz), PLACE.ROAD, rnd, own))
    if (w.what === W.CAB) { const [x, z] = at(-Math.min(0.5, p.half), 9); return this.put(c, anchor(ANCHOR.CAB, x, py, z, a + Math.PI, PLACE.OFFICE, rnd, own)) }
    if (w.what === W.UNDER) { let made = 0; for (const [x, z] of [[w.x, w.z] as [number, number], ...w.alt ?? []]) { if (made >= 2) break; const y = c.w.height(x, z, py), f = c.w.surf(x, z); if (isRoad(f) || c.w.push(x, y, z, 0.3, this.o)) continue; if (this.put(c, anchor(ANCHOR.SHELTER, x, y, z, a, PLACE.ROAD, rnd, own), f === 8 || f === 11)) made++ } return made > 0 }
    if (w.what === W.NIGHT) { // the bicycle stands along the kerb, he behind it, the guards on the footpath
      const q = -p.half * 0.35, h = Math.atan2(p.tx, -p.tz); if (p.half < 0.85) return false /* widths are 32 bit numbers: 0.9 is stored as 0.8999999 */
      for (const al of [5, -5, 9, -9, 2, -2, 14, -14]) { const [x, z] = at(q, al), py = c.w.height(x, z, p.y), clear = (X: number, Z: number, r: number) => { const g = c.w.surf(X, Z); return walkable(g) && !isRoad(g) && !c.w.soft?.(X, Z) && !c.w.push(X, py, Z, r, this.o) }; if (!clear(x, z, 0.8)) continue; const S: number[] = [], f = (al: number, si: number, face: number, act: number) => { const X = x + ox * al + p.tx * si, Z = z + oz * al + p.tz * si; if (clear(X, Z, 0.2)) S.push(X, Z, face, act) }
      f(-0.62, -0.45, a, ACT.VENDOR); if (!S.length) f(-0.62, 0.45, a, ACT.VENDOR); if (!S.length) continue; f(0.75, -0.75, a + Math.PI + 0.25, ACT.CUSTOMER); f(0.85, -0.05, a + Math.PI - 0.2, ACT.CUSTOMER); f(1.25, 0.75, a + Math.PI - 0.7, ACT.CHAI); f(0.55, 1.35, a - Math.PI / 2 - 0.5, ACT.CHAI); if (S.length < 12) continue; const cap = S.length / 4; S.push(0, 0, 0, 0)
      c.anchors.push({ kind: ANCHOR.TEA, x, y: py, z, h: a, place: PLACE.FOOD, cap, slot: new Float32Array(S), who: new Int16Array(cap).fill(-1), on: false, full: 1, busAt: 0, sells: SELLS.TEA, manned: true, crew: cap - 1, owner: own }); this.sets.push({ what: 'cycle', x, y: py, z, h, owner: own, over: false }); this.changed++; return true }
      return false
    }
    if (w.what === W.MILK) { // from the kerb to the shop front, as far as the way is free
      const [kx, kz] = at(-p.half * 0.55), wall = () => { for (let e = -p.half * 0.55 + 0.6; e < 14; e += 0.4) { const [x, z] = at(e); if (c.w.push(x, py, z, 0.25, this.o)) return e - 0.75 } return -9 }, e = wall(); if (e < p.half * -0.55 + 2.2 || !walkable(c.w.surf(kx, kz)) || c.w.push(kx, py, kz, 0.6, this.o)) return false
      const [sx, sz] = at(e - 0.72), [ux, uz] = at(-p.half * 0.55 + 0.82), y2 = c.w.height(sx, sz, py), S = [ux, uz, a + Math.PI, ACT.MILK, sx, sz, a, ACT.MILK, 0, 0, 0, 0], h = Math.atan2(p.tx, -p.tz), [bx, bz] = at(e, 0); if (Math.abs(y2 - py) > 0.6) return false
      c.anchors.push({ kind: ANCHOR.MILK, x: kx, y: py, z: kz, h: a, place: PLACE.SHOP, cap: 2, slot: new Float32Array(S), who: new Int16Array(2).fill(-1), on: false, full: 1, busAt: 0, manned: true, owner: own }); this.sets.push({ what: 'stack', x: kx, y: py, z: kz, h, owner: own, over: false }, { what: 'stack', x: bx, y: c.w.height(bx, bz, y2), z: bz, h, owner: own, over: false }); this.changed++; return true
    }
    if ((w.what === W.METRO || w.what === W.MALL) && this.near(this.exits, w.x, w.z, 110)) return true
    if (w.what === W.METRO || w.what === W.MALL) { // stairs and doors: a point back from the footpath on every strip near by, up to three
      let n = 0; for (const t of c.strips) { if (n >= 3 || t.elevated || !t.side) continue; let best = 1e9, bk = 0; for (let k = 0; k < t.n; k++) if (t.kind[k]) { const d = Math.hypot(t.x[k] - w.x, t.z[k] - w.z); if (d < best) { best = d; bk = k } } if (best > (w.what === W.METRO ? 45 : 90)) continue; const q = c.net.point(t, bk * t.ds, 0, this.p), b = out(q, t), y = c.w.height(q.x, q.z, q.y); let e = q.half + 1.2; while (e < 7 && walkable(c.w.surf(q.x + Math.sin(b) * (e + 1), q.z - Math.cos(b) * (e + 1))) && !c.w.push(q.x + Math.sin(b) * (e + 0.6), y, q.z - Math.cos(b) * (e + 0.6), 0.3, this.o)) e += 1; c.doors.push({ x: q.x + Math.sin(b) * e, y, z: q.z - Math.cos(b) * e, place: w.what === W.METRO ? PLACE.METRO : PLACE.MALL, w: 0.8, queue: 0, next: 0, owner: own }); n++ } return n > 0 }
    return false
  }
}
/** Heading that points away from the road, radians. */
const out = (p: Pt, s: Strip) => { const k = s.side || 1; return Math.atan2(-p.tz * k, -(p.tx * k)) }
