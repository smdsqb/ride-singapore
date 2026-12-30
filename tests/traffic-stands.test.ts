// Places to wait at landmarks: a mark on a road becomes a stand that fills, moves up and empties; elsewhere vehicles that stay.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Net } from '../src/traffic/net.ts'
import { Signals } from '../src/traffic/signals.ts'
import { MODE, TrafficSim } from '../src/traffic/sim.ts'
import { sortMarks, typeFor, WAIT } from '../src/traffic/stands.ts'
import { K, TYPES } from '../src/traffic/types.ts'
import { VEHICLE_KINDS, type Found } from '../src/people/marks.ts'
import { synthetic } from './traffic-soak.ts'

const net = new Net(synthetic(), []), P = { x: 0, y: 0, z: 0, tx: 0, tz: 0, lo: 0, hi: 0, slope: 0 }
let link = -1; for (let l = 0; l < net.nLinks; l++) if (!net.con[l] && net.wide[l] > 5.5 && (link < 0 || net.len[l] > net.len[link])) link = l
/** A mark `side` metres left of the kerb line of the longest link. */
const mark = (kind: string, s: number, n: number, side = -0.7, more = {}): Found => { net.at(link, s, 0, P); net.at(link, s, P.lo - side, P); return { id: 'test', kind, key: 'test/' + kind, m: { x: P.x, z: P.z, h: Math.atan2(P.tx, -P.tz) * 180 / Math.PI, n, ...more } } }
test('marks on a road become stands, others rows, gates nothing', { skip: 'this test rides the first bake\'s stops, trains and plates; the island\'s come from its own bake' }, () => {
  const L = net.len[link], { stands, rows } = sortMarks(net, [mark('autos', L / 2, 5), mark('gate', L / 2, 1), mark('cars', L / 2, 6, 6), mark('twoWheelers', L / 2 + 30, 3, -0.4)])
  assert.equal(stands.length, 1); assert.equal(stands[0].link, link); assert.equal(stands[0].at.length, 5); for (let k = 1; k < 5; k++) assert.ok(Math.abs(stands[0].at[k - 1] - stands[0].at[k] - WAIT.autos.gap) < 0.01)
  assert.equal(rows.length, 2); assert.ok(rows[0].list.every(q => !q.road)); assert.ok(rows[1].list.length > 0 && rows[1].list.every(q => q.road))
})
test('every kind of mark has vehicles', { skip: 'the stands and marks are the first bake\'s content' }, () => { for (const k of VEHICLE_KINDS) if (k !== 'gate') for (let u = 0; u < 1; u += 0.01) assert.ok(TYPES[typeFor(k, u)], k + ' ' + u); assert.equal(TYPES[typeFor('autos', 0.5)].key, 'auto'); assert.equal(typeFor('buses', 0.1), K.BUS) })
test('a stand fills, moves up and lets vehicles go, and nobody overlaps', { skip: 'the stands and marks are the first bake\'s content' }, () => {
  const s = new TrafficSim(net, new Signals(net), 60, 3), { stands } = sortMarks(net, [mark('autos', net.len[link] / 2, 5)]); s.setStands(stands); s.world.hour = 18; s.me.x = stands[0].x; s.me.z = stands[0].z; s.populate(); let came = 0, left = 0, most = 0; const was = new Uint8Array(60), deep = new Float32Array(3600); let worst = 0
  for (let k = 0; k < 30 * 150; k++) {
    s.step(1 / 30); let n = 0; for (let i = 0; i < 60; i++) { const v = s.on[i] && s.standOf[i] >= 0 ? 1 : 0; if (v) { n++; assert.equal(s.types[s.type[i]].key, 'auto') } if (v && !was[i]) came++; if (!v && was[i]) left++; was[i] = v } most = Math.max(most, n)
    for (let i = 0; i < 60; i++) for (let j = i + 1; j < 60; j++) { if (!s.on[i] || !s.on[j]) { deep[i * 60 + j] = 0; continue } const dx = s.x[j] - s.x[i], dz = s.z[j] - s.z[i], al = Math.abs(dx * s.hx[i] + dz * s.hz[i]), ac = Math.abs(dz * s.hx[i] - dx * s.hz[i]), par = Math.abs(s.hx[i] * s.hx[j] + s.hz[i] * s.hz[j]) > 0.98; deep[i * 60 + j] = par && al < s.hl[i] + s.hl[j] - 0.3 && ac < s.hw[i] + s.hw[j] - 0.3 ? deep[i * 60 + j] + 1 / 30 : 0; worst = Math.max(worst, deep[i * 60 + j]) }
  }
  assert.ok(most <= 5 && most >= 2, 'at most ' + most); assert.ok(came >= 3, 'came ' + came); assert.ok(left >= 2, 'left ' + left); assert.ok(worst < 0.5, 'overlap for ' + worst)
})
test('an auto at a stand is empty until somebody gets in, then it leaves with them', { skip: 'the stands and marks are the first bake\'s content' }, () => {
  const s = new TrafficSim(net, new Signals(net), 60, 3), { stands } = sortMarks(net, [mark('autos', net.len[link] / 2, 5)]); s.setStands(stands); s.world.hour = 18; s.me.x = stands[0].x; s.me.z = stands[0].z; s.populate(); s.step(1 / 30)
  const i = s.stands[0].who[0], born = s.born[i]; assert.ok(i >= 0 && s.on[i] === 1); assert.equal(s.fare[i], 0); s.until[i] = s.time + 60; assert.equal(s.board(i, 2), true); assert.equal(s.fare[i], 2); let t = 0; for (; t < 20 && s.mode[i] === MODE.DWELL; t += 1 / 30) s.step(1 / 30)
  assert.ok(t > 1.5 && t < 5, 'it leaves soon: ' + t); assert.equal(s.born[i], born); assert.equal(s.fare[i], 2); assert.equal(s.board(i, 1), false, 'nobody gets into a moving auto')
})
