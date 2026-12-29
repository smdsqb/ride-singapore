#!/usr/bin/env node
// Offline search in the FSD50K metadata (CC BY 4.0, Fonseca et al.), an index of 51 000 Freesound clips. CC0 and CC BY only.
//   node tools/assets-audio/fsd.mjs "india|bangalore" ["scooter"] ...     each argument: regex over title + tags (add ! to include the description)
import { readFileSync, readdirSync, statSync } from 'node:fs'
const root = 'data/raw/audio/index/fsd50k/x', files = []
const walk = d => { for (const f of readdirSync(d)) { const p = d + '/' + f; statSync(p).isDirectory() ? walk(p) : /clips_info/.test(f) && files.push(p) } }
walk(root)
const db = Object.assign({}, ...files.map(f => JSON.parse(readFileSync(f, 'utf8'))))
const lim = +(process.env.N || 25)
for (const q of process.argv.slice(2)) {
  const deep = q.endsWith('!'), re = new RegExp(deep ? q.slice(0, -1) : q, 'i'); let n = 0
  console.log('##', q)
  for (const [id, c] of Object.entries(db)) {
    if (!/publicdomain\/zero|licenses\/by\//.test(c.license)) continue
    if (!re.test(c.title + ' ' + c.tags.join(' ') + (deep ? ' ' + c.description : ''))) continue
    if (n++ < lim) console.log(`${id}:${c.uploader} | ${c.title.slice(0, 60)} | ${/zero/.test(c.license) ? 'CC0' : 'BY'} | ${c.description.replace(/\s+/g, ' ').slice(0, 130)}`)
  }
  console.log('   total', n)
}
