#!/usr/bin/env node
// Which building shaders are made after the loading screen? node tools/heavy.mjs gpu -- node tests/build-warm.mjs ["extra=1"]
// Counts pipelines while the camera moves down a street in steps small enough for cross-fades. `cut=warm` shows what happens without a warm-up.
import { open, go } from '../tools/browser.mjs'
const extra = process.argv[2] ?? '', { b, p, log } = await open({ dpr: 1 })
try {
  await go(p, `ll=17.45004,78.39184,156&only=sky,ground,build&view=free&ui=0&auto=0&q=2&hour=13&alt=1.7&${extra}`)
  console.log(JSON.stringify(await p.evaluate(async () => {
    const H = window.__hyd, d = H.engine.renderer.backend.device, late = [], P = H.ctx.player, wait = ms => new Promise(f => setTimeout(f, ms))
    for (const k of ['createRenderPipeline', 'createRenderPipelineAsync']) { const f = d[k].bind(d); d[k] = q => { late.push(q.label || '?'); return f(q) } }
    const kinds = {}; let soft = 0; for (let i = 0; i < 24; i++) { P.x += 6; P.z += 14; H.ctx.camera.position.x += 6; H.ctx.camera.position.z += 14; await wait(250); H.ctx.scene.traverse(o => { if (o.isMesh && o.visible && /^(build-)/.test(o.name)) { kinds[o.material.name] = (kinds[o.material.name] ?? 0) + 1; if (/fade/.test(o.material.name)) soft++ } }) }
    return { late, seen: kinds, softSeen: soft, close: H.stats().parts?.build?.close }
  })))
} catch (e) { console.log('ERR', String(e).slice(0, 600)) } finally { await b.close() }
const seen = [...new Set(log)].filter(l => /build|warm/i.test(l)); if (seen.length) console.log(seen.slice(0, 6).join('\n').slice(0, 900))
