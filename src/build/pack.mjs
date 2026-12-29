#!/usr/bin/env node
// Joins public/world/buildings/t_*.json into one all.json (or into the folder given as argument), so that the page makes one request
// instead of 360. src/build/worker.ts takes all.json when it is there and the tiles otherwise. Run it as the last step of the bake.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const src = new URL('../../public/world/buildings/', import.meta.url).pathname, out = process.argv[2] ?? src
const all = readdirSync(src).filter(f => /^t_-?\d+_-?\d+\.json$/.test(f)).sort().flatMap(f => JSON.parse(readFileSync(src + f, 'utf8'))), txt = JSON.stringify(all)
writeFileSync(out.replace(/\/?$/, '/') + 'all.json', txt); console.log(`${all.length} buildings, ${(txt.length / 1e6).toFixed(2)} MB, ${(gzipSync(txt).length / 1e6).toFixed(2)} MB gzipped`)
