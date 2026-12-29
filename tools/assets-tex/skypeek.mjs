#!/usr/bin/env node
// Preview and light figures of raw HDRIs: node tools/assets-tex/skypeek.mjs out.jpg [id ...]
import fs from 'node:fs'
import path from 'node:path'
import { RAW, sharp, toSrgb } from './lib.mjs'
import { readHdr, shrink, dir, omega, lum3 } from './hdr.mjs'
const [out, ...only] = process.argv.slice(2), D = path.join(RAW, 'hdri'), ids = only.length ? only : fs.readdirSync(D).sort(), comp = []
for (const [k, id] of ids.entries()) {
  const s = readHdr(path.join(D, id, '4k.hdr')); let best = 0; for (let i = 0; i < s.d.length; i += 3) if (lum3(s.d, i) > lum3(s.d, best)) best = i
  const bx = (best / 3) % s.w, by = Math.floor(best / 3 / s.w), p = shrink(s, 1024, 512); let E = [0, 0, 0], L = []
  for (let y = 0; y < 256; y++) for (let x = 0; x < 1024; x++) { const w = omega(p, y) * dir(p, x, y)[1]; for (let c = 0; c < 3; c++) E[c] += p.d[(y * 1024 + x) * 3 + c] * w; L.push(lum3(p.d, (y * 1024 + x) * 3)) }
  L.sort((a, b) => a - b); const g = 0.75 / L[Math.floor(L.length * 0.9)], b = Buffer.alloc(1024 * 512 * 3); for (let i = 0; i < b.length; i++) { const v = p.d[i] * g; b[i] = Math.round(255 * Math.min(1, toSrgb(v < 0.7 ? v : 1 - 0.3 * Math.exp((0.7 - v) / 0.3)))) }
  const row = r => [0, 1, 2].map(c => { let v = 0; for (let x = 0; x < 1024; x++) v += p.d[(r * 1024 + x) * 3 + c]; return +(v / 1024).toFixed(3) })
  console.log(id, 'max', lum3(s.d, best).toFixed(0), 'at el', (90 - (by + 0.5) / s.h * 180).toFixed(1), 'x', bx, 'E up', E.map(v => v.toFixed(2)).join(' '), 'zenith', row(10), 'el 30', row(170), 'el 2', row(250), 'below', row(262), row(400))
  comp.push({ input: b, raw: { width: 1024, height: 512, channels: 3 }, left: (k % 2) * 1030, top: (k >> 1) * 536 + 20 }, { input: Buffer.from(`<svg width="900" height="20"><text x="2" y="14" fill="#fff" font-size="13" font-family="Helvetica">${id}</text></svg>`), left: (k % 2) * 1030, top: (k >> 1) * 536 })
}
await sharp({ create: { width: 2054, height: Math.ceil(ids.length / 2) * 536, channels: 3, background: '#222' } }).composite(comp).jpeg({ quality: 85 }).toFile(out)
