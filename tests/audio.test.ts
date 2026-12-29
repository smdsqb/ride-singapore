import test from 'node:test'
import assert from 'node:assert/strict'
import { follow, known, motorGain, motorRate, type Known } from '../src/audio/metro.ts'
import { Street, type Cab, type Door, type Stall } from '../src/audio/street.ts'
import { Metro } from '../src/traffic/metro.ts'
import { readFileSync, statSync } from 'node:fs'
import { BEDS, VoiceTable, airCutoff, bazaar, blendRpm, distGain, doppler, freewheelRate, hornsWanted, meals, mixBeds, nearestSlots, nextGap, panOf, roadLevel, roomOf, rpmMix, rush, scoreOf, stepBox, toDb, windGain, xfA, xfB, type Place } from '../src/audio/math.ts'
import { OWN, SPOTS, placesOf, spotGain } from '../src/audio/places.ts'
import { Ambience } from '../src/audio/ambience.ts'
import { Bank, type SoundInfo } from '../src/audio/bank.ts'
import { Emitters, MOTORS, guessKind } from '../src/audio/emitters.ts'

const T = JSON.parse(readFileSync('public/assets/audio/audio.json', 'utf8')).sounds as Record<string, SoundInfo>
const near = (a: number, b: number, e: number, m = '') => assert.ok(Math.abs(a - b) <= e, `${m} ${a} is not ${b} +- ${e}`)
const place = (o: Partial<Place>): Place => ({ deck: 0, major: 0, junction: 0, lake: 0, campus: 0, market: 0, mall: 0, green: 0, under: 0, height: 0, ...o })
const mix = (p: Partial<Place>, h: number, rain = 0, wet = rain) => { const o = new Float32Array(BEDS.length); mixBeds(place(p), h, rain, o, wet); return Object.fromEntries(BEDS.map((b, i) => [b, o[i]])) }

test('distance: 6 dB per doubling, silent at max, never rising', () => {
  near(toDb(distGain(8, 4, 200)), -6.02, 0.1); assert.equal(distGain(200, 4, 200), 0); let last = 2; for (let d = 0; d < 210; d += 0.5) { const g = distGain(d, 4, 200); assert.ok(g <= last + 1e-9); last = g }
  assert.ok(airCutoff(10) > airCutoff(100) && airCutoff(1000) >= 700)
})
test('Doppler: approaching is higher, leaving lower, crossing unchanged', () => {
  near(doppler(0, -1, 0, 15, 0, 0), 349 / 334, 1e-6); near(doppler(0, -1, 0, -15, 0, 0), 349 / 364, 1e-6); near(doppler(1, 0, 0, 20, 0, 0), 1, 1e-9); near(doppler(0, -1, 5, -5, 5, -5), 1, 1e-9, 'riding along')
})
test('panning: right is right, no jump through the head', () => { assert.ok(panOf(5, 0, 5) > 0.8); assert.ok(panOf(-5, 0, 5) < -0.8); near(panOf(0.1, 0, 0.1), 0, 1e-6) })
test('crossfade keeps power', () => { for (let t = 0; t <= 1; t += 0.05) near(xfA(t) ** 2 + xfB(t) ** 2, 1, 1e-9) })

for (const [k, m] of Object.entries(MOTORS)) test(`rpm blending: ${k}`, () => {
  const base = Object.keys(T).filter(n => n === m.set || n.startsWith(m.set + '_')).map(n => T[n].rpm ?? 0), o = rpmMix(); assert.ok(base.length >= 1, 'has loops'); for (let i = 1; i < base.length; i++) assert.ok(base[i] > base[i - 1], 'loops in rising order')
  let pg = [0, 0], bend = 0
  for (let r = m.box.idle; r <= m.box.max; r *= 1.01) {
    blendRpm(r, base, o); near(o.ga ** 2 + o.gb ** 2, 1, 1e-6, 'power')
    // whichever loop is heard must run at the engine's true speed
    if (o.ga > 0.05) near(base[o.a] * o.ra, r, r * 0.002 + (o.ra >= 2.39 || o.ra <= 0.46 ? r : 0), 'speed a'); if (o.gb > 0.05 && base.length > 1) near(base[o.b] * o.rb, r, r * 0.002 + (o.rb >= 2.39 || o.rb <= 0.46 ? r : 0), 'speed b')
    bend = Math.max(bend, o.ga > 0.3 ? Math.abs(Math.log2(o.ra)) : 0, o.gb > 0.3 && base.length > 1 ? Math.abs(Math.log2(o.rb)) : 0); pg = [o.ga, o.gb]
  }
  assert.ok(pg.every(Number.isFinite)); if (k !== 'metro') assert.ok(bend < 1.27, `bent by ${bend.toFixed(2)} octaves`)
})
test('gearbox: no hunting, revs within limits, idles at rest', () => {
  for (const [k, m] of Object.entries(MOTORS)) {
    if (k === 'metro') continue
    const s = { gear: 0, rpm: m.box.idle, shift: 0 }; let shifts = 0, g = 0, v = 0; const step = (load: number, a: number, secs: number) => { for (let t = 0; t < secs; t += 1 / 60) { v = Math.max(0, Math.min(14, v + a / 60)); stepBox(m.box, s, v, load, 1 / 60); assert.ok(s.rpm >= m.box.idle * 0.99 && s.rpm <= m.box.max * 1.01, `${k} ${s.rpm}`); if (s.gear !== g) { shifts++; g = s.gear } } }
    step(1, 1.4, 10); const up = shifts; step(0.3, 0, 20); assert.ok(shifts - up <= 1, `${k} hunts: ${shifts - up} shifts at steady speed`); step(-0.3, -2, 9); step(0, 0, 3); near(s.rpm, m.box.idle, m.box.idle * 0.05, k + ' idle')
  }
})
test('voices: free first, then the weakest, important ones stay', () => {
  const t = new VoiceTable(4); for (let i = 0; i < 4; i++) t.take(-20 - i * 5, 0); assert.equal(t.busy, 4); assert.equal(t.take(-60, 1), -1, 'a quiet one is refused'); assert.equal(t.take(-10, 1), 3, 'the weakest goes')
  assert.ok(scoreOf(0.05, 2) > scoreOf(0.2, 0), 'a far horn beats a nearer hum'); t.release(1); assert.equal(t.take(-90, 2), 1); assert.equal(t.steals, 1)
})
test('a voice taken a moment ago is not taken again for a slightly louder one', () => { const t = new VoiceTable(1); t.take(-20, 5); assert.equal(t.take(-15, 5.05), -1); assert.equal(t.take(-15, 6), 0) })
test('nearest six keep their filters unless one is clearly nearer', () => {
  const d = new Float32Array([5, 6, 7, 8]), on = new Uint8Array([1, 1, 1, 1]), s = new Int16Array(2).fill(-1); nearestSlots(d, on, 4, s, 2); assert.deepEqual([...s].sort(), [0, 1]); d[2] = 5.7; nearestSlots(d, on, 4, s, 2); assert.deepEqual([...s].sort(), [0, 1]); d[2] = 2; nearestSlots(d, on, 4, s, 2); assert.deepEqual([...s].sort(), [0, 2]); on[0] = 0; nearestSlots(d, on, 4, s, 2); assert.ok(![...s].includes(0))
})
test('places sound different, and the night is not silent on main roads', () => {
  const j = mix({ junction: 1, major: 1 }, 9), c = mix({ campus: 1 }, 11), l = mix({ lake: 1, green: 0.6 }, 9), f = mix({ deck: 1, height: 1, lake: 1 }, 9)
  assert.ok(j.bed_junction > 0.9 && j.bed_campus === 0); assert.ok(c.bed_campus > 0.8 && c.bed_junction === 0); assert.ok(l.bed_lake > 0.9 && l.bed_road === 0); assert.ok(mix({ deck: 1, height: 1 }, 9).bed_road > 0.8, 'flyover'); assert.ok(f.bed_road > 0.45 && f.bed_junction === 0 && f.bed_lake < 0.15, 'on the bridge one hears the road, not the lake'); assert.ok(mix({}, 11).bed_campus > 0.6, 'a lane is never without a near bed'); assert.ok(mix({ under: 1 }, 18).bed_road > 0.65)
  near(toDb(roadLevel(2)), -5, 0.1, 'measured: hardly quieter at night'); const n = mix({ junction: 1, major: 1 }, 2); assert.ok(n.bed_road > 0.45, 'roar stays'); assert.ok(n.bed_junction < 0.1, 'horns go')
  assert.equal(mix({ campus: 1 }, 13).bed_insects, 0); assert.ok(mix({ lake: 1 }, 21).bed_insects > 0.6); assert.ok(mix({ lake: 1 }, 21, 0, 1).bed_frogs > 0.6 && mix({ lake: 1 }, 21).bed_frogs === 0, 'frogs only after rain')
  for (let h = 0; h < 24; h += 0.25) for (const r of [0, 0.5, 1]) for (const v of Object.values(mix({ major: 0.5, junction: 0.5, lake: 0.5, campus: 0.5, market: 0.5, green: 1 }, h, r))) assert.ok(v >= 0 && v <= 1)
})
test('horns a minute by place, as in sound.md', () => {
  const w = (p: Partial<Place>, h = 18) => hornsWanted(place(p), h), t = (v: number, a: number, b: number, m: string) => assert.ok(v >= a && v <= b, `${m}: ${v.toFixed(1)} not in ${a}..${b}`)
  t(w({ major: 1, junction: 1 }), 30, 50, 'junction'); t(w({ major: 1, market: 1 }), 25, 40, 'Madhapur main road'); t(w({ major: 0.72, mall: 1, campus: 0.2 }), 5, 10, 'Inorbit'); t(w({ deck: 1, major: 0.8, lake: 1, height: 1 }), 3, 6, 'bridge deck'); t(w({ campus: 1 }), 4, 6, 'campus gate'); t(w({}), 2, 4, 'side road'); t(w({ lake: 1, green: 1 }), 0, 1, 'lake'); assert.ok(w({ major: 1, junction: 1 }, 2.5) < 6, 'few at night')
})
test('the day passes without steps', () => {
  for (const q of [{ junction: 1, major: 1 }, { market: 1 }, { mall: 1 }, { lake: 1, green: 1 }, { campus: 1 }, {}]) for (let h = 0; h < 24; h += 0.05) { const a = mix(q, h), b = mix(q, h + 0.05); for (const k of BEDS) assert.ok(Math.abs(a[k] - b[k]) < 0.06, `${k} at ${h.toFixed(2)}`); for (const f of [meals, rush, bazaar]) assert.ok(Math.abs(f(h) - f(h + 0.05)) < 0.1, `${f.name} at ${h.toFixed(2)}`) }
  assert.ok(meals(13) > 0.9 && meals(16) < 0.4 && rush(9.4) > 0.9 && rush(14) < 0.4 && bazaar(19.3) > 0.95 && bazaar(3) === 0)
})
test('rain: light turns to heavy, less of it under a deck', () => { assert.ok(mix({}, 12, 0.3).bed_rain > 0.7); assert.ok(mix({}, 12, 1).bed_rain_heavy > 0.95); assert.ok(mix({ under: 1 }, 12, 1).bed_rain_heavy < 0.5) })
test('reflections: open road dry, street of towers slaps, deck booms', () => {
  const r = { slap: 0, slapL: 0, slapR: 0, hall: 0 }, open = new Float32Array(8).fill(45); roomOf(open, 45, 0, r); near(r.slap, 0, 1e-6); near(r.hall, 0, 0); const st = new Float32Array([45, 14, 10, 14, 45, 14, 10, 14]); roomOf(st, 45, 0, r); assert.ok(r.slap > 0.4); near(r.slapR, 0.0573, 0.001); roomOf(open, 45, 6, r); assert.ok(r.hall > 0.7)
})
test('wind goes with the square, freewheel with the wheel', () => { near(windGain(20) / windGain(10), 4, 1e-6); near(freewheelRate(2 * Math.PI * 0.34, 0.34, 18), 18, 1e-6) })
test('random gaps have the wanted mean', () => { let s = 0; for (let i = 0; i < 4000; i++) s += nextGap(10, (i + 0.5) / 4000); near(s / 4000, 6, 0.1) })
test('vehicle kinds from size', () => { assert.deepEqual([guessKind(0.93, 0.35, 1.2), guessKind(1.02, 0.38, 1.3), guessKind(1.32, 0.65, 1.7), guessKind(1.9, 0.85, 1.5), guessKind(5.8, 1.27, 3.1), guessKind(30, 1.4, 3.9)], ['scooter', 'bike', 'auto', 'car', 'bus', 'metro']) })
test('files: all there, budget 7 MB, loops inside, every name the code uses exists', () => {
  let kb = 0; for (const [n, s] of Object.entries(T)) { const b = statSync('public/assets/audio/' + s.f).size; kb += b / 1024; near(b / 1024, s.kb, 0.2, n); if (s.l) assert.ok(s.l[0] > 0.05 && s.l[1] < s.dur - 0.05, n) } assert.ok(kb < 7 * 1024)
  const has = (id: string) => id in T || Object.keys(T).some(k => k.replace(/_\d+$/, '') === id), src = ['ambience', 'index', 'rider', 'emitters'].map(f => readFileSync(`src/audio/${f}.ts`, 'utf8')).join('\n'), ids = new Set<string>()
  for (const m of src.matchAll(/(?:\bid: |S\(|L\(|playAt\(|loopAt\(|\.play\(|set: )'([a-z_]+)'/g)) ids.add(m[1]); for (const b of BEDS) ids.add(b); for (const m of src.matchAll(/: '((?:horn|bell)[a-z_]*)'/g)) ids.add(m[1]); assert.ok(ids.size > 60, String(ids.size)); for (const v of ['scooter', 'bullet']) assert.ok(has('start_' + v), 'start_' + v); assert.deepEqual([...ids].filter(i => !has(i) && i !== 'start_'), [])
})
test('bank: variants rotate, memory is trimmed to the limit, playing sounds stay', async () => {
  const t: Record<string, SoundInfo> = {}; for (let i = 1; i <= 6; i++) t[`x_${i}`] = { f: 'x', c: 'horn', ch: 1, sr: 32000, dur: 1, g: 0, kb: 1 }
  class Fake { async decodeAudioData() { return { length: 262144, numberOfChannels: 1, duration: 8 } } } ;(globalThis as any).OfflineAudioContext = Fake
  const b = new Bank(t, async () => new ArrayBuffer(1000), 3); assert.equal(b.group('x').length, 6); const seen = new Set<number>(); let last = -1; for (let i = 0; i < 40; i++) { const f = b.find('x'); assert.notEqual(f, last); last = f; seen.add(f) } assert.equal(seen.size, 6)
  for (let i = 0; i < 6; i++) { b.clock = i + 1; b.get(i); await new Promise(r => setTimeout(r, 5)); if (i === 0) b.all[0].uses = 1 } assert.ok(b.mem <= 3 * 1048576, String(b.mem)); assert.ok(b.all[0].buf, 'in use'); assert.ok(b.evicted >= 3)
})
const METRO_NAMES = ['Raidurg', 'HITEC City', 'Durgam Cheruvu', 'Madhapur']
test('a metro train squeals, opens, chimes, closes and pulls away in that order, by the real timetable', { skip: !JSON.parse(readFileSync('public/world/decks.json', 'utf8')).some((d: any) => d.kind === 'metro') }, () => {
  const rail = JSON.parse(readFileSync('public/world/decks.json', 'utf8')).find((d: any) => d.kind === 'metro'), M = new Metro(rail.pts), seen = new Map<number, Known>(), log = new Map<string, string[]>(); let pull = 0
  for (let t = 3000, dt = 1 / 30; t < 3500; t += dt) for (const q of M.update(t, 9)) {
    let k = seen.get(q.id); if (!k) { seen.set(q.id, k = known(q)); continue }
    follow(k, q, dt, c => { const st = c === 'brake' ? '' : METRO_NAMES[q.station]; const l = log.get(String(q.id)) ?? []; l.push(c + ':' + st); log.set(String(q.id), l); if (c === 'close') assert.ok(q.left > 3 && q.left < 3.7); if (c === 'chime') assert.ok(q.open > 0.9) })
    if (q.v > 3 && k.acc > 0.5) pull = Math.max(pull, motorGain(q.v, k.acc)); if (q.station >= 0) assert.ok(motorGain(q.v, k.acc) < 0.35)
  }
  const all = [...log.values()].flat().map(c => c.split(':')[0]); assert.ok(all.filter(c => c === 'open').length >= 10, 'stops: ' + all.length); assert.ok(pull > 0.8)
  for (const l of log.values()) { const o = l.map(c => c.split(':')[0]); for (let i = 1; i < o.length; i++) assert.equal(o[i], ({ brake: 'open', open: 'chime', chime: 'close', close: 'brake' } as any)[o[i - 1]], l.join(' ')) }
  assert.ok(motorRate(0) < motorRate(10) && motorRate(40) <= 2.1)
})
test('bus doors, autos at a stand and the tea man are heard once each, at their own places', () => {
  const played: string[] = [], a: any = { playAt: (id: string, x: number) => played.push(`${id}@${x}`), loopAt: (id: string, x: number) => (played.push(`loop ${id}@${x}`), 7), stop: (h: number) => { if (h) played.push('stop') } }
  let buses: Door[] = [], cabs: Cab[] = [], pour = false; const stall: Stall = { kind: 0, x: 5, y: 0, z: 0, who: new Int16Array([3, -1]), manned: true }, S = new Street({ buses: () => buses, cabs: () => cabs, stalls: () => [stall], pouring: i => i === 3 && pour, tea: 0 }, a), e: any = { x: 0, y: 1.6, z: 0 }, go = (n: number) => { for (let i = 0; i < n; i++) S.update(e) }
  cabs = [{ x: 9, y: 0, z: 0, left: 5, id: 4, front: true, auto: true }]; go(9); assert.deepEqual(played, ['loop stove@5'], 'nothing starts by itself'); assert.ok(S.off.has(4)); played.length = 0
  buses = [{ x: 12, y: 0, z: 0, left: 8, id: 1 }]; go(6); assert.deepEqual(played, ['air_brake@12', 'bus_door@12']); buses[0].left = 1; go(9); assert.deepEqual(played.slice(2), ['bus_door@12']); played.length = 0
  cabs = []; go(9); assert.deepEqual(played, ['start_auto@9']); assert.ok(!S.off.has(4)); played.length = 0
  pour = true; go(9); pour = false; go(9); assert.deepEqual(played, ['tea_pour@5', 'cup@5']); stall.who[0] = -1; go(3); assert.equal(played.at(-1), 'stop')
})
const MAP = JSON.parse(readFileSync('public/assets/audio/places.json', 'utf8')) as { points: [string, number, number, number, string][] }
test('own places: on their footprints, known sounds, and they replace the plot of the map', { skip: (() => { try { const B = JSON.parse(readFileSync('public/world/buildings/all.json', 'utf8')) as { id: string }[]; const ids = new Set(B.map(b => b.id)); return !OWN.some(o => { const m = /\b(w\d{8,}|v[0-9a-f]{10}|g-\d+_\d+)\b/.exec(o.from); return m && ids.has(m[0]) }) } catch { return true } })() }, () => {
  const B = JSON.parse(readFileSync('public/world/buildings/all.json', 'utf8')) as { id: string; p: [number, number][]; h: number }[], all = placesOf(MAP.points)
  const away = (id: string, x: number, z: number) => { const p = B.find(b => b.id === id)!.p; let d = 1e9, inn = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, az] = p[j], [bx, bz] = p[i], L = (bx - ax) ** 2 + (bz - az) ** 2 || 1, u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L)); d = Math.min(d, Math.hypot(ax + u * (bx - ax) - x, az + u * (bz - az) - z)); if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inn = !inn } return inn ? 0 : d }
  // A bake may give the unnamed blocks new names: those are then not checked.
  for (const o of OWN) { for (const s of SPOTS[o.kind]) assert.ok(T[s.id] || T[s.id + '_1'], s.id); const id = /\b(g-\d+_\d+|w\d{8,}|v[0-9a-f]{10})\b/.exec(o.from)?.[1]; if (id && !/plot|bays|yard/.test(o.from + o.name) && B.some(b => b.id === id)) assert.ok(away(id, o.x, o.z) < 6, `${o.name}: ${away(id, o.x, o.z).toFixed(0)} m from ${id}`) }
  for (const [k, x, z] of [['site', -385, 122], ['site', -597.4, 42.1], ['power', -813.3, 304.8]] as const) { assert.ok(MAP.points.some(p => p[0] === k && Math.hypot(p[1] - x, p[2] - z) < 1), 'in the map'); assert.ok(!all.some(o => o.from === 'OpenStreetMap' && o.kind === k && Math.hypot(o.x - x, o.z - z) < 1), 'not twice') }
  assert.ok(all.filter(o => o.kind === 'temple').length >= 20)
  for (const o of OWN) for (const b of B) if (Math.abs(b.p[0][0] - o.x) < 250 && Math.abs(b.p[0][1] - o.z) < 250 && away(b.id, o.x, o.z) === 0) assert.ok((o.up ?? 1.5) > b.h, `${o.name} lies inside ${b.id} (${b.h} m)`)
})
test('hours: sites by day only and slower at one, bells morning and evening, transformers and data centre always', () => {
  const on = (kind: string, h: number) => SPOTS[kind].reduce((a, s) => a + spotGain(s, h), 0)
  for (const k of ['site_yard', 'site_top', 'site_crane']) { for (const h of [0, 3, 6.5, 7.9, 18.6, 21]) assert.equal(on(k, h), 0, `${k} ${h}`); assert.ok(on(k, 11) > 0 && on(k, 13.4) < 0.75 * on(k, 11)) }
  for (const h of [0, 3, 12, 17, 22]) assert.equal(on('temple', h), 0); assert.ok(on('temple', 6.5) > 0 && on('temple', 19) > 0)
  for (let h = 0; h < 24; h += 0.25) { assert.ok(on('hum', h) > 0.5 && on('cooler_dc', h) > 0.5); assert.ok(on('cooler', h) > 0.3) } assert.ok(on('cooler', 3) < 0.6 * on('cooler', 12)); assert.equal(on('lake_jets', 12), 0); assert.ok(on('lake_jets', 20) > 0.9)
})
test('riding past at 60 km/h: every placed loop on the way is opened in reach and closed behind, bells ring only at their hour', () => {
  let seed = 7; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296 }
  const run = (hour: number, from: [number, number], to: [number, number], there = true, v = 16.7) => {
    const node = (): any => new Proxy(() => { }, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'currentTime' ? time : node(), apply: () => node(), set: () => true }); let time = 0
    const bank = { has: () => false, find: () => -1, all: [] }, A = new Ambience({ ac: node(), bank, bus: node(), table: {} } as any, rnd), live = new Map<number, string>(), log: string[] = []; let n = 0
    A.open = (id, x, _y, z) => { live.set(++n, id); log.push(`${id} ${Math.round(Math.hypot(x - ear.x, z - ear.z))}`); return n }; A.close = h => { live.delete(h) }; A.exists = () => there; A.shot = (id, x, _y, z) => { if (/^(site|temple)/.test(id)) log.push(`${id}* ${Math.round(Math.hypot(x - ear.x, z - ear.z))}`) }
    A.setMap({ x0: 0, z0: 0, step: 32, nx: 1, nz: 1, points: MAP.points }, new Uint8Array(7)); const D = Math.hypot(to[0] - from[0], to[1] - from[1]), ear = { x: from[0], y: 1.6, z: from[1], fx: 0, fz: 1, vx: 0, vz: 0 }, ctx: any = { env: { hour, rain: 0, wet: 0 } }
    for (let f = 0; f * v / 60 < D; f++) { time = f / 60; const u = f * v / 60 / D; ear.x = from[0] + (to[0] - from[0]) * u; ear.z = from[1] + (to[1] - from[1]) * u; A.update(ear, ctx, 0, false, 0, f, 1 / 60) }
    return { log, left: [...live.values()] }
  }
  // Knowledge City Road from south-east to north-west past the water wall and on past the plant yard's side street; then far away.
  const a = run(11, [-60, 830], [-700, 300]); assert.ok(a.log.some(l => l.startsWith('fountain ') && +l.slice(9) > 25 && +l.slice(9) <= 50), 'water wall: ' + a.log.join(', ')); assert.ok(a.log.some(l => l.startsWith('cooler')))
  const s = run(11, [-684, -56], [-100, 330]); assert.ok(s.log.some(l => l.startsWith('site_steel*')) && s.log.some(l => l.startsWith('site_mixer')), s.log.join(', ')); assert.ok(!run(22, [-684, -56], [-100, 330]).log.some(l => l.startsWith('site')))
const bells = run(6.4, [-735, 484], [-721, 484], true, 0.08).log.filter(l => l.startsWith('temple')).length; assert.ok(bells >= 2 && bells <= 14, `${bells} strokes in three minutes`); assert.ok(!run(12, [-900, 470], [-560, 500]).log.some(l => l.startsWith('temple')))
  assert.ok(run(20, [935, 100], [935, 500]).log.some(l => l.startsWith('fountain'))); assert.ok(!run(20, [935, 100], [935, 500], false).log.some(l => l.startsWith('fountain')), 'no water, no sound'); assert.deepEqual(run(11, [-300, 611], [-300, 1500]).left.filter(l => l === 'fountain'), [])
})
test('a vehicle whose number changes keeps its engine, and changing numbers are reported once', () => {
  const said: string[] = [], warn = console.warn; console.warn = (m: string) => { said.push(m) }
  try {
    const run = (id: (car: number, f: number) => number, dt = 1 / 60) => {
      const E = new Emitters({ ac: { currentTime: 0 }, claim: () => -1, drop() { } } as any, { group: () => [0], all: [{}] } as any), ear: any = { x: 0, y: 1.6, z: 0 }; let most = 0
      // 25 cars in rows one lane (3.2 m) and 7 m apart, half of them coming towards us, and a bus: 16 m/s.
      for (let f = 1; f < 200; f++) { for (let c = 0; c < 26; c++) { const v = c % 2 ? 16 : -16, bus = c === 25; E.mover(id(c, f), c % 5 * 3.2 - 6, 0, -40 + Math.floor(c / 5) * 14 + v * f * dt, bus ? 5.6 : 2, bus ? 1.28 : 0.85, bus ? 3.2 : 1.5, 0, 0, v, ear, f, dt) } E.update(ear, f, dt); most = Math.max(most, E.engines) }
      return { most, renamed: E.renamed }
    }
    assert.deepEqual(run(c => 10000 + c), { most: 26, renamed: 0 }); assert.equal(said.length, 0)
    const a = run((c, f) => 10000 + f * 200 + c); assert.equal(a.most, 26); assert.equal(a.renamed, 26 * 198); assert.equal(said.length, 1); assert.match(said[0], /changed their number/)
    assert.equal(run((c, f) => 10000 + f * 200 + c, 1 / 20).most, 26, 'also at 20 frames a second')
    said.length = 0; assert.equal(run((c, f) => 10000 + (f > 90 && c === 4 ? 200 : 0) + c).renamed, 1); assert.equal(said.length, 0, 'one alone is no fault')
  } finally { console.warn = warn }
})
test('tea stalls that go with their tile are not kept', () => {
  const S = new Street({ buses: () => [], cabs: () => [], stalls: () => list, pouring: () => true, tea: 0 }, { playAt() { }, loopAt: () => 1, stop() { } } as any), e: any = { x: 0, y: 1.6, z: 0 }; let list: Stall[] = []
  for (let k = 0; k < 50; k++) { list = [{ kind: 0, x: 5, y: 0, z: 0, who: new Int16Array([3]) }]; for (let i = 0; i < 3; i++) S.update(e) }
  assert.ok((S as any).pour instanceof WeakMap); list = []; for (let i = 0; i < 3; i++) S.update(e); assert.equal((S as any).at, null)
})
