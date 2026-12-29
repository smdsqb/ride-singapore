// Contact sheets of the props: node tools/heavy.mjs gpu -- node tests/props-sheet.mjs <out-prefix> "<kinds,with*>" [hour=16.4] [lv=0] [width m=12] [view=front|back|top|side]
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { open, go } from '../tools/browser.mjs'
const [pre = 'shots/props/sheet', kinds = '', hour = '16.4', lv = '0', width = '12', view = 'front', extra = ''] = process.argv.slice(2); mkdirSync(dirname(pre), { recursive: true })
const { b, p, log } = await open({ w: 1600, h: 900 })
try {
  await go(p, `only=sky,props&view=free&ll=17.438,78.383,0&hour=${hour}&ui=0&cap=60&q=2&auto=0&sheet=1&lv=${lv}&kinds=${kinds}&${extra}`)
  const L = await p.evaluate(() => window.__sheet ?? null); if (!L) { console.log(JSON.stringify(await p.evaluate(() => ({ e: window.__hyd.errors, s: window.__hyd.systems.map(x => [x.name, x.ok, (x.error ?? '').slice(0, 1500)]) })), null, 1)); throw new Error('props did not start') }
  const pages = []; let cur = []
  for (const s of L) { if (cur.length && s.x + s.r - (cur[0].x - cur[0].r) > +width) { pages.push(cur); cur = [] } cur.push(s) } if (cur.length) pages.push(cur)
  let i = 0; for (const g of pages) {
    const x0 = g[0].x - Math.max(g[0].r, 0.4), x1 = g.at(-1).x + Math.max(g.at(-1).r, 0.4), cx = (x0 + x1) / 2, H = Math.max(...g.map(s => s.h)), W = Math.max(x1 - x0, 1), d = Math.max(W / 2 / Math.tan(20 * Math.PI / 180) / 1.7778, H / 2 / Math.tan(20 * Math.PI / 180)) * 1.12 + Math.max(...g.map(s => s.r)), cy = 100 + H * 0.5
    const o = view === 'back' ? [cx + d * 0.25, cy + H * 0.25, -d] : view === 'top' ? [cx, 100 + d * 0.9, d * 0.6] : view === 'side' ? [cx + d * 0.7, cy + H * 0.3, d * 0.75] : [cx + d * 0.18, cy + Math.max(H * 0.3, 0.5), d]
    await p.evaluate(c => { window.__cam = c }, [...o, cx, cy, 0, 40]); await p.waitForTimeout(500); const f = `${pre}${pages.length > 1 ? '_' + i++ : ''}.png`; await p.screenshot({ path: f }); console.log(f, g.map(s => `${s.n}[${s.tris.join('/')}]`).join(' '))
  }
  console.log(JSON.stringify(await p.evaluate(() => { const s = window.__hyd.stats(); return { parts: s.parts, draws: s.draws, gpu: s.gpu, errors: window.__hyd.errors, systems: window.__hyd.systems.map(x => [x.name, x.ok, Math.round(x.ms), (x.error ?? '').slice(0, 400)]) } })))
} finally { await b.close() } const seen = [...new Set(log)]; if (seen.length) console.log(seen.slice(0, 14).join('\n'))
