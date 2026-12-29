#!/usr/bin/env node
// Skies: measures the sun of a Poly Haven HDRI, takes it out, turns the sky so the sun stands at u = 0.5 (+x), and writes
//   public/assets/sky/<name>.hdr        512x256 RGBE for lighting, ground filled in below the horizon
//   public/assets/sky/<name>.avif       4096x2048 background, and <name>.s.avif 2048x1024 for phones
//   public/assets/sky/skies.json        the numbers (index.mjs copies them into src/core/texindex.ts)
// Unit of both pictures: the mean radiance that level ground sees from the sky (sun removed) has luminance 1.
//   node tools/assets-tex/sky.mjs [name ...]
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, RAW, WORK, sharp, toSrgb, clamp, lerp, smooth, rng } from './lib.mjs'
import { readHdr, writeHdr, shrink, turn, dir, omega, lum3 } from './hdr.mjs'
const OUT = path.join(ROOT, 'public/assets/sky'), RAD = Math.PI / 180
export const SKIES = [
  { name: 'haze', id: 'qwantani_mid_morning_puresky', haze: { k: 0.8, h: 0.17, tint: [1.02, 1, 0.97], up: 0.12 }, note: 'horizon haze added in code' },
  { name: 'cloudy', id: 'kloofendal_48d_partly_cloudy_puresky', haze: { k: 0.55, h: 0.09, tint: [1.01, 1, 0.97], up: 0.04 }, note: 'light horizon haze added in code' },
  { name: 'warm', id: 'quarry_01_puresky', haze: { k: 0.8, h: 0.12, tint: [1.22, 0.98, 0.7], up: 0.06 }, note: 'warm horizon haze added in code' },
  { name: 'monsoon', id: 'overcast_soil_puresky', sunless: true, haze: { k: 0.3, h: 0.06, tint: [0.99, 1, 1.01], up: 0 }, note: 'as scanned, slight horizon haze' },
  { name: 'night', id: 'kloppenheim_07_puresky', sunless: true, night: true, note: 'daylight cloud scan regraded to a night sky lit from below by the city; stars placed at random' },
]
if (process.argv[1] === import.meta.filename) {
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(WORK, { recursive: true }); const only = process.argv.slice(2)
  for (const k of SKIES) {
    if (only.length && !only.includes(k.name)) continue
    const t0 = Date.now(), ok = JSON.parse(fs.readFileSync(path.join(RAW, 'hdri', k.id, 'ok_4k.json'), 'utf8')); let s = readHdr(path.join(RAW, 'hdri', k.id, '4k.hdr')); const { w: W, h: H } = s
    // where the light comes from: the brightest pixel, then the centre of its glare
    let b = 0; for (let i = 0; i < W * H / 2; i++) if (lum3(s.d, i * 3) > lum3(s.d, b * 3)) b = i
    const near = (d0, deg, f) => { const c = Math.cos(deg * RAD), y0 = Math.max(0, Math.floor((0.5 - (Math.asin(d0[1]) + deg * RAD) / Math.PI) * H)), y1 = Math.min(H / 2 - 1, Math.ceil((0.5 - (Math.asin(d0[1]) - deg * RAD) / Math.PI) * H)); for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) { const v = dir(s, x, y), q = v[0] * d0[0] + v[1] * d0[1] + v[2] * d0[2]; if (q > c) f(y * W + x, Math.acos(Math.min(1, q)) / RAD, v, y) } }
    let sun = dir(s, b % W, (b / W) | 0), peak = lum3(s.d, b * 3); if (!k.sunless) for (let r = 0; r < 2; r++) { const m = [0, 0, 0]; near(sun, 2, (i, a, v) => { const l = Math.max(0, lum3(s.d, i * 3) - peak * 0.02); for (let c = 0; c < 3; c++) m[c] += v[c] * l }); const l = Math.hypot(...m) || 1; sun = m.map(v => v / l) }
    const E = [0, 0, 0]
    if (!k.sunless) { // sunlight = everything within 3 degrees above the level of the ring around it; the hole is filled up to that ring
      const R = 10, ring = Array.from({ length: 28 }, () => [0, 0, 0, 0]); near(sun, 14, (i, a) => { const q = ring[Math.min(27, Math.floor(a * 2))]; for (let c = 0; c < 3; c++) q[c] += s.d[i * 3 + c]; q[3]++ }); const lev = r => { const q = ring[Math.min(27, Math.floor(r * 2))]; return q.slice(0, 3).map(v => v / Math.max(1, q[3])) }, base = lev(R)
      near(sun, 3, (i, a, v, y) => { const o = omega(s, y); for (let c = 0; c < 3; c++) E[c] += Math.max(0, s.d[i * 3 + c] - lev(3.4)[c]) * o })
      const Lb = 0.2126 * base[0] + 0.7152 * base[1] + 0.0722 * base[2]; near(sun, R, (i, a) => { const l = lum3(s.d, i * 3), cap = Lb * (1 + 0.7 * (1 - a / R)), g = l > cap * 0.8 ? (cap * 0.8 + cap * 0.2 * (1 - Math.exp(-(l - cap * 0.8) / (cap * 0.2)))) / l : 1, j = smooth(R, R * 0.7, a), f = lerp(1, g, j), white = smooth(1, 6, l / cap); for (let c = 0; c < 3; c++) s.d[i * 3 + c] = lerp(s.d[i * 3 + c] * f, base[c] * cap / Lb, white * j) })
    }
    const sx = (Math.atan2(sun[2], sun[0]) / (2 * Math.PI) + 0.5) * W; if (!k.sunless) s = turn(s, sx - 0.5)
    // air: haze near the horizon
    const row = deg => { const y = Math.round((0.5 - deg / 180) * H), o = [0, 0, 0]; for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) o[c] += s.d[(y * W + x) * 3 + c] / W; return o }
    if (k.haze) { const hz = row(8), l = 0.2126 * hz[0] + 0.7152 * hz[1] + 0.0722 * hz[2], T = k.haze.tint.map((v, c) => lerp(hz[c], l * v * 1.08, 0.75)); for (let y = 0; y < H / 2; y++) { const e = Math.sin((0.5 - (y + 0.5) / H) * Math.PI), a = clamp(k.haze.k * Math.exp(-e / k.haze.h) + k.haze.up); for (let i = y * W; i < y * W + W; i++) { const lc = lum3(s.d, i * 3) / l, f = lerp(1, clamp(lc, 0.6, 1.8), 0.5); for (let c = 0; c < 3; c++) s.d[i * 3 + c] = lerp(s.d[i * 3 + c], T[c] * f, a) } } }
    if (k.night) { // clouds keep their pattern; light comes from below: sodium and LED glow, strongest at the horizon
      const m = (() => { let v = 0; for (let i = 0; i < W * H / 2; i++) v += lum3(s.d, i * 3); return v / (W * H / 2) })(), rows = Array.from({ length: H / 2 }, (_, y) => { let v = 0; for (let x = 0; x < W; x++) v += lum3(s.d, (y * W + x) * 3) / W; return v }); for (let y = 0; y < H / 2; y++) { const e = Math.sin((0.5 - (y + 0.5) / H) * Math.PI), glow = 0.16 + 1.7 * Math.exp(-e / 0.13) + 0.5 * Math.exp(-e / 0.5); for (let x = 0; x < W; x++) { const i = y * W + x, cl = clamp(lum3(s.d, i * 3) / rows[y], 0.4, 2) ** 1.2, warm = Math.exp(-e / 0.35), g = glow * lerp(1, cl, 0.7); s.d[i * 3] = g * lerp(0.42, 1.25, warm); s.d[i * 3 + 1] = g * lerp(0.5, 0.92, warm); s.d[i * 3 + 2] = g * lerp(0.78, 0.6, warm) } } void m }
    // light on level ground from the sky alone; that becomes the unit
    const A = [0, 0, 0]; for (let y = 0; y < H / 2; y++) { const o = omega(s, y) * Math.cos(Math.PI * (y + 0.5) / H); for (let i = y * W; i < y * W + W; i++) for (let c = 0; c < 3; c++) A[c] += s.d[i * 3 + c] * o }
    const Al = 0.2126 * A[0] + 0.7152 * A[1] + 0.0722 * A[2], U = Math.PI / Al; for (let i = 0; i < s.d.length; i++) s.d[i] *= U; const amb = A.map(v => v / Al), El = 0.2126 * E[0] + 0.7152 * E[1] + 0.0722 * E[2], ratio = El / Al
    const light = { ...s, d: s.d.slice() }, hor = row(0.6), alb = [0.25, 0.21, 0.165], g = alb.map((a, c) => a * (amb[c] + (El ? E[c] / El : 0) * ratio * sun[1])) // dusty ground: sky plus sun
    for (let y = H / 2; y < H; y++) { const below = ((y + 0.5) / H - 0.5) * 180, t = smooth(0.5, 7, below), src = Math.min(H / 2 - 4, H - y); for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { const i = (y * W + x) * 3 + c, m = lerp(s.d[((H / 2 - 4) * W + x) * 3 + c], hor[c], smooth(0, 3, below)); s.d[i] = m; light.d[i] = lerp(m, g[c], t) } void src }
    const files = [path.join(OUT, k.name + '.hdr'), path.join(OUT, k.name + '.avif'), path.join(OUT, k.name + '.s.avif')]; writeHdr(files[0], shrink(light, 512, 256))
    const L = []; for (let i = 0; i < W * H / 2; i += 7) L.push(Math.max(s.d[i * 3], s.d[i * 3 + 1], s.d[i * 3 + 2])); L.sort((a, b) => a - b); const scale = +(L[Math.floor(L.length * 0.9985)] * 1.02).toFixed(3)
    if (k.night) { const r = rng(5), put = (x, y, v, c) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = ((y + j) * W + (x + i + W) % W) * 3, a = v * Math.exp(-(i * i + j * j) * 1.3); for (let n = 0; n < 3; n++) s.d[q + n] += a * c[n] } }; for (let i = 0; i < 260; i++) { const e = Math.asin(0.25 + 0.74 * r()), y = Math.floor((0.5 - e / Math.PI) * H), x = Math.floor(r() * W), v = scale * (0.12 + 0.55 * r() ** 5) * smooth(0.2, 0.7, Math.sin(e)); put(x, Math.max(2, y), v, [[1, 0.93, 0.82], [0.9, 0.95, 1.1], [1, 1, 1]][i % 3]) } }
    const enc = p => { const o = Buffer.alloc(p.w * p.h * 3), r = rng(9); for (let i = 0; i < o.length; i++) o[i] = clamp(Math.round(toSrgb(clamp(p.d[i] / scale)) * 255 + r() - 0.5), 0, 255); return sharp(o, { raw: { width: p.w, height: p.h, channels: 3 } }) }
    await enc(s).avif({ quality: 84, effort: 5, chromaSubsampling: '4:2:0' }).toFile(files[1]); await enc(shrink(s, 2048, 1024)).avif({ quality: 80, effort: 5, chromaSubsampling: '4:2:0' }).toFile(files[2])
    const r3 = v => v.map(x => +x.toFixed(3)), el = Math.asin(sun[1]) / RAD, u = El ? E.map(v => v / Math.max(...E)) : [0, 0, 0], zen = row(80), hz = row(3)
    const o = { name: k.name, id: k.id, light: `assets/sky/${k.name}.hdr`, back: `assets/sky/${k.name}.avif`, backPhone: `assets/sky/${k.name}.s.avif`, scale, sunElevation: k.sunless ? 0 : +el.toFixed(1), sunDir: k.sunless ? [0, 1, 0] : r3([Math.cos(el * RAD), Math.sin(el * RAD), 0]), sunColor: r3(u), sunToSky: +ratio.toFixed(2), ambient: r3(amb), horizon: r3(hz), zenith: r3(zen), bytes: files.map(f => fs.statSync(f).size), note: k.note, by: ok.authors }
    fs.writeFileSync(path.join(WORK, `sky_${k.name}.json`), JSON.stringify(o)); console.log(k.name, `${Date.now() - t0}ms`, JSON.stringify(o))
  }
  const all = SKIES.map(k => path.join(WORK, `sky_${k.name}.json`)); if (all.every(f => fs.existsSync(f))) fs.writeFileSync(path.join(OUT, 'skies.json'), '[\n' + all.map(f => '  ' + fs.readFileSync(f, 'utf8')).join(',\n') + '\n]\n')
}
