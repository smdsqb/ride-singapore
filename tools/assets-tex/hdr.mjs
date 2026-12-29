// Radiance .hdr files in and out, and sky maths. Images are { w, h, d: Float32Array rgb }, row 0 = zenith.
import fs from 'node:fs'
export function readHdr(file) {
  const b = fs.readFileSync(file); let p = 0; const line = () => { const e = b.indexOf(10, p), s = b.toString('latin1', p, e); p = e + 1; return s }
  if (!/^#\?/.test(line())) throw new Error('not a Radiance file'); while (line() !== ''); const m = /^-Y (\d+) \+X (\d+)$/.exec(line()); if (!m) throw new Error('odd orientation')
  const h = +m[1], w = +m[2], d = new Float32Array(w * h * 3), row = new Uint8Array(w * 4)
  for (let y = 0; y < h; y++) {
    if (b[p] !== 2 || b[p + 1] !== 2) throw new Error('old-style run lengths'); p += 4
    for (let c = 0; c < 4; c++) for (let x = 0; x < w;) { let n = b[p++]; if (n > 128) { n -= 128; const v = b[p++]; while (n--) row[x++ * 4 + c] = v } else while (n--) row[x++ * 4 + c] = b[p++] }
    for (let x = 0; x < w; x++) { const e = row[x * 4 + 3], k = e ? 2 ** (e - 136) : 0; for (let c = 0; c < 3; c++) d[(y * w + x) * 3 + c] = row[x * 4 + c] * k }
  }
  return { w, h, d }
}
export function writeHdr(file, { w, h, d }) {
  const out = [Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`)], ch = new Uint8Array(w)
  for (let y = 0; y < h; y++) { const px = new Uint8Array(w * 4); for (let x = 0; x < w; x++) { const i = (y * w + x) * 3, m = Math.max(d[i], d[i + 1], d[i + 2]); if (m > 1e-32) { const e = Math.floor(Math.log2(m)) + 1, k = 256 / 2 ** e; for (let c = 0; c < 3; c++) px[x * 4 + c] = Math.min(255, Math.max(0, Math.round(d[i + c] * k))); px[x * 4 + 3] = e + 128 } }
    const o = [2, 2, w >> 8, w & 255]; for (let c = 0; c < 4; c++) { for (let x = 0; x < w; x++) ch[x] = px[x * 4 + c]; let x = 0; while (x < w) { let r = 1; while (x + r < w && r < 127 && ch[x + r] === ch[x]) r++; if (r > 3) { o.push(128 + r, ch[x]); x += r } else { const s = x; while (x < w && x - s < 128 && !(x + 3 < w && ch[x] === ch[x + 1] && ch[x] === ch[x + 2] && ch[x] === ch[x + 3])) x++; o.push(x - s, ...ch.subarray(s, x)) } } } out.push(Buffer.from(o)) }
  fs.writeFileSync(file, Buffer.concat(out)); return fs.statSync(file).size
}
/** Mean of whole blocks: right for light, and exact when sizes divide. */
export function shrink(s, W, H) { const kx = s.w / W, ky = s.h / H, o = { w: W, h: H, d: new Float32Array(W * H * 3) }; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { let v = 0; for (let j = 0; j < ky; j++) for (let i = 0; i < kx; i++) v += s.d[((y * ky + j) * s.w + x * kx + i) * 3 + c]; o.d[(y * W + x) * 3 + c] = v / (kx * ky) } return o }
/** Turns the panorama so that column `x` lands in the middle. */
export function turn(s, x) { const o = { ...s, d: new Float32Array(s.d.length) }, k = Math.round(x - s.w / 2); for (let y = 0; y < s.h; y++) for (let i = 0; i < s.w; i++) { const j = ((i + k) % s.w + s.w) % s.w; for (let c = 0; c < 3; c++) o.d[(y * s.w + i) * 3 + c] = s.d[(y * s.w + j) * 3 + c] } return o }
/** Direction of a pixel in the frame of three.js equirect maps: u = 0.5 is +x, u = 0.75 is +z, y up. */
export const dir = (s, x, y) => { const a = ((x + 0.5) / s.w - 0.5) * 2 * Math.PI, e = (0.5 - (y + 0.5) / s.h) * Math.PI; return [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)] }
export const omega = (s, y) => (2 * Math.PI / s.w) * (Math.PI / s.h) * Math.sin(Math.PI * (y + 0.5) / s.h)
export const lum3 = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
