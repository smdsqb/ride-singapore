#!/usr/bin/env node
// Lamps of the landmarks in the shared light map: is every src/landmarks/*/lamps.ts in the list at night, what do they cost, and what do they do at the start?   node tests/props-lots.mjs
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'gpu', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const files = readdirSync('src/landmarks').filter(d => existsSync(`src/landmarks/${d}/lamps.ts`)).sort(), { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open({ w: 1512, h: 893, dpr: 1 }); let bad = 0
const say = (name, ok, more) => { console.log(ok ? 'ok  ' : 'FAIL', name, JSON.stringify(more ?? '')); bad += ok ? 0 : 1 }
const read = () => p.evaluate(() => { const D = window.__hyd.systems.find(s => s.name === 'props').sys, { town, lampMap } = D.debug(); return { lots: (town.lots ?? []).map(l => [l.name, l.lamps.length]), painted: lampMap.lamps, ms: +D.stats().lampMs } })
try {
  await go(p, 'll=17.4357,78.382439,126&hour=16.4&view=chase&ui=0&q=2&auto=0&cap=60&cloud=0.35'); say('nothing is loaded by day', (await read()).lots.length === 0)
  await p.evaluate(() => { const H = window.__hyd; H.set({ hour: 20 }); H.step(1) }); await p.waitForTimeout(4000); const r = await read(); say('every lamps.ts is in the list at night', JSON.stringify(r.lots.map(l => l[0]).sort()) === JSON.stringify(files), { files, ...r })
  await p.screenshot({ path: 'shots/props/lots_after.png' })
  const off = await p.evaluate(() => { const { town } = window.__hyd.systems.find(s => s.name === 'props').sys.debug(); window.__lots = town.lots; town.lots = town.lots.filter(l => l.name !== 'tech-park'); town.lampVer++; return town.lots.length }); await p.waitForTimeout(900); const w = await read(); await p.screenshot({ path: 'shots/props/lots_before.png' }); say('Tech Park lights the start', off === files.length - 1 && w.painted < r.painted - 15, { with: r.painted, without: w.painted })
  // Cost: the same place painted twenty times with all lists and with none.
  const cost = await p.evaluate(() => { const { town, lampMap } = window.__hyd.systems.find(s => s.name === 'props').sys.debug(), L = window.__lots, sets = { all: L, none: [], far: L.map(l => ({ ...l, x0: l.x0 + 9e4, x1: l.x1 + 9e4 })), many: Array(20).fill(L).flat() }, t = {}, n = {}; for (let i = 0; i < 41; i++) for (const k in sets) { town.lots = sets[k]; town.lampAt.n = -1; const a = performance.now(); for (let q = 0; q < 4; q++) { town.lampAt.n = -1; town.light(0.001) } (t[k] ??= []).push((performance.now() - a) / 4); n[k] = lampMap.lamps } town.lots = L; const o = {}; for (const k in sets) o[k] = { ms: +t[k].sort((a, b) => a - b)[20].toFixed(2), lamps: n[k] }; return o }); say('painting stays below 4 ms with all of them and far ones cost nothing (medians of 41 rounds)', cost.all.ms < 4 && cost.far.ms < cost.none.ms + 0.15, cost)
} catch (e) { bad++; console.log('FAILED', String(e).slice(0, 900)) } finally { await b.close() }
console.log([...new Set(log)].filter(l => !l.includes('[ready]')).slice(0, 8).join('\n')); process.exit(bad ? 1 : 0)
