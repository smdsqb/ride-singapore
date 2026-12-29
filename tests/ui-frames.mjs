#!/usr/bin/env node
// What the interface costs in whole frames (layout, paint and compositing included, which the per-system clock cannot see).
// Same place, same ride, with and without it, in turns: node tools/heavy.mjs perf -- node tests/ui-frames.mjs
// With --sweep: frames while the clock stands, while it runs by itself, and while T sweeps the sun along.
import { BASE, open } from '../tools/browser.mjs'
if (process.argv.includes('--sweep')) {
  const { b, p } = await open({ dpr: 1.5 })
  try {
    await p.goto(`${BASE}?ll=17.4357,78.382439,126&q=2&auto=0&hour=8.8`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 60000 }); await p.waitForTimeout(6000)
    for (const [name, rate, hour, key] of [['stands', 0, 15.4, 0], ['an hour a minute', 1 / 60, 15.4, 0], ['noon to afternoon', 0, 12, 1], ['afternoon to sunset', 0, 15.4, 1], ['sunset to evening', 0, 17.5, 1], ['stands', 0, 15.4, 0]]) {
      await p.evaluate(([rate, hour]) => { const e = window.__hyd.ctx.env; e.set({ hour }); e.rate = rate }, [rate, hour]); await p.waitForTimeout(900); if (key) await p.keyboard.press('KeyT')
      const t = await p.evaluate(async () => { const t = [], end = performance.now() + 3900; let l = performance.now(); await new Promise(d => { const f = () => { const n = performance.now(); t.push(n - l); l = n; n < end ? requestAnimationFrame(f) : d() }; requestAnimationFrame(f) }); return t.slice(1) }), s = t.sort((x, y) => x - y), q = v => s[Math.floor((s.length - 1) * v)].toFixed(1); console.log(name.padEnd(20), 'frames', String(s.length).padEnd(5), 'p50', q(.5), 'p95', q(.95), 'p99', q(.99), 'worst', q(1)); if (key) await p.waitForTimeout(700)
    }
    console.log('interface, script ms a frame', (await p.evaluate(() => window.__hyd.cost.ui)).toFixed(3))
  } finally { await b.close() } process.exit(0)
}
const { b, p } = await open({ dpr: 1.5 }), sets = { off: [], on: [] }, cost = []
try {
  for (const k of ['off', 'on', 'on', 'off']) {
    await p.goto(`${BASE}?ll=17.4357,78.382439,126&q=2&auto=0${k === 'off' ? '&ui=0' : ''}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 60000 }); await p.waitForTimeout(3000)
    const r = await p.evaluate(async () => { const H = window.__hyd, t = []; H.drive({ throttle: 1, steer: .02 }); await new Promise(r => setTimeout(r, 1000)); let l = performance.now(); const end = l + 8000; await new Promise(done => { const f = () => { const n = performance.now(); t.push(n - l); l = n; n < end ? requestAnimationFrame(f) : done() }; requestAnimationFrame(f) }); H.drive(null); return { t, ui: H.cost.ui, hud: !!document.querySelector('.hud') } })
    if (r.hud !== (k === 'on')) throw new Error('interface is not ' + k); sets[k].push(...r.t); if (k === 'on') cost.push(r.ui)
    const s = [...r.t].sort((x, y) => x - y), q = v => s[Math.floor((s.length - 1) * v)].toFixed(2); console.log(k.padEnd(4), 'frames', s.length, 'p50', q(.5), 'p95', q(.95), 'p99', q(.99))
  }
} finally { await b.close() }
for (const k in sets) { const s = sets[k].sort((x, y) => x - y), q = v => s[Math.floor((s.length - 1) * v)].toFixed(2); console.log('both', k.padEnd(4), 'mean', (s.reduce((a, c) => a + c, 0) / s.length).toFixed(2), 'p50', q(.5), 'p95', q(.95), 'p99', q(.99)) }
console.log('script ms a frame', cost.map(c => c.toFixed(3)).join(' '))
