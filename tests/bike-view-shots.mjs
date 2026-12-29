// Pictures of the rider: node tests/bike-view-shots.mjs list.json [outdir]. One browser, one page load per vehicle or url.
// Item: { out, ll?, hour?, vehicle?, cam?, drive?: {throttle, brake, steer}, run?: seconds ridden before the picture, look?: [dx, dy], js?: code; a string it ends with is printed, url? }
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'gpu', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const jobs = JSON.parse(readFileSync(process.argv[2], 'utf8')), dir = process.argv[3] ?? 'shots/bike', { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open({ w: 1512, h: 893, dpr: 1 }); mkdirSync(dir, { recursive: true }); let boot = null, ll = ''
try {
  for (const j of jobs) {
    const url = `cap=60&q=${j.q ?? 2}&auto=0&ui=${j.ui ?? 0}&view=chase&vehicle=cycle&${j.ll ? 'll=' + j.ll + '&' : ''}hour=${j.hour ?? 16.4}&cloud=0.3&${j.url ?? ''}`, key = j.url ?? ''
    try {
      const t0 = Date.now(); if (boot !== key) { await go(p, url); boot = key; ll = j.ll ?? '' } else if (j.ll) { await p.evaluate(async j => { const [lat, lon, heading] = j.ll.split(',').map(Number); window.__hyd.freeze(false); window.__hyd.drive(null); window.__hyd.set({ hour: j.hour ?? 16.4 }); await window.__hyd.teleport({ lat, lon, heading, y: j.y }) }, j); ll = j.ll } else await p.evaluate(h => window.__hyd.set({ hour: h }), j.hour ?? 16.4)
      const s = await p.evaluate(async j => { const H = window.__hyd, K = window.__bike; if (!K) throw new Error('no bike: ' + JSON.stringify(H.errors).slice(0, 900)); H.freeze(false); if (j.vehicle) await K.vehicle(j.vehicle); if (j.cam) K.view(j.cam); K.cam.snap(); if (j.wet !== undefined) H.set({ wet: j.wet, rain: j.rain ?? 0 }); H.drive(j.drive ?? { throttle: 0, brake: 0, steer: 0 }); if (j.pre) eval(j.pre); H.step(j.run ?? .5); if (j.look) { K.cam.look(...j.look); H.step(.05) } const got = j.js ? eval(j.js) : 0; H.freeze(true); await new Promise(r => setTimeout(r, 700)); const s = H.stats(), o = K.bike.out; return { kmh: +(o.speed * 3.6).toFixed(1), roll: +(o.roll * 57.3).toFixed(1), y: +o.y.toFixed(2), arm: +K.cam.out.arm.toFixed(2), mode: o.mode, draws: s.draws, tris: s.tris, cost: +H.cost.bike.toFixed(3), errors: H.errors.slice(0, 2), got: typeof got === 'string' ? got : undefined } }, j)
      await p.screenshot({ path: `${dir}/${j.out}.png` }); console.log(j.out, ((Date.now() - t0) / 1000).toFixed(0) + ' s', JSON.stringify(s))
    } catch (e) { console.log(j.out, 'FAILED', String(e).slice(0, 900)); boot = null }
  }
} finally { await b.close() }
const seen = [...new Set(log)]; if (seen.length) console.log('--- page log\n' + seen.slice(0, 12).join('\n').slice(0, 3000)); void ll
