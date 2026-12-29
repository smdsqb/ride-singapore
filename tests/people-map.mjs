#!/usr/bin/env node
// Runs the crowd on the real map without a browser and draws where people went: node tests/people-map.mjs lat,lon hour seconds out.png [metres]
import { readFileSync, existsSync } from 'node:fs'
import sharp from 'sharp'
import { Ground } from '../src/core/ground.ts'
import { RoadGraph } from '../src/core/roads.ts'
import { Solids } from '../src/core/solids.ts'
import { Crowd, ST } from '../src/people/sim.ts'
import { cityWorld } from '../src/people/world.ts'
import { toX, toZ } from '../src/core/geo.ts'
import { Spots } from '../src/people/spots.ts'
const [ll, hour = '13', secs = '60', out = '.run/people-map.png', span = '260'] = process.argv.slice(2), [lat, lon] = ll.split(',').map(Number), cx = toX(lon), cz = toZ(lat), W = 'public/world/', M = +span
const j = f => JSON.parse(readFileSync(W + f, 'utf8')), { gunzipSync } = await import('node:zlib'), bin = f => { const b = readFileSync(W + f), u = b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b; return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) }
const ground = new Ground(), roads = new RoadGraph(), m = j('height.json'); ground.setHeights(m, new Int16Array(bin(m.file ?? 'height.bin'))); roads.load(j('roads.json')); ground.setDecks(j('decks.json'))
for (let i = Math.floor((cx - 300) / 256); i <= Math.floor((cx + 300) / 256); i++) for (let k = Math.floor((cz - 300) / 256); k <= Math.floor((cz + 300) / 256); k++) if (existsSync(`${W}surf/t_${i}_${k}.bin`)) ground.surf.set(`${i}_${k}`, new Uint8Array(bin(`surf/t_${i}_${k}.bin`)))
const ctx = { ground, roads, solids: new Solids() }, places = JSON.parse(readFileSync('src/people/places.json', 'utf8')), c = new Crowd(cityWorld(ctx, places), { max: 154, radius: 135 }), spots = new Spots(c, places, ground)
const y = ground.at(cx, cz, 1e9).y, r = { x: cx, y, z: cz, vx: 0, vz: 0, speed: 0, heading: 0, crash: false, free: true, cx, cz, fx: 0, fz: -1 }
const N = 1040, img = Buffer.alloc(N * N * 3), COL = { 0: [30, 30, 30], 1: [70, 70, 74], 2: [84, 80, 76], 3: [90, 90, 92], 4: [120, 90, 60], 5: [140, 116, 84], 6: [176, 150, 140], 7: [200, 200, 200], 8: [60, 110, 60], 9: [210, 180, 40], 10: [230, 230, 230], 11: [150, 150, 150], 12: [170, 160, 190], 13: [150, 150, 165], 14: [112, 104, 92], 15: [130, 84, 60], 16: [70, 120, 60], 17: [60, 90, 50], 18: [120, 116, 110], 19: [40, 80, 130], 20: [100, 90, 90] }
for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) { const q = COL[ground.surfaceAt(cx + (u / N - 0.5) * M, cz + (v / N - 0.5) * M)] ?? [255, 0, 255], o = (v * N + u) * 3; img[o] = q[0] * 0.7; img[o + 1] = q[1] * 0.7; img[o + 2] = q[2] * 0.7 }
const dot = (x, z, col, s = 0) => { const u = Math.round(((x - cx) / M + 0.5) * N), v = Math.round(((z - cz) / M + 0.5) * N); for (let a = -s; a <= s; a++) for (let b = -s; b <= s; b++) if (u + a >= 0 && u + a < N && v + b >= 0 && v + b < N) { const o = ((v + b) * N + u + a) * 3; img[o] = col[0]; img[o + 1] = col[1]; img[o + 2] = col[2] } }
c.update(0, r, +hour, 0); spots.update(c, r, true); c.refill(); let t0 = performance.now(), f = 0, inRoad = 0, all = 0
for (let t = 0; t < +secs; t += 1 / 60) { c.update(1 / 60, r, +hour, 0); if (f % 60 === 0) spots.update(c, r); f++; if (f % 12 === 0) for (let i = 0; i < c.max; i++) if (c.st[i]) { all++; const cr = c.st[i] === ST.PATH || c.st[i] === ST.WAIT; if (ground.surfaceAt(c.x[i], c.z[i]) === 1 && !cr) inRoad++; dot(c.x[i], c.z[i], cr ? [80, 200, 255] : c.st[i] === ST.AT ? [255, 90, 200] : [255, 210, 60]) } }
const ms = (performance.now() - t0) / f; for (const s of c.strips) for (let k = 0; k < s.n; k++) if (s.kind[k]) dot(s.x[k], s.z[k], [0, 255, 120]); for (let i = 0; i < c.max; i++) if (c.st[i]) dot(c.x[i], c.z[i], [255, 40, 40], 2)
for (const a of c.anchors) dot(a.x, a.z, [255, 0, 255], 3); for (const d of c.doors) dot(d.x, d.z, [0, 0, 255], 3); dot(cx, cz, [255, 255, 255], 4)
await sharp(img, { raw: { width: N, height: N, channels: 3 } }).png().toFile(out); console.log(out, 'people', c.n, 'wanted', Math.round(c.wanted), 'expected', Math.round(c.expected), 'by state', c.tally().join(' '), 'crossings', c.crossings, 'on asphalt', (inRoad / all * 100).toFixed(1) + '%', 'strips', c.strips.length, 'anchors', c.anchors.length, 'doors', c.doors.length, ms.toFixed(3), 'ms a frame')
