// JavaScript memory with and without the sources of the plant textures, after forced collection, and two pictures to compare.
//   node tools/heavy.mjs gpu -- node tests/veg-heap.mjs <folder for pictures>
import { open, go } from '../tools/browser.mjs'
const dir = process.argv[2] ?? '.run', px = []
for (const [name, flag] of [['kept', 'vegoff=free'], ['dropped', 'vegoff=']]) {
  const { b, p, log } = await open()
  try {
    await go(p, `ll=17.44195,78.37330,150&view=free&hour=16.4&q=2&auto=0&alt=1.7&ui=0&cap=30&seed=1&skip=traffic,people&${flag}`); await p.waitForTimeout(2500)
    const c = await p.context().newCDPSession(p); for (let i = 0; i < 3; i++) await c.send('HeapProfiler.collectGarbage')
    const u = await c.send('Runtime.getHeapUsage'), m = await p.evaluate(() => { const v = window.__hyd.ctx.scene.getObjectByName('plants'), t = []; for (const n of ['plants', 'plants-far']) window.__hyd.ctx.scene.getObjectByName(n)?.material; void v; return { heap: performance.memory.usedJSHeapSize, stats: window.__hyd.stats().parts?.veg } })
    await p.evaluate(() => window.__hyd.freeze?.(true)); await p.screenshot({ path: `${dir}/heap-${name}.png` }); px.push(m.heap)
    console.log(name, 'MB after collection: performance.memory', (m.heap / 1e6).toFixed(1), 'heap', (u.usedSize / 1e6).toFixed(1), 'array buffers', ((u.backingStorageSize ?? 0) / 1e6).toFixed(1), JSON.stringify(m.stats)); const e = log.filter(l => /error/i.test(l)); if (e.length) console.log(e.length, 'errors:', e[0].slice(0, 300))
  } finally { await b.close() }
}
console.log('saved MB', ((px[0] - px[1]) / 1e6).toFixed(1))
