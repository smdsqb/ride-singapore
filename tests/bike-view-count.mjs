// Draw calls and triangles of machine, rider and effects, exactly: the picture stands still and the bike is taken out of it. node tests/bike-view-count.mjs
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'gpu', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open({ w: 1512, h: 893, dpr: 1 })
try {
  await go(p, 'cap=60&hour=16.4&q=2&auto=0&ui=0&vehicle=cycle&view=chase&ll=17.4357,78.382439,126')
  for (const veh of ['cycle', 'scooter', 'bullet']) for (const view of ['chase', 'ride']) for (const hour of [16.4, 20]) console.log(veh, view, hour + ' h', JSON.stringify(await p.evaluate(async ({ veh, view, hour }) => {
    const H = window.__hyd, K = window.__bike, wait = ms => new Promise(r => setTimeout(r, ms)); H.freeze(false); H.set({ hour }); await K.vehicle(veh); K.view(view); await H.teleport({ lat: 17.4357, lon: 78.382439, heading: 126 }); H.drive({ throttle: .6, brake: 0, steer: 0 }); H.step(3); H.freeze(true); await wait(500)
    const read = async () => { let d = 0, t = 0; const n = 96; for (let i = 0; i < n; i++) { await new Promise(requestAnimationFrame); const s = H.stats(); d += s.draws; t += s.tris } return [d / n, t / n] } /* shadow maps are drawn in turns: the mean over many frames */, on = await read(), mine = []; H.ctx.scene.traverse(o => { if ((o.isMesh || o.isLine) && o.visible && /^bike-/.test(o.name)) mine.push(o) }); for (const o of mine) o.visible = false; await wait(250); const off = await read(); for (const o of mine) o.visible = true
    return { draws: +(on[0] - off[0]).toFixed(1), tris: Math.round(on[1] - off[1]), meshes: mine.map(o => o.name.slice(5)).join(' ') }
  }, { veh, view, hour })))
  console.log('errors', JSON.stringify(await p.evaluate(() => window.__hyd.errors)).slice(0, 300))
} catch (e) { console.log('FAILED', String(e).slice(0, 700)) } finally { await b.close() } void log
