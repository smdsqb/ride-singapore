#!/usr/bin/env node
// Contact sheets: every layer tiled 3x3 and lit plainly, plus one tile close up.
//   node tools/assets-tex/sheet.mjs solid out.jpg [names|parts...] [--from ktx] [--cols 4] [--cell 480] [--tile 3]
// Reads the build output, or with --from ktx the texels unpacked from the shipped files (see encode.mjs --unpack).
import fs from 'node:fs'
import path from 'node:path'
import { WORK, sharp, lit, toLin } from './lib.mjs'
const av = process.argv.slice(2), opt = (k, d) => { const i = av.indexOf('--' + k); return i < 0 ? d : av.splice(i, 2)[1] }
const from = opt('from', 'work'), cols = +opt('cols', 4), cell = +opt('cell', 480), tile = +opt('tile', 3), [set, out, ...only] = av
const LIST = set === 'solid' ? (await import('./layers.mjs')).SOLIDS : set === 'leaf' ? (await import('./leaves.mjs')).LEAVES : (await import('./decals.mjs')).DECALS
const L = LIST.map((l, i) => ({ ...l, i })).filter(l => !only.length || only.includes(l.name) || only.includes(l.part)), dir = path.join(WORK, from === 'ktx' ? set + '_ktx' : set)
const tints = { plaster_clean: [0.8, 0.68, 0.45], plaster_stained: [0.62, 0.72, 0.62], plaster_old: [0.75, 0.62, 0.5], tarpaulin: [0.05, 0.16, 0.45], fabric: [0.5, 0.12, 0.1], kerb_paint: [0.85, 0.65, 0.05], shutter: [0.25, 0.4, 0.5], granite_clad: [0.32, 0.27, 0.25], corrugated: [0.55, 0.58, 0.6], galvanised: [0.6, 0.62, 0.64], ceramic_tile: [0.8, 0.8, 0.76], acp_panel: [0.6, 0.62, 0.64] }
const read = (n, k) => { const o = []; for (let i = 0; ; i++) { const f = path.join(dir, `${n}.${k}.${i}.raw`); if (!fs.existsSync(f)) return o; const b = fs.readFileSync(f), w = Math.sqrt(b.length / 4); o.push({ w, h: w, b }) } }
const comp = [], T = 18, rows = Math.ceil(L.length / cols)
for (const [j, l] of L.entries()) {
  const A = read(l.name, 'A'), B = read(l.name, 'B'), x = (j % cols) * (cell + 6), y = Math.floor(j / cols) * (cell + T + 6), info = JSON.parse(fs.readFileSync(path.join(WORK, set, l.name + '.json'), 'utf8')), t = l.neutral ? (tints[l.name] ?? [0.8, 0.8, 0.8]).map(v => v * 2) : info.mul
  const over = set === 'solid' ? (l.mask ? [0.24, 0.22, 0.19] : null) : set === 'leaf' ? [0.45, 0.55, 0.7] : l.wall ? [0.5, 0.47, 0.4] : [0.13, 0.125, 0.115]
  comp.push({ input: lit(A, B, { tile: set === 'solid' ? tile : 1, out: cell, tint: t, alphaOver: over }), raw: { width: cell, height: cell, channels: 3 }, left: x, top: y + T })
  comp.push({ input: Buffer.from(`<svg width="${cell}" height="${T}"><text x="2" y="13" font-family="Helvetica" font-size="12" fill="#fff">${l.i} ${l.name}  ${l.m} m${set === 'solid' ? ` x${tile}` : ''}</text></svg>`), left: x, top: y })
}
await sharp({ create: { width: cols * (cell + 6), height: rows * (cell + T + 6), channels: 3, background: '#222' } }).composite(comp).jpeg({ quality: 88 }).toFile(out); void toLin
