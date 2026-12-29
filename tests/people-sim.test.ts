import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Crowd, ST, ACT, SAY, CLIP, ANCHOR, GEAR, SELLS, VEH, anchor, type SimWorld, type Rider } from '../src/people/sim.ts'
import { Net, type NetEdge } from '../src/people/net.ts'
import { PLACE, ROLE, busy } from '../src/people/day.ts'
import { Animals, BEAST, DO } from '../src/people/animals.ts'

/** A made-up town: a grid of streets 100 m apart. Every other street is 14 m wide with footpaths, the rest 7 m with dusty shoulders. */
function town(n = 5, step = 100) {
  const nodes: number[][] = [], edges: NetEdge[] = [], id = (i: number, j: number) => i * n + j, big = (k: number) => k % 2 === 0, half = (k: number) => big(k) ? 7 : 3.5
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) nodes.push([i * step, 0, j * step, 0])
  const add = (a: number, b: number, w: number) => { const p = nodes[a], q = nodes[b], pts: [number, number, number][] = []; for (let k = 0; k <= 10; k++) pts.push([p[0] + (q[0] - p[0]) * k / 10, 0, p[2] + (q[2] - p[2]) * k / 10]); edges.push({ id: edges.length, a, b, pts, w, oneway: false, cls: w > 10 ? 'primary' : 'residential', len: step, cum: Float32Array.from(pts.map((_, k) => step * k / 10)), bridge: false, tunnel: false, layer: 0, lanes: w > 10 ? 4 : 2 }) }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i + 1 < n) add(id(i, j), id(i + 1, j), half(j) * 2); if (j + 1 < n) add(id(i, j), id(i, j + 1), half(i) * 2) }
  const surf = (x: number, z: number) => {
    let s = 14
    for (let k = 0; k < n; k++) { const dx = Math.abs(x - k * step), dz = Math.abs(z - k * step), h = half(k), inX = z > -h && z < (n - 1) * step + h, inZ = x > -h && x < (n - 1) * step + h; if (dx < h && inX || dz < h && inZ) return 1; if (dx < h + (big(k) ? 3 : 1.5) && inX || dz < h + (big(k) ? 3 : 1.5) && inZ) s = big(k) ? 6 : 5 }
    return s
  }
  const w: SimWorld = { nodes, edges, surf, height: () => 0, deck: () => -1, deckWalk: () => [0, 0, 0], under: (x, _y, z) => surf(x, z), push: () => false, signal: () => 0, feel: (_x, _z, _c, _b, out) => { out.fill(0); out[PLACE.ROAD] = 1; out[PLACE.OFFICE] = 0.8; out[PLACE.FOOD] = 0.5 } }
  return w
}
const rider = (x = 200, z = 200): Rider => ({ x, y: 0, z, vx: 0, vz: 0, speed: 0, heading: 0, crash: false, free: false, cx: x, cz: z, fx: 0, fz: -1 })
const run = (c: Crowd, r: Rider, secs: number, hour = 13, rain = 0, each?: () => void) => { for (let t = 0; t < secs; t += 1 / 60) { r.x += r.vx / 60; r.z += r.vz / 60; r.cx = r.x; r.cz = r.z; c.update(1 / 60, r, hour, rain); each?.() } }

test('the footpath network finds pavements, corners and crossings', () => {
  const c = new Crowd(town(), { max: 100, radius: 150 }), r = rider(); c.update(0, r, 13, 0)
  const e = c.w.edges.find(e => e.cls === 'primary')!, s = c.net.get(e.id * 2 + 1)!; assert.ok(s, 'strip exists'); assert.ok(s.paved > 0.8, `paved ${s.paved}`)
  const p = c.net.point(s, 50, 0, { x: 0, z: 0, tx: 0, tz: 0, y: 0, kind: 0, half: 0 }), off = Math.min(...c.w.nodes.map(n => Math.min(Math.abs(p.x - n[0]), Math.abs(p.z - n[2])))); assert.ok(off > 7.3 && off < 9.9, `on the footpath: ${off}`)
  let links = 0, ends = 0; for (const [id, k] of c.net.strips) if (k) for (const end of [0, 1] as const) { ends++; const l = c.net.link(id, end); if (l.round >= 0) links++ } assert.ok(links > ends * 0.8, `${links} of ${ends} ends go round a corner`)
  const o = new Float32Array(18), n = c.net.cross(p.x, p.z, 0, -p.tz * -1, p.tx * -1, o, 0); assert.ok(n >= 2, 'can cross'); assert.equal(o[2], 1)
})
test('numbers follow the hour', () => {
  const at = (h: number) => { const c = new Crowd(town(), { max: 200, radius: 150 }), r = rider(); run(c, r, 2, h); return c.n }
  const lunch = at(13), night = at(2), eve = at(18.5); assert.ok(lunch > 90, `lunch ${lunch}`); assert.ok(eve > 90, `evening ${eve}`); assert.ok(night < lunch * 0.12, `night ${night}`); assert.ok(busy(PLACE.OFFICE, 13) > 0.9)
})
test('a jump of the clock fills the street in front of the rider at once', () => {
  const c = new Crowd(town(), { max: 200, radius: 150 }), r = rider(200, 380), seen = () => { let k = 0; for (let i = 0; i < c.max; i++) if (c.st[i] && c.z[i] < r.z - 5 && c.z[i] > r.z - 60 && Math.abs(c.x[i] - r.x) < 30) k++; return k }
  const day = new Crowd(town(), { max: 200, radius: 150 }), q = rider(200, 380); let want = 0; run(day, q, 3, 9.3); for (let i = 0; i < day.max; i++) if (day.st[i] && day.z[i] < q.z - 5 && day.z[i] > q.z - 60 && Math.abs(day.x[i] - q.x) < 30) want++
  run(c, r, 5, 2.2); const night = seen(); run(c, r, 2, 9.3); assert.ok(seen() > want * 0.5, `${seen()} people ahead after the jump, ${night} at night, ${want} on a morning that started so`)
})
test('people keep apart, walk at human speed and never slide', () => {
  const c = new Crowd(town(), { max: 160, radius: 140 }), r = rider(); let close = 0, pairs = 0, fast = 0, seen = 0, slip = 0, steps = 0; run(c, r, 5)
  const px = c.x.slice(), pz = c.z.slice(), ph = c.pa.slice(), pc = c.ca.slice(), id = c.serial.slice(); let f = 0
  run(c, r, 40, 13, 0, () => {
    f++; for (let i = 0; i < c.max; i++) { if (!c.st[i]) continue; const v = Math.hypot(c.vx[i], c.vz[i]); seen++; if (v > 3.6) fast++
      if (id[i] === c.serial[i] && pc[i] === c.ca[i] && c.clipSpeed[c.ca[i]] > 0 && c.st[i] !== ST.OFF) { const d = Math.hypot(c.x[i] - px[i], c.z[i] - pz[i]); let dp = c.pa[i] - ph[i]; if (dp < -0.5) dp += 1; const foot = dp * c.clipSpeed[c.ca[i]] * c.clipDur[c.ca[i]] * c.tall[i]; if (d < 0.2) { slip += Math.abs(foot - d); steps += d } } px[i] = c.x[i]; pz[i] = c.z[i]; ph[i] = c.pa[i]; pc[i] = c.ca[i]; id[i] = c.serial[i] }
    if (f % 30 === 0) for (let i = 0; i < c.max; i++) if (c.st[i]) for (let j = i + 1; j < c.max; j++) if (c.st[j]) { const d = Math.hypot(c.x[i] - c.x[j], c.z[i] - c.z[j]); if (d < 3) { pairs++; if (d < 0.28) close++ } }
  })
  assert.equal(fast, 0, 'nobody flies'); assert.ok(seen > 1000); assert.ok(close / pairs < 0.03, `overlaps ${close} of ${pairs}`); assert.ok(slip / steps < 0.02, `foot slip ${(slip / steps * 100).toFixed(2)} %`)
  assert.ok(c.crossings > 3, `crossings ${c.crossings}`)
})
test('people stay where people walk', () => {
  const c = new Crowd(town(), { max: 160, radius: 140 }), r = rider(); let road = 0, all = 0; run(c, r, 5); run(c, r, 30, 13, 0, () => { for (let i = 0; i < c.max; i++) if (c.st[i] === ST.WALK) { all++; if (c.w.surf(c.x[i], c.z[i]) === 1 && Math.min(...[0, 1].map(k => { const q = k ? c.x[i] : c.z[i]; return Math.abs(q / 100 - Math.round(q / 100)) * 100 })) < 2) road++ } }); assert.ok(road / all < 0.02, `${road} of ${all} in the middle of the road`)
})
test('a bike coming at someone makes them jump aside; a direct hit only knocks them down for a while', () => {
  const c = new Crowd(town(), { max: 60, radius: 120 }), r = rider(200, 260); run(c, r, 1); c.clear(); (c as any).fill = 0
  const place = (x: number, z: number) => { const i = 0; (c as any).make(i, x, 0, z, 0, 0, 99); c.st[i] = ST.AT; c.act[i] = 0; c.t[i] = 1e6; c.n = 1; c.strip[i] = c.stripAt(x, z, 60); return i }
  Object.defineProperty(c, 'expected', { get: () => 0, set: () => {} })
  let i = place(208.6, 230); r.x = 208.7; r.z = 260; r.vz = -8; r.speed = 8; r.heading = 0; let jumped = false, x0 = c.x[i]; run(c, r, 5, 13, 0, () => { if (c.st[i] === ST.DODGE || c.st[i] === ST.SCATTER) jumped = true }); assert.ok(jumped, 'dodged'); assert.ok(Math.abs(c.x[i] - x0) > 0.4 || c.st[i] === ST.WALK, 'moved'); assert.equal(c.hits, 0)
  i = place(208.6, 230); c.calm[i] = 0; r.x = 208.6; r.z = 231.2; r.vz = -7; r.speed = 7; c.update(1 / 60, r, 13, 0); r.vz = 0; r.speed = 0; let fell = c.st[i] === ST.FALL; const clips = new Set<number>(); run(c, r, 9, 13, 0, () => { if (c.st[i] === ST.FALL) fell = true; clips.add(c.ca[i]) }); if (fell) { assert.ok(clips.has(CLIP.GETUP), 'got up'); assert.notEqual(c.st[i], ST.FALL) }
})
/** An empty street in which a test puts its own people. */
const stage = () => { const c = new Crowd(town(), { max: 60, radius: 120 }), r = rider(200, 260); run(c, r, 1); c.clear(); (c as any).fill = 0; Object.defineProperty(c, 'expected', { get: () => 0, set: () => {} }); c.anchors.length = 0
  const put = (i: number, x: number, z: number, st: number = ST.AT, act = 0) => { (c as any).make(i, x, 0, z, 0, 0, 99); c.st[i] = st; c.act[i] = act; c.t[i] = 1e6; c.strip[i] = c.stripAt(x, z, 60); c.calm[i] = 0; c.n = i + 1 }; return { c, r, put } }
const heard = (c: Crowd, kinds: Set<number>) => { for (let k = 0; k < c.nSaid; k++) kinds.add(c.said[k * 2 + 1]) }
test('a bike on the footpath scatters people and a guard whistles', () => {
  const { c, r, put } = stage(); for (let i = 0; i < 6; i++) put(i, 207.9 + (i % 3) * 0.75, 232 - i * 3); put(6, 211.5, 222, ST.AT, ACT.GUARD); r.x = 208.6; r.z = 262; r.vz = -5; r.speed = 5
  const moved = new Set<number>(), kinds = new Set<number>(); run(c, r, 11, 13, 0, () => { heard(c, kinds); for (let i = 0; i < 6; i++) if (c.st[i] === ST.SCATTER || c.st[i] === ST.DODGE) moved.add(i) })
  assert.ok(moved.size >= 5, `${moved.size} of 6 made way`); assert.equal(c.hits, 0, 'nobody hit'); assert.ok(kinds.has(SAY.WHISTLE), 'whistle')
  const quiet = stage(); quiet.put(0, 211.5, 222, ST.AT, ACT.GUARD); quiet.r.x = 200; quiet.r.z = 262; quiet.r.vz = -5; quiet.r.speed = 5; const none = new Set<number>(); run(quiet.c, quiet.r, 11, 13, 0, () => heard(quiet.c, none)); assert.ok(!none.has(SAY.WHISTLE), 'no whistle for a bike on the road')
})
test('horn turns heads near by and only there; a puddle makes people jump back and complain', () => {
  const { c, r, put } = stage(); for (let i = 0; i < 20; i++) put(i, 208.5, 250 - i * 1.1); for (let i = 20; i < 30; i++) put(i, 208.5, 180 - i); r.x = 200; c.lookFor.fill(0); c.horn(200, 260, 0, true, 28)
  let near = 0, far = 0; for (let i = 0; i < 30; i++) if (c.lookFor[i] > 0) i < 20 ? near++ : far++; assert.ok(near >= 10, `${near} of 20 look`); assert.equal(far, 0)
  const s = stage(); s.put(0, 208.5, 230); s.put(1, 208.5, 200); s.c.nSaid = 0; s.c.upset(207.2, 230, 2.6, SAY.SPLASH); assert.equal(s.c.st[0], ST.DODGE); assert.equal(s.c.st[1], ST.AT); assert.equal(s.c.said[1], SAY.SPLASH)
})
test('two people help a fallen rider and leave again', () => {
  const c = new Crowd(town(), { max: 120, radius: 130 }), r = rider(200, 160); run(c, r, 3); r.crash = true; run(c, r, 9); let h = 0, near = 0; for (let i = 0; i < c.max; i++) if (c.st[i] === ST.HELP) { h++; if (c.pd[i] < 2) near++ } assert.equal(h, 2); assert.ok(near >= 1, 'arrived'); r.crash = false; run(c, r, 8); h = 0; for (let i = 0; i < c.max; i++) if (c.st[i] === ST.HELP) h++; assert.equal(h, 0)
})
test('helpers arrive, bend down and talk even if the rider is up after two seconds', () => {
  let both = 0; const runs = 6; for (let seed = 1; seed <= runs; seed++) {
    const c = new Crowd(town(), { max: 120, radius: 130, seed }), r = rider(200, 166); run(c, r, 3); r.crash = true; r.vz = -7; r.speed = 7; const slide = () => { r.speed = Math.max(0, r.speed - 5 / 60); r.vz = -r.speed }, close = new Set<number>(), bent = new Set<number>(), spoke = new Set<number>(), who = new Set<number>()
    const see = () => { for (let i = 0; i < c.max; i++) if (c.st[i] === ST.HELP) { who.add(i); if (c.pd[i] < 2.6) close.add(i); if (c.ca[i] === CLIP.HELP) bent.add(i); if (c.ca[i] === CLIP.TALK) spoke.add(i) } }
    run(c, r, 2, 13, 0, () => { slide(); see() }); r.crash = false; run(c, r, 22, 13, 0, see); assert.equal(who.size, 2); for (const i of who) assert.notEqual(c.st[i], ST.HELP, 'left again'); if (close.size === 2 && bent.size === 2 && spoke.size === 2) both++
  }
  assert.ok(both >= runs - 1, `both came, bent down and talked in ${both} of ${runs} falls`)
})
test('helpers are not taken from behind a rail, and nobody runs after a rider who rides off', () => {
  const { c, r, put } = stage(); const w = c.w as any; w.push = (x: number, _y: number, z: number, _r: number) => Math.abs(z - 226) < 0.4 && x > 206; r.x = 208.5; r.z = 230; put(0, 208.5, 223.5); put(1, 208.9, 222.5); put(2, 208.5, 240); put(3, 208.6, 242)
  r.crash = true; run(c, r, 0.2); assert.deepEqual([0, 1, 2, 3].map(i => c.st[i] === ST.HELP), [false, false, true, true]); run(c, r, 0.5); r.crash = false; r.vz = -9; r.speed = 9; run(c, r, 4); assert.ok(![0, 1, 2, 3].some(i => c.st[i] === ST.HELP))
})
test('only a vendor complains about a stall', () => {
  const { c, put } = stage(); put(0, 208.5, 230); put(1, 208.5, 236); c.nSaid = 0; assert.equal(c.upset(208.5, 231, 9, SAY.STALL), -1); assert.equal(c.nSaid, 0); c.role[1] = ROLE.VENDOR; assert.equal(c.upset(208.5, 231, 9, SAY.STALL), 1); assert.equal(c.nSaid, 1)
})
test('nobody steps in front of a car', () => {
  const c = new Crowd(town(), { max: 160, radius: 140, seed: 5 }), r = rider(); run(c, r, 3); let hit = 0, z = 0
  run(c, r, 60, 13, 0, () => { z += 11 / 60; const o: number[] = []; for (let k = 0; k < 6; k++) { const q = ((z + k * 70) % 420) - 10; o.push(203, q, Math.PI, 2.1, 0.9, 0, 11, 197, 400 - q, 0, 2.1, 0.9, 0, -11) } c.veh.set(o); c.nVeh = o.length / VEH; for (let i = 0; i < c.max; i++) if (c.st[i]) for (let k = 0; k < c.nVeh; k++) if (Math.abs(c.x[i] - c.veh[k * VEH]) < 0.8 && Math.abs(c.z[i] - c.veh[k * VEH + 1]) < 2) hit++ })
  assert.ok(hit < 6, `${hit} frames inside a moving car`)
})
test('anchors fill, rain sends people to shelter, buses let people out', () => {
  const c = new Crowd(town(), { max: 160, radius: 140 }), r = rider(); c.anchors.push(anchor(ANCHOR.TEA, 208.5, 0, 150, -Math.PI / 2, PLACE.FOOD, () => c.rnd()), anchor(ANCHOR.GATE, 210, 0, 170, 0, PLACE.OFFICE, () => c.rnd()), anchor(ANCHOR.SHELTER, 209, 0, 230, 0, PLACE.ROAD, () => c.rnd()), anchor(ANCHOR.BUS, 208.2, 0, 120, -Math.PI / 2, PLACE.BUS, () => c.rnd()))
  run(c, r, 2); assert.ok(c.anchors[0].who.filter(v => v >= 0).length >= 3, 'tea drinkers'); assert.ok(c.anchors[1].who[0] >= 0, 'guard'); run(c, r, 25, 13, 0.8); assert.ok(c.anchors[2].who.filter(v => v >= 0).length >= 2, 'sheltering')
})
test('never slow and never allocating much', () => {
  const c = new Crowd(town(), { max: 200, radius: 150 }), r = rider(); run(c, r, 3); let ms = 1e9; for (let k = 0; k < 10; k++) { const t = performance.now(); let n = 0; run(c, r, 2, 13, 0, () => n++); ms = Math.min(ms, (performance.now() - t) / n) } // best of ten: the laptop is shared, other jobs must not fail this
  console.log(`# ${c.n} people, ${ms.toFixed(3)} ms a frame`); assert.ok(ms < 0.6, `${ms} ms`)
})
test('pigeons burst up when a bike passes, dogs give chase only for a while', () => {
  const c = new Crowd(town(), { max: 60, radius: 140 }), a = new Animals(c, 1), r = rider(200, 380); r.vz = -7; r.speed = 7; let flew = 0, chased = 0, long = 0; const since = new Map<number, number>()
  for (let k = 0; k < 6; k++) { r.z = 380; run(c, r, 45, 9, 0, () => { a.update(1 / 60, r, 9, 0); for (let i = 0; i < 96; i++) { if (a.kind[i] === BEAST.PIGEON && a.todo[i] === DO.FLY) flew++; if (a.kind[i] === BEAST.DOG) { if (a.todo[i] === DO.CHASE) { chased++; since.set(i, (since.get(i) ?? 0) + 1); long = Math.max(long, since.get(i)!) } else since.set(i, 0) } } }) }
  assert.ok(a.n > 5, `${a.n} animals`); assert.ok(flew > 0, 'flew'); assert.ok(long < 60 * 6, `chase ${long / 60} s`); console.log(`# ${a.n} animals, chased ${(chased / 60).toFixed(1)} s in all`)
})
test('nobody says the same thing twice, and speakers fit their lines', async () => {
  const { Talk } = await import('../src/people/talk.ts'), { readFileSync } = await import('node:fs'), lines = JSON.parse(readFileSync('src/people/lines.json', 'utf8')), t = new Talk(lines), c = new Crowd(town(), { max: 120, radius: 120 }), r = rider(); run(c, r, 2); c.pd.fill(3)
  let last = '', n = 0; for (let k = 0; k < 4000; k++) { c.time += 0.25; const i = k * 7 % c.max; if (c.st[i]) c.say(i, k % 12); const o = t.step(c, 0.25, { speed: 1, vehicle: 'cycle', free: false }); if (o) { n++; assert.notEqual(o.line[0], last); last = o.line[0]; assert.ok(o.line[3] && o.line[5], 'has words and a meaning') } } assert.ok(n > 20 && n < 400, `${n} lines in 1000 s`)
})

test('a queue in plain view does not melt away, and places get their people before the pavements do', () => {
  const c = new Crowd(town(), { max: 60, radius: 130 }), r = rider(200, 212); r.fz = -1; const Q = [0, 1, 2].map(k => anchor(ANCHOR.QUEUE, 196 + k * 1.5, 0, 192, 0, PLACE.MALL, () => 0.5, 'q' + k, 5)), S = anchor(ANCHOR.SEAT, 210, 0, 191, 0, PLACE.MALL, () => 0.5, 's', 3); c.anchors.push(...Q, S)
  const count = () => Q.reduce((n, A) => n + A.who.reduce((m, i) => m + (i >= 0 ? 1 : 0), 0), 0)
  run(c, r, 5, 18.5); const start = count(); assert.ok(start >= 5, `at first ${start}`); let least = 99; run(c, r, 90, 18.5, 0, () => { least = Math.min(least, count()) }); assert.ok(least >= 3, `at least ${least} of ${start}`)
  assert.ok(c.n <= c.max, `${c.n}`)
})
test('a place that turns up a moment after the start is filled although it is in view, later ones are not', () => {
  const late = (at: number) => { const c = new Crowd(town(), { max: 120, radius: 130 }), r = rider(200, 212); run(c, r, at, 18.5); const S = anchor(ANCHOR.VIEW, 204, 0, 192, 0, PLACE.MALL, () => 0.5, 'v', 6); c.anchors.push(S); run(c, r, 2, 18.5); return S.who.reduce((m, i) => m + (i >= 0 && c.st[i] === ST.AT ? 1 : 0), 0) }
  assert.ok(late(1) >= 2, `${late(1)}`); assert.equal(late(20), 0)
})
test('who sits on a bench on sloping ground sits level with it', () => {
  const w = town(); w.height = x => (x - 200) * 0.17; const c = new Crowd(w, { max: 60, radius: 130 }), r = rider(200, 205), A = anchor(ANCHOR.SEAT, 205, 0.85, 192, 0, PLACE.MALL, () => 0.5, 's', 3); c.anchors.push(A); run(c, r, 8, 18.5)
  const l = [...A.who].filter(i => i >= 0 && c.st[i] === ST.AT); assert.ok(l.length > 0); for (const i of l) assert.ok(Math.abs(c.y[i] - 0.85) < 0.01, `${c.y[i]}`)
})
test('on a bridge everybody stays on the footpath between the rails, however many walk together, and nobody visits the other side', () => {
  const w = town(); for (const e of w.edges) e.bridge = true; w.deck = (x, z) => { for (let k = 0; k < 5; k++) if (Math.abs(x - k * 100) < 10 || Math.abs(z - k * 100) < 10) return 0; return -1 }; w.deckWalk = () => [20, 1.8, 1.8]
  const c = new Crowd(w, { max: 150, radius: 130 }), r = rider(250, 230); r.free = true; let n = 0, out = 0, worst = 99
  run(c, r, 60, 18.5, 0, () => { if (c.frame < 120 || c.frame % 20) return; for (let i = 0; i < c.max; i++) if (c.st[i] === ST.WALK || c.st[i] === ST.FOLLOW) { const dx = Math.abs(c.x[i] - Math.round(c.x[i] / 100) * 100), dz = Math.abs(c.z[i] - Math.round(c.z[i] / 100) * 100); if (dx < 14 && dz < 14) continue; const t = Math.min(dx, dz); n++; if (t < 8.35) out++; worst = Math.min(worst, t) } })
  assert.ok(n > 300, `${n}`); assert.ok(out / n < 0.01, `${out} of ${n}, worst ${worst.toFixed(2)}`)
})
test('passengers come only from a train that has stopped, and out of view unless real stairs stand there', () => {
  const day = (hour: number, train: boolean, real: boolean, facing: number) => { const c = new Crowd(town(), { max: 150, radius: 130 }), r = rider(200, 220); r.fz = facing; r.free = true; run(c, r, 1, hour); c.doors.push({ x: 200, y: 0, z: 191, place: PLACE.METRO, w: 1, queue: 0, next: 0, owner: 'm', real }); let born = 0; const was = new Int32Array(c.max)
    const old = c.serial.slice(); void was; if (train) c.trainload(200, 191); run(c, r, 40, hour, 0, () => { for (let i = 0; i < c.max; i++) if (c.serial[i] !== old[i]) { old[i] = c.serial[i]; if (Math.hypot(c.x[i] - 200, c.z[i] - 191) < 3.5) born++ } }); return born }
  assert.equal(day(18, false, true, -1), 0, 'no train, nobody'); assert.equal(day(18, true, false, -1), 0, 'in view without stairs'); assert.ok(day(18, true, false, 1) > 3, 'behind the rider'); assert.ok(day(18, true, true, -1) > 3, 'down real stairs in view')
})
/** A stall with a seller and customers at the counter, as src/people/links.ts makes them. */
const stall = (c: Crowd, sells: number, x: number, z: number) => { const h = -Math.PI / 2, A = anchor(ANCHOR.CART, x, 0, z, h, PLACE.FOOD, () => c.rnd(), 'stall', 3); A.sells = sells; A.full = 1; c.anchors.push(A); return A }
test('tea is poured before anybody gets a glass, and the seller stays', () => {
  const c = new Crowd(town(), { max: 60, radius: 120 }), r = rider(200, 215), A = stall(c, SELLS.TEA, 209, 200); let poured = 0, gave = 0, before = 0, last = -1; const cups = () => A.who.slice(1).reduce((n, j) => n + (j >= 0 && c.st[j] === ST.AT && c.gear[j] & GEAR.CUP ? 1 : 0), 0); let had = 0
  run(c, r, 90, 13, 0, () => { const v = A.who[0]; if (v < 0) return; const w = c.want[v]; if (w !== last) { if (w === CLIP.POUR) poured++; if (w === CLIP.GIVE) { gave++; assert.equal(last, CLIP.POUR, 'a glass handed over that was not poured') } last = w } const n = cups(); if (n > had && !gave) before++; had = n })
  assert.ok(A.who[0] >= 0, 'seller'); assert.ok(poured >= 3, `poured ${poured}`); assert.ok(gave >= 1, `gave ${gave}`); assert.equal(before, 0)
})
test('food is packed and handed over, buyers go away with it and others come', () => {
  const c = new Crowd(town(), { max: 60, radius: 120 }), r = rider(200, 215), A = stall(c, SELLS.FOOD, 209, 200), buyers = new Set<number>(); const gone = new Set<number>(); let gave = 0, last = -1, off = 0; const was = new Map<number, number>(); run(c, r, 1); A.full = 1
  run(c, r, 180, 13, 0, () => { const v = A.who[0]; if (v >= 0) { if (c.want[v] === CLIP.GIVE && last !== CLIP.GIVE) gave++; last = c.want[v] } for (let q = 1; q < A.cap; q++) { const j = A.who[q], w = was.get(q) ?? -1; if (j >= 0) buyers.add(j * 1000 + c.serial[j]); if (w >= 0 && j !== w && c.st[w] && c.gear[w] & GEAR.BAG) { off++; gone.add(w * 1000 + c.serial[w]) } if (j >= 0 && j !== w) assert.ok(!gone.has(j * 1000 + c.serial[j]), 'somebody who has a parcel buys again'); was.set(q, j) } })
  assert.ok(gave >= 4, `handed over ${gave}`); assert.ok(off >= 1, `went off with a parcel: ${off}`); assert.ok(buyers.size > A.cap - 1, `${buyers.size} buyers at ${A.cap - 1} places`)
})
test('at closing time the seller leaves the kiosk by its side door and the customers walk off; in the morning somebody is in there', () => {
  const w = town(), X = 209, Z = 200, at = (lx: number, lz: number) => [X + lz, Z + lx] as [number, number] // the kiosk looks to -x, at the road: its own z runs along world x
  const walls = [[-0.975, 0.675, 0.975, 0.675], [0.975, 0.675, 0.975, 0.1], [0.975, -0.5, 0.975, -0.675], [0.975, -0.675, -0.975, -0.675], [-0.975, -0.675, -0.975, 0.675]].map(q => [...at(q[0], -q[1]), ...at(q[2], -q[3])])
  w.push = (x, _y, z, r, o) => { let hit = false; o[0] = o[1] = 0; for (const [a, b, c, d] of walls) { const l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x + o[0] - a) * (c - a) + (z + o[1] - b) * (d - b)) / l)), dx = x + o[0] - a - (c - a) * t, dz = z + o[1] - b - (d - b) * t, D = Math.hypot(dx, dz) || 1e-3; if (D < r) { o[0] += dx / D * (r - D); o[1] += dz / D * (r - D); hit = true } } return hit }
  const c = new Crowd(w, { max: 60, radius: 120 }), r = rider(200, 215), out = [...at(0.7, 0.2), 2, ...at(1.5, 0.2), 2], make = () => { const S = [...at(0, 0.2), -Math.PI / 2, ACT.VENDOR, ...at(-0.5, -1.3), Math.PI / 2, ACT.CUSTOMER, ...at(0.4, -1.35), Math.PI / 2, ACT.CUSTOMER], A = { ...anchor(ANCHOR.TEA, X, 0, Z, -Math.PI / 2, PLACE.FOOD, () => 0.5, 'pan'), cap: 3, slot: Float32Array.from([...S, 0, 0, 0, 0]), who: new Int16Array(3).fill(-1), sells: SELLS.GOODS, manned: true, out }; c.anchors.push(A); return A }
  const inside = (i: number) => Math.abs(c.z[i] - Z) < 0.95 && Math.abs(c.x[i] - X) < 0.65; let A = make(); run(c, r, 10, 13); const v = A.who[0], id = c.serial[v]; assert.ok(v >= 0 && inside(v), 'the seller stands in the kiosk'); const cust = [...A.who.slice(1)].filter(j => j >= 0); assert.ok(cust.length > 0)
  c.close('pan'); let left = -1, t = 0; run(c, r, 7, 13, 0, () => { t += 1 / 60; if (left < 0 && !inside(v)) left = t; assert.ok(c.serial[v] === id && c.fade[v] > 0.9, 'he does not fade away') }); assert.ok(left > 0 && left < 7, `out of the door after ${left.toFixed(1)} s`); for (const j of cust) assert.ok(c.fade[j] > 0.9, 'customers do not vanish')
  run(c, r, 4, 13); A = make(); run(c, r, 1); const n = A.who[0]; assert.ok(n >= 0 && inside(n) && c.fade[n] > 0.9, 'in the morning somebody stands behind the shutter that goes up'); assert.ok([...A.who.slice(1)].every(j => j < 0 || c.st[j] === ST.PATH), 'customers come on foot')
})
test('a cart that opens in view gets its seller from the street, on foot', () => {
  const c = new Crowd(town(), { max: 90, radius: 120 }), r = rider(200, 215); run(c, r, 6, 13); const A = stall(c, SELLS.TEA, 209, 200); A.manned = true; A.out = [210.05, 201.55, 0]; let t = 0, came = -1, blink = 0
  run(c, r, 120, 13, 0, () => { t += 1 / 60; const s = A.who[0]; if (s >= 0 && came < 0 && c.st[s] === ST.AT) came = t; if (s >= 0 && came < 0 && c.fade[s] < 0.9 && Math.hypot(c.x[s] - A.x, c.z[s] - A.z) < 20) blink++ }); assert.ok(came > 2, `came after ${came.toFixed(0)} s`); assert.equal(blink, 0)
})
test('nobody strolls through a flower bed beside the footpath, not even the second of a pair', () => {
  // the bed: beyond 1.5 m of the footpath of the middle street, all along, with a gap at the crossings
  const bed = (x: number, z: number) => { const d = Math.abs(x - 200); return d > 8.6 && d < 10.6 && Math.abs(z % 100 - 50) < 36 }, run1 = (soft: boolean) => { const v = town(), was = v.surf; v.surf = (x, z) => bed(x, z) ? 16 : was(x, z); if (soft) v.soft = bed; const c = new Crowd(v, { max: 160, radius: 130 }), r = rider(200, 215); let inBed = 0, all = 0, still = 0; const px = new Float32Array(400), pz = new Float32Array(400); run(c, r, 5, 18); let f = 0
    run(c, r, 60, 18, 0, () => { if (f++ % 30) return; for (let i = 0; i < c.max; i++) if (c.st[i] && Math.abs(c.x[i] - 200) < 14) { all++; if (bed(c.x[i], c.z[i]) && Math.abs(c.x[i] - 200) > 8.9) inBed++; if (c.st[i] === ST.WALK && Math.hypot(c.x[i] - px[i], c.z[i] - pz[i]) < 0.03) still++; px[i] = c.x[i]; pz[i] = c.z[i] } }); return { share: inBed / all, still: still / all, all } }
  const a = run1(false), b = run1(true); assert.ok(b.all > 500, `${b.all} looks`); assert.ok(a.share > 0.012, `without the rule ${(a.share * 100).toFixed(1)} % stand in the bed`); assert.ok(b.share < 0.006, `with it ${(b.share * 100).toFixed(1)} %`); assert.ok(b.still < a.still + 0.05, `held up: ${b.still.toFixed(2)} against ${a.still.toFixed(2)}`)
})
test('helpers crouch clear of rider, machine and one another, and face the rider', () => {
  for (const off of [[0, 0], [1.4, 0.6], [-2.5, 1]]) { const c = new Crowd(town(), { max: 120, radius: 120 }), r = rider(205.5, 215); run(c, r, 6, 18); r.heading = 0.4; r.crash = true; r.bx = r.x + off[0]; r.bz = r.z + off[1]; let bent = 0, bad = 0, two = 0, turned = 0, near = 9
    run(c, r, 16, 18, 0, () => { const l: number[] = []; for (let i = 0; i < c.max; i++) if (c.st[i] === ST.HELP && c.want[i] === CLIP.HELP && Math.hypot(c.vx[i], c.vz[i]) < 0.1) l.push(i); for (const i of l) { bent++; const d = Math.hypot(c.x[i] - r.bx!, c.z[i] - r.bz!), hx = Math.sin(r.heading), hz = -Math.cos(r.heading), al = Math.max(-0.9, Math.min(0.9, (c.x[i] - r.x) * hx + (c.z[i] - r.z) * hz)), m = Math.hypot(c.x[i] - r.x - hx * al, c.z[i] - r.z - hz * al); near = Math.min(near, d, m); if (d < 0.7 + 0.3 || m < 0.7 || d > 2.7) bad++; if (Math.abs(Math.atan2(Math.sin(c.h[i] - Math.atan2(r.bx! - c.x[i], -(r.bz! - c.z[i]))), Math.cos(c.h[i] - Math.atan2(r.bx! - c.x[i], -(r.bz! - c.z[i]))))) < 0.5) turned++ } if (l.length === 2) { two++; if (Math.hypot(c.x[l[0]] - c.x[l[1]], c.z[l[0]] - c.z[l[1]]) < 1) bad++ } })
    assert.ok(two > 60, `both crouch: ${two} frames`); assert.equal(bad, 0, `too close: ${bad} of ${bent}, nearest ${near.toFixed(2)} m`); assert.ok(turned > bent * 0.8, 'they face the rider') }
})
test('an auto that waits at the kerb gets its passenger, one party, on foot and to the door; nobody comes through a bed or from far away', () => {
  const c = new Crowd(town(), { max: 200, radius: 150 }), r = rider(200, 230); run(c, r, 6, 18)
  let i = -1, x = 0, z = 0; for (let k = 0; k < 40 && i < 0; k++) { x = 206.6; z = 215 + k * 2; i = c.board(x, z, 20); if (i < 0) run(c, r, 1, 18) } assert.ok(i >= 0, 'somebody comes')
  const d0 = Math.hypot(c.x[i] - x, c.z[i] - z), who = c.serial[i]; assert.ok(d0 <= 16, `from ${d0.toFixed(1)} m`); let best = d0, step = 0, px = c.x[i], pz = c.z[i], secs = 0
  run(c, r, 20, 18, 0, () => { if (c.serial[i] !== who || !c.st[i]) return; best = Math.min(best, Math.hypot(c.x[i] - x, c.z[i] - z)); step = Math.max(step, Math.hypot(c.x[i] - px, c.z[i] - pz)); px = c.x[i]; pz = c.z[i]; secs += 1 / 60 })
  assert.ok(best < 0.7, `came as near as ${best.toFixed(2)} m`); assert.ok(step < 0.08, `never jumps: ${step.toFixed(3)} m a frame`); assert.ok(secs < 19.5, `is gone after ${secs.toFixed(0)} s`)
  const w = town(); w.soft = () => true; const b = new Crowd(w, { max: 200, radius: 150 }), q = rider(200, 230); run(b, q, 4, 18); assert.equal(b.board(206.6, 230, 20), -1)
})
test('at a bus stop people get off through the front door, then those who wait get in through it; nobody appears or vanishes outside the bus', () => {
  const c = new Crowd(town(), { max: 160, radius: 140 }), r = rider(200, 160); c.anchors.push(anchor(ANCHOR.BUS, 208.6, 0, 120, -Math.PI / 2, PLACE.BUS, () => c.rnd())); run(c, r, 4, 9); const A = c.anchors[0], waiting = () => [...A.who].filter(i => i >= 0).length, before = waiting(); assert.ok(before >= 3, `${before} wait`)
  // the bus stands in the left lane and points south, its left side to the stop
  const V = c.veh, bx = 205.5, bz = 121; c.nVeh = 1; V.fill(0, 0, VEH); V[0] = bx; V[1] = bz; V[2] = Math.PI; V[3] = 5.5; V[4] = 1.25; let left = 22; c.busLeft = (x, z) => Math.hypot(x - bx, z - bz) < 7 ? left : 0
  const was = new Map<number, number>(), seen = new Uint8Array(c.max); let off = 0, on = 0, bad = ''; const inBus = (i: number) => Math.abs(c.x[i] - bx) < 1.25 + 0.05 && Math.abs(c.z[i] - bz) < 5.5
  for (let i = 0; i < c.max; i++) seen[i] = c.st[i] ? 1 : 0
  run(c, r, 24, 9, 0, () => { left -= 1 / 60; for (let i = 0; i < c.max; i++) { const near = Math.hypot(c.x[i] - bx, c.z[i] - bz) < 9; if (c.st[i] && !seen[i] && near) { if (inBus(i)) off++; else bad ||= `appears at ${c.x[i].toFixed(1)}, ${c.z[i].toFixed(1)}` } if (c.st[i] && near && c.fadeTo[i] === 0 && !was.has(i * 1e4 + c.serial[i])) { was.set(i * 1e4 + c.serial[i], 1); if (inBus(i)) on++; else bad ||= `vanishes at ${c.x[i].toFixed(1)}, ${c.z[i].toFixed(1)}` } seen[i] = c.st[i] ? 1 : 0 } })
  assert.equal(bad, ''); assert.ok(off >= 1 && off <= 4, `${off} got off`); assert.ok(on >= 2, `${on} of ${before} got in`)
})
test('a small child walks at the hand of whoever leads it: hands meet, let go at a stop, and nobody is dragged', () => {
  const c = new Crowd(town(), { max: 160, radius: 140 }), r = rider(200, 160); r.free = true; run(c, r, 1, 18); const g = c as any; g.clear(); for (let k = 0; k < 160 && c.held.filter((p, i) => c.st[i] && p >= 0).length < 9; k++) { const s = g.live[k % g.live.length], q = 5 + (k * 7) % 40; if (q < s.s1 - 5) { const p = c.net.point(s, q, 0, {} as never) as any; g.group(p.x, p.z, 0, PLACE.MALL, s.id, q, 99) } } let pairs = 0, joined = 0, worst = 0, lost = 0, jump = 0; const px = new Float32Array(c.max), pz = new Float32Array(c.max), was = new Int32Array(c.max).fill(-1)
  run(c, r, 40, 18, 0, () => { for (let i = 0; i < c.max; i++) { if (!c.st[i]) { was[i] = -1; continue } const p = c.held[i]; if (Number.isNaN(c.palm[i * 2])) { c.palm[i * 2] = c.child[i] ? 0.2 : -0.27; c.palm[i * 2 + 1] = -0.1 } if (p >= 0) pairs++
    if (p >= 0 && c.grasp[i]) { joined++; const C = Math.cos(c.h[p]), S = Math.sin(c.h[p]), a = -0.27 - 0.2; const d = Math.hypot(c.x[p] + C * a - c.x[i], c.z[p] + S * a - c.z[i]); worst = Math.max(worst, d); if (d > 0.05) lost++; assert.ok(c.st[p] === ST.WALK || c.st[p] === ST.PATH) }
    if (was[i] === c.serial[i]) jump = Math.max(jump, Math.hypot(c.x[i] - px[i], c.z[i] - pz[i])); was[i] = c.serial[i]; px[i] = c.x[i]; pz[i] = c.z[i] } })
  assert.ok(pairs > 1000, `${pairs} moments with a small child`); assert.ok(joined > pairs * 0.4, `${joined} of ${pairs} hand in hand`); assert.ok(lost < joined * 0.08 && worst < 0.3, `${lost} of ${joined} apart, ${worst.toFixed(2)} m`); assert.ok(jump < 0.13, `jump of ${jump.toFixed(2)} m`)
})
test('a wall or a pillar that arrives later clears the places it stands on, and nobody comes back to them', () => {
  const w = town() as any, push = w.push, c = new Crowd(w, { max: 160, radius: 140 }), r = rider(200, 160); c.anchors.push(anchor(ANCHOR.BUS, 208.6, 0, 120, -Math.PI / 2, PLACE.BUS, () => c.rnd())); run(c, r, 6, 18); const A = c.anchors[0]; let q = 0; while (q < A.cap && A.who[q] < 0) q++; assert.ok(q < A.cap, 'somebody waits')
  const X = A.slot[q * 4], Z = A.slot[q * 4 + 1], R = 0.45; w.push = (x: number, y: number, z: number, rad: number, out: Float32Array) => { const hit = push(x, y, z, rad, out), dx = x - X, dz = z - Z, d = Math.hypot(dx, dz); if (d >= R + rad) return hit; const k = R + rad - d; if (!hit) out[0] = out[1] = 0; out[0] += (d > 1e-3 ? dx / d : 1) * k; out[1] += (d > 1e-3 ? dz / d : 0) * k; return true }
  run(c, r, 8, 18); let inside = 0, looks = 0; run(c, r, 40, 18, 0, () => { for (let i = 0; i < c.max; i++) if (c.st[i] && c.fadeTo[i] && c.pd[i] < 80) { looks++; if (Math.hypot(c.x[i] - X, c.z[i] - Z) < R) inside++ } }); assert.ok(looks > 1000); assert.ok(inside < 6, `${inside} of ${looks} looks inside the pillar`); assert.ok([...A.who].some(i => i >= 0), 'the other places are still used')
})
test('people on a raised floor stand on it, stay there whatever happens below, and nobody walks up or down', async () => {
  const { Links } = await import('../src/people/links.ts'), c = new Crowd(town(), { max: 160, radius: 140 }), r = rider(200, 160), L = new Links(); assert.ok(L.mark(c, 'wait', { x: 212, z: 140, h: 90, n: 8, y: 12.4 }, 'zz/wait0')); const A = c.anchors[0]; assert.ok(A.raised); assert.equal(A.y, 12.4)
  run(c, r, 5, 18); const up = () => { const l: number[] = []; for (let i = 0; i < c.max; i++) if (c.st[i] && c.y[i] > 6) l.push(i); return l }, was = up().map(i => c.serial[i]); assert.ok(was.length >= 3, `${was.length} up there`)
  run(c, { ...r, x: 212, z: 141, vx: 3, vz: 0, speed: 3 }, 6, 18, 0.9, () => { for (let i = 0; i < c.max; i++) if (c.st[i] && c.anc[i] === 0) assert.ok(Math.abs(c.y[i] - 12.4) < 1e-4, `at ${c.y[i]} m`); for (const i of up()) assert.equal(c.st[i], ST.AT) }); const now = up().map(i => c.serial[i]); assert.ok(was.filter(s => !now.includes(s)).length === 0, 'the same people are still there')
})
test('a house that arrives later across the footpath: the line goes round it by the road, people walk there, and nobody treads on the spot', () => {
  // walls and posts as in src/core/solids.ts: a house of 8 x 12 m over the footpath of the street at x 200, its front 0.6 m from the kerb, and a post in the middle of the footpath farther on
  const w = town() as any, seg: number[][] = [], posts = [[208.4, 170, 0.15]]; const box = (x0: number, z0: number, x1: number, z1: number) => seg.push([x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0])
  const near = (x: number, z: number) => { let b = 9; for (const [a, c, d, e] of seg) { const l = (d - a) ** 2 + (e - c) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (d - a) + (z - c) * (e - c)) / l)); b = Math.min(b, Math.hypot(x - a - (d - a) * t, z - c - (e - c) * t)) } for (const [X, Z, R] of posts) b = Math.min(b, Math.hypot(x - X, z - Z) - R); return b }
  let on = 0; w.walls = () => on; w.push = (x: number, _y: number, z: number, r: number, o: Float32Array) => { o[0] = o[1] = 0; if (!on) return false; let hit = false; for (let k = 0; k < 4; k++) { const d = near(x + o[0], z + o[1]); if (d >= r - 1e-4) break; hit = true; const e = 0.01, gx = near(x + o[0] + e, z + o[1]) - near(x + o[0] - e, z + o[1]), gz = near(x + o[0], z + o[1] + e) - near(x + o[0], z + o[1] - e), L = Math.hypot(gx, gz) || 1; o[0] += gx / L * (r - d); o[1] += gz / L * (r - d) } return hit }
  w.between = (x: number, z: number, X: number, Z: number) => { let n = 0; if (on) for (const [a, c, d, e] of seg) { const dx = X - x, dz = Z - z, ex = d - a, ez = e - c, den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue; const t = ((a - x) * ez - (c - z) * ex) / den, u = ((a - x) * dz - (c - z) * dx) / den; if (t > 0 && t < 1 && u >= 0 && u < 1) n++ } return n }
  const c = new Crowd(w, { max: 160, radius: 140 }), r = rider(200, 160); run(c, r, 3, 18); const s = c.net.get(c.net.near(205, 140, 60, new Set()).values().next().value! * 2 + 1)!; assert.ok(s, 'there is a footpath')
  box(207.6, 130, 215.6, 142); on = 1; run(c, r, 12, 18); let inside = 0, touch = 0, looks = 0, past = 0; const from = new Map<number, number>(), still = new Map<number, [number, number, number]>(); let treads = 0
  run(c, r, 60, 18, 0, () => { for (let i = 0; i < c.max; i++) { if (!c.st[i] || !c.fadeTo[i] || c.pd[i] > 80) { still.delete(i * 1000 + c.serial[i] % 1000); continue } looks++; const x = c.x[i], z = c.z[i], id = i * 1000 + c.serial[i] % 1000; if (x > 207.8 && x < 215.4 && z > 130.2 && z < 141.8) inside++; if (near(x, z) < 0.16) touch++; if (Math.abs(x - 207) < 3) { if (z < 128) { if (from.get(id) === 1) past++; from.set(id, -1) } else if (z > 144 && z < 160) { if (from.get(id) === -1) past++; from.set(id, 1) } }
    if (c.st[i] === ST.WALK) { const q = still.get(id); if (!q || Math.hypot(q[0] - x, q[1] - z) > 0.6) still.set(id, [x, z, c.time]); else if (c.time - q[2] > 14) treads++ } else still.delete(id) } })
  assert.ok(looks > 5000); assert.ok(inside < looks * 0.002, `${inside} of ${looks} looks inside the house`); assert.ok(touch < looks * 0.004, `${touch} of ${looks} with a shoulder in the wall`); assert.ok(past >= 2, `${past} walked past it`); assert.ok(treads < 5, `${treads} looks at somebody who does not get on`)
})
/** Two streets 100 m long going north at x 0 and 100; footpaths where `path` says so. */
function twin(path: (x: number) => boolean) {
  const mk = (id: number, x: number): NetEdge => { const pts: [number, number, number][] = []; for (let k = 0; k <= 10; k++) pts.push([x, 0, -k * 10]); return { id, a: id * 2, b: id * 2 + 1, pts, w: 7, oneway: false, cls: 'residential', len: 100, cum: Float32Array.from(pts.map((_, k) => k * 10)), bridge: false, tunnel: false, layer: 0, lanes: 2 } }
  const near = (x: number) => Math.abs(x) < 50 ? x : x - 100
  return { nodes: [[0, 0, 0, 0], [0, 0, -100, 0], [100, 0, 0, 0], [100, 0, -100, 0]], edges: [mk(0, 0), mk(1, 100)], surf: (x: number) => Math.abs(near(x)) < 3.5 ? 1 : Math.abs(near(x)) < 6.5 && path(near(x)) ? 6 : 0, height: () => 0, deck: () => -1, deckWalk: () => [0, 0, 0] as const }
}
test('a street with a footpath on one side only gets it while riding too, whichever side is worked out first', () => {
  for (const east of [true, false]) { const w = twin(x => east ? x > 0 : x < 0), both = new Net(w), half = new Net(w); both.build(0); for (let k = 0; k < 3; k++) half.build(0, true); assert.ok(half.has(0)); for (const id of [0, 1]) assert.equal(!!half.get(id), !!both.get(id), `side ${id}, footpath ${east ? 'east' : 'west'}`); assert.ok(half.get(east ? 1 : 0)) }
})
test('a wall that comes while a line is half checked is seen, a gate far away costs no new look', () => {
  let version = 1, wall: number[] | null = null; const w = { ...twin(() => true), walls: () => version, wallsNear: (x: number, z: number, r: number) => wall && Math.hypot(x - wall[0], z - wall[1]) < r + 1 ? 7 : 0, push: (x: number, _y: number, z: number, r: number, o: Float32Array) => { if (!wall) return false; const dx = x - wall[0], dz = z - wall[1], d = Math.hypot(dx, dz) || 1e-3, R = 0.6; if (d >= r + R) return false; o[0] = dx / d * (r + R - d); o[1] = dz / d * (r + R - d); return true } }
  const n = new Net(w); n.build(0); n.build(1); const A = n.get(1)!, B = n.get(3)!, x0 = A.x[6]; assert.ok(n.stale(A)); assert.ok(!n.fit(A, 12)); wall = [A.x[6], A.z[6]]; version++; n.fit(B, 12); let g = 0; while (!n.fit(A, 12) && g++ < 9); assert.ok(n.stale(A), 'the first part of it was looked at before the wall was there')
  while (!n.fit(A, 12) && g++ < 20); assert.ok(!n.stale(A)); assert.ok(Math.abs(A.x[6] - x0) > 0.5, `the line moved by ${Math.abs(A.x[6] - x0).toFixed(2)} m`); while (!n.fit(B, 12) && g++ < 40); version++; assert.ok(!n.stale(B), 'nothing changed beside this one'); assert.equal(B.walls, version); wall = null; version++; assert.ok(n.stale(A), 'the wall is gone'); while (!n.fit(A) && g++ < 50); assert.equal(A.x[6], x0, 'and the line is where it was')
})
test('a queue closes up over a place that is given up, and grows behind its last one', () => {
  const c = new Crowd(town(), { max: 160, radius: 140 }), r = rider(200, 160); const A = anchor(ANCHOR.QUEUE, 208.5, 0, 140, 0, PLACE.MALL, () => c.rnd(), 'q', 9); A.full = 1; c.anchors.push(A); run(c, r, 2, 18); A.slot[2 * 4 + 2] = NaN; A.slot[5 * 4 + 2] = NaN; run(c, r, 1.5, 18) // who stood on them goes
  // nobody may drop out of the middle: before, whoever moved up on to the closed place was sent away. (Those who have waited long enough leave after 80 s at the earliest.)
  let head = 0, lost = 0, was = [...A.who]; run(c, r, 70, 18, 0, () => { const l = [...A.who]; was.forEach((i, q) => { if (i >= 0 && !l.includes(i)) { if (q) lost++; else head++ } }); was = l; assert.ok(l[2] < 0 || c.time < 6, 'nobody goes to the closed place') }); assert.ok(head >= 4, `${head} went in at the head`); assert.equal(lost, 0, `${lost} dropped out of the middle`); assert.ok([...A.who].some((i, q) => i >= 0 && q > 2), 'people behind the gap')
})
test('trains and cabs: a train unloads once at a stop, a cab gets only who got in, and only the cab that stood there', async () => {
  const { Links } = await import('../src/people/links.ts'), c = new Crowd(town(), { max: 160, radius: 140 }), r = rider(200, 160), L = new Links() as any, out: number[][] = [], got: number[][] = []; const cab = { x: 206.4, y: 0, z: 150, left: 30, id: 42, front: true, auto: false }; let cabs = [cab]
  L.traffic = { trains: [{ id: 5, station: 0, doors: true }], METRO: [{ x: 1, z: 2 }], cabsAt: () => cabs, boarded: (id: number, n: number) => { got.push([id, n]); return true } }; const load = c.trainload.bind(c); c.trainload = ((x: number, z: number) => { out.push([x, z]); return load(x, z) }) as typeof c.trainload
  const S = { shelters: [] } as any; run(c, r, 4, 18); cabs = []; L.update(c, S, r); L.traffic.trains.unshift({ id: 6, station: 0, doors: false }); L.update(c, S, r); assert.equal(out.length, 1, 'a new train in front of the list does not unload the one that stands')
  const send = () => { const i = c.board(cab.x, cab.z, 30); assert.ok(i >= 0, 'somebody takes the cab'); L.on.push([i, c.serial[i], 42, 1, cab.x, cab.z]); return i }; cabs = []
  let i = send(); (c as any).backToStrip(i); L.update(c, S, r); assert.equal(L.on.length, 0); c.st[i] = 0; L.update(c, S, r); assert.equal(got.length, 0, 'they turned back: no passenger')
  run(c, r, 3, 18); i = send(); for (let k = 0; k < 60 * 30 && L.on.length; k++) { run(c, r, 1 / 60, 18); cabs = [{ ...cab, front: false }]; L.update(c, S, r); if (got.length) break } assert.deepEqual(got, [[42, 1]], 'they got in')
  run(c, r, 3, 18); i = send(); for (let k = 0; k < 60 * 30 && L.on.length; k++) { run(c, r, 1 / 60, 18); cabs = [{ ...cab, id: 43, front: false }]; L.update(c, S, r) } assert.equal(got.length, 1, 'another car stands there now')
})
test('a clock that races to the night empties the street, one that races to the morning fills it, and nobody pops', () => {
  const c = new Crowd(town(), { max: 189, radius: 135 }), r = rider(200, 160); for (let k = 0; k < 5; k++) c.anchors.push(anchor(ANCHOR.BUS, 208.6, 0, 100 + k * 25, -Math.PI / 2, PLACE.BUS, () => c.rnd()))
  let hour = 18.5, jump = 0; const fade = new Float32Array(c.max), who = new Int32Array(c.max), walkers = () => { let n = 0; for (let i = 0; i < c.max; i++) if (c.st[i] && c.anc[i] < 0 && c.fadeTo[i]) n++; return n }, there = () => c.anchors.reduce((n, A) => n + [...A.who].filter(i => i >= 0).length, 0)
  const go = (secs: number, to: number) => { const n = Math.round(secs * 60), d = ((to - hour + 24) % 24) / n; for (let k = 0; k < n; k++) { hour = (hour + d) % 24; for (let i = 0; i < c.max; i++) { fade[i] = c.st[i] ? c.fade[i] : 0; who[i] = c.serial[i] } c.update(1 / 60, r, hour, 0); for (let i = 0; i < c.max; i++) if (c.pd[i] < 55 && (c.st[i] && c.serial[i] === who[i] ? Math.abs(c.fade[i] - fade[i]) > 0.05 : fade[i] > 0.05)) jump++ } }
  go(6, 18.5); jump = 0; const evening = walkers(), stood = there(); go(5, 2); go(4, 2); assert.ok(evening > 60 && stood > 10, `${evening} and ${stood} in the evening`); assert.ok(walkers() <= c.wanted * 1.3 + 4, `${walkers()} walk at two, ${c.wanted.toFixed(0)} wanted`); assert.ok(there() < stood * 0.35, `${there()} of ${stood} still wait for a bus`)
  go(5, 9); go(4, 9); assert.ok(walkers() > c.wanted * 0.7, `${walkers()} walk at nine, ${c.wanted.toFixed(0)} wanted`); assert.equal(jump, 0, `${jump} people came or went at once`)
})
