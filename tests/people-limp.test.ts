// People who are hit fall as real bodies (src/people/limp.ts), with the real skeletons and clips. Skipped when public/assets/people is missing.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { read, type PackData } from '../src/people/pack.ts'
import { extra, pose, unpack } from '../src/people/extra.ts'
import { Dolls, DOLLS, wraps, type Around, type Blow } from '../src/people/limp.ts'
import { Crowd, ST, CLIP, type SimWorld } from '../src/people/sim.ts'
const opt = { skip: !existsSync('public/assets/people/people.json') }, DT = 1 / 60
const A: any = { json: async (p: string) => JSON.parse(readFileSync('public/' + p, 'utf8')), bin: async (p: string) => { const b = gunzipSync(readFileSync('public/' + p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }, image: async () => null }
let P: PackData; const get = async () => P ??= extra(await read(A, 'people'))
const flat = (f: (x: number, z: number) => number = () => 0): Around => ({ ground: { at: (x: number, z: number) => ({ y: f(x, z) }) } as any })
/** joints in the world as the shader would place them */
function joints(p: PackData, w: Dolls, i: number, skel: number, size = 1) {
  const d = w.get(i)!, o = w.row(i) * 256, r = w.rows, R = p.skels[skel].rest, out: number[][] = [], c = Math.cos(d.h), s = Math.sin(d.h)
  for (let b = 0; b < 32; b++) { const k = o + b * 8, [x, y, z, q, e, f, g, h] = r.subarray(k, k + 8), X = R[b * 3], Y = R[b * 3 + 1], Z = R[b * 3 + 2], tx = 2 * (y * Z - z * Y), ty = 2 * (z * X - x * Z), tz = 2 * (x * Y - y * X)
    const a = (X + q * tx + y * tz - z * ty + 2 * (e * q - x * h + y * g - z * f)) * size, u = (Y + q * ty + z * tx - x * tz + 2 * (f * q - y * h + z * e - x * g)) * size, v = (Z + q * tz + x * ty - y * tx + 2 * (g * q - z * h + x * f - y * e)) * size; out.push([a * c - v * s + d.x, u + d.y, a * s + v * c + d.z]) }
  return out
}
function hit(p: PackData, w: Dolls, i: number, o: { skel?: number; clip?: string; at?: number; size?: number; x?: number; z?: number; y?: number; h?: number; v?: [number, number]; blow?: Partial<Blow>; seat?: { pitch: number; roll: number } } = {}) {
  const { skel = 0, clip = 'idle', size = 1, x = 0, z = 0, y = 0, h = 0 } = o, s = p.skels[skel], c = s.clips.find(k => k.name === clip)!, d = w.take(i)!; d.begin(p.anim, s, size, [[s.row0 + c.row0 + Math.floor((o.at ?? 0) * c.n), 1]], 0, x, y, z, h, o.seat); d.speed(o.v?.[0] ?? 0, 0, o.v?.[1] ?? 0); d.write(w.rows, w.row(i) * 256); return { d, blow: () => d.blow({ x, y: y + 1.25, z: z + .1, dx: 1, dy: 0, dz: 0, power: 1, ...o.blow }) }
}
const HIP = 0, HEAD = 3
const pt = (d: any, i: number) => [d.p[i * 3], d.p[i * 3 + 1], d.p[i * 3 + 2]] as number[], low = (d: any) => Math.min(...Array.from({ length: 16 }, (_, i) => d.p[i * 3 + 1]))

test('the first moment is the very pose of the clip', opt, async () => {
  const p = await get(); for (const skel of [0, 1]) for (const [clip, at] of [['idle', 0], ['walk_f', .3], ['phone', .5], ['run', .2], ['sit', .1]] as const) for (const size of [1, .97]) {
    const w = new Dolls(flat()); hit(p, w, 5, { skel, clip, at, size, x: 3, z: -2, h: .7 }); const s = p.skels[skel], c = s.clips.find(k => k.name === clip)!, real = pose(s, unpack(p, s, c.row0 + Math.floor(at * c.n))).at, got = joints(p, w, 5, skel, size), C = Math.cos(.7), S = Math.sin(.7)
    let worst = 0, who = 0; for (let b = 0; b < 28; b++) { const [a, u, v] = real[b].map((k: number) => k * size), e = Math.hypot(got[b][0] - (a * C - v * S + 3), got[b][1] - u, got[b][2] - (a * S + v * C - 2)); if (e > worst) { worst = e; who = b } } assert.ok(worst < .012, `${s.name} ${clip}: bone ${who} is ${(worst * 1000).toFixed(0)} mm off`)
  }
})
test('a hard swing: reels, folds, falls, lies still, gets up from there', opt, async () => {
  const p = await get(); for (const skel of [0, 1]) for (const [dx, dz, y, power] of [[1, 0, 1.3, 1], [-1, 0, 1.1, 1.2], [0, 1, 1.5, 1], [0, -1, .9, 1], [.7, .7, .4, 1], [1, 0, 1.2, .4], [0, 1, 1.2, .25]]) {
    const w = new Dolls(flat()), { d, blow } = hit(p, w, 1, { skel, blow: { dx, dz, y, power, x: -dx * .15, z: -dz * .15 } }), tag = `${p.skels[skel].name} ${dx},${dz} at ${y} x${power}`; blow(); let down = 0, still = 0, up = 0, t = 0, early = 0, fast = 0, far = 0, last = pt(d, HIP), turned = 0
    for (; t < 12 && !up; t += DT) { if (w.step(1, DT)) up = t; if (d.stage === 1) { const h = pt(d, HIP); if (t < .1) early = h[1]; if (!down && h[1] < .45) down = t; if (!still && d.asleep) still = t; assert.ok(low(d) > -.02, `${tag}: ${low(d).toFixed(3)} m under the road at ${t.toFixed(2)} s`); fast = Math.max(fast, Math.hypot(h[0] - last[0], h[2] - last[2]) / DT); last = h; far = Math.hypot(h[0], h[2]) } const j = joints(p, w, 1, skel); turned = Math.max(turned, ...j.map(q => q[1])); for (const q of j) assert.ok(q.every(Number.isFinite), tag) }
    console.log(tag, `down ${down.toFixed(2)} still ${still.toFixed(2)} up ${up.toFixed(2)} s, ${far.toFixed(2)} m away, ${fast.toFixed(1)} m/s`)
    assert.ok(early > .7, `${tag}: drops like a cloth`); assert.ok(down > .25 && down < 1.6, `${tag}: down after ${down}`); assert.ok(still && still < 4.5, `${tag}: still after ${still}`); assert.ok(up > still + 1.5 && up < still + 4, `${tag}: up after ${up}`); assert.ok(far > .1 && far < 4, tag)
    const j = joints(p, w, 1, skel); assert.ok(j[5][1] > p.skels[skel].rest[16] * .93, `${tag}: head at ${j[5][1]}`); assert.ok(Math.min(j[23][1], j[27][1]) > -.02 && Math.max(j[23][1], j[27][1]) < .1, `${tag}: toes ${j[23][1]} ${j[27][1]}`)
  }
})
test('no joint breaks: bones keep their length, knees do not bend forwards', opt, async () => {
  const p = await get(); for (let n = 0; n < 24; n++) {
    const a = n * .8, w = new Dolls(flat((x, z) => x > .6 ? .15 : 0)), { d, blow } = hit(p, w, 1, { skel: n & 1, clip: n % 3 ? 'walk_f' : 'talk', at: (n * .13) % 1, h: n * .37, blow: { dx: Math.cos(a), dz: Math.sin(a), y: .5 + (n * .17) % 1, power: .8 + (n % 4) * .45, x: -Math.cos(a) * .15, z: -Math.sin(a) * .15 } }); blow(); let worst = 0, seen = 0, off = 0, where = '', knee = 0, jump = 0, last: number[][] | null = null
    for (let t = 0; t < 4 && d.stage === 1; t += DT) { w.step(1, DT); if (d.stage !== 1) break; const L = (d as any).len; for (const [i, a, b] of [[0, 0, 1], [1, 1, 2], [13, 4, 6], [15, 6, 8], [17, 10, 12], [19, 12, 14], [20, 13, 15]]) { const u = pt(d, a), v = pt(d, b); seen++; const e = Math.abs(Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) / L[i] - 1); if (e > .05) off++; if (e > worst) { worst = e; where = `${a}-${b} at ${t.toFixed(2)} s` } }
      const l = pt(d, 10), r = pt(d, 11), R = r.map((q, k) => q - l[k]); for (const s of [0, 1]) { const a = pt(d, 10 + s), m = pt(d, 12 + s), e = pt(d, 14 + s), A = e.map((q, k) => q - a[k]), N = [R[1] * A[2] - R[2] * A[1], R[2] * A[0] - R[0] * A[2], R[0] * A[1] - R[1] * A[0]], q = Math.hypot(...N); if (q > .1) knee = Math.min(knee, N.reduce((v, c, k) => v + c / q * (m[k] - (a[k] + e[k]) / 2), 0)) }
      const j = joints(p, w, 1, n & 1); if (last) for (let b = 0; b < 28; b++) jump = Math.max(jump, Math.hypot(j[b][0] - last[b][0], j[b][1] - last[b][1], j[b][2] - last[b][2]) / DT); last = j }
    assert.ok(off < seen * .02, `${n}: ${off} of ${seen} times a bone is more than 5 % off`); assert.ok(worst < .2, `${n}: bone ${where} is ${(worst * 100).toFixed(0)} % off`); assert.ok(knee > -.05, `${n}: a knee is ${(knee * 100).toFixed(0)} cm the wrong way`); assert.ok(jump < 26, `${n}: a joint jumps, ${jump.toFixed(0)} m/s`)
  }
})
test('walls hold, posts hold', opt, async () => {
  const p = await get(), data = new Float32Array([0, 1, -5, 1, 5, .1, 0, 3, 0, 0, 1, -.9, 0, -.9, 0, .12, 0, 3, 0, 0]), solids = { data, query: () => ({ n: 2, idx: [0, 1] }) }
  for (const dir of [1, -1]) for (const y of [.5, 1.1, 1.5]) { const w = new Dolls({ ...flat(), solids }), { d, blow } = hit(p, w, 1, { h: y * 3, v: [dir * 2, 0], blow: { dx: dir, dz: .05, y, power: 1.6, x: -dir * .15 } }); blow(); for (let t = 0; t < 3; t += DT) { w.step(1, DT); if (d.stage !== 1) break; for (let i = 0; i < 16; i++) { const [x, , z] = pt(d, i); assert.ok(x < 1, `point ${i} is behind the wall: ${x}`); assert.ok(Math.hypot(x + .9, z) > .12, `point ${i} is in the post`) } } }
})
test('against a car, over its bonnet and off it again', opt, async () => {
  const p = await get(); for (const [x, dx, dz, z] of [[1.35, -1, 0, 0], [0, 0, 1, -2.6], [1.3, -1, 0, -1.3]]) {
    const d0 = new Float32Array([0, 0, 0, 0, 2, .85, 1.5, 0, 0, 0, 0, 10001]), w = new Dolls({ ...flat(), movers: { d: d0, stride: 12, n: 1 } }), { d, blow } = hit(p, w, 1, { x, z, h: 1, v: [dx * 3, dz * 3], blow: { dx, dz, y: .7, power: 1.6, x: x - dx * .15, z: z - dz * .15 } }); blow(); let t = 0; for (; t < 10 && d.stage === 1; t += DT) { w.step(1, DT); if (d.stage !== 1) break; for (const i of [0, 1, 2, 3]) { const [a, b, c] = pt(d, i); assert.ok(!(Math.abs(a) < .75 && Math.abs(c) < 1.9 && b < .85), `point ${i} is in the car at ${a.toFixed(2)} ${b.toFixed(2)} ${c.toFixed(2)}, ${t.toFixed(2)} s`) } }
    const h = pt(d, HIP); console.log(`car ${x},${z}: lies at ${h.map(k => k.toFixed(2))} after ${t.toFixed(1)} s`); assert.ok(h[1] < .5, `lies on the car: ${h}`)
  }
})
test('hit again while lying, and while getting up', opt, async () => {
  const p = await get(), w = new Dolls(flat()), { d, blow } = hit(p, w, 1); blow(); let t = 0; for (; !d.asleep && t < 6; t += DT) w.step(1, DT); assert.ok(d.asleep); const a = pt(d, HIP); d.blow({ x: a[0], y: a[1], z: a[2], dx: 0, dy: 0, dz: 1, power: 1 }); for (let k = 0; k < 60; k++) w.step(1, DT); assert.ok(Math.hypot(pt(d, HIP)[2] - a[2]) > .15, 'does not budge')
  for (t = 0; d.stage !== 2 && t < 9; t += DT) w.step(1, DT); for (let k = 0; k < 40; k++) w.step(1, DT); assert.equal(d.stage, 2); const before = joints(p, w, 1, 0); d.blow({ x: d.x, y: 1, z: d.z, dx: 1, dy: 0, dz: 0, power: 1 }); assert.equal(d.stage, 1); w.step(1, 1 / 240); const after = joints(p, w, 1, 0); for (let b = 0; b < 28; b++) assert.ok(Math.hypot(...before[b].map((q, k) => q - after[b][k])) < .09, `bone ${b} jumps`)
})
test('thrown off a scooter at speed', opt, async () => {
  const p = await get(), w = new Dolls(flat()), { d, blow } = hit(p, w, 1, { clip: 'ride_scooter', y: .78, v: [0, -8], seat: { pitch: .02, roll: .3 }, blow: { y: 1.2, dx: 1, dz: 0 } }); blow(); let t = 0; for (; !d.asleep && t < 6; t += DT) { w.step(1, DT); assert.ok(low(d) > -.03) } const h = pt(d, HIP); console.log('thrown:', h.map(k => k.toFixed(2)), t.toFixed(2)); assert.ok(d.asleep && h[2] < -2 && h[2] > -12 && h[1] < .4)
})
test('sarees, lungis and abayas stay round the legs, lying and getting up', opt, async () => {
  const p = await get(); assert.deepEqual(p.meshes.filter(m => !m.tags.includes('child') && wraps(p, m)).map(m => m.id).sort(), ['abaya', 'elder', 'saree_cotton', 'saree_silk', 'sweeper', 'vendor'])
  for (const id of ['saree_cotton', 'abaya', 'vendor', 'elder', 'kurta_m', 'salwar']) {
    const m = p.meshes.find(q => q.id === id)!, l = m.lods[0], R = p.skels[m.skel].rest, V: number[][] = []; for (let k = 0; k < l.ni; k += 1) { const v = p.index[l.i0 + k] + l.v0, o = v * 6, J = p.verts[o + 4], W = p.verts[o + 5]; let s = 0; const w: number[] = []; for (let j = 0; j < 32; j += 8) { const b = J >>> j & 255, q = (W >>> j & 255) / 255; w.push(b, q); if (b >= 28 && b < 32) s += q } if (s > .5 && k % 7 === 0) V.push([...[p.verts[o] & 65535, p.verts[o] >>> 16, p.verts[o + 1] & 65535].map((q, c) => q / 65535 * m.bsize[c] + m.bmin[c]), ...w]) }
    const legs = [[20, 21], [21, 22], [22, 23], [24, 25], [25, 26], [26, 27], [20, 24], [22, 26]], most = [0, 0], part = [0, 0]; let hem = 0, knee = 1
    /** how far cloth higher than `above` is from the nearest leg */ const far = (w: Dolls, j: number[][], above: number) => { const o = w.row(1) * 256, d = w.get(1)!; let worst = 0; for (const v of V) { const at = [0, 0, 0]; for (let q = 3; q < 11; q += 2) { const wt = v[q + 1]; if (!wt) continue; const [x, y, z, r, e, f, g, h] = w.rows.subarray(o + v[q] * 8, o + v[q] * 8 + 8), [X, Y, Z] = v, tx = 2 * (y * Z - z * Y), ty = 2 * (z * X - x * Z), tz = 2 * (x * Y - y * X); at[0] += wt * (X + r * tx + y * tz - z * ty + 2 * (e * r - x * h + y * g - z * f)); at[1] += wt * (Y + r * ty + z * tx - x * tz + 2 * (f * r - y * h + z * e - x * g)); at[2] += wt * (Z + r * tz + x * ty - y * tx + 2 * (g * r - z * h + x * f - y * e)) }
      const C = Math.cos(d.h), S = Math.sin(d.h), P = [at[0] * C - at[2] * S + d.x, at[1] + d.y, at[0] * S + at[2] * C + d.z]; if (P[1] < above) continue; let near = 9; for (const [a, b] of legs) { const A = j[a], D = j[b].map((q, c) => q - A[c]), t = Math.max(0, Math.min(1, D.reduce((s, q, c) => s + q * (P[c] - A[c]), 0) / D.reduce((s, q) => s + q * q, 0))); near = Math.min(near, Math.hypot(...P.map((q, c) => q - A[c] - D[c] * t))) } worst = Math.max(worst, near) } return worst }
    for (let n = 0; n < 8; n++) { const a = n * .785, w = new Dolls(flat()), d = w.take(1)!; d.wrapped = wraps(p, m); const q = hit(p, w, 1, { skel: m.skel, clip: n % 2 ? 'idle' : 'walk_f', at: .3, h: n, blow: { dx: Math.cos(a), dz: Math.sin(a), y: .6 + n * .1, power: 1.3, x: -Math.cos(a) * .15, z: -Math.sin(a) * .15 } }); q.blow(); let up = false
      for (let t = 0; t < 12 && !up; t += DT) { up = w.step(1, DT); const k = d.stage === 1 ? 0 : 1; if (k ? Math.round(t * 60) % 6 : !d.asleep) continue; const j = joints(p, w, 1, m.skel); most[k] = Math.max(most[k], far(w, j, k ? .25 : 0)); if (k) { hem = Math.max(hem, far(w, j, 0)); knee = Math.min(knee, j[21][1], j[25][1]) } part[k] = Math.max(part[k], Math.hypot(...j[21].map((v, c) => v - j[25][c])), Math.hypot(...j[22].map((v, c) => v - j[26][c]))) } }
    console.log(`${id}: cloth at most ${most.map(v => v.toFixed(2)).join(' lying, ')} m from a leg getting up (what trails on the road ${hem.toFixed(2)}); knees or feet ${part.map(v => v.toFixed(2)).join(' / ')} m apart, knees not below ${knee.toFixed(2)}`)
    if (d2(id)) { assert.ok(knee > -.02, `${id}: a knee ${knee.toFixed(2)} m in the road`); assert.ok(Math.max(...part) < .4, `${id}: legs ${Math.max(...part).toFixed(2)} m apart`); assert.ok(Math.max(...most, hem) < .36, `${id}: the cloth stands off ${most.map(v => v.toFixed(2))}`) }
  }
})
const d2 = (id: string) => !/kurta|salwar/.test(id)
test('bodies of people who are gone are free again', opt, async () => {
  const p = await get(), w = new Dolls(flat()), c = { serial: [0, 1, 1], limp: () => true }; hit(p, w, 1).d.serial = 1; hit(p, w, 2).d.serial = 1; w.fade(DT, c); assert.equal(w.n, 2); c.serial[1] = 2; w.fade(DT, c); assert.equal(w.row(1), -1); assert.equal(w.n, 1); c.limp = () => false; w.fade(DT, c); assert.equal(w.n, 0)
})
test('eight at once, room for the next, and what it costs', opt, async () => {
  const p = await get(), w = new Dolls(flat()); for (let i = 0; i < DOLLS; i++) hit(p, w, i, { x: i * 3 }).blow(); assert.equal(w.take(99), null); let n = 0; const t0 = performance.now(); for (let t = 0; t < 1; t += DT, n++) for (let i = 0; i < DOLLS; i++) w.step(i, DT); const ms = (performance.now() - t0) / n / DOLLS; console.log(`${ms.toFixed(3)} ms for a body and a frame of 1/60 s`); assert.ok(ms < .4) // measured apart; a loaded machine must not fail this
})

const world: SimWorld = { nodes: [], edges: [], surf: () => 6, height: () => 0, deck: () => -1, deckWalk: () => [0, 0, 0], under: () => 6, push: () => false, signal: () => 0, feel: () => {} } as any
test('the crowd: down for real, up again, and never a child', () => {
  const c = new Crowd(world, { max: 20, radius: 100 }), log: string[] = []; const hitAt: Blow = { x: 0, y: 1, z: 0, dx: 1, dy: 0, dz: 0, power: 1 }, r: any = { x: 5, y: 0, z: 5, vx: 0, vz: 0, speed: 0, heading: 0, crash: false, free: false, foot: true, cx: 5, cz: 5, fx: 0, fz: -1 }; c.update(DT, r, 13, 0); const i = c.enlist(0, 0, 0, 0, 0, 0); assert.equal(c.fling(i, hitAt), false, 'without bodies nobody goes limp'); let n = 0
  c.body = { fling: (_, _h, down) => { log.push(down ? 'again' : 'fling'); return true }, thrown: () => { log.push('thrown'); return true }, step: () => ++n > 30 }; let up = -1; c.rowing = () => {}; c.rowUp = k => { up = k }
  assert.ok(c.fling(i, hitAt)); assert.equal(c.st[i], ST.FALL); assert.ok(c.limp(i)); assert.ok(c.fling(i, hitAt)); assert.deepEqual(log, ['fling', 'again']); for (let k = 0; k < 25; k++) c.update(DT, r, 13, 0); assert.ok(c.limp(i)); assert.equal(up, -1); for (let k = 0; k < 10; k++) c.update(DT, r, 13, 0); assert.equal(up, i); assert.equal(c.st[i], ST.ROW); assert.equal(c.ca[i], CLIP.IDLE)
  c.child[i] = 1; assert.equal(c.fling(i, hitAt), false); c.child[i] = 0; const t = c.thrown({ x: 1, y: .8, z: 1, h: 0, pitch: 0, roll: 0, vx: 0, vz: -5, clip: 'ride_bike', phase: 0, fem: false, seed: 3, mesh: 0, look: new Uint8Array(64), lid: 7 }, hitAt); assert.ok(t >= 0 && c.limp(t) && t !== i)
})
void HEAD
