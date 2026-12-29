// Puts several pictures on one sheet: node tests/mats-sheet.mjs out.jpg cols a.png b.png ...
import sharp from 'sharp'
const [, , out, cols, ...f] = process.argv, n = +cols, W = Math.round(1890 / n), H = Math.round(W * 893 / 1512)
const c = await Promise.all(f.map(async (p, i) => ({ input: await sharp(p).resize(W, H, { fit: 'cover' }).toBuffer(), left: (i % n) * W, top: Math.floor(i / n) * H })))
await sharp({ create: { width: W * n, height: H * Math.ceil(f.length / n), channels: 3, background: '#000' } }).composite(c).jpeg({ quality: 90 }).toFile(out)
