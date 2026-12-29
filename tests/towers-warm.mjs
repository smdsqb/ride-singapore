#!/usr/bin/env node
// Which shaders are still made after the loading screen when towers fade in and out? node tools/heavy.mjs gpu -- node tests/towers-warm.mjs ["extra=1"]
// Same way as tests/build-warm.mjs: counts pipelines while the camera moves from Raidurg towards Knowledge City. `cut=warm` shows it without a warm-up.
import { open, go } from '../tools/browser.mjs'
const extra = process.argv[2] ?? '', { b, p, log } = await open({ dpr: 1 })
try {
  await go(p, `ll=17.4345,78.3862,250&only=sky,ground,towers&view=free&ui=0&auto=0&q=2&hour=13&alt=1.7&${extra}`)
  console.log(JSON.stringify(await p.evaluate(async () => {
    const H = window.__hyd, d = H.engine.renderer.backend.device, late = [], P = H.ctx.player, wait = ms => new Promise(f => setTimeout(f, ms))
    for (const k of ['createRenderPipeline', 'createRenderPipelineAsync']) { const f = d[k].bind(d); d[k] = q => { late.push(q.label || '?'); return f(q) } }
    const fades = {}; for (let i = 0; i < 36; i++) { P.x -= 22; P.z += 8; H.ctx.camera.position.x -= 22; H.ctx.camera.position.z += 8; for (let j = 0; j < 5; j++) { await wait(60); H.ctx.scene.traverse(o => { if (o.isMesh && o.visible && /^tower-(base|near|close)/.test(o.name) && /fade/.test(o.material.name)) fades[o.material.name] = (fades[o.material.name] ?? 0) + 1 }) } }
    return { late, fades, towers: H.stats().parts?.towers, marks: H.marks }
  })))
} catch (e) { console.log('ERR', String(e).slice(0, 600)) } finally { await b.close() }
const seen = [...new Set(log)].filter(l => /tower|warm/i.test(l)); if (seen.length) console.log(seen.slice(0, 6).join('\n').slice(0, 900))
