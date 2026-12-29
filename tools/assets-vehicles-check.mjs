#!/usr/bin/env node
// Checks the lamps of the published fleet:   node tools/assets-vehicles-check.mjs [folder]     (about 2 s, no slot needed)
// 1. every point in `lights` lies within 6 cm of a triangle of its own kind in lod0 (player files: in any node)
// 2. on everything with more than two wheels in a row the points come in left-right pairs (8 cm); on two-wheelers head and tail sit in the middle
// 3. lamp triangles without a point near them: patches over 15 cm2 that glow although no lamp is listed there
//    in `near` (the finest level of the cars) no lamp triangle may lie away from its lamp
// 4. nothing glows on the windscreen or roof: no head lamp surface higher than 75 % of the height of a car
import { readFileSync, existsSync } from 'node:fs'
import { io, V } from './assets-vehicles-lib.mjs'
const ROOT = new URL('..', import.meta.url).pathname, DIR = process.argv[2] ? process.argv[2].replace(/\/?$/, '/') : ROOT + 'public/assets/vehicles/', KIND = { head: 'headlight', tail: 'taillight', ind: 'indicator' }
const list = JSON.parse(readFileSync(DIR + 'vehicles.json')).vehicles; let bad = 0, lampN = 0
/** distance from q to triangle a b c */
const toTri = (q, a, b, c) => { const ab = V.sub(b, a), ac = V.sub(c, a), n = V.cross(ab, ac), l = V.len(n); if (l > 1e-12) { const u = V.mul(n, 1 / l), d = V.dot(V.sub(q, a), u), p = V.sub(q, V.mul(u, d)); if ([[a, b], [b, c], [c, a]].every(([s, e]) => V.dot(V.cross(V.sub(e, s), V.sub(p, s)), u) >= -1e-9)) return Math.abs(d) }
  return Math.min(...[[a, b], [b, c], [c, a]].map(([s, e]) => { const d = V.sub(e, s), t = Math.max(0, Math.min(1, V.dot(V.sub(q, s), d) / (V.dot(d, d) || 1e-12))); return V.len(V.sub(q, V.add(s, V.mul(d, t)))) })) }
for (const v of list) {
  if (!existsSync(DIR + v.file)) { console.log(v.id, 'FILE MISSING'); bad++; continue }
  const doc = await io.read(DIR + v.file), T = { headlight: [], taillight: [], indicator: [] }, roots = doc.getRoot().listScenes()[0].listChildren(), out = [], e = []
  const walk = n => { const m = n.getMesh(), W = n.getWorldMatrix(); if (m) for (const p of m.listPrimitives()) { const t = T[p.getMaterial()?.getName()]; if (!t) continue; const a = p.getAttribute('POSITION'), I = p.getIndices().getArray(), at = i => { a.getElement(i, e); return [0, 1, 2].map(k => W[k] * e[0] + W[4 + k] * e[1] + W[8 + k] * e[2] + W[12 + k]) }; for (let i = 0; i < I.length; i += 3) t.push([at(I[i]), at(I[i + 1]), at(I[i + 2])]) } n.listChildren().forEach(walk) }
  if (v.nearFile) { if (existsSync(DIR + v.nearFile)) roots.push(...(await io.read(DIR + v.nearFile)).getRoot().listScenes()[0].listChildren()); else out.push('finest level missing: ' + v.nearFile) }
  roots.filter(n => v.player || n.getName() === 'lod0').forEach(walk)
  const near = roots.find(n => n.getName() === 'near'), base = { ...T }; if (near) { for (const k in T) T[k] = []; walk(near); for (const k of ['head', 'tail']) for (const [t, c] of T[KIND[k]].map(t => [t, V.mul(V.add(V.add(t[0], t[1]), t[2]), 1 / 3)]).filter(([, c]) => !(v.lights[k] ?? []).some(p => Math.hypot(p.x - c[0], p.y - c[1]) < Math.max(p.w, p.h) * .8 + .12 && Math.abs(p.z - c[2]) < .65))) { out.push(`near: ${KIND[k]} surface away from its lamp at (${c.map(q => q.toFixed(2))})`); if (out.length > 5) break } Object.assign(T, base) }
  const lights = v.lights ?? {}, two = v.wheels.length === 2
  for (const k of ['head', 'tail', 'ind']) { const L = lights[k] ?? []; lampN += L.length
    for (const p of L) { const q = [p.x, p.y, p.z], d = Math.min(9, ...T[KIND[k]].map(t => toTri(q, ...t))); if (d > .06) out.push(`${k} (${q}) is ${d > 8 ? 'nowhere near a' : (d * 100).toFixed(0) + ' cm from the'} ${KIND[k]} surface`)
      if (two && k !== 'ind') { if (Math.abs(p.x) > .08) out.push(`${k} (${q}) is not in the middle`) } else if (Math.abs(p.x) > .05 || !two && k !== 'ind') { if (!L.some(o => o !== p && Math.abs(o.x + p.x) < .08 && Math.abs(o.y - p.y) < .08 && Math.abs(o.z - p.z) < .08)) out.push(`${k} (${q}) has no partner on the other side`) } }
    if (k !== 'ind') { const far = T[KIND[k]].filter(t => { const c = V.mul(V.add(V.add(...t.slice(0, 2)), t[2]), 1 / 3); return !L.some(p => Math.hypot(p.x - c[0], p.y - c[1]) < Math.max(p.w ?? 0, p.h ?? 0, .1) * .8 + .12) && (k === 'head') === c[2] < 0 }), A = far.reduce((s, t) => s + V.len(V.cross(V.sub(t[1], t[0]), V.sub(t[2], t[0]))) / 2, 0); if (A > .0015) { const c = far.map(t => t[0]).reduce((s, p) => V.add(s, V.mul(p, 1 / far.length)), [0, 0, 0]); out.push(`${(A * 1e4).toFixed(0)} cm2 of ${KIND[k]} surface around (${c.map(q => q.toFixed(2))}) has no point in the list`) } } }
  if (/hatch|sedan|suv|mpv/.test(v.kind)) { const y = Math.max(0, ...T.headlight.flat().map(p => p[1])); if (y > v.height * .75) out.push(`a headlight surface reaches ${y.toFixed(2)} m, on the glass or roof`) }
  if (!two && v.wheels.length > 2 && !v.player) for (const k of ['head', 'tail']) if (!(lights[k] ?? []).length) out.push(`no ${k} lamp listed`)
  if (out.length) { bad += out.length; console.log(v.id.padEnd(15), out.join('\n' + ' '.repeat(16))) }
}
console.log(`${list.length} vehicles, ${lampN} lamp points, ${bad} faults`); process.exit(bad ? 1 : 0)
