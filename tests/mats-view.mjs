#!/usr/bin/env node
// GPU time of whole frames of the real city, standing still: node tests/mats-view.mjs ["extra query"] [/path/of/an/older/mats.ts]
// With an older file (as the dev server serves it) both are drawn in turn in the same scene: `before` is the older one.
// 20 frames at a time without waiting for the screen; the lowest batch is the GPU at full clock. Prints ms a frame, draws, triangles.
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'perf', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open({ dpr: 1.5 }), extra = process.argv[2] ?? '', older = process.argv[3] ?? ((await import('node:fs')).existsSync('.run/mats-old.ts') ? '/.run/mats-old.ts' : '')
const V = { start: '17.43235,78.38655,118', tower: '17.43235,78.38655,300', street: '17.4345,78.3805,200' }
try {
  for (const hour of [16.4, 20]) for (const [n, ll] of Object.entries(V)) {
    if (hour === 16.4 && n === 'start') await go(p, `ll=${ll}&view=free&ui=0&auto=0&q=2&alt=1.7&hour=${hour}&${extra}`)
    const r = await p.evaluate(async ({ ll, hour, older }) => {
      const H = window.__hyd, X = H.ctx, E = H.engine, dev = E.renderer.backend.device, [lat, lon, heading] = ll.split(',').map(Number); H.set({ hour }); await H.teleport({ lat, lon, heading }); await new Promise(f => setTimeout(f, 2500))
      const draw = E.render, timer = E.timer; E.render = () => {}; await new Promise(f => setTimeout(f, 100)); E.timer = null; const M = X.mats, res = {}
      const batch = async n => { const a = []; for (let k = 0; k < n; k++) { const t = performance.now(); for (let i = 0; i < 20; i++) { E.renderer._nodes.nodeFrame.update(); X.frame++; X.env.update(1 / 120, X.time += 1 / 120); draw.call(E, X) } await dev.queue.onSubmittedWorkDone(); a.push((performance.now() - t) / 20) } return a }
      let O = null; if (older) { const m = await import(older); O = window.__older ??= new m.Mats(X.env) }
      const swap = (A, B) => X.scene.traverse(o => { if (o.isMesh) for (const k of ['solid', 'glass', 'cut']) if (o.material === A[k] || (k !== 'cut' && o.material === A[k + 'Far'])) o.material = B[k] })
      const every = M.mirrorEvery, now = [], was = []; await batch(2); for (let k = 0; k < 3; k++) { now.push(...await batch(3)); if (O) { swap(M, O); M.mirrorEvery = 0; await batch(1); was.push(...await batch(3)); swap(O, M); M.mirrorEvery = every; await batch(1) } }
      const mid = a => { a.sort((x, y) => x - y); return [+a[0].toFixed(2), +a[a.length >> 1].toFixed(2)] }
      E.render = draw; E.timer = timer; const s = H.stats(); return { 'now min,median': mid(now), before: O ? mid(was) : undefined, draws: s.draws, tris: s.tris, failed: s.failed }
    }, { ll, hour, older }); console.log(String(hour).padEnd(5), n.padEnd(8), JSON.stringify(r))
  }
} catch (e) { console.log('ERR', String(e).slice(0, 600)) } finally { await b.close() }
const seen = [...new Set(log)].filter(l => !/404/.test(l)); if (seen.length) console.log(seen.slice(0, 8).join('\n').slice(0, 1500))
