// Leaves the road on purpose and looks what happens:  node tests/ride-off.ts <cycle|scooter|bullet> <first seed> <rides> [scene]
// Scenes: turn (off any road, at any angle), deck (against the parapets of bridges and flyovers), under (below them, across the piers and into ramps),
// trench (into and beside underpasses), lake (into the water), edge (out of the world), mall (forecourts of the places people will go to).
// Falls end as in the game: the bike comes back by itself, and must be able to ride on. Prints one JSON line.
import { Bike, EV, MODE } from '../src/bike/physics.ts'
import type { VehicleId } from '../src/bike/params.ts'
import { BOUNDS } from '../src/core/geo.ts'
import { Rng } from '../src/core/rng.ts'
import { file, loadWorld, tags, TAG0 } from './ride-world.ts'
import { DT, steerFor, Watch } from './ride-lib.ts'
import { readFileSync } from 'node:fs'
const SCENES = ['turn', 'turn', 'deck', 'under', 'trench', 'lake', 'edge', 'mall'], [id, first = '0', runs = '100', only] = process.argv.slice(2), W = await loadWorld(), { ground: G, roads: R, city } = W, b = new Bike(id as VehicleId), o = b.out, w = new Watch(W, b, id as VehicleId), t0 = performance.now()
const lakes = JSON.parse(readFileSync(file('water.json'), 'utf8')), P: any = {}, count: Record<string, number> = {}, falls: Record<string, number> = {}; let back = 0, trials = 0, shore = 0
const PLACES: [number, number, number][] = [[340, 470, 160], [-20, 330, 200], [-90, -1390, 120], [377, 617, 200], [-200, 700, 200]] // Inorbit, Sattva, Cyber Towers, start and bridge, Mindspace side
const roads = R.edges.filter(e => e.cls !== 'foot' && e.len > 20), high = W.decks.filter(d => d.level > 0 && d.kind !== 'metro'), low = W.decks.filter(d => d.level < 0)
const alongDeck = (d: any, f: number) => { let L = 0; for (let i = 1; i < d.pts.length; i++) L += Math.hypot(d.pts[i][0] - d.pts[i - 1][0], d.pts[i][2] - d.pts[i - 1][2]); let s = f * L; for (let i = 1; i < d.pts.length; i++) { const a = d.pts[i - 1], c = d.pts[i], l = Math.hypot(c[0] - a[0], c[2] - a[2]); if (s <= l || i === d.pts.length - 1) { const t = Math.min(1, s / l); return { x: a[0] + (c[0] - a[0]) * t, y: a[1] + (c[1] - a[1]) * t, z: a[2] + (c[2] - a[2]) * t, h: Math.atan2(c[0] - a[0], -(c[2] - a[2])) } } s -= l } throw 0 }
// Inside a closed building: deeper than its arcade (r.ground.recess), not under open stilts, and not on a site that a landmark models itself.
const towers = new Map<string, any>((JSON.parse(readFileSync(file('towers.json'), 'utf8')).towers ?? []).map((t: any) => [t.id, t]))
const indoors = (x: number, z: number, y: number) => { const n = city.at(x, z); if (n < 0) return null; const r = city.recs[n], t = towers.get(r.id), q = (t?.r?.ground?.recess ?? 0) + 1; if (r.lm || (t?.r?.ground?.face ?? (t?.use === 'apartments' ? 'stilt' : '')) === 'stilt' || t?.r?.state === 'construction') return null; for (let i = 0; i < 8; i++) if (city.at(x + Math.cos(i * 0.785398) * q, z + Math.sin(i * 0.785398) * q) !== n) return null; const pl = city.plan(n); return pl.st.pattern !== 'open' && y < pl.top - 0.5 && y > pl.foot - 3 ? { r, pl } : null }
for (let seed = +first; seed < +first + +runs; seed++) {
    if (SCENES[seed % SCENES.length] === 'trench' && !low.length) continue   // no underpasses in this city
  const g = new Rng(seed * 7717 + 5), rnd = (a: number, c: number) => a + (c - a) * g.next(), scene = only ?? SCENES[seed % SCENES.length]; let x = 0, z = 0, y = 1e9, h = 0, v = rnd(2, id === 'cycle' ? 8 : 16), sec = 22, onDeck: any = null
  if (scene === 'turn') { const e = roads[Math.floor(g.next() * roads.length)]; R.point(e.id, rnd(3, e.len - 3), 0, P); x = P.x; y = P.y + 0.3; z = P.z; h = P.heading + (g.next() < 0.5 ? 1 : -1) * rnd(0.3, 1.7) }
  else if (scene === 'deck' || scene === 'under') { const d = high[Math.floor(g.next() * high.length)], q = alongDeck(d, rnd(0.03, 0.97)), s = g.next() < 0.5 ? 1 : -1; onDeck = d; sec = 12; if (scene === 'deck') { x = q.x; z = q.z; y = q.y + 0.3; h = q.h + s * rnd(0.15, 1.57) + (g.next() < 0.5 ? Math.PI : 0) } else { const r = d.w / 2 + rnd(4, 14); x = q.x + Math.cos(q.h) * r * s; z = q.z + Math.sin(q.h) * r * s; y = G.base(x, z) + 0.4; h = q.h - s * Math.PI / 2 + rnd(-0.6, 0.6); if (y > q.y + 0.5) continue } }
  else if (scene === 'trench' && low.length) { const d = low[Math.floor(g.next() * low.length)], q = alongDeck(d, rnd(0.02, 0.98)), s = g.next() < 0.5 ? 1 : -1; sec = 14; if (g.next() < 0.5) { x = q.x; z = q.z; y = q.y + 0.3; h = q.h + s * rnd(0.1, 1.5) } else { const r = d.w / 2 + rnd(3, 9); x = q.x + Math.cos(q.h) * r * s; z = q.z + Math.sin(q.h) * r * s; y = G.base(x, z) + 0.4; h = q.h - s * Math.PI / 2 + rnd(-0.7, 0.7) } }
  else if (scene === 'lake') { const k = lakes[g.next() < 0.6 ? 0 : Math.floor(g.next() * lakes.length)], r = k.rings[0], i = Math.floor(g.next() * r.length), a = r[i], c = r[(i + 1) % r.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / L, nz = (c[0] - a[0]) / L, q = 12, s = G.surfaceAt(a[0] + nx * q, a[1] + nz * q) === 19 ? -1 : 1; x = a[0] + nx * q * s; z = a[1] + nz * q * s; y = G.base(x, z) + 0.4; h = Math.atan2(-nx * s, nz * s) + rnd(-0.6, 0.6); if (Math.abs(x) > 2220 || Math.abs(z) > 2425) continue }
  else if (scene === 'edge') { const n = roads.filter(e => R.nodes[e.a][3] & 8 || R.nodes[e.b][3] & 8), e = n[Math.floor(g.next() * n.length)], out = !!(R.nodes[e.b][3] & 8); R.point(e.id, out ? Math.max(1, e.len - 40) : Math.min(e.len - 1, 40), 0, P); x = P.x; y = P.y + 0.3; z = P.z; h = P.heading + (out ? 0 : Math.PI); sec = 14 }
  else { const [px, pz, r] = PLACES[seed % PLACES.length]; x = px + rnd(-r, r); z = pz + rnd(-r, r); if (city.at(x, z) >= 0 || G.surfaceAt(x, z) === 19) continue; y = G.base(x, z) + 0.4; h = rnd(-3.1, 3.1); v = 3; sec = 30 }
  if (indoors(x, z, y) || scene === 'mall' && W.solids.query(x, z, 2.5).n) continue // a ride that starts inside a house or a transformer's fence proves nothing
  trials++; count[scene] = (count[scene] ?? 0) + 1; b.reset(W.world, x, z, h, y, v); w.moved(); const I = b.input; I.analogue = true; I.assist = 1; I.hop = false; I.sprint = 0; I.reverse = false
  let next = 0, want = o.heading, cap = v + 2, since = 0, ax = o.x, az = o.z, walk = 0, tries = 0, ms = 0, gone = 0, rx = 0, rz = 0, after = -1, was = 0, ty = o.y, tm = 0, aloft = 0; const e0 = R.nearest(x, z, 60, y)?.edge ?? -1
  for (let k = 0; k < sec * 120; k++) {
    if (k >= next && walk <= 0) { next = k + Math.floor(rnd(60, 500)); if (scene !== 'edge' || k > 900) want += k ? rnd(-1.6, 1.6) : 0; cap = rnd(3, id === 'cycle' ? 8 : 15); I.hop = id === 'cycle' && g.next() < 0.2 } else I.hop = false
    const al = want - o.heading, d = al - Math.round(al / 6.28318531) * 6.28318531; I.steer = after > 0 ? 0 : steerFor(b, Math.max(-0.4, Math.min(0.4, d * 0.35)), o.speed); I.throttle = walk > 0 ? 0 : Math.max(0, Math.min(1, 0.4 + (cap - o.speed) * 0.6)); I.brake = walk > 0 ? 1 : o.speed > cap + 1.5 ? 0.6 : 0
    if (walk > 0) { walk -= DT; if (walk <= 0) { want = o.heading + (g.next() < 0.5 ? 1 : -1) * rnd(1, 2.4); next = k + 300 } }
    const mode = o.mode; b.step(DT, W.world); let landed = false; for (let i = 0; i < o.eventCount; i++) { const e = o.events[i]; if (e.type === EV.CRASH) { const c = ['', 'wall', 'mover', 'lowside', 'flip', 'kerb', 'landing', 'water'][e.a]; falls[c] = (falls[c] ?? 0) + 1 } if (e.type === EV.LAND) landed = true }
    const n0 = w.faults.length, rec = w.look(e0); void landed
    if (rec) { // came back: on the road, upright, and able to go?
      back++; const c = R.nearest(o.x, o.z, 70, o.y, e => e.cls !== 'foot'); if (c && Math.abs(c.y - o.y) < 2 && c.dist > R.edges[c.edge].w / 2 + 0.5) w.add('comes back off the road', scene, e0, `${c.dist.toFixed(1)} m from ${R.edges[c.edge].name || 'a road'}`); else if (!c) shore++
      rx = o.x; rz = o.z; after = 3.5; want = o.heading; cap = 5; next = k + 420; since = 0; ax = o.x; az = o.z; onDeck = null; ty = o.y; tm = w.metres }
    if (after > 0) { after -= DT; if (after <= 0 && o.mode === MODE.RIDE && Math.hypot(o.x - rx, o.z - rz) < 3) w.add('cannot ride on after coming back', w.lastHit || '-', e0, `moved ${Math.hypot(o.x - rx, o.z - rz).toFixed(1)} m in 3.5 s`) }
    // a fall's own faults are wanted here only when nothing explains them
    for (let i = w.faults.length - 1; i >= n0; i--) if (w.faults[i].kind.startsWith('fall: ')) { w.faults.splice(i, 1) } else { w.faults[i].note = `${scene} ${seed}: ${w.faults[i].note ?? ''}` }
    if (o.mode !== MODE.RIDE) { was = 1; continue } if (mode !== MODE.RIDE) was = 0
    // up something that should have stopped us: more than 0.7 m of height in 1 m of way, without a deck
    if (w.metres - tm > 1) { if (o.y - ty > 0.7 && o.deck < 0 && o.air < 0.02) { w.add('climbs', `ground ${G.surfaceAt(o.x, o.z)}`, e0, `${scene} ${seed}: ${(o.y - ty).toFixed(2)} m up in ${(w.metres - tm).toFixed(1)} m`) } ty = o.y; tm = w.metres }
    // stays up for 0.3 s with nothing under either wheel. Asking for the ground below would call the edge of a deck, and the first step after a comeback, floating.
    if (k % 12 === 0) { const l = b.P.L / 2, sx = Math.sin(o.heading) * l, cz = -Math.cos(o.heading) * l, bare = (q: number) => o.y - G.at(o.x + sx * q, o.z + cz * q, o.y + 0.3).y > 0.6; if (Math.abs(o.vy) < 0.8 && bare(1) && bare(-1) && bare(0)) { if ((aloft += 12) === 36) w.add('floats', w.lastHit || '-', e0, `${scene} ${seed}: ${(o.y - G.at(o.x, o.z, o.y + 0.3).y).toFixed(2)} m above what is there`) } else aloft = 0 }
    if (k % 24 === 0) {
      if (o.x < BOUNDS.x0 - 3 || o.x > BOUNDS.x1 + 3 || o.z < BOUNDS.z0 - 3 || o.z > BOUNDS.z1 + 3) { if (!gone++) w.add('leaves the world', '-', e0, `${scene} ${seed}: ground ${G.surfaceAt(o.x, o.z)}, ${o.speed.toFixed(0)} m/s`); if (o.x < BOUNDS.x0 - 60 || o.x > BOUNDS.x1 + 60 || o.z < BOUNDS.z0 - 60 || o.z > BOUNDS.z1 + 60) break }
      const q = indoors(o.x, o.z, o.y); if (q) w.add('in a building', `${q.r.use} ${q.r.id}`, e0, `${scene} ${seed}: ${q.r.name ?? ''} floor ${o.y.toFixed(1)}, building ${q.pl.foot.toFixed(1)} to ${q.pl.top.toFixed(1)}`)
      if (scene === 'under' && o.deck >= 0 && W.decks[o.deck] === onDeck && onDeck.level > 0 && o.y > G.base(o.x, o.z) + 1.2 && ++ms > 0) { w.add('onto a deck from below', onDeck.id, e0, `${scene} ${seed}`); onDeck = null }
      if (scene === 'deck' && onDeck && o.y < alongDeck(onDeck, 0).y - 30) onDeck = null
    }
    if (Math.hypot(o.x - ax, o.z - az) > 1.5) { ax = o.x; az = o.z; since = 0; tries = 0 } else if ((since += DT) > 4 && walk <= 0) { since = 0; walk = 2.2; if (++tries >= 4) { w.add('trapped', w.lastHit || '-', e0, `${scene} ${seed}: four times back and round, still there`); break } }
  } void was
}
void tags; void TAG0
console.log(JSON.stringify({ id, trials, scenes: count, km: +(w.metres / 1000).toFixed(1), falls, back, /** came back where no road is near: on the bank of a lake */ shore, nan: b.faults, sec: +((performance.now() - t0) / 1000).toFixed(1), faults: w.faults }))
