#!/usr/bin/env node
// What do the towers cost, part by part? node tools/heavy.mjs gpu -- node tests/towers-cost.mjs
// Mean draws and triangles while riding (or `still`), with each kind of tower mesh hidden in turn; `cast` = shadows of the detailed levels. Counts only: times taken in a gpu slot are not valid.
import { open, go } from '../tools/browser.mjs'
const { b, p, log } = await open({ dpr: 1 }), R = { start: '17.4357,78.382439,126', knowledge: '17.43301,78.37929,127', bridge: '17.43235,78.38655,118', hitec: '17.4478,78.3780,45' }
const ride = process.argv[2] !== 'still'
try {
  await go(p, `ll=${R.start}&view=free&ui=0&auto=0&q=2&hour=16.4&alt=1.7`)
  for (const k in R) console.log(k, JSON.stringify(await p.evaluate(async ([ll, ride]) => {
    const H = window.__hyd, C = H.ctx, r = C.roads, pl = C.player, [lat, lon, heading] = ll.split(',').map(Number), wait = ms => new Promise(f => setTimeout(f, ms)); H.set({ hour: 16.4, pitch: 0, alt: 1.7 }); await H.teleport({ lat, lon, heading }); await wait(2000)
    const kind = o => o.name.replace(/^tower-/, '').replace(/-(glass|cut)$/, ''), list = () => { const l = []; C.scene.traverse(o => { if (o.isMesh && /^(tower|crane)/.test(o.name) && !/warm/.test(o.parent?.name ?? '')) l.push(o) }); return l }
    // Rides along the road at 50 km/h as tools/perf.mjs does. Every 24 frames another part of the towers is hidden, so that all parts are counted at the same places.
    const parts = ['', 'far', 'base', 'near', 'close', 'leaf', 'shadow', 'cast', 'all'], sum = parts.map(() => [0, 0, 0]), o = { edge: 0, s: 0, side: 0, dist: 0, x: 0, y: 0, z: 0, heading: 0 }; let at = r.nearest(pl.x, pl.z, 120, pl.y, e => !['foot', 'service', 'link'].includes(e.cls)), dir = 1, last = performance.now(); const from = last
    for (let n = 0; performance.now() - from < 11000; n++) {
      const part = Math.floor(n / 24) % parts.length, name = parts[part], off = []; for (const m of list()) if (name === 'all' || name && kind(m) === name) { if (m.visible) { off.push([m, 'visible']); m.visible = false } } else if (name === 'cast' && m.castShadow && kind(m) !== 'shadow') { off.push([m, 'castShadow']); m.castShadow = false }
      await new Promise(requestAnimationFrame); const t = performance.now(), dt = Math.min(0.05, (t - last) / 1000); last = t
      if (ride) { at.s += 14 * dt * dir; const e = r.edges[at.edge]; if (at.s > e.len || at.s < 0) { const node = at.s < 0 ? e.a : e.b, opts = r.out[node].filter(i => i !== at.edge && r.edges[i].cls !== 'foot').sort((x, y) => r.edges[y].w - r.edges[x].w); if (opts.length) { const q = r.edges[opts[0]]; dir = q.a === node ? 1 : -1; at = { edge: opts[0], s: dir > 0 ? 0 : q.len } } else { dir = -dir; at.s = Math.max(0, Math.min(e.len, at.s)) } } r.point(at.edge, at.s, 0, o); pl.x = o.x; pl.y = o.y; pl.z = o.z; pl.heading = (o.heading * 180 / Math.PI + (dir < 0 ? 180 : 0) + 360) % 360 }
      const s = H.stats(); if (n % 24 > 2) { const q = sum[part]; q[0]++; q[1] += s.tris; q[2] += s.draws } for (const [m, f] of off) m[f] = true
    }
    const a = sum.map(q => [Math.round(q[1] / q[0]), +(q[2] / q[0]).toFixed(1)]), out = { frames: sum[0][0], full: a[0] }; for (let i = 1; i < parts.length; i++) out[parts[i]] = [a[0][0] - a[i][0], +(a[0][1] - a[i][1]).toFixed(1)]; return out
  }, [R[k], ride])))
} catch (e) { console.log('ERR', String(e).slice(0, 600)) } finally { await b.close() }
const seen = [...new Set(log)].filter(l => /tower/i.test(l)); if (seen.length) console.log(seen.slice(0, 6).join('\n').slice(0, 900))
