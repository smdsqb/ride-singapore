#!/usr/bin/env node
// Packs built layers into KTX2 texture arrays (ETC1S/BasisLZ, all mips) with the Khronos `ktx` tool.
//   node tools/assets-tex/encode.mjs <set>/<part> ...      writes public/assets/tex/<set>-<part>.{a,b}[.s].ktx2
// The full set and the half-size phone set (`.s`, the same mips without the top level) come out of the same texels.
// The result is unpacked again into data/raw/tex/_work/<set>_ktx so that sheets show what the player gets.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { ROOT, RAW, WORK } from './lib.mjs'
export const PACK = { // base = texture size, bAt = first mip of B, q = ETC1S quality of A and B
  solid: { base: 1024, bAt: 1, q: [95, 150], part: { ground: [78, 150] } }, leaf: { base: 1024, bAt: 1, q: [215, 225] }, decal: { base: 512, bAt: 0, q: [150, 190] },
}
export const LISTS = { solid: async () => (await import('./layers.mjs')).SOLIDS, leaf: async () => (await import('./leaves.mjs')).LEAVES, decal: async () => (await import('./decals.mjs')).DECALS }
const KTX = path.join(RAW, '_ktx/ktx'), OUT = path.join(ROOT, 'public/assets/tex')
if (process.argv[1] === import.meta.filename) for (const job of process.argv.slice(2)) {
  const [set, part] = job.split('/'), P = PACK[set], list = await LISTS[set](), L = list.filter(l => l.part === part), dir = path.join(WORK, set), un = path.join(WORK, set + '_ktx'); fs.mkdirSync(un, { recursive: true }); fs.mkdirSync(OUT, { recursive: true })
  for (const [c, at] of [['A', 0], ['B', P.bAt]]) for (const small of [0, 1]) {
    const w = P.base >> (at + small), n = Math.log2(w) + 1, files = []; for (let m = 0; m < n; m++) for (const l of L) files.push(path.join(dir, `${l.name}.${c}.${at + small + m}.raw`))
    const out = path.join(OUT, `${set}-${part}.${c.toLowerCase()}${small ? '.s' : ''}.ktx2`), t = Date.now(), srgb = c === 'A'
    execFileSync(KTX, ['create', '--raw', '--width', w, '--height', w, '--levels', n, '--layers', L.length, '--format', srgb ? 'R8G8B8A8_SRGB' : 'R8G8B8A8_UNORM', '--assign-tf', srgb ? 'srgb' : 'linear', '--encode', 'basis-lz', '--clevel', '3', '--qlevel', (P.part?.[part] ?? P.q)[srgb ? 0 : 1], '--threads', '3', ...files, out].map(String), { stdio: ['ignore', 'inherit', 'inherit'] })
    console.log(`${path.basename(out)} ${L.length} layers ${w}px ${(fs.statSync(out).size / 1024).toFixed(0)} KB ${((Date.now() - t) / 1000).toFixed(1)}s`)
    if (!small) { const tmp = path.join(WORK, `_x_${set}_${part}_${c}`); fs.rmSync(tmp, { recursive: true, force: true }); execFileSync(KTX, ['extract', '--transcode', 'rgba8', '--raw', '--all', out, tmp]); L.forEach((l, i) => { for (let m = 0; m < n; m++) fs.renameSync(path.join(tmp, n > 1 || L.length > 1 ? `output_level${m}${L.length > 1 ? `_layer${i}` : ''}.raw` : 'output.raw'), path.join(un, `${l.name}.${c}.${m}.raw`)) }); fs.rmSync(tmp, { recursive: true }) }
  }
}
