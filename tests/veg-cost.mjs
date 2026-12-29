// What plants cost: flat out (with a frame cap the chip clocks down until the work fills the frame, and every cost reads as nothing). One page, fixed camera, plants (or one part of them) switched off and on in turn, so that everything else is the same.
//   node tools/heavy.mjs perf -- node tests/veg-cost.mjs [q=2] [all|parts] [hour=16.4] [views, e.g. start,wood] [trial planting, e.g. data/build/veg/try.bin, or one flag, e.g. veg=cut]
// 'gate' is the real start of the game, 'start' an older view further east.
import { open, go } from '../tools/browser.mjs'
const [q = '2', what = 'all', hour = '16.4', only = '', file = ''] = process.argv.slice(2), VIEWS = { gate: '17.434602,78.383471,120', wood: '17.427121,78.396049,291', shore: '17.4205,78.3925,5', start: '17.43235,78.38655,118', oldbombay: '17.42407,78.38031,130', scrub: '17.44195,78.37330,150' }
const PARTS = what === 'parts' ? { near: ['plants'], far: ['plants-far'], grass: ['grass'], shadow: ['plants-shadow', 'plants-far-shadow'] } : { all: ['plants', 'plants-far', 'grass', 'plants-shadow', 'plants-far-shadow'] }
const { b, p, log } = await open({ dpr: 1.5 })
try {
  let first = true
  for (const n of only ? only.split(',') : what === 'parts' ? ['start', 'oldbombay'] : Object.keys(VIEWS)) {
    if (first) { await go(p, `ll=${VIEWS[n]}&view=free&hour=${hour}&q=${q}&auto=0&alt=1.7&ui=0&skip=traffic,people${file && (file.includes('=') ? '&' : '&vegfile=') + file}${process.env.EXTRA ?? ''}`); first = false } else await p.evaluate(ll => { const [lat, lon, heading] = ll.split(',').map(Number); return window.__hyd.teleport({ lat, lon, heading }) }, VIEWS[n])
    await p.waitForTimeout(2500)
    const r = await p.evaluate(async ([parts, N, T]) => {
      const H = window.__hyd, S = H.ctx.scene, out = {}, med = a => a.sort((x, y) => x - y)[a.length >> 1], run = ms => new Promise(ok => { const t0 = performance.now(), g = [], fr = []; let last = 0; const f = () => { const w = performance.now(), t = w - t0; if (t > ms * 0.4) { g.push(H.stats().gpu); if (last) fr.push(w - last); last = w } if (t < ms) requestAnimationFrame(f); else ok([med(g), fr.reduce((a, b) => a + b, 0) / fr.length]) }; requestAnimationFrame(f) })
      for (const k in parts) {
        const ms = parts[k].map(n => S.getObjectByName(n)).filter(Boolean), masks = ms.map(m => m.layers.mask), on = [], off = [], st = {}
        for (let i = 0; i < N; i++) { ms.forEach((m, j) => m.layers.mask = masks[j]); on.push(await run(T)); if (!i) { const s = H.stats(); st.on = [s.draws, s.tris] } ms.forEach(m => m.layers.mask = 0); off.push(await run(T)); if (!i) { const s = H.stats(); st.off = [s.draws, s.tris] } }
        ms.forEach((m, j) => m.layers.mask = masks[j]); const say = i => { const d = on.map((v, j) => v[i] - off[j][i]).sort((x, y) => x - y); return { on: +med(on.map(v => v[i])).toFixed(2), off: +med(off.map(v => v[i])).toFixed(2), cost: +d[d.length >> 1].toFixed(2), spread: [+d[0].toFixed(2), +d.at(-1).toFixed(2)] } }; out[k] = { found: ms.length, gpu: say(0), frame: say(1), draws: st.on[0] - st.off[0], tris: st.on[1] - st.off[1] }
      }
      return { out, parts: H.stats().parts?.veg, cost: H.cost?.veg }
    }, [PARTS, what === 'parts' ? 5 : 7, what === 'parts' ? 460 : 700])
    console.log(n, JSON.stringify(r))
  }
} finally { await b.close() }
const bad = log.filter(l => /error|invalid/i.test(l)); console.log(bad.length ? `NOT VALID, ${bad.length} errors on the page: ${bad[0].slice(0, 200)}` : 'no errors on the page')
