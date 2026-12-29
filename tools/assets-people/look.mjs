// Camera that looks for people: node tools/heavy.mjs gpu -- node tools/assets-people/look.mjs [plan.json]; nine views at 2, 4 and 10 m at 13, 17.5 and 20 h, one browser
import { readFileSync } from 'node:fs'; process.chdir(new URL('../..', import.meta.url).pathname)
// finds the thickest knot of people (or one animal kind) near by and puts the camera `back` metres from it
const SEEK = async o => { const { crowd: c, animals: A } = await import('/src/people/index.ts'), H = window.__hyd, R = H.ctx.player; let bi = -1, bs = -1e9; const n = o.beast ? 96 : c.max, X = o.beast ? A.x : c.x, Z = o.beast ? A.z : c.z, Y = o.beast ? A.y : c.y, on = i => o.beast ? A.kind[i] === o.beast : c.st[i] && (o.st === undefined || c.st[i] === o.st) && (o.act === undefined || c.act[i] === o.act)
  for (let i = 0; i < n; i++) { if (!on(i) || Math.hypot(X[i] - R.x, Z[i] - R.z) > (o.r ?? 58)) continue; let s = 0; for (let k = 0; k < n; k++) if (on(k)) { const d = Math.hypot(X[k] - X[i], Z[k] - Z[i]); s += Math.max(0, 1 - d / (o.w ?? 14)) } if (s > bs) { bs = s; bi = i } } if (bi < 0) return 'none'
  let best = null, bo = 1e9; const v = new Float32Array(2), w = H.ctx.ground; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, x = X[bi] + Math.sin(a) * o.back, z = Z[bi] - Math.cos(a) * o.back, g = w.at(x, z, Y[bi] + 1), q = H.ctx.solids.query(x, z, 1.5); const s = q.n * 5 + (g.surface > 13 ? 2 : 0) + Math.abs(g.y - Y[bi]) + (Math.hypot(x - R.x, z - R.z) > 57 ? 100 : 0) + (o.side === undefined ? 0 : Math.abs(Math.sin(a - o.side))); if (s < bo) { bo = s; best = { x, z, a, y: g.y } } }
  const h = (best.a * 180 / Math.PI + 180) % 360, lat = H.geo?.toLat ? H.geo.toLat(best.z) : (await import('/src/core/geo.ts')).toLat(best.z), lon = (await import('/src/core/geo.ts')).toLon(best.x); await H.teleport({ lat, lon, heading: h, y: best.y + 0.5 }); return { i: bi, score: bs, at: [X[bi] | 0, Z[bi] | 0], ll: [lat.toFixed(6), lon.toFixed(6), h | 0], bad: bo } }
const { open, go } = await import('../browser.mjs'), P = JSON.parse(readFileSync(process.argv[2] ?? 'tools/assets-people/look.json', 'utf8')), { b, p, log } = await open({ dpr: P.dpr ?? 1 }), t0 = Date.now()
try {
  let boot = ''
  for (const j of P.jobs) {
    const q = `cap=60&auto=0&ui=0&view=free&q=2&cloud=0.35&${P.extra ?? ''}&${j.extra ?? ''}`
    if (q !== boot) { await go(p, `ll=${j.ll}&hour=${j.hour ?? 16.4}&alt=${j.alt ?? 1.6}&pitch=${j.pitch ?? -4}&${q}`); boot = q } else await p.evaluate(async j => { const [lat, lon, heading] = j.ll.split(',').map(Number); window.__hyd.set({ hour: +(j.hour ?? 16.4) }); await window.__hyd.teleport({ lat, lon, heading }) }, j)
    await p.waitForTimeout(1000 * (j.settle ?? 3)); if (j.seek) { const at = await p.evaluate(SEEK, j.seek); console.log('seek', JSON.stringify(at)); await p.waitForTimeout(1000 * (j.after ?? 1.2)) } if (j.pre) console.log('pre', JSON.stringify(await p.evaluate(j.pre))); for (let k = 0; k < (j.n ?? 1); k++) { await p.screenshot({ path: j.n ? j.out.replace('.png', `-${k}.png`) : j.out, clip: j.clip }); if (j.n) await p.waitForTimeout(j.gap ?? 60) }
    const s = await p.evaluate(() => { const s = window.__hyd.stats(); return { ms: +s.ms.toFixed(1), cpu: +s.cpu.toFixed(1), gpu: +s.gpu?.toFixed(1), draws: s.draws, tris: s.tris, people: Object.fromEntries(Object.entries(s.parts ?? {}).filter(e => e[0].startsWith('people'))), cost: window.__hyd.cost instanceof Map ? window.__hyd.cost.get('people') : window.__hyd.cost?.people } }); console.log(j.out, JSON.stringify(s), Date.now() - t0)
    if (j.eval) console.log(JSON.stringify(await p.evaluate(j.eval)))
  }
  console.log('errors', JSON.stringify(await p.evaluate(() => window.__hyd.errors)).slice(0, 1500))
} catch (e) { console.log('FAILED', String(e).slice(0, 900)) } finally { await b.close() }
console.log([...new Set(log)].slice(0, 20).join('\n'))
