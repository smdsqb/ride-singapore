#!/usr/bin/env node
// node tools/assets-tex/peek.mjs out.jpg [cell] id/map ...     lays raw scans side by side, to choose from
import path from 'node:path'
import { sharp, RAW } from './lib.mjs'
const [out, cell, ...f] = process.argv.slice(2), c = +cell, cols = Math.min(6, f.length), rows = Math.ceil(f.length / cols)
const t = await Promise.all(f.map(async (n, i) => ({ input: await sharp(path.join(RAW, n + '.jpg')).resize(c - 6, c - 22, { fit: 'inside' }).toColourspace('srgb').png().toBuffer(), left: (i % cols) * c, top: Math.floor(i / cols) * c + 18 })))
const lab = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols * c}" height="${rows * c}">${f.map((n, i) => `<text x="${(i % cols) * c + 3}" y="${Math.floor(i / cols) * c + 13}" font-size="11" font-family="Helvetica" fill="#fff">${n}</text>`).join('')}</svg>`)
await sharp({ create: { width: cols * c, height: rows * c, channels: 3, background: '#333' } }).composite([...t, { input: lab, left: 0, top: 0 }]).jpeg({ quality: 88 }).toFile(out)
