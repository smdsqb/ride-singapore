// Which computers begin with a lighter picture, and how fast the automatic quality gives a slow one a smooth ride. Run: node --test tests/quality-chip.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Quality, presets, strength } from '../src/core/quality.ts'
const D = (n: string) => `ANGLE (X, ${n} (0x00001234) Direct3D11 vs_5_0 ps_5_0, D3D11)`
test('chips by the name the browser gives them', () => {
  const at = { // 0 old or very small, 1 part of a newer processor, 3 nothing against the full picture
    0: ['Intel(R) UHD Graphics 620', 'Intel(R) HD Graphics 520', 'Intel(R) UHD Graphics', 'Intel(R) UHD Graphics 630', 'Intel(R) Iris(R) Plus Graphics', 'Mesa Intel(R) UHD Graphics 620 (KBL GT2)', 'Intel(R) Iris(TM) Pro Graphics 5200', 'AMD Radeon(TM) R5 Graphics', 'NVIDIA GeForce MX250', 'NVIDIA GeForce 940MX', 'NVIDIA GeForce GT 1030', 'NVIDIA GeForce GT 710', 'Intel(R) HD Graphics, or similar', 'Radeon HD 3200 Graphics, or similar'],
    1: ['Intel(R) UHD Graphics 770', 'Intel(R) Iris(R) Xe Graphics', 'Intel(R) Arc(TM) Graphics', 'Intel(R) Graphics', 'AMD Radeon(TM) Graphics', 'AMD Radeon(TM) Vega 8 Graphics', 'AMD Radeon 780M Graphics', 'AMD Radeon(TM) 890M Graphics', 'NVIDIA GeForce GTX 1050 Ti', 'NVIDIA GeForce GTX 750 Ti', 'NVIDIA GeForce MX450', 'Snapdragon(R) X Elite - Adreno(TM) X1-85 GPU'],
    3: ['Intel(R) Arc(TM) A770 Graphics', 'Intel(R) Arc(TM) B580 Graphics', 'AMD Radeon RX 580 Series', 'AMD Radeon RX 6600 XT', 'AMD Radeon RX 9070', 'AMD Radeon Pro 5500M OpenGL Engine', 'Radeon RX Vega 56', 'NVIDIA GeForce RTX 3060 Laptop GPU', 'NVIDIA GeForce GTX 1650', 'NVIDIA GeForce GTX 1060 6GB', 'NVIDIA GeForce GTX 980', 'NVIDIA RTX A2000', 'ANGLE Metal Renderer: Apple M4, Unspecified Version', 'Apple GPU', 'GeForce GTX 980, or similar', 'Radeon R9 200 Series, or similar', ''],
  }
  for (const [k, l] of Object.entries(at)) for (const n of l) { assert.equal(strength(D(n)), +k, n); assert.equal(strength(n), +k, n) }
})
test('the level a computer starts at', () => {
  const g = (chip: string, cores = 8, kept: any = null) => Quality.guess(false, cores, D(chip), kept, 1e9)
  assert.equal(g('Apple M4'), 2); assert.equal(g('NVIDIA GeForce RTX 3060'), 2); assert.equal(g(''), 2, 'unknown: as before'); assert.equal(g('', 4), 1); assert.equal(Quality.guess(true, 8, D('Apple GPU')), 0)
  assert.equal(g('Intel(R) Iris(R) Xe Graphics'), 1); assert.equal(g('Intel(R) UHD Graphics 620'), 0)
  assert.equal(g('', 8, { level: 0, at: 1e9 - 1e6 }), 0, 'remembered from the last visit'); assert.equal(g('', 8, { level: 0, at: 1e9 - 4 * 864e5 }), 2, 'forgotten after three days'); assert.equal(g('Intel(R) UHD Graphics 620', 8, { level: 1, at: 1e9 }), 0, 'never higher than its chip')
})
/** A machine `k` times slower than the one the presets were made on, `cpu` ms on its processor; frames come at beats of 60 a second. Shares by level: see docs/research/perf-log.md. */
const ride = (q: Quality, k: number, cpu: number, secs: number) => {
  let ms = 8, t = 0, n = 0, moves = 0, since = 0, last = 0; const L = [0.55, 0.75, 1, 1.4], beat = 1000 / 60
  while (t < secs * 1000) { const p = q.p, s = q.scale, gpu = 7.5 * k * (0.6 * L[q.level] + 0.4 * (p.pixelRatio * s / 1.5) ** 2), f = Math.max(1, Math.ceil(Math.max(gpu, cpu * L[q.level]) / beat - 0.02)) * beat; t += f; n++; if (last && Math.abs(f - last) > 1) since = t; last = f; ms = ms * 0.92 + f * 0.08; if (q.tune(ms)) moves++ }
  return { ms: last, moves, since: since / 1000 }
}
test('a slow computer has its smooth ride within five seconds and keeps it', () => { for (const k of [3, 4]) { const q = new Quality(); ride(q, k, 6, 5); const r = ride(q, k, 6, 8); assert.ok(r.ms < 17, `${k} times slower: ${r.ms} ms, level ${q.level}, scale ${q.scale}`) } })
test('a very slow one is at the lightest picture within six seconds', () => { const q = new Quality(); ride(q, 12, 6, 6); assert.equal(q.level, 0); assert.ok(q.scale <= 0.61, String(q.scale)) })
test('a slow processor loses people and reach, not pixels', () => { const q = new Quality(); ride(q, 1, 28, 6); assert.equal(q.level, 0); assert.equal(q.scale, 1) })
test('fast machines are left alone', () => { for (const beat of [1000 / 120, 1000 / 144]) { const q = new Quality(); for (let i = 0; i < 1e4; i++) assert.equal(q.tune(beat), false); assert.equal(q.level, 2); assert.equal(q.scale, 1) } const q = new Quality(); ride(q, 1, 4, 200); assert.equal(q.level, 2); assert.equal(q.scale, 1) })
test('after a hitch or a busy minute the level comes back', () => { const q = new Quality(); for (let i = 0; i < 40; i++) q.tune(40); assert.ok(q.level < 2 || q.scale < 1); ride(q, 1, 4, 240); assert.equal(q.level, 2); assert.equal(q.scale, 1) })
test('one long frame changes nothing', () => { const q = new Quality(); let ms = 8.3; for (const f of [240, ...Array(200).fill(8.3)]) { ms = ms * 0.92 + f * 0.08; assert.equal(q.tune(ms), false) } })
test('a fast machine keeps its picture through a burst of long frames while the streets arrive', () => { for (const beat of [1000 / 120, 1000 / 60]) for (const every of [6, 12, 25]) for (const long of [60, 120, 240]) { const q = new Quality(); let ms = beat; for (let i = 0; i < 400; i++) { const raw = i < 200 && i % every === 0 ? long : beat; ms = ms * 0.92 + raw * 0.08; q.tune(ms, undefined, { raw, gpu: 7.5, cpu: 4 }) } assert.equal(q.level, 2, `${beat} ${every} ${long}`) } })
test('a level its owner picked stays, only the pixels give way', () => { const q = new Quality(); q.pinned = true; ride(q, 8, 6, 30); assert.equal(q.level, 2); assert.ok(q.scale <= 0.61) })
test('a weak chip in a large window begins with fewer pixels, a strong one never', () => {
  const q = new Quality(); q.level = 1; q.begin(D('Intel(R) Iris(R) Xe Graphics'), 2560 * 1300, 1); assert.ok(q.scale < 0.8 && 2560 * 1300 * (q.p.pixelRatio * q.scale) ** 2 < 2.5e6); const s = new Quality(); s.level = 1; s.begin(D('NVIDIA GeForce RTX 3060'), 3840 * 2000, 1); assert.equal(s.scale, 1); void presets
})

/** The same with what the clocks of chip and processor say; `cap`: the browser shows no more than one picture in so many ms. `clock` false: no time stamps from the chip. */
const machine = (q: Quality, o: { gpu: number; cpu: number; css?: number; cap?: number; clock?: boolean; noise?: number }, secs: number) => {
  let ms = 16.7, t = 0, i = 0, moves = 0, back = 0, was = 0; const L = [0.55, 0.75, 1, 1.4], beat = o.cap ?? 1000 / 60, css = (o.css ?? 1.35) / 1.35
  while (t < secs * 1000) { const p = q.p, gpu = o.gpu * (0.6 * L[q.level] + 0.4 * css * (p.pixelRatio * q.scale / 1.5) ** 2), cpu = o.cpu * L[q.level], raw = Math.max(1, Math.ceil(Math.max(gpu, cpu) / beat - 0.02)) * beat + (o.noise ?? 0) * Math.sin(++i * 2.4); t += raw; ms = ms * 0.92 + raw * 0.08; const px = p.pixelRatio * q.scale; if (q.tune(ms, undefined, o.clock === false ? { raw, gpu: 0, cpu } : { raw, gpu, cpu })) { moves++; const n = q.p.pixelRatio * q.scale; if (n > px && was < 0) back++; was = Math.sign(n - px) } }
  return { ms, moves, back }
}
test('pixels beyond the ones of the screen go first, before the level', () => { const q = new Quality(); q.begin('', 1920 * 1080, 1); let first = ''; let ms = 16.7; for (let i = 0; i < 200 && !first; i++) { ms = ms * 0.92 + 25 * 0.08; if (q.tune(ms, undefined, { raw: 25, gpu: 24, cpu: 6 })) first = `${q.level} ${(q.p.pixelRatio * q.scale).toFixed(2)}` } assert.equal(first, '2 1.00') })
test('a browser held at 30 pictures a second keeps the full picture', () => {
  const a = new Quality(); machine(a, { gpu: 8, cpu: 4, cap: 1000 / 30, noise: 0.4 }, 60); assert.equal(a.level, 2); assert.equal(a.scale, 1)
  const b = new Quality(), r = machine(b, { gpu: 8, cpu: 4, cap: 1000 / 30, noise: 0.4, clock: false }, 60); assert.equal(b.level, 2, 'without a clock on the chip it takes some seconds'); assert.equal(b.scale, 1); assert.ok(r.moves < 8)
})
test('a screen of 60 with time to spare: no step at all, not even for a moment', () => { const q = new Quality(); assert.equal(machine(q, { gpu: 8, cpu: 4, noise: 0.5 }, 120).moves, 0) })
test('slow at 30 a second is still slow, not held back', () => { const q = new Quality(), r = machine(q, { gpu: 30, cpu: 6, noise: 0.4 }, 6); assert.ok(r.ms < 20, `${r.ms}`) })
test('slow although neither chip nor processor says so (the browser itself is the brake): it gives way all the same', () => { const q = new Quality(); let ms = 16.7, t = 0; while (t < 5000) { t += 90; ms = ms * 0.92 + 90 * 0.08; q.tune(ms, undefined, { raw: 90, gpu: 8, cpu: 5 }) } assert.equal(q.level, 0) })
test('no swinging: few steps in five minutes', () => { for (const gpu of [18, 22, 26, 34, 45, 60, 90]) for (const cpu of [4, 12, 22]) for (const clock of [true, false]) { const q = new Quality(), r = machine(q, { gpu, cpu, clock, noise: 0.4, css: 2 }, 300); assert.ok(r.moves < 24, `gpu ${gpu}, cpu ${cpu}: ${r.moves} steps, ${r.back} up after down`) } })
