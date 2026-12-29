#!/usr/bin/env node
// Screenshots. One: npm run shot -- --ll 17.4305,78.39,90 --out shots/x.png [--hour 17] [--alt 2] [--pitch -5] [--fov 60] [--view free|ride|chase] [--settle 1.5] [--q 2] [--extra "skip=traffic&wet=1"]
// Many in one browser (quicker): --list file.json with [{ "ll": "...", "out": "...", "hour": 17, ... }, ...]
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
if (/^(-h|--help)$/.test(process.argv[2] ?? '--help')) { console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 3).map(l => l.slice(3)).join('\n')); process.exit() } // needs no slot
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'gpu', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1]
const { open, go } = await import('./browser.mjs'), jobs = a.list ? JSON.parse(readFileSync(a.list, 'utf8')) : [a], [w, h] = (a.size ?? '1512x893').split('x').map(Number)
const { b, p, log } = await open({ w, h, dpr: +(a.dpr ?? 1) }); let bad = 0
try {
  let boot = ''
  for (const j0 of jobs) {
    if (bad > 1 && boot === '') { bad++; console.log(j0.out, 'SKIPPED: the page did not start twice in a row; fix that first'); continue }
    const j = { ...a, ...j0 }, t0 = Date.now(), key = `cap=20&q=${j.q ?? 2}&auto=0&ui=${j.ui ?? 0}&view=${j.view ?? 'free'}&cloud=${j.cloud ?? 0.35}&${j.extra ?? ''}`
    try {
      if (key !== boot) { await go(p, `ll=${j.ll}&hour=${j.hour ?? 16.4}${j.y ? '&y=' + j.y : ''}&${key}`); boot = key }
      await p.evaluate(async j => { const [lat, lon, heading] = j.ll.split(',').map(Number); window.__hyd.set({ hour: +(j.hour ?? 16.4), pitch: +(j.pitch ?? -4), alt: +(j.alt ?? 1.7), fov: +(j.fov ?? 0) }); await window.__hyd.teleport({ lat, lon, heading, y: j.y ? +j.y : undefined }) }, j)
      await p.waitForFunction(() => !window.__hyd.engine?.pending, null, { timeout: 20000 }).catch(() => log?.push?.('still building after 20 s: ' + j.out)); await p.waitForTimeout(1000 * +(j.settle ?? 1.2)); mkdirSync(dirname(j.out), { recursive: true }); await p.screenshot({ path: j.out })
      const s = await p.evaluate(() => { const s = window.__hyd.stats(); return { ms: +s.ms.toFixed(1), cpu: +s.cpu.toFixed(1), gpu: +s.gpu.toFixed(1), draws: s.draws, tris: s.tris, tiles: s.tiles, failed: s.failed } }); console.log(j.out, JSON.stringify(s), `${Date.now() - t0}ms`)
    } catch (e) { bad++; console.log(j.out, 'FAILED', String(e).slice(0, 500)); boot = '' }
  }
} finally { await b.close() }
const seen = [...new Set(log)]; if (seen.length) console.log('--- page log\n' + seen.slice(0, 25).join('\n')); process.exit(bad ? 1 : 0)
