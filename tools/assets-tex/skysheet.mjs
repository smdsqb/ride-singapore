#!/usr/bin/env node
// Shipped skies side by side: background as decoded, lighting map tone-mapped. node tools/assets-tex/skysheet.mjs out.jpg
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, sharp, toSrgb } from './lib.mjs'
import { readHdr } from './hdr.mjs'
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/assets/sky/skies.json'), 'utf8')), comp = []
for (const [i, s] of S.entries()) {
  const y = i * 410, h = readHdr(path.join(ROOT, 'public', s.light)), b = Buffer.alloc(h.w * h.h * 3); for (let k = 0; k < b.length; k++) b[k] = Math.round(255 * toSrgb(1 - Math.exp(-h.d[k] * 0.7)))
  const px = await sharp(path.join(ROOT, 'public', s.back)).resize(1024, 512).raw().toBuffer(); for (let k = 0; k < px.length; k++) { const v = px[k] / 255, l = (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * s.scale; px[k] = Math.round(255 * toSrgb(1 - Math.exp(-l * 0.7))) }
  comp.push({ input: await sharp(px, { raw: { width: 1024, height: 512, channels: 3 } }).extract({ left: 0, top: 0, width: 1024, height: 380 }).png().toBuffer(), left: 0, top: y + 20 }, { input: await sharp(b, { raw: { width: h.w, height: h.h, channels: 3 } }).resize(760, 380).png().toBuffer(), left: 1034, top: y + 20 }, { input: Buffer.from(`<svg width="1700" height="20"><text x="2" y="14" fill="#fff" font-size="13" font-family="Helvetica">${s.name}: ${s.id}, sun ${s.sunElevation} deg, colour ${s.sunColor.join(' ')}, sun:sky ${s.sunToSky}, scale ${s.scale}, ${s.bytes.map(v => (v / 1024).toFixed(0) + ' KB').join(' / ')}</text></svg>`), left: 0, top: y })
}
await sharp({ create: { width: 1800, height: S.length * 410, channels: 3, background: '#222' } }).composite(comp).jpeg({ quality: 88 }).toFile(process.argv[2])
