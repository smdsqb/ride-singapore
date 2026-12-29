#!/usr/bin/env node
// Which placed sounds reach the road near the places of src/audio/places.ts, and how loud: arithmetic from loudness of the files, gain and distance, without a browser.
// Not in it: walls between, room, the ear's height other than 1.6 m. dB against the junction at 18 h (-20 LUFS).   node tests/audio-places.mjs [hour]
import { readFileSync } from 'node:fs'
import { distGain } from '../src/audio/math.ts'
import { SPOTS, placesOf, spotGain } from '../src/audio/places.ts'
const J = JSON.parse(readFileSync('public/assets/audio/places.json', 'utf8')), T = JSON.parse(readFileSync('public/assets/audio/audio.json', 'utf8')).sounds, all = placesOf(J.points)
const CLASS = { site: -16, machine: -21, metro: -20, temple: -17, water: -17, crowd: -24, kitchen: -19, azaan: -21 }, cls = id => (T[id] ?? T[id + '_1']).c
export const EARS = { 'Image Tower, service road': [-330, 90], 'site beside Galaxy, main road': [-690, -40], 'Oberoi site, Time Square Avenue': [-434, 56], 'substation, east road': [-746, 254], 'Knowledge Park, Dallas Centre Road': [-465, 927], 'data centre, Inorbit Mall Road': [-114, 215], 'Bhooja temple, lane': [-728, 485], 'Abhra gate, Inorbit Mall Road': [175, 466], 'Knowledge City lane by the court': [0, 474], 'Argus, Knowledge City Road': [-307, 625], 'Kohenur gate': [289, 550], 'lake, east shore': [935, 282] }
const hours = process.argv[2] ? [+process.argv[2]] : [6.5, 11, 19, 2]
for (const [n, [x, z]] of Object.entries(EARS)) for (const h of hours) {
  const l = []; for (const o of all) for (const s of SPOTS[o.kind]) { const d = Math.hypot(o.x - x, o.z - z, (o.up ?? s.up) - 1.6), g = spotGain(s, h) * distGain(d, s.ref, s.max); if (g > 0.002) l.push([CLASS[cls(s.id)] + 20 * Math.log10(g) + 20, `${s.id} ${Math.round(d)} m`, s.loop]) }
  l.sort((a, b) => b[0] - a[0]); console.log(`${n}, ${h} h: ` + (l.slice(0, 6).map(q => `${q[1]} ${q[0].toFixed(0)}${q[2] ? '' : '*'}`).join(', ') || 'nothing placed'))
}
console.log('* single sounds: loudest tenth of a second.  Places', all.length, 'sounds at places', all.reduce((n, o) => n + SPOTS[o.kind].length, 0))
