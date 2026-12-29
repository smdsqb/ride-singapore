#!/usr/bin/env node
// Where the time of the generic buildings goes: node tests/build-cost.mjs [view] [hour] [pixel ratio]
// In one page, by turns: everything, no buildings, the facade shader without one of its parts, no shadows cast.
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'perf', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const [view = 'lane', hour = '16.4'] = process.argv.slice(2), { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open({ dpr: +(process.argv[4] ?? 1.5) })
const V = { lane: '17.45004,78.39184,156', hitec: '17.4478,78.3780,45', start: '17.4337,78.3829,60', shops: '17.44338,78.38730,310', air: '17.4490,78.3905,120' }
try {
  await go(p, `ll=${V[view]}&only=sky,ground,build,towers&view=free&ui=0&auto=0&q=2&hour=${hour}&alt=1.7&boff=0`); await p.waitForTimeout(2500)
  console.log(JSON.stringify(await p.evaluate(async () => {
    const H = window.__hyd, X = H.ctx, E = H.engine, dev = E.renderer.backend.device, draw = E.render.bind(E), M = []; X.scene.traverse(o => { if (o.isMesh && o.name.startsWith('build-')) M.push({ o, m: o.material, skin: /facade/.test(o.material.name) }) })
    const { S } = await import('/src/build/index.ts'), made = new Map(), get = n => { if (!made.has(n)) made.set(n, n < 0 ? S.mats.variant(0, true) : S.mats.variant(n)); return made.get(n) }
    const set = f => { for (const q of M) q.o.material = f(q) ?? q.m }, cut = (off, n) => () => { X.params.set('boff', off); set(q => n && q.m.name === 'facade' ? get(n) : null) }
    const V = { none: cut('15', 0), 'the cheaper shader (?fcheap=1)': cut('0', -1), 'colour only': cut('0', 2), 'no surface textures': cut('0', 1), 'no fine noise': cut('0', 4), 'no near windows': cut('0', 8), 'no stains': cut('0', 16), 'no weathering': cut('0', 2048), 'no wall drawing': cut('0', 1024), 'no shadows': cut('8', 0) }, res = {}, all = cut('0', 0)
    E.render = () => {}; await new Promise(f => setTimeout(f, 150)); E.timer = null
    const run = async n => { for (let i = 0; i < n; i++) { E.renderer._nodes.nodeFrame.update(); X.frame++; X.time += 1 / 120; X.env.update(1 / 120, X.time); draw(X) } await dev.queue.onSubmittedWorkDone() }
    const once = async f => { f(); await new Promise(f => setTimeout(f, 40)); await run(3); const t = performance.now(); await run(10); return (performance.now() - t) / 10 }
    for (const k in V) { await once(V[k]); await new Promise(f => setTimeout(f, 300)); await once(V[k]); res[k] = [] }
    // Each part by turns with the whole, so that drift of the machine falls out: the median of the differences.
    const base = []; for (let r = 0; r < 7; r++) for (const k in V) { const a = await once(all), v = await once(V[k]), b = await once(all); base.push(a, b); res[k].push((a + b) / 2 - v) }
    const mid = a => a.sort((x, y) => x - y)[a.length >> 1], out = { all: +mid(base).toFixed(2), pixels: E.renderer.domElement.width * E.renderer.domElement.height }; for (const k in res) { const q = res[k].sort((x, y) => x - y); out['saved by ' + k] = +mid(q).toFixed(2) + ' (' + q[1].toFixed(2) + ' to ' + q[5].toFixed(2) + ')' } return out
  })))
} catch (e) { console.log('ERR', String(e).slice(0, 600)) } finally { await b.close() }
const seen = [...new Set(log)].filter(l => !/\[data\]|404|ready/.test(l)); if (seen.length) console.log(seen.slice(0, 6).join('\n').slice(0, 1200))
