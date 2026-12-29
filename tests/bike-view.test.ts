// Cameras, thrown rider and his bones, without a browser. The physics has its own tests.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Bike, DT, IDS, Movers, Solids, clear, ground, world } from './bike-lib.ts'
import { CameraRig, VIEWS, type ViewMode } from '../src/bike/camera.ts'
import { Ragdoll } from '../src/bike/ragdoll.ts'
import { GetUp } from '../src/bike/getup.ts'
import { quat } from '../src/bike/physics.ts'
import { B, Rig } from '../src/bike/rig.ts'
import { Rng } from '../src/core/rng.ts'

const pose = () => ({ x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0, steer: 0, spinF: 0, spinR: 0, suspF: 0, suspR: 0, wheelFy: 0, wheelRy: 0, crank: 0, bob: 0, qx: 0, qy: 0, qz: 0, qw: 1 })
const EYE = { x: 0, y: 1.55, z: .1 }, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
/** the ride: off, a left, a right, brake to a halt */ const drive = (b: Bike, t: number) => { const I = b.input; I.throttle = t < 7 ? 1 : 0; I.brake = t > 9 ? .8 : 0; I.steer = t > 3 && t < 3.8 ? -1 : t > 5 && t < 5.9 ? 1 : 0 }
/** camera path at n frames a second, sampled at every full tenth of a second */
function film(id: 'cycle' | 'scooter' | 'bullet', mode: ViewMode, n: number) {
  const w = world(), b = new Bike(id), c = new CameraRig(), p = pose(); c.mode = mode; c.machine = id; b.reset(w, 0, 0, 0, 1, 0); clear(b); b.pose(1, p); c.snap(); c.update(0, p, b.out, w, EYE); const path: number[][] = [], raw: number[][] = []; let acc = 0, step = 0
  for (let f = 1; f <= 12 * n; f++) { acc += 1 / n; while (acc >= DT - 1e-9) { drive(b, step * DT); b.step(DT, w); step++; acc -= DT } b.pose(Math.max(0, acc / DT), p); const o = c.update(1 / n, p, b.out, w, EYE), q = [o.x, o.y, o.z, o.heading, o.pitch, o.roll, o.fov, p.x, p.y, p.z]; raw.push(q); if (f % (n / 10) === 0) path.push(q) }
  return { path, raw }
}
test('60 and 120 frames a second give the same picture, and no frame jumps', t => {
  const say: string[] = []
  for (const id of IDS) for (const m of ['chase', 'close', 'ride'] as ViewMode[]) {
    const a = film(id, m, 60), b = film(id, m, 120); let far = 0, turn = 0; a.path.forEach((q, i) => { const r = b.path[i]; far = Math.max(far, Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2])); turn = Math.max(turn, Math.abs(wrap(q[3] - r[3])), Math.abs(q[4] - r[4]), Math.abs(q[5] - r[5])) })
    // jerk against the bike: change of the camera's place relative to the bike from frame to frame
    let hop = 0, spin = 0; for (let i = 2; i < b.raw.length; i++) { const d = (k: number) => [0, 1, 2].map(j => (b.raw[i - k][j] - b.raw[i - k][j + 7])), x = d(0), y = d(1), z = d(2); hop = Math.max(hop, Math.hypot(...x.map((v, j) => v - 2 * y[j] + z[j]))); spin = Math.max(spin, Math.abs(wrap(b.raw[i][3] - b.raw[i - 1][3]) - wrap(b.raw[i - 1][3] - b.raw[i - 2][3]))) }
    say.push(`${id} ${m}: ${(far * 1000).toFixed(0)} mm, ${(turn * 57.3).toFixed(2)} deg; hop ${(hop * 1000).toFixed(1)} mm, ${(spin * 57.3).toFixed(3)} deg`); assert.ok(far < .12, `${id} ${m} differs by ${far} m`); assert.ok(turn < .02, `${id} ${m} differs by ${turn} rad`); assert.ok(hop < .02, `${id} ${m} hops ${hop} m in one frame`); assert.ok(spin < .01, `${id} ${m} jerks ${spin} rad in one frame`)
  }
  t.diagnostic(say.join('\n'))
})
/** views changed with C, R in every view, falls at a wall: all of it on ground at height h */
function tour(id: 'cycle' | 'scooter' | 'bullet', h: number, Cam: typeof CameraRig = CameraRig) {
  const S = new Solids(); S.addWall(-40, -9, 40, -9, h - 5, h + 12); const w = world({ ground: ground(() => h), solids: S }), b = new Bike(id), c = new Cam(), p = pose(), raw: number[][] = []; let fell = 0; c.machine = id; b.reset(w, 0, 0, .6, 1, 0); clear(b); b.pose(1, p); c.snap()
  for (let i = 0; i < 60 * 14; i++) {
    if (i % 60 === 40) c.mode = VIEWS[(VIEWS.indexOf(c.mode) + 1) % 4]; if (i % 210 === 209) { b.reset(w, 0, 0, .6, 1, i % 420 === 209 ? 19 : 0); clear(b); c.snap() } /* every other time fast enough to be thrown */
    b.input.throttle = 1; b.step(DT, w); b.step(DT, w); b.pose(1, p); const o = c.update(1 / 60, p, b.out, w, EYE); raw.push([o.x, o.y - h, o.z, o.heading, o.pitch, o.roll, o.fov]); if (b.out.riderOff) fell++
  }
  return { raw, fell }
}
test('the picture does not depend on how high the ground lies, and nobody stares into the sky', async t => {
  const Cam: typeof CameraRig = process.env.CAMERA ? (await import(process.env.CAMERA)).CameraRig : CameraRig // an older camera, to see the test fail
  let far = 0, turn = 0, up = -9, low = 9, fell = 0; for (const id of IDS) { const a = tour(id, 0, Cam), b = tour(id, 27.2, Cam); fell += b.fell; a.raw.forEach((q, i) => { const r = b.raw[i]; far = Math.max(far, Math.hypot(q[0] - r[0], q[1] - r[1], q[2] - r[2])); turn = Math.max(turn, Math.abs(wrap(q[3] - r[3])), Math.abs(q[4] - r[4])); up = Math.max(up, r[4]); low = Math.min(low, r[1]) }) }
  t.diagnostic(`differs by ${(far * 1000).toFixed(1)} mm and ${(turn * 57.3).toFixed(3)} deg; looks up at most ${(up * 57.3).toFixed(1)} deg, lowest camera ${low.toFixed(2)} m; ${fell} frames with the rider off`); assert.ok(fell > 60, 'the tour must contain falls'); assert.ok(far < .005); assert.ok(turn < .002); assert.ok(up < .35)
})
test('never through a wall, into a car or under the ground', t => {
  const cross = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number, dx: number, dz: number) => { const o = (px: number, pz: number, qx: number, qz: number, rx: number, rz: number) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return o(ax, az, bx, bz, cx, cz) * o(ax, az, bx, bz, dx, dz) < 0 && o(cx, cz, dx, dz, ax, az) * o(cx, cz, dx, dz, bx, bz) < 0 }
  let frames = 0, hid = 0; const say: string[] = []
  for (let seed = 0; seed < 30; seed++) {
    const g = new Rng(seed + 11), S = new Solids(), W: number[][] = [], wall = (a: number, b: number, c: number, d: number) => { S.addWall(a, b, c, d, -5, 12); W.push([a, b, c, d]) }
    for (let k = 0; k < 14; k++) { const x = g.next() * 60 - 30, z = g.next() * 60 - 50, u = 2 + g.next() * 14, d = 2 + g.next() * 14; if (x < 2 && x + u > -2 && z < 3 && z + d > -3) continue; wall(x, z, x + u, z); wall(x + u, z, x + u, z + d); wall(x + u, z + d, x, z + d); wall(x, z + d, x, z) }
    const M = new Movers(); for (let i = 0; i < 6; i++) M.add(g.next() * 40 - 20, 0, -8 - g.next() * 50, g.next() * 6, 2.1, .85, 1.5, 0, 0, 0, 1200, i + 1); M.flip?.()
    const w = world({ solids: S, movers: M }), id = IDS[seed % 3], b = new Bike(id), c = new CameraRig(), p = pose(), mode = VIEWS[seed % 4]; c.mode = mode; c.machine = id; b.reset(w, 0, 0, g.next() * 6.28, 1, 4); clear(b); b.pose(1, p); c.snap()
    for (let i = 0; i < 1800; i++) {
      if (i % 60 === 0) { b.input.steer = Math.round(g.next() * 2 - 1); b.input.throttle = g.next() < .8 ? 1 : 0; c.back = g.next() < .1 } b.step(DT, w); if (i % 2) continue; b.pose(1, p); const o = c.update(1 / 60, p, b.out, w, EYE); frames++; assert.ok(Number.isFinite(o.x + o.y + o.z + o.qw + o.fov)); if (i < 4) continue
      assert.ok(o.y > w.ground.at(o.x, o.z, o.y).y + .1, `seed ${seed} frame ${i}: ${mode} camera at height ${o.y}`); if (b.out.mode || mode === 'cine') continue
      for (const q of W) if (cross(p.x, p.z, o.x, o.z, q[0], q[1], q[2], q[3])) { hid++; if (say.length < 40) say.push(`seed ${seed} frame ${i} ${mode}: arm ${o.arm.toFixed(2)} wall ${q.map(v => v.toFixed(2))} bike ${p.x.toFixed(2)},${p.z.toFixed(2)} cam ${o.x.toFixed(2)},${o.z.toFixed(2)}`) }
      for (let k = 0; k < M.n; k++) { const d = M.d, e = k * M.stride, dx = o.x - d[e], dz = o.z - d[e + 2], s = Math.sin(d[e + 3]), k2 = Math.cos(d[e + 3]); assert.ok(!(Math.abs(dx * s - dz * k2) < d[e + 4] && Math.abs(dx * k2 + dz * s) < d[e + 5] && o.y < d[e + 1] + d[e + 6]), `seed ${seed} frame ${i}: ${mode} camera inside a car`) }
    }
  }
  t.diagnostic(`${frames} frames, ${hid} with a wall in between\n` + say.join('\n')); assert.ok(frames > 20000); assert.ok(hid < 3, 'the tip of a corner may pass in one picture, not more')
})
test('a thrown rider keeps his bones, stays above ground and comes to rest', t => {
  const rig = new Rig(), say: string[] = []
  for (const [vx, vz, roll] of [[0, -5, 0], [8, -8, .9], [0, -22, -1.2]]) {
    const w = world(), d = new Ragdoll(rig), M = [Math.cos(roll), Math.sin(roll), 0, 0, -Math.sin(roll), Math.cos(roll), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; for (let i = 0; i < 32 * 3; i++) rig.P[i] = rig.R[i]; const g = w.ground; let tx = 0, tz = 0, ux = vx, uz = vz; d.start(rig, M, vx, 0, vz, DT)
    let stretch = 0, low = 9; for (let i = 0; i < 480; i++) { const v = Math.hypot(ux, uz), k = Math.max(0, v - .68 * 9.81 * DT) / (v || 1); ux *= k; uz *= k; tx += ux * DT; tz += uz * DT; d.step(DT, tx, .24, tz, g); if (i > 30) { const L = Math.hypot(d.p[27] - d.p[33], d.p[28] - d.p[34], d.p[29] - d.p[35]), R = Math.hypot(rig.R[B.thigh * 3] - rig.R[B.shin * 3], rig.R[B.thigh * 3 + 1] - rig.R[B.shin * 3 + 1], rig.R[B.thigh * 3 + 2] - rig.R[B.shin * 3 + 2]); stretch = Math.max(stretch, Math.abs(L / R - 1)) } for (let j = 0; j < 15; j++) low = Math.min(low, d.p[j * 3 + 1]); assert.ok(d.p.every(Number.isFinite)) }
    say.push(`thigh stretches ${(stretch * 100).toFixed(1)} %, lowest joint ${low.toFixed(3)} m, still moving ${d.still.toFixed(2)} m/s`); t.diagnostic(say.at(-1)!); assert.ok(stretch < .12); assert.ok(low > .0); assert.ok(d.still < .25)
  }
  t.diagnostic(say.join('\n'))
})
test('he gets up where he lies: no joint jumps, nobody sinks into the road, on either side of the machine', t => {
  const say: string[] = []; let worst = 0, where = ''
  for (const side of [1, -1]) for (const [px, pz, spin] of [[1.3, .2, .4], [-1.2, -.4, 2.6], [3.5, -4, -1.2], [.4, 1.9, 1.5]]) for (const flat of [1, -1]) {
    // a body at rest on its stomach (1) or its back (-1), hips at px, pz from the machine
    const rig = new Rig(), up = new GetUp(), g = ground(() => 27.2), M = pose(), stand = { ...pose(), y: 27.2, heading: .9, roll: -.065 }, lie = { x: 5, y: 27.2, z: -3, heading: .5, pitch: 0, roll: side * 1.36 }; stand.x = lie.x; stand.z = lie.z
    rig.trunk(0, 0, 0, 0, spin, 0, 0, spin, 0); rig.head(0, spin, 0); for (const s of [0, 1]) { rig.leg(s, s ? .13 : -.13, -.9, -.1, 0, 0, .1) } const P0 = rig.P.slice(), a = -flat * Math.PI / 2, ax = lie.x + px, az = lie.z + pz
    rig.into(0, 0, 0, Math.sin(-a / 2), 0, 0, Math.cos(-a / 2)); void P0; for (let b = 0; b < 32; b++) rig.P[b * 3 + 1] += .16
    const holds = new Float64Array(9), hold = () => { const pts = [[side * .28, 1.05, -.05], [side * .06, .82, .4], [-side * .28, 1.05, -.05]], cr = Math.cos(M.roll), sr = Math.sin(M.roll), c = Math.cos(M.heading), s = Math.sin(M.heading); pts.forEach(([x, y, z], i) => { const u = x * cr + y * sr, v = y * cr - x * sr; holds[i * 3] = M.x + c * u - s * z; holds[i * 3 + 1] = M.y + v; holds[i * 3 + 2] = M.z + s * u + c * z }) }
    up.start(rig, ax, 27.2, az, lie, .5 * side, .9, .15, .1, g); const far = up.far, last = new Float64Array(96), now = new Float64Array(96); let first = true, T = 0, low = 9, fast = 0, slide = 0, done = false; const dt = 1 / 120
    while (!done && T < 12) {
      T += dt; done = up.step(dt, stand, g); Object.assign(M, stand); up.machine(M); quat(M.heading, M.pitch, M.roll, M); hold(); up.pose(rig, holds); const c = Math.cos(up.yaw), s = Math.sin(up.yaw); let still = 9
      for (let b = 0; b < 28; b++) { const o = b * 3, x = rig.P[o], z = rig.P[o + 2]; now[o] = up.x + c * x - s * z; now[o + 1] = up.y + rig.P[o + 1]; now[o + 2] = up.z + s * x + c * z; assert.ok(Number.isFinite(now[o] + now[o + 1] + now[o + 2])); low = Math.min(low, now[o + 1] - 27.2); if (!first) { const v = Math.hypot(now[o] - last[o], now[o + 1] - last[o + 1], now[o + 2] - last[o + 2]) / dt; if (v > fast) { fast = v; if (v > worst) { worst = v; where = `joint ${b} at ${T.toFixed(2)} s, stage ${up.stage}, side ${side}, from ${px},${pz}, flat ${flat}` } } if (b === B.toe || b === B.toe + 4) still = Math.min(still, v) } }
      if (!first && up.stage === 1) slide = Math.max(slide, still); last.set(now); first = false
    }
    say.push(`side ${side} from ${px},${pz} ${flat > 0 ? 'stomach' : 'back'}: ${far.toFixed(1)} m to walk, ${T.toFixed(2)} s, fastest joint ${fast.toFixed(1)} m/s, lowest ${(low * 100).toFixed(1)} cm, slower foot at most ${slide.toFixed(2)} m/s`)
    t.diagnostic(say.at(-1)! + '; ' + where)
    assert.ok(T < 2.7 + far / 1.6, 'takes too long'); assert.ok(low > -.03, `joint ${low} m under the road`); assert.ok(fast < 10.5, `joint at ${fast} m/s`); assert.ok(Math.abs(M.roll - stand.roll) < .01 && Math.abs(wrap(up.yaw - .9)) < .12, 'machine upright, he faces the way it faces')
  }
})

test('whoever looks round while he lies on the road walks where the picture looks once he stands, and the picture does not jump', () => {
  for (const mode of ['chase', 'close', 'ride'] as ViewMode[]) for (const turn of [2.9, -2.2, .6]) {
    const w = world(), b = new Bike('bullet'), c = new CameraRig(), p = pose(), seen = Object.create(b.out, { riderOff: { value: true, writable: true }, riderX: { value: 0 }, riderY: { value: .24 }, riderZ: { value: 0 }, speed: { value: 0 } })
    c.mode = mode; c.machine = 'bullet'; c.foot = true; b.reset(w, 0, 0, 0, 1, 0); clear(b); p.heading = 1; seen.riderOff = false; c.snap(); for (let i = 0; i < 60; i++) c.update(1 / 60, p, seen, w, EYE)
    seen.riderOff = true; for (let i = 0; i < 90; i++) { if (i > 20 && i < 50) c.look(turn / 29, 0); c.update(1 / 60, p, seen, w, EYE) }
    const lying = c.out.heading; p.heading = c.face(1); seen.riderOff = false; c.glide(); c.update(1 / 60, p, seen, w, EYE); assert.ok(Math.abs(wrap(c.out.heading - lying)) < .12, `${mode} ${turn}: jumps ${wrap(c.out.heading - lying)}`)
    for (let i = 0; i < 120; i++) c.update(1 / 60, p, seen, w, EYE); assert.ok(Math.abs(wrap(c.out.heading - p.heading)) < .1, `${mode} ${turn}: he walks ${wrap(c.out.heading - p.heading)} off the picture`); assert.ok(Math.abs(wrap(p.heading - 1 - turn)) < .1)
  }
})

test('in the saddle again the picture looks ahead', () => {
  const w = world(), b = new Bike('bullet'), c = new CameraRig(), p = pose(); c.mode = 'chase'; c.machine = 'bullet'; b.reset(w, 0, 0, 0, 1, 0); clear(b); b.pose(1, p); c.snap(); c.update(0, p, b.out, w, EYE)
  for (let i = 0; i < 40; i++) { c.look(.07, 0); c.update(1 / 60, p, b.out, w, EYE) } const before = c.out.heading; assert.ok(Math.abs(wrap(before)) > 2); c.ahead(); c.update(1 / 60, p, b.out, w, EYE); assert.ok(Math.abs(wrap(c.out.heading - before)) < .2, 'swings, does not jump'); for (let i = 0; i < 90; i++) c.update(1 / 60, p, b.out, w, EYE); assert.ok(Math.abs(wrap(c.out.heading)) < .05)
})
