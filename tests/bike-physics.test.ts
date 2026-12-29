import test from 'node:test'
import assert from 'node:assert/strict'
import { Bike, IDS, DT, Movers, Solids, clear, deg, ground, hold, run, world } from './bike-lib.ts'
import { Bumps, CAUSE, EV, MODE, type World } from '../src/bike/physics.ts'
import { G, RHO, TARGETS, VEHICLES } from '../src/bike/params.ts'
import { Ground } from '../src/core/ground.ts'
import { RoadGraph } from '../src/core/roads.ts'
import { SURF } from '../src/core/surfaces.ts'
import { Rng } from '../src/core/rng.ts'

const near = (v: number, want: number, tol: number, what: string) => assert.ok(Math.abs(v - want) <= tol, `${what}: ${v.toFixed(2)}, wanted ${want} +- ${tol}`)
const start = (id: 'cycle' | 'scooter' | 'bullet', w: World, kmh = 0, x = 0, z = 0) => { const b = new Bike(id); b.reset(w, x, z, 0, 1e9, kmh / 3.6); clear(b); return b }
const has = (b: Bike, type: number) => b.out.events.slice(0, b.out.eventCount).some(e => e.type === type)
const stop = (b: Bike, w: World) => { const x0 = b.out.x, z0 = b.out.z, v0 = b.out.speed; let n = 0; clear(b); while (b.out.speed > 0.05 && n++ < 3000) { b.input.brake = 1; b.step(DT, w) } const d = Math.hypot(b.out.x - x0, b.out.z - z0); return { d, g: v0 * v0 / 2 / d / G } }

for (const id of IDS) test(`${id}: acceleration, top speed and brakes against road tests`, t => {
  const T = TARGETS[id], w = world(), b = start(id, w), s = run(b, w, id === 'cycle' ? 40 : 80, () => { b.input.throttle = 1; b.input.sprint = 1 }), top = Math.max(...s.map(q => q.v)) * 3.6, at = (kmh: number) => s.find(q => q.v >= kmh / 3.6)?.t ?? 99
  near(top, T.top.value, T.top.tol, 'top speed'); const line = [`top ${top.toFixed(1)}`]
  if (T.t40) { near(at(40), T.t40.value, T.t40.tol, '0-40'); line.push(`0-40 ${at(40).toFixed(2)}`) } if (T.t60) { near(at(60), T.t60.value, T.t60.tol, '0-60'); line.push(`0-60 ${at(60).toFixed(2)}`) } if (T.t100) { near(at(100), T.t100.value, T.t100.tol, '0-100'); line.push(`0-100 ${at(100).toFixed(2)}`) }
  assert.ok(s.every(q => q.mode === 0 && (q.t < 2 || Math.abs(q.roll) < 0.02)), 'upright once it has left the foot it stood on')
  const dry = world(), wet = world({ wet: 1 }), c = start(id, dry, T.from); run(c, dry, 0.5, () => hold(c, T.from / 3.6)); const D = stop(c, dry), e = start(id, wet, T.from); run(e, wet, 0.5, () => hold(e, T.from / 3.6)); const W = stop(e, wet)
  if (T.stop.unit === 'm') near(D.d, T.stop.value, T.stop.tol, 'stopping distance'); else near(D.g, T.stop.value, T.stop.tol, 'mean deceleration'); assert.ok(W.d >= D.d * 0.99 && W.g < 0.62 && W.g > 0.3, 'wet is not shorter'); assert.equal(c.out.mode + e.out.mode, 0)
  t.diagnostic(`${line.join(', ')}, ${T.from}-0 dry ${D.d.toFixed(2)} m (${D.g.toFixed(2)} g), wet ${W.d.toFixed(2)} m (${W.g.toFixed(2)} g)`)
})

// tan(lean) = w^2 rc / g, where rc is the radius of the centre of mass: it runs h sin(lean) inside the wheel track. Leaving that
// out is fine for wide bends and 10 % wrong for a bicycle turning on 3 m.
test('steady bends: radius against theory within 5 %', t => {
  let worst = 0; for (const id of IDS) for (const kmh of id === 'cycle' ? [12, 18, 25, 32] : [15, 30, 45, 60, 80]) for (const st of [-1, -0.5, 0.4, 0.8]) {
    const w = world(), v = kmh / 3.6, b = start(id, w, kmh); b.input.analogue = true; const s = run(b, w, 14, () => { hold(b, v); b.input.steer = st }).slice(-360), avg = (f: (q: typeof s[0]) => number) => s.reduce((a, q) => a + f(q), 0) / s.length
    const u = avg(q => q.v), lean = avg(q => q.roll), w1 = avg(q => q.yaw), r = u / w1 - VEHICLES[id].h * Math.sin(lean), th = G * Math.tan(lean) / (w1 * w1); assert.equal(b.out.mode, 0); assert.equal(Math.sign(lean), Math.sign(st)); worst = Math.max(worst, Math.abs(r / th - 1)); assert.ok(Math.abs(r / th - 1) < 0.05, `${id} ${kmh} km/h steer ${st}: ${r.toFixed(1)} m, theory ${th.toFixed(1)}`)
    const wob = Math.sqrt(avg(q => (q.roll - lean) ** 2)); assert.ok(deg(wob) < 0.6, `${id} ${kmh}: lean wanders ${deg(wob).toFixed(2)} deg`)
  }
  t.diagnostic(`largest difference ${(worst * 100).toFixed(1)} %`)
})

test('countersteer: at speed the bar first turns away from the bend', () => {
  for (const id of IDS) { const w = world(), kmh = id === 'cycle' ? 25 : 60, b = start(id, w, kmh); run(b, w, 1, () => hold(b, kmh / 3.6)); const s = run(b, w, 0.8, () => { hold(b, kmh / 3.6); b.input.steer = 1 }); assert.ok(Math.min(...s.map(q => q.steer)) < -0.003, id); assert.ok(b.out.roll > 0.2, id); assert.ok(b.out.steer > 0, id) }
  const w = world(), b = start('cycle', w, 5); const s = run(b, w, 1, () => { hold(b, 5 / 3.6); b.input.steer = 1 }); assert.ok(Math.min(...s.map(q => q.steer)) > -0.12 && b.out.steer > 0.3, 'at walking pace the bar goes straight to where you want')
})

test('nothing swings: straight running at every speed, and quick settling after a push of the bar', () => {
  for (const id of IDS) for (const kmh of id === 'cycle' ? [16, 24, 32, 40, 48] : [20, 40, 60, 80, 100]) {
    if (id === 'scooter' && kmh > 80) continue
    const w = world(), v = kmh / 3.6, b = start(id, w, kmh), a = run(b, w, 6, () => hold(b, v)).slice(360); assert.ok(Math.max(...a.map(q => Math.abs(deg(q.roll)))) < 0.4, `${id} ${kmh} straight: ${Math.max(...a.map(q => Math.abs(deg(q.roll)))).toFixed(2)}`)
    run(b, w, 0.5, () => { hold(b, v); b.input.steer = 1 }); const s = run(b, w, 3, () => { hold(b, v); b.input.steer = 0 }); const late = s.slice(200); assert.ok(late.every(q => Math.abs(deg(q.roll)) < 1.5), `${id} ${kmh} still moving after 1.7 s`); const under = Math.min(...s.map(q => deg(q.roll))); assert.ok(under > -3, `${id} ${kmh} swings back ${under.toFixed(1)}`)
  }
})

test('6 % hill: speed where power meets slope, wind and rolling', t => {
  const w = world({ ground: ground((_x, z) => -z * 0.06) }), out: string[] = []
  for (const id of IDS) { const b = start(id, w, id === 'cycle' ? 12 : 40); run(b, w, 60, () => { b.input.throttle = 1 }); const v = b.out.speed, P = VEHICLES[id], need = v * (P.mass * G * 0.06 + 0.5 * RHO * P.CdA * v * v + 0.012 * P.crr * P.mass * G); assert.equal(b.out.mode, 0); let p = 0; run(b, w, 6, () => { p += b.out.power / 720 }); assert.ok(Math.abs(p / need - 1) < 0.06, `${id}: ${p.toFixed(0)} W in, ${need.toFixed(0)} W used`); out.push(`${id} ${(v * 3.6).toFixed(1)} km/h`) }
  const c = parseFloat(out[0].split(' ')[1]); assert.ok(c > 12 && c < 17, 'cyclist at 250 W: ' + c); t.diagnostic(out.join(', '))
})

test('coasting never makes energy', () => {
  for (const id of IDS) for (const steer of [0, 1]) { const w = world(), b = start(id, w, 28); run(b, w, 0.5, () => {}); const e0 = b.energy(); let last = e0; for (let k = 0; k < 20; k++) { let m = 0; run(b, w, 1, t => { b.input.steer = steer ? Math.sign(Math.sin((k + t) * 2.2)) : 0; m += b.energy() / 120; assert.ok(b.energy() < e0 + 3) }); assert.ok(m < last + 0.5, `${id}: ${m} after ${last}`); last = m } }
})

// an engine in gear holds the machine back at walking pace, a bicycle runs away
test('hands off on an 8 % slope: rolls down, brakes hold it still', () => {
  const w = world({ ground: ground((_x, z) => z * 0.08) }); for (const id of IDS) { const b = start(id, w, 8); run(b, w, 6, () => {}); assert.ok(id === 'cycle' ? b.out.speed > 4 : b.out.speed > 1.4 && b.out.speed < 4, `${id} rolls down ${b.out.speed}`); run(b, w, 5, () => { b.input.brake = 1 }); const z = b.out.z; run(b, w, 5, () => { b.input.brake = 1 }); assert.ok(Math.abs(b.out.z - z) < 0.02, `${id} creeps ${(b.out.z - z).toFixed(3)}`); assert.equal(b.out.foot !== 0, true) }
})

test('kerb of 17 cm: a jolt at 5, 15 and 30 km/h, a fall only at 95, a hop clears it', t => {
  const w = world({ ground: ground((_x, z) => z < -20 ? 0.17 : 0) }), log: string[] = []
  for (const id of IDS) for (const kmh of [5, 15, 30, 95]) { const b = start(id, w, kmh, 0, -12); let g = 0; const s = run(b, w, kmh === 5 ? 9 : kmh === 15 ? 4 : kmh === 30 ? 2.2 : 1, () => { hold(b, kmh / 3.6); g = Math.max(g, b.out.gVert) }); const fell = s.some(q => q.mode === MODE.CRASH); assert.ok(has(b, EV.KERB), 'kerb is felt'); assert.equal(fell, kmh === 95, `${id} at ${kmh}`); if (!fell) { assert.ok(b.out.z < -21 && Math.abs(b.out.y - 0.17) < 0.03, `${id} at ${kmh} is up: z ${b.out.z.toFixed(1)} y ${b.out.y.toFixed(2)}`); assert.ok(g > 1.5); log.push(`${id} ${kmh}: ${g.toFixed(1)} g`) } }
  const b = start('cycle', w, 28, 0, -8); run(b, w, 3, () => { hold(b, 28 / 3.6); b.input.hop = b.out.z < -17.6 }); assert.equal(b.out.mode, 0); assert.ok(!has(b, EV.CRASH) && b.out.y > 0.1, 'hopped'); t.diagnostic(log.join(', '))
  const down = world({ ground: ground((_x, z) => z < -20 ? 0 : 0.2) }); for (const id of IDS) { const d = start(id, down, 30, 0, -12); run(d, down, 2.5, () => hold(d, 30 / 3.6)); assert.ok(!has(d, EV.CRASH) && Math.abs(d.out.y) < 0.03, id + ' rides off a kerb') }
})

test('a kerb jolts but does not launch', t => {
  // 0.10 to 0.20 m, 1.5 to 6 m/s: every machine gets up or falls at the kerb, none flies high, none falls in landing
  const said: string[] = []
  for (const id of IDS) { let up = 0, air = 0, at = ''; for (const kh of [0.1, 0.15, 0.17, 0.2]) for (let v = 1.5; v <= 6; v += 0.5) for (const slant of [0, 0.6]) {
    const w = world({ ground: ground((x, z) => z < -20 + x * slant ? kh : 0) }), b = start(id, w, v * 3.6, 0, -16); let fell = false
    for (let i = 0; i < 1500 && b.out.z > -26; i++) { hold(b, v); b.step(DT, w); if (b.out.mode) { fell = true; assert.notEqual(b.out.cause, CAUSE.LANDING, `${id} ${kh} m ${v} m/s falls in landing`); break } if (b.out.z < -18.5) { if (b.out.y - kh > up) { up = b.out.y - kh; at = `${kh} m at ${v} m/s` } air = Math.max(air, b.out.air) } }
    if (slant === 0 && !fell) assert.ok(b.out.z < -22, `${id} is stopped by ${kh} m at ${v} m/s: z ${b.out.z.toFixed(1)}`)
  } assert.ok(up < 0.25, `${id} flies ${up.toFixed(2)} m above the kerb (${at})`); assert.ok(air < 0.42, `${id} ${air.toFixed(2)} s in the air`); said.push(`${id} ${up.toFixed(2)} m (${at}), ${air.toFixed(2)} s`) }
  t.diagnostic(said.join('; '))
})

test('speed breakers lift the bike and are gone beside it', () => {
  const B = new Bumps([[0, -20, 0, 6, 3.7, 0.1], [0, -60, 180, 6, 0.5, 0.08], [30, 0, 90, 8, 6, 0.1]]), w = world({ bumps: B }); near(B.at(0, -20), 0.1, 1e-9, 'top'); near(B.at(0, -18.15), 0, 1e-6, 'foot'); near(B.at(2.0, -20), 0.1, 1e-9, 'across'); assert.equal(B.at(3.1, -20), 0); near(B.at(31, 0), 0.1, 1e-9, 'flat top'); assert.equal(B.at(30, 4.1), 0)
  for (const id of IDS) { const b = start(id, w, 30, 0, -10); let hi = 0, g = 0; run(b, w, 8, () => { hold(b, 30 / 3.6); hi = Math.max(hi, b.out.y); g = Math.max(g, b.out.gVert) }); assert.ok(hi > 0.06 && hi < 0.3 && g > 1.3 && !has(b, EV.CRASH), `${id} ${hi} ${g}`) }
})

test('walls: 10 to 120 km/h, every angle, never through; the rider holds on through small and medium hits, only a hard one throws', () => {
  let glance = 0, crash = 0
  for (const id of IDS) for (const kmh of [10, 20, 40, 60, 80, 100, 120]) for (const ang of [4, 8, 15, 30, 45, 60, 75, 90]) for (const side of [-1, 1]) {
    // wall along x = 0 for a rider going north who meets it at `ang`
    const S = new Solids(), a = side * ang * Math.PI / 180, L = 200, d = 6 / Math.max(0.2, Math.sin(ang * Math.PI / 180)); S.addWall(-Math.sin(a) * -L, -d - Math.cos(a) * L * -1, -Math.sin(a) * L, -d - Math.cos(a) * L, -1, 5)
    const w = world({ solids: S }), b = new Bike(id); b.reset(w, 0, 0, 0, 1, kmh / 3.6); clear(b); const n = [Math.cos(a), -Math.sin(a)], dist = (x: number, z: number) => x * n[0] + (z + d) * n[1], s0 = Math.sign(dist(0, 0)); let fell = false, hit = false
    for (let i = 0; i < 480; i++) { hold(b, kmh / 3.6); b.step(DT, w); if (b.out.mode === 1) fell = true; hit ||= has(b, EV.HIT); const back = has(b, EV.RECOVER); if (back) break; assert.ok(dist(b.out.x, b.out.z) * s0 > b.P.rc - 0.02, `${id} ${kmh} km/h ${ang} deg: ${dist(b.out.x, b.out.z).toFixed(3)}`) }
    const into = kmh / 3.6 * Math.sin(ang * Math.PI / 180); if (into < b.P.hitCrash * 0.9) { assert.ok(!fell, `${id} ${kmh} km/h at ${ang} deg should stay on`); glance++ } if (into > b.P.hitCrash * 1.15) { assert.ok(fell && hit, `${id} ${kmh} km/h at ${ang} deg should fall`); crash++ }
  }
  assert.ok(glance > 150 && crash > 50, `${glance} ${crash}`)
})

test('moving boxes: a car from behind, a car across, a slow push', () => {
  const M = new Movers(), w = world({ movers: M }); const go = (vx: number, vz: number, x: number, z: number, h: number, kmh: number, sec = 3) => { const b = start('scooter', w, kmh); let mode = 0; for (let i = 0; i < sec * 120; i++) { M.clear(); M.add(x + vx * i * DT, 0, z + vz * i * DT, h, 2, 0.85, 1.5, vx, vz, 0, 1200, 7); M.flip(); hold(b, kmh / 3.6); b.step(DT, w); mode ||= b.out.mode; if (has(b, EV.RECOVER)) break } return { b, mode } }
  const m = go(0, -14, 0, 9, 0, 10); assert.equal(m.mode, 0, 'shoved from behind at 40 km/h more: stays on'); const a = go(0, -22, 0, 14, 0, 10); assert.equal(a.mode, 1); assert.equal(a.b.out.events.find(e => e.type === EV.HIT)!.a, 7); const c = go(22, 0, -25, -8, Math.PI / 2, 25); assert.ok(c.mode === 1); const s = go(0, -1.5, 0, 4.5, 0, 0, 5); assert.equal(s.mode, 0); assert.ok(s.b.out.z < -0.5, 'is pushed along')
  // boxes move on between two writes of the list
  const f = world({ movers: M, moverAge: 0 }), b = start('bullet', f, 0); M.clear(); M.add(0, 0, 8, 0, 2, 0.85, 1.5, 0, -10, 0, 1200, 3); M.flip(); let hit = false; for (let i = 0; i < 120; i++) { f.moverAge = i * DT; b.step(DT, f); hit ||= has(b, EV.HIT) } assert.ok(hit, 'uses moverAge')
})

test('real Ground: kerb raster, bridge over road, underpass hole, no climbing onto a deck from the side', () => {
  const g = new Ground(); g.setHeights({ x0: -256, z0: -256, nx: 129, nz: 129, step: 4 }, new Int16Array(129 * 129)); const t = new Uint8Array(1024 * 1024).fill(SURF.asphalt); for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++) if (i * 0.25 > 20) t[j * 1024 + i] = i * 0.25 < 20.25 ? SURF.kerb : SURF.footpath; for (const k of ['0_0', '0_-1', '-1_0', '-1_-1']) g.surf.set(k, k[0] === '0' ? t : new Uint8Array(1024 * 1024).fill(SURF.asphalt))
  // solid ramps have no ground under them: the raster says `hole` there, as the bake does
  const west = new Uint8Array(1024 * 1024).fill(SURF.asphalt); for (let j = (256 - 35) * 4; j < (256 - 25) * 4; j++) for (let i = (256 - 120) * 4; i < (256 - 70) * 4; i++) west[j * 1024 + i] = SURF.hole; g.surf.set('-1_-1', west)
  g.setDecks([{ id: 'b', kind: 'flyover', name: '', w: 10, thick: 1, pts: Array.from({ length: 61 }, (_, i) => { const x = i * 4 - 120; return [x, Math.min(6, (120 - Math.abs(x)) / 10), -30] }) }] as any); const w = world({ ground: g }), b = new Bike('scooter')
  b.reset(w, 0, 0, 0, 0, 10); clear(b); let top = 0; run(b, w, 6, () => { hold(b, 10); top = Math.max(top, b.out.y) }); assert.ok(b.out.z < -45 && top < 0.1, 'passes under the bridge')
  b.reset(w, -110, -30, Math.PI / 2, 2, 8); clear(b); let mx = 0; run(b, w, 26, () => { hold(b, 8); mx = Math.max(mx, b.out.y) }); near(mx, 6, 0.15, 'over the bridge'); assert.ok(b.out.x > 60 && !has(b, EV.CRASH))
  b.reset(w, 0, -30, 0, 7, 9); clear(b); let low = 9; run(b, w, 5, () => { hold(b, 9); low = Math.min(low, b.out.y) }); assert.ok(has(b, EV.CRASH) || has(b, EV.LAND), 'falls off the edge'); assert.ok(low > -0.1, 'and lands on the road')
  b.reset(w, -110, -10, 0, 0, 6); clear(b); run(b, w, 5, () => hold(b, 6)); assert.ok(b.out.deck === -1 && b.out.z > -26, 'the side of a ramp is a wall')
  b.reset(w, 10, 60, Math.PI / 2, 0, 4); clear(b); run(b, w, 4, () => hold(b, 4)); near(b.out.y, 0.17, 0.03, 'on the footpath')
})

test('low-speed craft: walk back from a wall, turn round, hold still, no throttle no motion', () => {
  const S = new Solids(); S.addWall(-20, -3, 20, -3, -1, 3); const w = world({ solids: S })
  for (const id of IDS) { const b = start(id, w); run(b, w, 3, () => { b.input.throttle = 0.4 }); assert.ok(b.out.speed < 0.3, 'against the wall'); const z = b.out.z; run(b, w, 0.6, () => { b.input.throttle = 0 }); run(b, w, 4, () => { b.input.brake = 1; b.input.steer = 1 }); assert.ok(Math.hypot(b.out.z - z, b.out.x) > 1.5, `${id} backs off: ${(b.out.z - z).toFixed(2)}`); run(b, w, 14, () => { b.input.brake = 0; hold(b, 1.8); b.input.steer = -1 }); assert.equal(b.out.mode, 0) }
  const f = world(), b = start('cycle', f); run(b, f, 1, () => {}); const x = b.out.x, z = b.out.z; run(b, f, 10, () => {}); assert.ok(Math.hypot(b.out.x - x, b.out.z - z) < 0.002 && b.out.foot === -1 && Math.abs(b.out.roll) < 0.2)
})

test('settings: steering and brakes answer to their sliders, at the top nobody falls', t => {
  const lean = (id: 'cycle' | 'scooter' | 'bullet', agile: number, analogue: boolean) => { const w = world(), b = start(id, w, 40); run(b, w, 0.4, () => hold(b, 40 / 3.6)); b.input.agile = agile; b.input.analogue = analogue; let n = 0; while (Math.abs(b.out.roll) < 0.3 && n++ < 360) { hold(b, 40 / 3.6); b.input.steer = analogue ? 0.9 : 1; b.step(DT, w) } return n * DT }
  const halt = (id: 'cycle' | 'scooter' | 'bullet', bite: number) => { const w = world(), b = start(id, w, 40); b.input.bite = bite; const D = stop(b, w); return D.d }, said: string[] = []
  for (const id of IDS) { const q = [0.5, 1, 2].map(k => lean(id, k, false)), p = [0.5, 1, 2].map(k => halt(id, k)); assert.ok(q[0] > q[1] * 1.15 && q[1] > q[2] * 1.05 && q[1] < 0.42, `${id} leans ${q}`); assert.ok(p[0] > p[1] * 1.15 && p[1] >= p[2], `${id} stops ${p}`); assert.ok(lean(id, 1, true) < 0.45, `${id} by stick`); said.push(`${id}: 17 deg of lean in ${q.map(v => v.toFixed(2)).join(' / ')} s, 40-0 in ${p.map(v => v.toFixed(1)).join(' / ')} m`) }
  let falls = 0; for (const id of IDS) for (let seed = 0; seed < 4; seed++) { const g = new Rng(seed + 90), w = world(), b = start(id, w, 20); b.input.agile = b.input.bite = 2; let next = 0, m = 0; for (let k = 0; k < 45 * 120; k++) { if (k >= next) { next = k + Math.floor(5 + g.next() * 150); b.input.throttle = g.next() < 0.7 ? 1 : 0; b.input.brake = g.next() < 0.25 ? 1 : 0; b.input.steer = Math.sign(g.next() - 0.5) * (g.next() < 0.7 ? 1 : 0) } b.step(DT, w); if (b.out.mode === 1 && m === 0) falls++; m = b.out.mode; b.clearEvents() } }
  assert.ok(falls <= 1, `${falls} falls in 9 minutes with everything at the top`); t.diagnostic(said.join('; '))
})

test('backwards at a brisk walk', () => {
  for (const id of IDS) { const w = world(), b = start(id, w); run(b, w, 1, () => {}); run(b, w, 2, () => { b.input.brake = 1 }); near(-b.out.speed * 3.6, 6.8, 0.4, id); const z = b.out.z; run(b, w, 1.2, () => { b.input.brake = 0 }); run(b, w, 1.5, () => { b.input.throttle = 0.6 }); assert.ok(b.out.speed > 0.5 && b.out.z - z < 2.5, `${id} goes forward again`); assert.equal(b.out.mode, 0) }
})

test('mashing keys on asphalt never throws the rider; without help it does', () => {
  let falls = 0, raw = 0; for (const id of IDS) for (const wet of [0, 1]) for (const assist of [1, 0]) for (let seed = 0; seed < 4; seed++) {
    const g = new Rng(seed * 31 + 7 + wet * 100), w = world({ wet }), b = start(id, w, 20); let next = 0, m = 0
    for (let k = 0; k < 45 * 120; k++) { if (k >= next) { next = k + Math.floor(5 + g.next() * 150); const I = b.input; I.assist = assist; I.throttle = g.next() < 0.7 ? 1 : 0; I.sprint = g.next() < 0.4 ? 1 : 0; I.brake = g.next() < 0.25 ? 1 : 0; I.steer = Math.sign(g.next() - 0.5) * (g.next() < 0.7 ? 1 : 0) } b.step(DT, w); if (b.out.mode === 1 && m === 0) { if (assist) falls++; else raw++ } m = b.out.mode; b.clearEvents() }
  }
  assert.ok(falls <= 1, `${falls} falls in 18 minutes of mashing`); assert.ok(raw > 5, 'without help the limits are real: ' + raw)
})

test('raw levers: rear brake locks and skids, front brake alone lifts the back of the bicycle', () => {
  const w = world(), b = start('cycle', w, 25); run(b, w, 0.8, () => { b.input.brakeR = 1 }); assert.ok(has(b, EV.SKID) && b.out.skidR > 0.1, 'skids'); const c = start('cycle', w, 30); c.input.assist = 0; let up = 0; run(c, w, 1.2, () => { c.input.brakeF = 1; up = Math.min(up, c.out.pitch) }); assert.ok(up < -0.3, 'stoppie ' + up); assert.equal(c.out.cause, CAUSE.FLIP)
})

test('falling ends with the bike back on the nearest road, on the left', () => {
  const R = new RoadGraph(); R.load({ nodes: [[-100, 0, 40, 0], [100, 0, 40, 0]], edges: [{ a: 0, b: 1, pts: [[-100, 0, 40], [0, 0, 40], [100, 0, 40]], w: 8, lanes: 2, oneway: false, cls: 'secondary', name: '', layer: 0, bridge: false, tunnel: false, kmh: 40, surf: 1 }] })
  const S = new Solids(); S.addWall(20, -50, 20, 60, -1, 5); const w = world({ solids: S, roads: R }), b = new Bike('bullet'); b.reset(w, 0, 20, Math.PI / 2, 1, 16); clear(b); let away = 0; run(b, w, 7, () => { if (b.out.mode) away = Math.max(away, Math.hypot(b.out.riderX - b.out.x, b.out.riderZ - b.out.z)) })
  assert.ok(has(b, EV.CRASH) && has(b, EV.RECOVER)); assert.equal(b.out.mode, 0); near(b.out.z, 38, 0.3, 'left side going east'); near(deg(b.out.heading), 90, 3, 'heading'); assert.ok(away > 0.3, 'rider was thrown')
})

test('a fallen bike and its rider slide to a stop, downhill as on the flat', t => {
  // sliding distance v^2 / (2 g (mu - slope)); the private fall() is called to have the same speed every time
  const said: string[] = [], v = 34 / 3.6
  for (const id of IDS) for (const slope of [-0.04, 0, 0.04, 0.14]) for (const dir of [0, 2.1]) {
    const w = world({ ground: ground((x, z) => -(Math.sin(dir) * x - Math.cos(dir) * z) * slope) }), b = new Bike(id); b.reset(w, 0, 0, dir, 1e9, v); clear(b); b.step(DT, w); (b as any).fall(CAUSE.LOWSIDE, 3); const x = b.out.x, z = b.out.z, rx = b.out.riderX || x, rz = b.out.riderZ || z; let d = 0, r = 0, n = 0, gap = 0
    while (n++ < 700) { b.step(DT, w); if (b.out.mode !== MODE.CRASH) break; d = Math.hypot(b.out.x - x, b.out.z - z); r = Math.hypot(b.out.riderX - rx, b.out.riderZ - rz); gap = Math.max(gap, Math.abs(b.out.y - w.ground.at(b.out.x, b.out.z).y)) }
    const want = v * v / 2 / G / (0.526 - slope); assert.ok(Math.abs(d / want - 1) < 0.15, `${id} slope ${slope}: slides ${d.toFixed(1)} m, wanted ${want.toFixed(1)}`); assert.ok(r > 3 && r < want * 1.15, `rider ${r.toFixed(1)} m, bike ${want.toFixed(1)}`); assert.ok(n < 600, 'comes to rest by itself'); if (dir === 0 && id === 'bullet') said.push(`${(slope * 100).toFixed(0)} %: bike ${d.toFixed(1)} m, rider ${r.toFixed(1)} m`)
  }
  t.diagnostic(said.join(', '))
})

test('back on the bike only where there is a way on', () => {
  // the road runs through a pocket: walls on both sides and a block 3 m ahead, for 20 m; further along it is open
  const R = new RoadGraph(); R.load({ nodes: [[-100, 0, 0, 0], [100, 0, 0, 0]], edges: [{ a: 0, b: 1, pts: [[-100, 0, 0], [0, 0, 0], [100, 0, 0]], w: 8, lanes: 2, oneway: false, cls: 'secondary', name: '', layer: 0, bridge: false, tunnel: false, kmh: 40, surf: 1 }] })
  const S = new Solids(); S.addWall(-5, -5, 15, -5, -1, 3); S.addWall(-5, 5, 15, 5, -1, 3); S.addWall(3, -5, 3, 5, -1, 3); S.addWall(-5, -5, -5, 5, -1, 3); S.addWall(15, -5, 15, 5, -1, 3); const w = world({ solids: S, roads: R })
  for (const id of IDS) { const b = new Bike(id); b.reset(w, 0, 8, Math.PI / 2, 1, 0); clear(b); b.step(DT, w); b.recover(); const x = b.out.x; assert.ok(x < -6 || x > 15.5, `${id} is put into the pocket at ${x.toFixed(1)}`); run(b, w, 3.6, () => { b.input.throttle = Math.abs(b.out.x - x) < 4 ? 1 : 0; b.input.brake = Math.abs(b.out.x - x) > 6 ? 0.5 : 0 }); assert.ok(Math.abs(b.out.x - x) > 5 && b.out.mode === 0, `${id} can ride on: ${(b.out.x - x).toFixed(1)} m`) }
})

test('out of a lake edge, and off the top of a wall', () => {
  // water from z = -2 on, 14 % bank down to it
  const w = world({ ground: { lakeY: 0.1, at(x: number, z: number) { return { y: Math.max(-0.35, (z + 2) * 0.14), nx: 0, ny: 1, nz: z > -4.5 ? -0.14 : 0, surface: z < -2 ? SURF.water : SURF.grass, deck: -1 } } } as any })
  for (const id of IDS) for (const h of [Math.PI, Math.PI / 2 + 0.6]) { const b = new Bike(id); b.reset(w, 0, -3.4, h, 1, 0); clear(b); run(b, w, 14, () => { b.input.throttle = 1; b.input.steer = b.out.heading < 3 && b.out.heading > 0 ? 0.6 : 0 }); assert.ok(b.out.z > -1, `${id} heading ${h.toFixed(1)} stays in the lake at z ${b.out.z.toFixed(1)}`) }
  // one wall; a rail with two faces 0.2 m apart, in pieces of 2 m, whose pushes would cancel out
  const S = new Solids(), D = new Solids(); S.addWall(0, -40, 0, 40, -1, 1); for (let z = -40; z < 40; z += 2) { D.addWall(-0.1, z, -0.1, z + 2, -1, 1); D.addWall(0.1, z + 2, 0.1, z, -1, 1) }
  for (const [so, half] of [[S, 0], [D, 0.1]] as const) { const v = world({ solids: so }); for (const id of IDS) for (const hd of [0, 1.2]) for (const dx of [-0.1, 0.05, 0.25]) for (const side of [0, 1]) {
    const b: any = new Bike(id), name = `${id} ${half} ${hd} ${dx} ${side}`; b.reset(v, dx + 3, 0, hd, 1, 0); clear(b); b.x = dx; b.ys = b.F.y = b.R.y = 1.3; b.vx = side; let px = b.x, pz = b.z, jump = 0, stay = 0
    for (let i = 0; i < 360; i++) { b.step(DT, v); if (has(b, EV.RECOVER)) break; jump = Math.max(jump, Math.hypot(b.x - px, b.z - pz) - Math.hypot(b.vx, b.vz) * DT); px = b.x; pz = b.z; stay = b.depth(b.x, b.z, b.hd) > 0.013 ? stay + DT : 0; assert.ok(stay < 0.7, `${name} stays in the wall`) }
    assert.ok(jump < 0.08, `${name} jumps ${jump.toFixed(2)} m`)
  } }
})

test('same inputs, same ride, to the last bit; reset forgets the past', () => {
  for (const id of IDS) { const S = new Solids(); S.addWall(-30, -60, 30, -70, -1, 5); const w = world({ solids: S, ground: ground((x, z) => 0.2 * Math.sin(x * 0.2) + (z < -25 ? 0.15 : 0)) }), ride = (b: Bike) => { const g = new Rng(5); b.reset(w, 0, 0, 0, 1, 8); clear(b); for (let i = 0; i < 1800; i++) { if (i % 37 === 0) { b.input.steer = g.next() * 2 - 1; b.input.throttle = g.next(); b.input.brake = g.next() < 0.2 ? 1 : 0; b.input.hop = g.next() < 0.1 } b.step(DT, w) } return b.state() }
    const b = new Bike(id), one = ride(b); assert.deepEqual(ride(b), one); assert.deepEqual(ride(new Bike(id)), one) }
})

test('pose() glides between steps, wheels included', () => {
  const w = world(), b = start('bullet', w, 90), p: any = {}; run(b, w, 1, () => hold(b, 25)); let last = NaN, spin = NaN; for (let i = 0; i < 60; i++) { b.input.throttle = 0.5; b.step(DT, w); for (const a of [0, 0.5]) { b.pose(a, p); if (!Number.isNaN(last)) { near(last - p.z, 25 * DT / 2, 0.02, 'distance'); near(p.spinF - spin, 25 * DT / 2 / b.P.Rf, 0.05, 'spin') } last = p.z; spin = p.spinF; near(p.qx ** 2 + p.qy ** 2 + p.qz ** 2 + p.qw ** 2, 1, 1e-9, 'unit') } }
})
