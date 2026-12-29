// What machine and rider cost: node tests/bike-view-perf.mjs [vehicle]. Same ride, drawn with and without them, in turns.
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'perf', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const veh = process.argv[2] ?? 'bullet', { open, go } = await import('../tools/browser.mjs'), { b, p } = await open({ w: 1512, h: 893, dpr: 1.5, vsync: false })
try {
  await go(p, `hour=16.4&q=2&auto=0&ui=0&vehicle=${veh}&view=chase`); await p.waitForTimeout(3000)
  // the same standing picture, by day and by night, with and without machine and rider, changing every 16 frames: medians of the GPU timer
  for (const hour of [16.4, 20]) for (const view of ['chase', 'ride']) {
    const r = await p.evaluate(async ({ hour, view }) => {
      const H = window.__hyd, S = H.ctx.scene, L = S.children.filter(c => c.name.startsWith('bike-') && !c.isLight && !c.name.includes('headlamp')), masks = L.map(c => c.layers.mask), fr = () => new Promise(r => requestAnimationFrame(r)), med = a => a.sort((x, y) => x - y)[a.length >> 1]
      H.set({ hour }); window.__bike.view(view); H.freeze(false); H.drive({ throttle: .4, brake: 0, steer: 0 }); await new Promise(r => setTimeout(r, 900)); H.freeze(true); const out = { on: [], off: [] }, draws = {}
      for (let k = 0; k < 24; k++) { const on = k % 2 === 0; L.forEach((c, i) => { c.layers.mask = on ? masks[i] : 0 }); for (let f = 0; f < 16; f++) { await fr(); if (f > 6) out[on ? 'on' : 'off'].push(H.engine.gpuLast) } const s = H.stats(); draws[on ? 'on' : 'off'] = [s.draws, s.tris] }
      L.forEach((c, i) => { c.layers.mask = masks[i] }); H.freeze(false); return { on: med(out.on), off: med(out.off), draws, cpu: H.cost.bike }
    }, { hour, view })
    console.log(`${veh} ${view} ${hour} h: GPU ${r.on.toFixed(2)} ms with, ${r.off.toFixed(2)} ms without = ${(r.on - r.off).toFixed(2)} ms; draws ${r.draws.on[0] - r.draws.off[0]}, triangles ${r.draws.on[1] - r.draws.off[1]}; main thread ${r.cpu.toFixed(3)} ms`)
  }
} catch (e) { console.log('FAILED', String(e).slice(0, 600)) } finally { await b.close() }
