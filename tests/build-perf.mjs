#!/usr/bin/env node
// What the generic buildings cost, by turns in one page: node tests/build-perf.mjs ["extra=1"] [hour] [views]
// Batches of 20 frames are handed to the GPU without waiting for the screen, with and without each part; lowest batch of several rounds.
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'perf', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const [extra = '', hour = '16.4', pick = 'lane,shops,air'] = process.argv.slice(2), { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open({ dpr: 1.5 })
const V = { lane: '17.45004,78.39184,156', hitec: '17.4478,78.3780,45', start: '17.4337,78.3829,60', shops: '17.44338,78.38730,310', air: '17.4490,78.3905,120' }
try {
  for (const v of pick.split(',')) {
    await go(p, `ll=${V[v]}&only=sky,ground,build,towers&view=free&ui=0&auto=0&q=2&hour=${hour}&alt=${v === 'air' ? 60 : 1.7}&boff=0&${extra}`); await p.waitForTimeout(2500)
    const out = await p.evaluate(async () => {
      const H = window.__hyd, X = H.ctx, E = H.engine, dev = E.renderer.backend.device, draw = E.render.bind(E), sys = H.systems ?? [], list = [['all', 0], ['none', 15], ['no skyline', 1], ['no near', 2], ['no close', 4], ['no shadows', 8]], res = {}, st = H.stats(); void sys
      E.render = () => {}; await new Promise(f => setTimeout(f, 150)); E.timer = null
      const run = async n => { let cpu = 0; for (let i = 0; i < n; i++) { E.renderer._nodes.nodeFrame.update(); X.frame++; X.time += 1 / 120; X.env.update(1 / 120, X.time); const t = performance.now(); draw(X); cpu += performance.now() - t } await dev.queue.onSubmittedWorkDone(); return cpu / n }
      for (const [k, o] of list) { X.params.set('boff', String(o)); await new Promise(f => setTimeout(f, 120)); await run(20); res[k] = { ms: [], cpu: [] } }
      X.params.set('boff', '0'); await new Promise(f => setTimeout(f, 120)); await run(4)
      // What the main camera draws of the buildings, counted mesh by mesh; shadow passes are counted in the budget of the sky.
      const c = X.camera, e = c.matrixWorld.elements, ty = Math.tan(c.fov * Math.PI / 360), tx = ty * c.aspect; let draws = 0, tris = 0; const by = {}; X.scene.traverse(o => { if (!o.isMesh || !o.name.startsWith('build-') || !o.visible || !(o.layers.mask & 1)) return; const g = o.geometry, s = g.boundingSphere, v = s.center.clone().applyMatrix4(o.matrixWorld), r = s.radius * o.matrixWorld.getMaxScaleOnAxis(), x = v.x - e[12], y = v.y - e[13], z = v.z - e[14], d = -(x * e[8] + y * e[9] + z * e[10]); if (d < -r || (Math.abs(x * e[0] + y * e[1] + z * e[2]) - d * tx) / Math.hypot(1, tx) > r || (Math.abs(x * e[4] + y * e[5] + z * e[6]) - d * ty) / Math.hypot(1, ty) > r) return; const n = Math.min(g.index.count, g.drawRange.count) / 3, k = o.name.split('-')[1]; draws++; tris += n; by[k] = Math.round((by[k] ?? 0) + n) })
      for (let r = 0; r < 5; r++) for (const [k, o] of list) { X.params.set('boff', String(o)); await new Promise(f => setTimeout(f, 60)); await run(4); const t = performance.now(), c = await run(20); res[k].ms.push((performance.now() - t) / 20); res[k].cpu.push(c) }
      const lo = a => Math.min(...a), z = res.all; for (const k in res) if (k !== 'all') res[k] = { gpu: +(lo(z.ms) - lo(res[k].ms)).toFixed(2), cpu: +(lo(z.cpu) - lo(res[k].cpu)).toFixed(2) }; res.all = { gpu: +lo(z.ms).toFixed(2), cpu: +lo(z.cpu).toFixed(2) }; return { res, build: { draws, tris: Math.round(tris), by, ...(st.parts?.build ?? {}) } }
    })
    console.log(v); for (const k in out.res) console.log('  ' + (k === 'none' ? 'ALL BUILDINGS' : k === 'all' ? 'whole frame' : k).padEnd(14), JSON.stringify(out.res[k])); console.log('  ', JSON.stringify(out.build))
  }
} catch (e) { console.log('ERR', String(e).slice(0, 600)) } finally { await b.close() }
const seen = [...new Set(log)].filter(l => !/\[data\]|404/.test(l)); if (seen.length) console.log(seen.slice(0, 8).join('\n').slice(0, 1500))
