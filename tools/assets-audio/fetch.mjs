#!/usr/bin/env node
// Downloads the public high-quality preview of each listed Freesound id into data/raw/audio/src/<id>.mp3.
// Long recordings: the first CAP bytes (default 2.6 MB, about 110 s). Only ids already read by fs-page.mjs, and only CC0 or CC BY. Three at a time.
//   node tools/assets-audio/fetch.mjs [ids...]      no ids: every sound in pages.json that is allowed and missing
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
const db = JSON.parse(readFileSync('data/raw/audio/pages.json', 'utf8')), out = 'data/raw/audio/src'
mkdirSync(out, { recursive: true })
export const allowed = s => s.lic?.length > 0 && s.lic.every(l => /creativecommons\.org\/(publicdomain\/zero|licenses\/by)\/\d/.test(l))
const CAP = +(process.env.CAP || 2600000), queue = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(db)
let n = 0, bytes = 0
const worker = async () => { for (let id; (id = queue.shift());) {
  const s = db[id], f = `${out}/${id}.mp3`
  if (!s) { console.log(id, 'not read yet'); continue }
  if (!allowed(s)) { console.log(id, 'REFUSED licence', s.lic); continue }
  if (existsSync(f)) continue
  if (!s.prev) { console.log(id, 'no preview'); continue }
  const r = await fetch(s.prev, { headers: { 'user-agent': 'asset-fetch/1.0 (user-directed, low rate)', range: 'bytes=0-' + (CAP - 1) }, signal: AbortSignal.timeout(300000) }).catch(e => ({ ok: false, status: e.message }))
  if (!r.ok) { console.log(id, 'ERR', r.status); continue }
  const b = Buffer.from(await r.arrayBuffer().catch(() => new ArrayBuffer(0))); if (!b.length) { console.log(id, 'ERR body'); continue } writeFileSync(f, b); n++; bytes += b.length
  await new Promise(r => setTimeout(r, 300))
} }
await Promise.all([worker(), worker(), worker()])
console.log(`fetched ${n} files, ${(bytes / 1e6).toFixed(1)} MB`)
