#!/usr/bin/env node
// Longest frames while the reflections, the sky and the hour change: 25 s of riding with time passing, then one run of the clock as key T does it.
//   node tests/mats-hitch.mjs [name of a side copy in .run/glass, as the dev server serves it]
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'perf', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const { open, go, BASE } = await import('../tools/browser.mjs'), copy = process.argv[2], { b, p, log } = await open({ dpr: 1.5 })
if (copy) await p.route(u => u.pathname.endsWith('/src/core/mats.ts'), async r => { const f = await fetch(`${BASE}.run/glass/${copy}.ts?t=${Date.now()}`); await r.fulfill({ status: f.status, contentType: 'text/javascript', body: await f.text() }) })
try {
  await go(p, 'll=17.43301,78.37929,127&view=free&q=2&auto=0&alt=1.7&ui=0&hour=16', 60000); await p.waitForTimeout(1500)
  const r = await p.evaluate(async () => {
    const H = window.__hyd, c = H.ctx, r = c.roads, pl = c.player, e = c.env, M = c.mats; e.rate = 1 / 60; let at = r.nearest(pl.x, pl.z, 120, pl.y, e => !['foot', 'service', 'link'].includes(e.cls)), dir = 1, seed = 7; const o = { edge: 0, s: 0, side: 0, dist: 0, x: 0, y: 0, z: 0, heading: 0 }
    // time of the reflection step itself on the main thread
    let step = 0; const own = []; const host = M.mirror?.tick ? M.mirror : M, name = M.mirror?.tick ? 'tick' : 'mirrorStep', was = host[name].bind(host); host[name] = x => { const t = performance.now(); was(x); step = performance.now() - t; own.push(step) }
    const run = (secs, move) => new Promise(done => { const t0 = performance.now(); let last = t0; const f = [], w = []; own.length = 0; const go = () => { const t = performance.now(); f.push(t - last); w.push(H.engine.cpuMs); const dt = Math.min(0.05, (t - last) / 1000); last = t
      if (move) { at.s += 14 * dt * dir; const q = r.edges[at.edge]; if (at.s > q.len || at.s < 0) { const node = at.s < 0 ? q.a : q.b, l = r.out[node].filter(i => i !== at.edge && r.edges[i].cls !== 'foot'); if (l.length) { l.sort((x, y) => r.edges[y].w - r.edges[x].w); const id = l[(seed = seed * 16807 % 2147483647) % Math.min(2, l.length)], g = r.edges[id]; dir = g.a === node ? 1 : -1; at = { edge: id, s: dir > 0 ? 0 : g.len } } else { dir = -dir; at.s = Math.max(0, Math.min(q.len, at.s)) } } r.point(at.edge, at.s, 0, o); pl.x = o.x; pl.y = o.y; pl.z = o.z; pl.heading = (o.heading * 180 / Math.PI + (dir < 0 ? 180 : 0) + 360) % 360 }
      if (t - t0 < secs * 1000) requestAnimationFrame(go); else { f.sort((a, b) => a - b); const s = own.slice().sort((a, b) => a - b), n = (a, q) => +(a[Math.min(a.length - 1, Math.floor(a.length * q))] ?? 0).toFixed(2); done({ frames: f.length, p50: n(f, .5), p99: n(f, .99), longest: f.slice(-5).map(v => +v.toFixed(1)), over33: f.filter(v => v > 33).length, reflections: { mean: +(s.reduce((a, b) => a + b, 0) / Math.max(1, s.length)).toFixed(3), p99: n(s, .99), longest: s.slice(-3).map(v => +v.toFixed(2)) } }) } }; requestAnimationFrame(go) })
    const ride = await run(25, true), q = M.mirrors; e.skip?.(17.55, 4.2); const skip = await run(7, true); return { ride, skip, rounds: M.mirrors === undefined ? 'none' : `${q}, then ${M.mirrors}`, failed: H.stats().failed }
  }); for (const k in r) console.log(k.padEnd(8), JSON.stringify(r[k]))
} catch (e) { console.log('ERR', String(e).slice(0, 700)) } finally { await b.close() }
const seen = [...new Set(log)].filter(l => !/404/.test(l)); if (seen.length) console.log(seen.slice(0, 8).join('\n').slice(0, 1500))
