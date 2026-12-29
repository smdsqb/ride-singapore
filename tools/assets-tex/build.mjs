#!/usr/bin/env node
// Builds texture layers into data/raw/tex/_work (raw mip levels + json) ready for encode.mjs.
//   node tools/assets-tex/build.mjs solid [part|name ...]      also: leaf, decal
import fs from 'node:fs'
import path from 'node:path'
import { WORK, mipsA, mipsB, seam, mean, sharp, lit, resize, lum } from './lib.mjs'
const [set, ...only] = process.argv.slice(2)
const { list } = { solid: async () => ({ list: (await import('./layers.mjs')).SOLIDS }), leaf: async () => ({ list: (await import('./leaves.mjs')).LEAVES }), decal: async () => ({ list: (await import('./decals.mjs')).DECALS }) }[set] ? await ({ solid: async () => ({ list: (await import('./layers.mjs')).SOLIDS }), leaf: async () => ({ list: (await import('./leaves.mjs')).LEAVES }), decal: async () => ({ list: (await import('./decals.mjs')).DECALS }) }[set])() : { list: [] }
const dir = path.join(WORK, set); fs.mkdirSync(dir, { recursive: true })
for (const [i, l] of list.entries()) {
  if (only.length && !only.includes(l.part) && !only.includes(l.name)) continue
  const t = Date.now(), o = await l.make(), cut = set !== 'solid', natural = mean(o.col); let mul = [1, 1, 1]
  if (l.mono) { const L = lum(o.col), m = mean(L)[0], k = 0.5 / m; for (let i = 0; i < L.d.length; i++) o.col.d[i * 3] = o.col.d[i * 3 + 1] = o.col.d[i * 3 + 2] = Math.min(1, L.d[i] * k); const got = mean(o.col)[0]; mul = natural.map(v => +(v / got).toFixed(4)); if (l.neutral) mul = [2, 2, 2] } else if (l.neutral) mul = [2, 2, 2]
  if (l.flatH) o.h.d.fill(0.5); if (l.flatAO) o.ao.d.fill(1)
  const A = mipsA(o.col, o.al ?? o.h, { cover: set === 'leaf', bleed: cut }), B = mipsB(o.nrm, o.rough, o.ao)
  A.forEach((m, k) => fs.writeFileSync(path.join(dir, `${l.name}.A.${k}.raw`), m.b)); B.forEach((m, k) => fs.writeFileSync(path.join(dir, `${l.name}.B.${k}.raw`), m.b))
  const m = natural.map(v => +v.toFixed(4)), info = { i, name: l.name, w: o.col.w, h: o.col.h, mean: m, mul, hmean: +mean(o.al ?? o.h)[0].toFixed(3), rough: +mean(o.rough)[0].toFixed(3), seamA: seam(o.col).map(v => +v.toFixed(2)), seamN: seam(o.nrm).map(v => +v.toFixed(2)), ...(o.info ?? {}) }
  fs.writeFileSync(path.join(dir, l.name + '.json'), JSON.stringify(info)); console.log(`${l.name} ${Date.now() - t}ms`, JSON.stringify(info).slice(0, 260))
}
void sharp; void lit; void resize
