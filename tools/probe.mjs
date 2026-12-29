#!/usr/bin/env node
// What is going on in the page?  npm run probe -- [lat,lon,heading] [seconds] [extra url flags]
// Prints which systems loaded, errors, missing files, and how draws, triangles and tiles grow second by second.
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'gpu', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const [ll = '17.4337,78.3829,60', secs = '10', extra = ''] = process.argv.slice(2), { open, go } = await import('./browser.mjs'), { b, p, log } = await open(), miss = new Set()
p.on('response', r => { if (r.status() >= 400) miss.add(r.status() + ' ' + r.url().replace(/^https?:\/\/[^/]+/, '')) }); p.on('requestfailed', r => miss.add('failed ' + r.url().slice(-120)))
try {
  await go(p, `ll=${ll}&hour=16.4&cap=60&q=2&auto=0&ui=0&view=free&alt=1.7&${extra}`)
  for (let t = 0; t <= +secs; t += 2) { const s = await p.evaluate(() => { const s = window.__hyd.stats(); return `draws ${s.draws} tris ${s.tris} tiles ${s.tiles} busy ${s.busy} geometries ${s.geometries} textures ${s.textures} mb ${s.mb} heap ${s.heap} solids ${s.solids} cpu ${s.cpu.toFixed(1)} gpu ${s.gpu.toFixed(1)}` }); console.log(`${t}s ${s}`); if (t < +secs) await p.waitForTimeout(2000) }
  console.log('systems', await p.evaluate(() => JSON.stringify(window.__hyd.systems.map(s => typeof s === 'string' ? s : s.name)))); console.log('errors', await p.evaluate(() => JSON.stringify(window.__hyd.errors).slice(0, 1500))); console.log('cost ms', await p.evaluate(() => { const c = window.__hyd.cost; return JSON.stringify(c instanceof Map ? Object.fromEntries(c) : c).slice(0, 700) }))
  console.log('scene', await p.evaluate(() => JSON.stringify(window.__hyd.engine.scene.children.map(c => `${c.name || c.type}:${c.visible ? '' : 'hidden:'}${c.children.length}`))))
} catch (e) { console.log('FAILED', String(e).slice(0, 600)) } finally { await b.close() }
console.log('missing', [...miss].slice(0, 12)); console.log([...new Set(log)].slice(0, 25).join('\n'))
