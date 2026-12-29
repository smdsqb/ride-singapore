#!/usr/bin/env node
// Do the street lamps come on?  node tests/props-night.mjs [out-prefix]   (takes the gpu lock itself)
// Starts in the afternoon, turns the clock to night and back in the running page, then lets dusk pass by itself. Reads how many lamps are painted into
// the light map, how strong it is, and how bright the road is with and without it.
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'gpu', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const out = process.argv[2] ?? 'shots/props/night', { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open(); let bad = 0
const say = (name, ok, more) => { console.log(ok ? 'ok  ' : 'FAIL', name, JSON.stringify(more ?? '')); bad += ok ? 0 : 1 }
const read = () => p.evaluate(() => { const H = window.__hyd, { lampMap: M, dusk } = H.systems.find(s => s.name === 'props').sys.debug(), e = H.ctx.env; let max = 0, sum = 0; for (let i = 0; i < M.px.length; i += 4) { max = Math.max(max, M.px[i]); sum += M.px[i] } return { hour: +e.hour.toFixed(2), night: +e.night.toFixed(2), dusk: +dusk.value.toFixed(3), lamps: M.lamps, paints: M.paints, max, mean: +(sum / (M.px.length / 4)).toFixed(1), strength: M.box.value.w, ms: +H.systems.find(s => s.name === 'props').sys.stats().lampMs } })
const at = async (hour, s = 1) => { await p.evaluate(([h, s]) => { const H = window.__hyd; H.set({ hour: h, rate: 0 }); H.step(s) }, [hour, s]); return read() }
/** Mean brightness of the lower middle of the picture, where the road is. */
const road = async file => { const s = await p.screenshot({ path: file }); return p.evaluate(async u => { const i = await createImageBitmap(await (await fetch(u)).blob()), c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(i.width * 0.3 | 0, i.height * 0.6 | 0, i.width * 0.4 | 0, i.height * 0.35 | 0).data; let t = 0; for (let k = 0; k < d.length; k += 4) t += d[k] + d[k + 1] + d[k + 2]; return +(t / (d.length / 4) / 3).toFixed(1) }, 'data:image/png;base64,' + s.toString('base64')) }
try {
  await go(p, 'll=17.432425,78.386606,126&hour=16.4&view=free&ui=0&q=2&auto=0&cap=60&skip=traffic,people&seed=1')
  console.log('lightgrid modules', JSON.stringify(await p.evaluate(() => performance.getEntriesByType('resource').map(r => r.name).filter(n => n.includes('lightgrid')))))
  const day = await at(16.4); say('by day the lamps are off', day.lamps === 0 && day.dusk === 0, day)
  const n = await at(20.2); say('switched to night: lamps are painted', n.lamps > 5 && n.dusk === 1 && n.max > 60 && n.strength > 1, n)
  // Under the lamp nearest to the start, so that the road in the picture lies in its light.
  await p.evaluate(async () => { const H = window.__hyd, { town } = H.systems.find(s => s.name === 'props').sys.debug(), P = H.ctx.player; let g = null; for (const t of town.tiles.values()) for (const l of t.lamps) { const d = Math.hypot(l.x - P.x, l.z - P.z); if (l.h > 8 && (!g || d < g[0])) g = [d, l] } const l = g[1]; await H.teleport({ lat: 17.438 - (l.z + 12) / 110668, lon: 78.383 + l.x / 106212, heading: 0 }); H.step(1) })
  const lit = await road(out + '_under.png'); await p.evaluate(() => { const M = window.__hyd.systems.find(s => s.name === 'props').sys.debug().lampMap; window.__w = M.box.value.w; M.box.value.w = 0; window.__hyd.step(0.05) }); const dark = await road(out + '_under_off.png'); await p.evaluate(() => { window.__hyd.systems.find(s => s.name === 'props').sys.debug().lampMap.box.value.w = window.__w })
  say('the road gets the light', lit > dark * 1.15, { lit, dark }); const back = await at(16.4); say('back to day: off again', back.lamps === 0 && back.max === 0 && back.dusk === 0, back)
  await at(17.4); const steps = []; await p.evaluate(() => window.__hyd.set({ rate: 0.01 })); for (let i = 0; i < 60 && !(steps.length && steps.at(-1).dusk >= 1); i++) { await p.evaluate(() => window.__hyd.step(6)); steps.push(await read()) }
  const some = steps.filter(s => s.dusk > 0 && s.dusk < 1); say('at dusk they come on one after the other within about a minute', some.length > 6 && some.length < 13 && some.every((s, i) => !i || s.lamps >= some[i - 1].lamps) && some[0].lamps < steps.at(-1).lamps * 0.4 && some[some.length >> 1].lamps > steps.at(-1).lamps * 0.25 && some.at(-1).lamps > steps.at(-1).lamps * 0.7, { seconds: some.length * 6, lamps: some.map(s => s.lamps), all: steps.at(-1).lamps, from: some[0]?.hour, to: steps.at(-1).hour })
} catch (e) { bad++; console.log('FAILED', String(e).slice(0, 900)) } finally { await b.close() }
console.log([...new Set(log)].filter(l => !l.includes('[ready]')).slice(0, 8).join('\n')); process.exit(bad ? 1 : 0)
