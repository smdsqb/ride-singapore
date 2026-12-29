#!/usr/bin/env node
// Close pictures of vehicles in the real game: one car standing in the traffic near IKEA is turned into each model in turn, the simulation stands still.
//   node tools/heavy.mjs gpu -- node tools/assets-vehicles-shots.mjs live:tag auto@165:3@15 bus_city@20:4@21      (at most ten views in a job)
//   node tools/heavy.mjs gpu -- node tools/assets-vehicles-shots.mjs live:tag --list shots/vehicles.json 0        (list of jobs, number of the job)
// `live` = files of the game, `after` = files on the stage. View: id@angle:distance@hour; 0 = in front, 90 = kerb side, 180 = behind; pictures go to shots/vehicles/.
import { open, go, BASE } from './browser.mjs'
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
const R = new URL('..', import.meta.url).pathname, ST = R + 'data/raw/vehicles/stage/', OUT = R + 'shots/vehicles/'; mkdirSync(OUT, { recursive: true })
const [sets, ...rest] = process.argv.slice(2), ids = rest[0] === '--list' ? JSON.parse(readFileSync(rest[1]))[+(rest[2] ?? 0)].views : rest, { b, p, log } = await open({ w: 1280, h: 800 }), t0 = Date.now()
let use = ''; const OWN = new Set(ids.map(q => q.split('@')[0]))
await p.route('**/assets/vehicles/**', async r => { const f = new URL(r.request().url()).pathname.split('/assets/vehicles/')[1]; if (use !== 'after') return r.continue()
  if (f === 'vehicles.json') { const a = JSON.parse(readFileSync(R + 'public/assets/vehicles/vehicles.json')), s = JSON.parse(readFileSync(ST + 'vehicles.json')); a.vehicles = a.vehicles.map(v => { const q = s.vehicles.find(q => q.id === v.id); return q && OWN.has(v.id) ? q : v }); return r.fulfill({ json: a }) }
  if (OWN.has(f.split('/').pop().replace('.glb', '')) && existsSync(ST + f)) return r.fulfill({ body: readFileSync(ST + f), contentType: 'model/gltf-binary' }); return r.continue() })
try { for (const set of sets.split(',')) { const [u, tag = u] = set.split(':'); use = u
  await go(p, 'cap=20&q=2&auto=0&ui=0&view=free&cloud=0.35&hour=16.4&ll=17.4357,78.382439,126', 60000)
  const spot = await p.evaluate(async () => { const H = window.__hyd, T = await import('/src/traffic/index.ts'), Y = await import('/src/traffic/types.ts'), G = await import('/src/core/geo.ts'); window.__t = { T, Y, G }; await new Promise(r => setTimeout(r, 6000)); H.freeze(true); const s = T.peek().s
    const list = []; for (let i = 0; i < s.cap; i++) if (s.on[i] && /hatch|sedan|suv/.test(Y.TYPES[s.type[i]].key)) { const hx = s.hx[i], hz = s.hz[i], L = s.hl[i], free = (x, z) => { let m = 99; for (let j = 0; j < s.cap; j++) if (j !== i && s.on[j]) m = Math.min(m, Math.hypot(s.x[j] - x, s.z[j] - z) - s.hl[j] * .7); return m }
      const back = free(s.x[i] - hx * (L + 3), s.z[i] - hz * (L + 3)), right = free(s.x[i] - hz * 4, s.z[i] + hx * 4), left = free(s.x[i] + hz * 4, s.z[i] - hx * 4); list.push({ i, back, side: Math.max(left, right), left: left > right, d: Math.hypot(s.x[i] - s.me.x, s.z[i] - s.me.z) }) }
    list.sort((a, b) => Math.min(b.back, b.side, 3) - Math.min(a.back, a.side, 3) || a.d - b.d); window.__c = list[0]; return { n: list.length, ...list[0], id: Y.TYPES[s.type[list[0].i]].model } })
  console.log(use, tag, JSON.stringify(spot), JSON.stringify(await p.evaluate(() => { const L = window.__t.T.peek().l; return L.shapes.filter(q => q.close).map(q => q.id) })), Date.now() - t0)
  // views: angle round the car (0 = in front, positive = towards the kerb side) : distance from the bodywork in metres
  for (const [id, view, hour] of ids.map(q => q.split('@'))) {
    await p.evaluate(async ({ id, view, hour }) => { const H = window.__hyd, { T, Y, G } = window.__t, s = T.peek().s, { i, left } = window.__c; s.type[i] = Y.TYPES.findIndex(t => t.model === id); s.tag[i] = id === 'sedan_cab' ? 1 : 0; s.born[i]++; if (/hatch|sedan|suv/.test(id)) { const LK = await import('/src/traffic/looks.ts'), P = new Uint8Array(4096); let sd = 0, m = -1; for (let q = .01; q < 1; q += .013) { LK.dressVehicle(P, 0, Y.TYPES[s.type[i]], q, 0); const v = Math.min(P[0], P[1], P[2]); if (v > m) { m = v; sd = q } } s.seed[i] = sd } if (id !== window.__last) { window.__last = id; H.freeze(false); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); H.freeze(true) } const t = Y.TYPES[s.type[i]], hx = s.hx[i], hz = s.hz[i]
      let [az, dist] = view.split(':').map(Number); az = -az; // always from the kerb side: on the other there may be a wall
      const a = az * Math.PI / 180, cf = Math.cos(a), cr = Math.sin(a), r = Math.min(t.L / 2 / Math.max(.001, Math.abs(cf)), t.W / 2 / Math.max(.001, Math.abs(cr))), f = cf * (r + dist), o = cr * (r + dist)
      const x = s.x[i] + hx * f - hz * o, z = s.z[i] + hz * f + hx * o, near = Math.max(0, r - 1.1), ax = s.x[i] + (hx * cf - hz * cr) * near * .6 - x, az2 = s.z[i] + (hz * cf + hx * cr) * near * .6 - z
      H.set({ hour: +hour, pitch: dist < 2 ? -24 : dist < 4 ? -13 : -7, alt: 1.5, fov: dist > 5 ? 40 : 58 }); await H.teleport({ lat: G.toLat(z), lon: G.toLon(x), heading: Math.atan2(ax, -az2) * 180 / Math.PI }) }, { id, view, hour })
    const got = await p.waitForFunction(id => window.__t.T.peek().l.shapes.find(q => q.id === id)?.close, id, { timeout: 9000, polling: 200 }).then(() => 1, () => 0); if (!got) console.log(id, view, 'finest level did not come'); await p.waitForFunction(() => !window.__hyd.engine?.pending, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(700)
    await p.screenshot({ path: `${OUT}${id}-${view.replace(':', 'at')}-h${hour}-${tag}.png` }) }
  console.log(use, 'done', Date.now() - t0, JSON.stringify(await p.evaluate(() => window.__hyd.stats().failed)))
} } finally { await b.close() }
console.log([...new Set(log)].slice(0, 8).join('\n'))
