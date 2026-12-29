#!/usr/bin/env node
// GPU cost of each city material: a wall that fills the picture is drawn with a plain black material and with each real one.
//   node tests/mats-perf.mjs ["next=1"] [hour] [q]      1512x893 at pixel ratio 1.5, only sky and landmarks loaded
// Prints milliseconds above the black wall, lowest of 4 x 7 batches of 20 frames (the lowest is the GPU at full clock), then the rounds. --parts: what each part of a shader costs.
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'perf', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const parts = process.argv.includes('--parts'), [extra = '', hour = '13', q = '2'] = process.argv.slice(2).filter(a => a !== '--parts'), { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open({ dpr: 1.5 })
const views = { glass: [0, -270, 0, 22, 0], glassFar: [0, -245, 0, 40, 0], solidFar: [260, -270, 0, 22, 0], solidShade: [260, -330, 180, 22, 0] }
try {
  await go(p, `lm=zz-test&only=sky,landmarks&view=free&ui=0&auto=0&q=${q}&hour=${hour}&alt=22&pitch=0&ll=17.438,78.383,0&${extra}`)
  const out = await p.evaluate(async ({ views, parts: partsOnly }) => {
    const H = window.__hyd, X = H.ctx, M = X.mats, E = H.engine, dev = E.renderer.backend.device, draw = E.render.bind(E)
    // nodeFrame.update(): without it three.js draws the scene pass only once per animation frame.
    // Frames are handed over without waiting for the screen, 20 at a time; the wall time until the GPU has done them is the cost.
    E.render = () => {}; await new Promise(f => setTimeout(f, 150)); E.timer = null; const med = a => a.sort((x, y) => x - y)[0]
    const run = async n => { for (let i = 0; i < n; i++) { E.renderer._nodes.nodeFrame.update(); X.frame++; X.time += 1 / 120; X.env.update(1 / 120, X.time); draw(X) } await dev.queue.onSubmittedWorkDone() }
    const time = async () => { await run(8); const a = []; for (let k = 0; k < 7; k++) { const t = performance.now(); await run(20); a.push((performance.now() - t) / 20) } return +med(a).toFixed(3) }
    const list = []; X.scene.traverse(o => { if (o.isMesh && [M.solid, M.glass, M.cut, M.solidFar, M.glassFar].includes(o.material)) list.push(o) })
    const flat = window.__black
    const own = list.map(m => m.material), res = {}, all = m => list.forEach((o, i) => { o.material = m === null ? own[i] : m }), cam = X.camera
    const place = ([x, z, h, alt]) => { cam.position.set(x, (H.y0 ?? cam.position.y), z); cam.position.y = alt + X.ground.base(x, z); cam.rotation.set(0, -h * Math.PI / 180, 0); cam.updateMatrixWorld(true) }
    if ('mirrorEvery' in M) { place(views.glass); await run(4); M.mirrorEvery = 0 }
    const pipes = {}; all(null); for (const at of Object.values(views)) { place(at); await run(60) }
    if (!partsOnly) for (const [name, at] of Object.entries(views)) {
      const kind = name.replace('Shade', '').replace('Far', ''); place(at); all(flat); const r = res[name] = {}, ks = [kind, ...(name.includes('Far') ? [kind + 'Far'] : [])].filter(k => M[k])
      for (const k of ks) { all(M[k]); const t0 = performance.now(); await run(1); pipes[k] ??= +(performance.now() - t0).toFixed(1); await run(60) } for (let round = 0; round < 4; round++) { all(flat); const z = await time(); (r.black ??= []).push(z); for (const k of ks) { all(M[k]); (r[k] ??= []).push(await time()) } } for (const k of ks) { const z = Math.min(...r.black); r[k] = r[k].map(v => +(v - z).toFixed(3)) } for (const k in r) r[k] = [r[k].sort((a, b) => a - b)[0], r[k]]; all(null)
    }
    if (partsOnly && 'off' in M) for (const [kind, at, parts] of [['glass', views.glassFar, ['', 'rooms', 'paper', 'lamp', 'blind', 'city', 'irr', 'sun', 'fog', 'rooms city irr sun grime fog']], ['solid', views.solidFar, ['', 'irr', 'sun', 'city', 'fog']]]) {
      place(at); const V = parts.map(o => { const m = new M[kind].constructor(M, kind); m.off = o; if (o.includes('fog')) m.fog = false; return m }), t = parts.map(() => []); for (const m of V) { all(m); await run(60) } all(flat); const z = []; for (let k = 0; k < 3; k++) z.push(await time())
      for (let k = 0; k < 5; k++) for (let i = 0; i < V.length; i++) { all(V[i]); t[i].push(await time()) } const best = t.map(a => Math.min(...a)), zero = Math.min(...z); res[kind + (at === views.glassFar ? ' 55 m' : '')] = Object.fromEntries(parts.map((o, i) => [i ? 'without ' + o : 'all', +(best[i] - zero).toFixed(2)])); all(null)
    }
    if (!partsOnly && 'mirrorEvery' in M) { M.mirrorEvery = 0; const off = await time(); M.mirrorEvery = 1; const p0 = cam.position.x; let i = 0; X.env.before.unshift(() => { cam.position.x = p0 + (i++ % 12 < 6 ? 0 : 14); cam.updateMatrixWorld(true) }); const on = await time(); res.mirror = { onePerFrame: +(on - off).toFixed(3), base: off } }
    return { res, pipes, times: M.times, marks: H.marks, failed: H.stats().failed }
  }, { views, parts })
  console.log(JSON.stringify(out.res, null, 0).replaceAll('},', '},\n')); console.log('first frame with it, ms', JSON.stringify(out.pipes)); console.log('setup ms', JSON.stringify(out.times), 'boot', JSON.stringify(out.marks), out.failed.length ? 'FAILED ' + JSON.stringify(out.failed) : '')
} catch (e) { console.log('ERR', String(e).slice(0, 800)) } finally { await b.close() }
const seen = [...new Set(log)].filter(l => !/\[data\]|404|assets\.ts/.test(l)); if (seen.length) console.log(seen.slice(0, 12).join('\n'))
