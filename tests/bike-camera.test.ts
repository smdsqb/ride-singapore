import test from 'node:test'
import assert from 'node:assert/strict'
import { Bike, DT, IDS, Solids, clear, deg, ground, hold, world } from './bike-lib.ts'
import { CameraModel } from '../src/bike/camera-model.ts'
import { Rng } from '../src/core/rng.ts'

const pose = () => ({ x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0, steer: 0, spinF: 0, spinR: 0, suspF: 0, suspR: 0, wheelFy: 0, wheelRy: 0, crank: 0, bob: 0, qx: 0, qy: 0, qz: 0, qw: 1 })
/** do two flat segments cross? written apart from Solids, so that the test does not trust the code it checks */
const cross = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number, dx: number, dz: number) => { const o = (px: number, pz: number, qx: number, qz: number, rx: number, rz: number) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(ax, az, bx, bz, cx, cz) * o(ax, az, bx, bz, dx, dz) < 0 && o(cx, cz, dx, dz, ax, az) * o(cx, cz, dx, dz, bx, bz) < 0 }

test('no wall between bike and camera, in narrow lanes, turning, looking round, falling', t => {
  let frames = 0, near = 9, cut = 0, where = ''
  for (let seed = 0; seed < 40; seed++) {
    const g = new Rng(seed + 1), S = new Solids(), W: number[][] = []; const wall = (a: number, b: number, c: number, d: number, h: number) => { S.addWall(a, b, c, d, -1, h); W.push([a, b, c, d, h]) }
    for (let k = 0; k < 14; k++) { const x = g.next() * 60 - 30, z = g.next() * 60 - 50, w = 2 + g.next() * 14, d = 2 + g.next() * 14, h = g.next() < 0.3 ? 1 + g.next() * 1.5 : 6; wall(x, z, x + w, z, h); wall(x + w, z, x + w, z + d, h); wall(x + w, z + d, x, z + d, h); wall(x, z + d, x, z, h) }
    const w = world({ solids: S }), b = new Bike(IDS[seed % 3]), c = new CameraModel(), p = pose(); c.mode = seed % 4 === 3 ? 'ride' : 'chase'; b.reset(w, 0, 0, g.next() * 6.28, 1, 4); clear(b)
    for (let i = 0; i < 1800; i++) {
      if (i % 60 === 0) { b.input.steer = Math.round(g.next() * 2 - 1); b.input.throttle = g.next() < 0.8 ? 1 : 0; c.back = g.next() < 0.1 } if (g.next() < 0.02) c.look(g.next() * 2 - 1, g.next() - 0.5)
      b.step(DT, w); if (i % 2) continue; b.pose(1, p); const o = c.update(1 / 60, p, b.out, w); frames++; assert.ok(Number.isFinite(o.x + o.y + o.z + o.qw + o.fov))
      if (b.out.mode || i < 2) continue; for (const q of W) { if (o.y > q[4]) continue; const hit = cross(p.x, p.z, o.x, o.z, q[0], q[1], q[2], q[3]); if (hit) { cut++; assert.fail(`seed ${seed} frame ${i} ${c.mode} blend ${o.blend.toFixed(2)}: wall between, camera ${o.x.toFixed(2)},${o.y.toFixed(2)},${o.z.toFixed(2)} bike ${p.x.toFixed(2)},${p.z.toFixed(2)} wall ${q.map(v => v.toFixed(2))}`) } const ex = q[2] - q[0], ez = q[3] - q[1], k = Math.max(0, Math.min(1, ((o.x - q[0]) * ex + (o.z - q[1]) * ez) / (ex * ex + ez * ez))); const dn = Math.hypot(o.x - q[0] - ex * k, o.z - q[1] - ez * k); if (dn < near) { near = dn; where = `seed ${seed} frame ${i} ${c.mode} blend ${o.blend.toFixed(2)} arm ${Math.hypot(o.x - p.x, o.z - p.z).toFixed(2)} back ${c.back} bike ${Math.hypot(p.x - q[0] - ex * Math.max(0, Math.min(1, ((p.x - q[0]) * ex + (p.z - q[1]) * ez) / (ex * ex + ez * ez))), p.z - q[1] - ez * Math.max(0, Math.min(1, ((p.x - q[0]) * ex + (p.z - q[1]) * ez) / (ex * ex + ez * ez)))).toFixed(2)} m from it` } }
    }
  }
  assert.ok(near > 0.17, `camera ${near.toFixed(3)} m from a wall: the near plane would cut it: ${where}`); t.diagnostic(`${frames} frames, nearest wall ${near.toFixed(2)} m`)
})

test('a kerb is a nudge, not a jump cut', t => {
  const w = world({ ground: ground((_x, z) => z < -20 ? 0.17 : 0) }), said: string[] = []
  for (const mode of ['ride', 'chase'] as const) for (const id of IDS) { const b = new Bike(id), c = new CameraModel(), p = pose(); c.mode = mode; c.shake = 0; b.reset(w, 0, -12, 0, 1e9, 4.2); clear(b); let last = NaN, lv = NaN, v = 0, a = 0; for (let i = 0; i < 480; i++) { hold(b, 4.2); b.step(DT, w); if (i % 2) continue; b.pose(1, p); const o = c.update(1 / 60, p, b.out, w); if (i > 60) { const nv = (o.y - last) * 60; v = Math.max(v, Math.abs(nv)); if (!Number.isNaN(lv)) a = Math.max(a, Math.abs(nv - lv) * 60); lv = nv } last = o.y } said.push(`${mode} ${id} ${v.toFixed(2)} m/s ${(a / 9.81).toFixed(1)} g`); assert.ok(v < (mode === 'ride' ? 1.3 : 0.9), said.at(-1)) }
  t.diagnostic(said.join(', '))
})

test('view: horizon tilts less than the bike, lens opens with speed, looking round comes back, teleport snaps', () => {
  const w = world(), b = new Bike('bullet'), c = new CameraModel(), p = pose(); const go = (sec: number, v: number) => { for (let i = 0; i < sec * 60; i++) { hold(b, v); b.step(DT, w); b.step(DT, w); b.pose(1, p); c.update(1 / 60, p, b.out, w) } }
  b.reset(w, 0, 0, 0, 1e9, 3); clear(b); go(3, 3); const slow = c.out.fov; b.reset(w, 0, 0, 0, 1e9, 28); go(4, 28); const fast = c.out.fov; assert.ok(fast > slow + 8 && fast < 90, `${slow} ${fast}`)
  b.reset(w, 0, 0, 0, 1e9, 12); b.input.steer = 1; go(3, 12); assert.ok(b.out.roll > 0.4 && c.out.roll > 0.1 && c.out.roll < b.out.roll * 0.6, `${deg(b.out.roll)} ${deg(c.out.roll)}`); b.input.steer = 0; go(3, 12)
  c.look(1.2, 0); go(0.1, 12); assert.ok(Math.abs(c.out.heading - p.heading) > 1); go(4, 12); assert.ok(Math.abs(c.out.heading - p.heading) < 0.05)
  c.mode = 'chase'; go(3, 12); const d = Math.hypot(c.out.x - p.x, c.out.z - p.z); assert.ok(d > 2.5 && d < 6, 'arm ' + d); b.reset(w, 500, 500, 2, 1e9, 0); go(1 / 60, 0); assert.ok(Math.hypot(c.out.x - 500, c.out.z - 500) < 7, 'snaps')
})

test('same view at 30 and 120 frames a second', () => {
  const ride = (every: number, mode: 'ride' | 'chase') => { const w = world(), b = new Bike('scooter'), c = new CameraModel(), p = pose(); c.mode = mode; c.shake = 0; b.reset(w, 0, 0, 0, 1e9, 10); clear(b); for (let i = 1; i <= 600; i++) { hold(b, 10); b.input.steer = i > 200 && i < 400 ? 1 : 0; b.step(DT, w); if (i % every === 0) { b.pose(1, p); c.update(every * DT, p, b.out, w) } if (i === 360) break } return { ...c.out } }
  for (const m of ['ride', 'chase'] as const) { const a = ride(1, m), b = ride(4, m); assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.25 && Math.abs(a.fov - b.fov) < 1, `${m}: ${Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)}`) }
})

test('cost per frame', t => {
  const S = new Solids(); for (let i = 0; i < 40; i++) { S.addWall(-3, -i * 20, -3, -i * 20 - 20, -1, 5); S.addWall(4, -i * 20, 4, -i * 20 - 20, -1, 5) } const w = world({ solids: S }), b = new Bike('scooter'), c = new CameraModel(), p = pose(); c.mode = 'chase'; b.reset(w, 0, 0, 0, 1, 8); b.step(DT, w); b.pose(1, p); const go = () => { const t0 = performance.now(); for (let i = 0; i < 20000; i++) { p.x = Math.sin(i * 0.01); p.z = -i * 0.03; c.update(1 / 60, p, b.out, w) } return (performance.now() - t0) / 20000 }; go(); const ms = Math.min(go(), go()); assert.ok(ms < 0.05, `${ms} ms`); t.diagnostic(`${(ms * 1000).toFixed(1)} us`)
})
