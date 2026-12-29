#!/usr/bin/env node
// Downloads CC0 scans from Poly Haven and ambientCG into data/raw/tex/<id>/ (git-ignored).
//   node tools/assets-tex/fetch.mjs ph:asphalt_04 acg:LeafSet013 hdri:overcast_soil_puresky:4k ...
//   node tools/assets-tex/fetch.mjs all        everything sources.mjs uses
// Checks md5 (Poly Haven) and skips what is already there. No contact details are sent.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { execFileSync } from 'node:child_process'
const RAW = path.resolve(import.meta.dirname, '../../data/raw/tex')
const UA = { headers: { 'User-Agent': 'asset-fetch/1.0' } }
const get = async (url, tries = 4) => {
  for (let i = 0; ; i++) {
    try { const r = await fetch(url, UA); if (!r.ok) throw new Error(r.status + ' ' + url); return Buffer.from(await r.arrayBuffer()) } catch (e) { if (i >= tries) throw e; await new Promise(r => setTimeout(r, 800 * 2 ** i)) }
  }
}
const MAPS = { Diffuse: 'color', nor_gl: 'normal', Rough: 'rough', AO: 'ao', Displacement: 'height', Metal: 'metal' }
async function ph(id, res = '2k') {
  const dir = path.join(RAW, id), done = path.join(dir, 'ok.json')
  if (fs.existsSync(done)) return 'have'
  fs.mkdirSync(dir, { recursive: true })
  const [files, info] = (await Promise.all([get('https://api.polyhaven.com/files/' + id), get('https://api.polyhaven.com/info/' + id)])).map(b => JSON.parse(b))
  let n = 0
  for (const [k, name] of Object.entries(MAPS)) {
    const f = files[k]?.[res]?.[k === 'Displacement' ? 'png' : 'jpg'] ?? files[k]?.[res]?.png
    if (!f) continue
    const b = await get(f.url)
    if (crypto.createHash('md5').update(b).digest('hex') !== f.md5) throw new Error('md5 mismatch ' + f.url)
    fs.writeFileSync(path.join(dir, name + path.extname(f.url)), b); n += b.length
  }
  fs.writeFileSync(done, JSON.stringify({ source: 'polyhaven', id, name: info.name, authors: Object.keys(info.authors), dimensions: info.dimensions, res }))
  return n
}
async function hdri(id, res = '4k') {
  const dir = path.join(RAW, 'hdri', id), done = path.join(dir, `ok_${res}.json`)
  if (fs.existsSync(done)) return 'have'
  fs.mkdirSync(dir, { recursive: true })
  const [files, info] = (await Promise.all([get('https://api.polyhaven.com/files/' + id), get('https://api.polyhaven.com/info/' + id)])).map(b => JSON.parse(b))
  const f = files.hdri[res].hdr, b = await get(f.url)
  if (crypto.createHash('md5').update(b).digest('hex') !== f.md5) throw new Error('md5 mismatch ' + f.url)
  fs.writeFileSync(path.join(dir, res + '.hdr'), b)
  fs.writeFileSync(done, JSON.stringify({ source: 'polyhaven', id, name: info.name, authors: Object.keys(info.authors), res, whitebalance: info.whitebalance, coords: info.coords }))
  return b.length
}
async function acg(id, res = '2K') {
  const dir = path.join(RAW, id), done = path.join(dir, 'ok.json')
  if (fs.existsSync(done)) return 'have'
  const j = JSON.parse(await get(`https://ambientcg.com/api/v2/full_json?id=${id}&include=downloadData,dimensionsData`)).foundAssets[0]
  if (!j) throw new Error('no asset ' + id)
  const all = Object.values(j.downloadFolders).flatMap(f => Object.values(f.downloadFiletypeCategories)).flatMap(c => c.downloads)
  const pick = [`${res}-JPG`, `${res}-PNG`, '1K-JPG', '1K-PNG'].map(a => all.find(d => d.attribute === a)).find(Boolean) ?? all[0]
  if (!pick) throw new Error('no download ' + id)
  fs.mkdirSync(dir, { recursive: true })
  const zip = path.join(dir, 'a.zip'), b = await get(pick.downloadLink ?? pick.fullDownloadPath)
  fs.writeFileSync(zip, b)
  // -j drops stored paths, so an archive cannot write outside its own folder
  execFileSync('unzip', ['-jqo', zip, '-x', '*.blend', '*.usd*', '*.mtlx', '*.tres', '-d', dir]); fs.rmSync(zip)
  for (const f of fs.readdirSync(dir)) {
    const m = f.match(/_(Color|NormalGL|Roughness|AmbientOcclusion|Displacement|Opacity|Metalness)\.(jpg|png)$/i)
    if (m) fs.renameSync(path.join(dir, f), path.join(dir, { color: 'color', normalgl: 'normal', roughness: 'rough', ambientocclusion: 'ao', displacement: 'height', opacity: 'alpha', metalness: 'metal' }[m[1].toLowerCase()] + '.' + m[2]))
    else if (/NormalDX|PREVIEW/i.test(f)) fs.rmSync(path.join(dir, f))
  }
  fs.writeFileSync(done, JSON.stringify({ source: 'ambientcg', id, name: id, authors: ['Lennart Demes (ambientCG)'], dimensions: [j.dimensionX, j.dimensionY], res: pick.attribute }))
  return b.length
}
let list = process.argv.slice(2)
if (list[0] === 'all') list = (await import('./sources.mjs')).SOURCES
let bytes = 0, fail = 0
const q = [...list]
await Promise.all(Array.from({ length: 6 }, async () => {
  while (q.length) {
    const s = q.shift(), [k, id, res] = s.split(':')
    try { const r = await ({ ph, acg, hdri })[k](id, res); if (r !== 'have') { bytes += r; console.log(s, (r / 1e6).toFixed(1) + ' MB') } } catch (e) { fail++; console.log('FAIL', s, e.message) }
  }
}))
console.log(`done, ${(bytes / 1e6).toFixed(0)} MB, ${fail} failed`); process.exit(fail ? 1 : 0)
