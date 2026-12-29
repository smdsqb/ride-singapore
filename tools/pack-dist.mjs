#!/usr/bin/env node
// After `vite build`: every .bin in dist, and the four large JSON tables, are written in place (same name) the way they travel best: sorted by column where the format is known (tools/pack-codec.mjs), then gzipped.
// Loaders recognise both by the first bytes (src/core/pack.ts), so any static host works. Every file written by column is unpacked again with the game's own reader and compared.  node tools/pack-dist.mjs [dir]
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { join, sep } from 'node:path'
import { gzip, gunzipSync } from 'node:zlib'
import { promisify, isDeepStrictEqual } from 'node:util'
import { packBytes, packJson, parts } from './pack-codec.mjs'
import { unpackBytes, unpackJson } from '../src/core/pack.ts'
const dir = process.argv[2] ?? 'dist', gz = promisify(gzip), sum = {}, walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]), json = p => JSON.parse(readFileSync(join(dir, p), 'utf8'))
const files = walk(dir), name = f => f.slice(dir.length + 1).split(sep).join('/'), TABLES = new Set(['world/roads.json', 'world/buildings/all.json', 'world/towers.json', 'world/decks.json']) // read through openJson everywhere
// Another district's files have the form of the first one's: miyapur/world/x like world/x, its two for the map like those in assets/ui, its sounds like assets/audio.
const like = n => n.startsWith('miyapur/') ? n.slice(8).replace(/^audio\//, 'assets/audio/').replace(/^footprints\.bin$/, 'assets/ui/footprints.bin') : n, place = n => n.startsWith('miyapur/') ? p => json('miyapur/' + p.replace(/^assets\/(ui\/)?/, '')) : json
const zipped = b => b[0] === 0x1f && b[1] === 0x8b, own = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.length)
// Files directly in assets/ are bundled from src/ by Vite and read as they are; everything from public/ goes through loaders that know a packed file.
const todo = files.filter(f => TABLES.has(like(name(f))) || /\.bin(\.gz)?$/.test(f) && !/^assets\/[^/]+$/.test(name(f))); let at = 0, before = 0, after = 0, checked = 0, columns = 0
await Promise.all(Array.from({ length: 4 }, async () => { while (at < todo.length) { const f = todo[at++], was = await readFile(f), n = name(f), b = zipped(was) ? gunzipSync(was) : was; before += b.length
  let best = zipped(was) ? was : null
  if (TABLES.has(like(n))) { let v; try { v = JSON.parse(b) } catch { after += was.length; continue /* packed already */ } const p = packJson(v); if (!isDeepStrictEqual(unpackJson(own(p)), v)) throw new Error('does not come out the same: ' + n); best = await gz(p, { level: 9 }); columns++; checked++ }
  else {
    const s = b.length > 24 && b.readUInt32LE(0) !== 0x314b5048 ? parts(like(n), b, place(n)) : null
    if (s) { const p = packBytes(b, s); if (!Buffer.from(unpackBytes(own(p))).equals(b)) throw new Error('does not come out the same: ' + n); const z = await gz(p, { level: 9 }), old = best ?? await gz(b, { level: 9 }); checked++; if (z.length < old.length) { best = z; columns++ } else best = old }
    if (!best) { best = await gz(b, { level: 9 }); if (at % 40 === 0) { if (!gunzipSync(best).equals(b)) throw new Error('round trip failed: ' + n); checked++ } }
  }
  after += best.length; if (best !== was) await writeFile(f, best) } }))
for (const f of files) { const k = name(f).split('/').slice(0, 2).join('/'); sum[k] = (sum[k] ?? 0) + statSync(f).size }
console.log(`${todo.length} files: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB (${columns} by column, ${checked} verified by unpacking)`)
console.log(Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${(v / 1e6).toFixed(2).padStart(8)} MB  ${k}`).join('\n'))
