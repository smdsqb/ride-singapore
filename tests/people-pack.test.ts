// The real bodies and clips, as the game reads them. Skipped when public/assets/people is missing.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { NAMES, clipTable, read, type PackData } from '../src/people/pack.ts'
import { extra, lope, pose, unpack, wake } from '../src/people/extra.ts'
import { gear, GEAR_BOX, THING, THINGS } from '../src/people/gear.ts'
import { riderBody } from '../src/people/looks.ts'
import { CLIP } from '../src/people/sim.ts'
const have = existsSync('public/assets/people/people.json'), opt = { skip: !have }
const A: any = { json: async (p: string) => JSON.parse(readFileSync('public/' + p, 'utf8')), bin: async (p: string) => { const b = gunzipSync(readFileSync('public/' + p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }, image: async () => null }
let P: PackData; const get = async () => P ??= extra(await read(A, 'people'))

test('every clip the crowd asks for has a real clip behind it', opt, async () => {
  const p = await get(), t = clipTable(p); p.skels.forEach((s, k) => { for (const c of Object.values(CLIP)) assert.ok(NAMES[c].includes(s.clips[t[k][c]].name), `${s.name} clip ${c} is ${s.clips[t[k][c]].name}`); for (const n of ['walk_f', 'stroll', 'brisk', 'jog', 'run', 'fall', 'down', 'getup', 'chai', 'sit']) assert.ok(s.clips.some(c => c.name === n), `${s.name} ${n}`) })
})
test('nobody stands in a T: hands stay below the shoulders in clips where they hang', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const n of ['idle', 'idle2', 'walk_f', 'stroll', 'brisk', 'wait', 'guard']) { const c = s.clips.find(q => q.name === n)!; for (let k = 0; k < c.n; k += 3) { const at = pose(s, unpack(p, s, c.row0 + k)).at; for (const h of [11, 18]) assert.ok(at[h][1] < at[7][1] - 0.08 && Math.abs(at[h][0]) < 0.55, `${s.name} ${n} ${k}`) } }
})
test('joggers keep their hands below the shoulders', opt, async () => {
  const p = await get(); for (const s of p.skels) { const c = s.clips.find(q => q.name === 'jog')!; for (let k = 0; k < c.n; k++) { const at = pose(s, unpack(p, s, c.row0 + k)).at; for (const u of [7, 14]) assert.ok(at[u + 4][1] < at[u][1], `${s.name} frame ${k} arm ${u}`) } }
})
test('planted feet go back as fast as the ground', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const n of ['walk_f', 'stroll', 'brisk', 'jog']) {
    const c = s.clips.find(q => q.name === n)!, v: number[] = []; let last = pose(s, unpack(p, s, c.row0)).at; for (let k = 1; k <= c.n; k++) { const at = pose(s, unpack(p, s, c.row0 + k)).at; for (const [toe, foot] of [[23, 22], [27, 26]]) if (at[toe][1] - s.rest[toe * 3 + 1] < 0.02 && at[foot][1] - s.rest[foot * 3 + 1] < 0.03) v.push((at[toe][2] - last[toe][2]) * c.n / c.dur); last = at }
    v.sort((a, b) => a - b); const mid = v[v.length >> 1]; assert.ok(Math.abs(mid / c.speed - 1) < 0.1, `${s.name} ${n}: foot ${mid.toFixed(2)}, clip ${c.speed.toFixed(2)} m/s`) }
})
test('falls are played on the spot and know their way', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const n of ['stumble', 'fall', 'getup']) { const c = s.clips.find(q => q.name === n)!; assert.ok(c.path && c.path.length === c.n * 2, n); for (const k of [0, c.n >> 1, c.n - 1]) { const h = unpack(p, s, c.row0 + k).hip; assert.ok(Math.hypot(h[0], h[2]) < 0.02, `${s.name} ${n} hips ${h}`) } }
})
test('things to carry exist for every body and stay near it', opt, async () => {
  const g = gear(await get()); assert.equal(g.things.length, P.meshes.length); for (const t of g.things) { assert.equal(t.length, THINGS); for (const i of t) assert.ok(g.pack.pieces[i].lods[0].ni > 0) }
})
test('the dog can run', { skip: !existsSync('public/assets/people/animals.json') }, async () => {
  const p = lope(await read(A, 'animals'), 'dog', [17, 22, 26, 30]), s = p.skels.find(q => q.name === 'dog')!, c = s.clips.find(q => q.name === 'run')!; assert.ok(c.speed > 2.5 && c.speed < 7, `${c.speed}`); assert.equal(p.anim.length, p.rows * 256)
})
test('riders of the traffic wear what riders wear', opt, async () => {
  const p = await get(), men = new Set<string>(), women = new Set<string>(); for (let i = 0; i < 4000; i++) { const seed = (i * 2654435761) >>> 2; men.add(p.meshes[riderBody(p.meshes, false, seed, false)].id); women.add(p.meshes[riderBody(p.meshes, true, seed, false)].id); for (const fem of [false, true]) assert.ok(!p.meshes[riderBody(p.meshes, fem, seed, false, false)].tags.includes('wrapped'), 'astride in wrapped cloth'); assert.equal(p.meshes[riderBody(p.meshes, false, seed, true)].id, 'delivery') }
  for (const id of ['guard', 'police', 'builder', 'delivery', 'sweeper']) assert.ok(!men.has(id) && !women.has(id), id); assert.ok(men.size >= 4, [...men].join()); assert.ok(women.size >= 5, [...women].join()); for (const id of men) assert.ok(!women.has(id), id)
})
test('a dog that is woken lifts its head level and keeps its body down', { skip: !existsSync('public/assets/people/animals.json') }, async () => {
  const p = wake(lope(await read(A, 'animals'), 'dog', [17, 22, 26, 30]), 'dog'), s = p.skels.find(q => q.name === 'dog')!, w = s.clips.find(q => q.name === 'wake')!, z = s.clips.find(q => q.name === 'sleep')!, cow = p.skels.find(q => q.name === 'cow')!; assert.equal(p.anim.length, p.rows * 256)
  const up = (q: number[]) => 1 - 2 * (q[0] * q[0] + q[2] * q[2]); for (let k = 0; k < w.n; k += 5) { const a = pose(s, unpack(p, s, w.row0 + k)), b = pose(s, unpack(p, s, z.row0 + k)); assert.ok(a.at[5][1] > b.at[5][1] + 0.08, `head ${a.at[5][1].toFixed(2)} m, asleep ${b.at[5][1].toFixed(2)} m`); assert.ok(up(a.g[5]) > 0.85, `head level ${up(a.g[5]).toFixed(2)}`); for (const j of [0, 1, 2]) assert.ok(Math.hypot(a.at[j][0] - b.at[j][0], a.at[j][1] - b.at[j][1], a.at[j][2] - b.at[j][2]) < 0.005, 'body') }
  const st = cow.clips.find(q => q.name === 'stand')!, h = pose(cow, unpack(p, cow, st.row0)).at[5]; assert.ok(h[1] > 0.9, `the cow behind it in the file still stands: head ${h[1].toFixed(2)} m`)
})
test('a bag hangs straight down from the hand', opt, async () => {
  const g = gear(await get()), v = g.pack.verts; P.meshes.forEach((m, k) => { const l = g.pack.pieces[g.things[k][THING.BAG]].lods[0]; let lo = 9, hi = -9, G = 0; for (let q = 0; q < l.ni; q++) { const o = (l.v0 + g.pack.index[l.i0 + q]) * 6, zone = v[o + 1] >>> 16 & 255; assert.ok(zone & 32 && zone & 8, `${m.id} zone ${zone}`); const y = (v[o] >>> 16) / 65535 * GEAR_BOX.size[1] + GEAR_BOX.min[1]; lo = Math.min(lo, y); hi = Math.max(hi, y); G = (v[o + 4] >>> 16 & 255) / 255 * GEAR_BOX.size[1] + GEAR_BOX.min[1]; assert.equal(v[o + 4] & 255, 11) } assert.ok(hi - G < 0.02 && G - lo > 0.4 && G - lo < 0.55, `${m.id}: from ${(hi - G).toFixed(2)} to ${(lo - G).toFixed(2)} m of the hand`) })
})
test('the tea maker holds the kettle high over the glass, and no working hand jumps or enters the body', opt, async () => {
  const p = await get(); for (const s of p.skels) for (const n of ['pour', 'give', 'pack', 'hold']) {
    const c = s.clips.find(q => q.name === n)!, k = s.height / 1.7; let last = pose(s, unpack(p, s, c.row0)).at, high = 0
    for (let f = 0; f < c.n; f++) { const at = pose(s, unpack(p, s, c.row0 + f)).at; for (const h of n === 'hold' ? [18] : [11, 18]) { assert.ok(Math.hypot(...at[h].map((v, q) => v - last[h][q])) < 0.09 * k, `${s.name} ${n} frame ${f} hand ${h} jumps`); assert.ok(at[h][2] < at[3][2] - 0.12 * k, `${s.name} ${n} frame ${f} hand ${h} in the body: ${at[h][2]} chest ${at[3][2]}`) } high = Math.max(high, at[18][1] - at[11][1]); last = at }
    if (n === 'pour') { const at = pose(s, unpack(p, s, c.row0 + Math.round(0.45 * c.n))).at; assert.ok(at[18][1] - at[11][1] > 0.38 * k, `${s.name}: kettle ${(at[18][1] - at[11][1]).toFixed(2)} m above the glass`) }
    if (c.loop) { const a = pose(s, unpack(p, s, c.row0)).at, b = pose(s, unpack(p, s, c.row0 + c.n)).at; for (const h of [11, 18]) assert.ok(Math.hypot(...a[h].map((v, q) => v - b[h][q])) < 0.03, `${s.name} ${n} does not close`) }
  }
})
test('every thing is the piece of its own name on every body, and head pieces sit on the head', opt, async () => {
  const p = await get(), g = gear(p), top = (q: number) => { const m = g.pack.pieces[q], l = m.lods[0]; let lo = 9, hi = -9; for (let v = l.v0; v < l.v0 + l.nv; v++) { const y = (g.pack.verts[v * 6] >>> 16) / 65535 * m.bsize[1] + m.bmin[1]; lo = Math.min(lo, y); hi = Math.max(hi, y) } return [lo, hi] }
  assert.equal(Object.keys(THING).length, THINGS); assert.deepEqual(Object.values(THING).slice().sort((a, b) => a - b), Array.from({ length: THINGS }, (_, i) => i))
  g.things.forEach((row, k) => { assert.equal(row.length, THINGS); for (const [n, t] of Object.entries(THING)) assert.equal(g.pack.pieces[row[t]].id.split(':')[0], n.toLowerCase(), `${p.meshes[k].id}: ${n} draws ${g.pack.pieces[row[t]].id}`)
    for (const t of [THING.HELMET, THING.CAP, THING.LID, THING.VISOR]) { const [lo, hi] = top(row[t]), H = p.skels[p.meshes[k].skel].rest[5 * 3 + 1]; assert.ok(lo > H - 0.15 && hi > H + 0.1 && hi < H + 0.45, `${p.meshes[k].id} ${t}: from ${lo.toFixed(2)} to ${hi.toFixed(2)}, head bone at ${H.toFixed(2)}`) } })
})

test('the backpack is flat, touches the back, and its straps lie on the cloth', opt, async () => {
  const p = await get(), g = gear(p); for (const [k, m] of p.meshes.entries()) for (const lod of g.pack.pieces[g.things[k][THING.BACKPACK]].lods) {
    let lo = 9, hi = -9, far = -9, wide = 0; const v = g.pack.verts; for (let q = lod.v0; q < lod.v0 + lod.nv; q++) { const o = q * 6, x = (v[o] & 65535) / 65535 * GEAR_BOX.size[0] + GEAR_BOX.min[0], y = (v[o] >>> 16) / 65535 * GEAR_BOX.size[1] + GEAR_BOX.min[1], z = (v[o + 1] & 65535) / 65535 * GEAR_BOX.size[2] + GEAR_BOX.min[2]; assert.ok(Number.isFinite(x + y + z)); lo = Math.min(lo, y); hi = Math.max(hi, y); far = Math.max(far, z); wide = Math.max(wide, Math.abs(x)); assert.ok(z > -0.35, `${m.id}: strap ${z} m in front`) }
    assert.ok(hi - lo < 0.58, `${m.id}: ${(hi - lo).toFixed(2)} m from grab loop to bottom`); assert.ok(wide < 0.25 && far < 0.42, `${m.id}: half width ${wide.toFixed(2)}, back ${far.toFixed(2)}`); assert.ok(lod.ni / 3 < 900, `${m.id}: ${lod.ni / 3} triangles`)
  }
  const t = g.pack.pieces[g.things[0][THING.BACKPACK]].lods; assert.equal(t.length, 2); assert.ok(t[1].ni < t[0].ni / 3)
})
