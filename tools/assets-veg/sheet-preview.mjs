// Contact sheet of leaf layers on grey: node sheet-preview.mjs out.png [name ...]
import { SHEETS, BARKS, bakeSheet, bakeBark, SIZE } from './sheets.mjs'
import sharp from 'sharp'
const [out, ...want] = process.argv.slice(2), S = [...SHEETS.map((s, i) => [s[0], () => bakeSheet(s[0], s[2], 100 + i)]), ...BARKS.map(b => [b[0], () => bakeBark(b[1])])].filter(s => !want.length || want.includes(s[0])), T = 384, cols = Math.min(6, S.length), rows = Math.ceil(S.length / cols), tiles = []
for (let i = 0; i < S.length; i++) { const t0 = performance.now(), r = S[i][1](), px = Buffer.alloc(SIZE * SIZE * 3); for (let k = 0; k < SIZE * SIZE; k++) { const a = r.alpha[k] / 255; for (let c = 0; c < 3; c++) px[k * 3 + c] = r.col[k * 3 + c] * a + 205 * (1 - a) } tiles.push({ input: await sharp(px, { raw: { width: SIZE, height: SIZE, channels: 3 } }).resize(T).png().toBuffer(), left: i % cols * T, top: Math.floor(i / cols) * T }); console.log(S[i][0], 'cover', r.cover.toFixed(2), Math.round(performance.now() - t0) + 'ms') }
await sharp({ create: { width: cols * T, height: rows * T, channels: 3, background: '#cdcdcd' } }).composite(tiles).png().toFile(out)
