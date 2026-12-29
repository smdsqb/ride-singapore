#!/usr/bin/env node
// Reads public Freesound sound pages (allowed by robots.txt; /search/ and /browse/ are not, so we never touch them) and
// records licence, title, author, length, place and preview address in data/raw/audio/pages.json.
//   node tools/assets-audio/fs-page.mjs 261067:kalhan 274962 ...        ids, optionally with the user name
//   node tools/assets-audio/fs-page.mjs --list https://freesound.org/people/kalhan/packs/16017/    list the sounds of a pack
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
const DIR = 'data/raw/audio', FILE = DIR + '/pages.json', UA = 'asset-fetch/1.0 (user-directed, low rate)'
mkdirSync(DIR, { recursive: true })
const db = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {}
const wait = ms => new Promise(r => setTimeout(r, ms))
const un = s => s.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim()
const get = async u => { const r = await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error(r.status + ' ' + u); return { url: r.url, html: await r.text() } }
const args = process.argv.slice(2)
if (args[0] === '--list') {
  for (const u of args.slice(1)) {
    const { html } = await get(u)
    for (const b of html.split('data-sound-id="').slice(1)) {
      const g = n => un((b.match(new RegExp(`data-${n}="([^"]*)"`)) || [])[1] || '')
      console.log([b.slice(0, b.indexOf('"')) + ':' + g('username'), g('title'), Math.round(+g('duration')) + 's', (b.match(/licen[sc]e[^"]{0,80}/i) || [''])[0]].join(' | '))
    }
    await wait(1500)
  }
  process.exit()
}
for (const a of args) {
  const [id, user] = a.split(':')
  if (!db[id]) {
    try {
      const { url, html } = await get(user ? `https://freesound.org/people/${encodeURIComponent(user)}/sounds/${id}/` : `https://freesound.org/s/${id}/`)
      const i = html.indexOf(`data-sound-id="${id}"`), b = html.slice(Math.max(0, i), i + 4000)
      const g = n => un((b.match(new RegExp(`data-${n}="([^"]*)"`)) || [])[1] || '')
      const lic = [...new Set([...html.matchAll(/https?:\/\/creativecommons\.org\/(?:licenses|publicdomain)\/[a-z+\-]+\/[0-9.]+\/?/g)].map(m => m[0]))]
      db[id] = { id: +id, url: url.split('?')[0], user: g('username') || user, title: g('title'), dur: +g('duration'), sr: +g('samplerate'), lic,
        prev: (html.match(new RegExp(`https://cdn\\.freesound\\.org/previews/\\d+/${id}_\\d+-hq\\.mp3`)) || [])[0],
        desc: un((html.match(/id="soundDescriptionSection"[^>]*>([\s\S]{0,2500}?)<\/div>/) || [])[1] || '').slice(0, 900),
        geo: [(html.match(/data-(?:lat|latitude|center-lat)="([^"]+)"/) || [])[1], (html.match(/data-(?:lon|longitude|center-lon)="([^"]+)"/) || [])[1]].filter(Boolean).join(','),
        read: new Date().toISOString().slice(0, 10) }
      writeFileSync(FILE, JSON.stringify(db, null, 1))
    } catch (e) { console.log(id, 'ERR', e.message); continue }
    await wait(1200)
  }
  const s = db[id], L = s.lic.map(l => l.replace(/https?:\/\/creativecommons.org\//, '').replace(/licenses\/|publicdomain\//, '')).join(',')
  console.log(`${id}:${s.user} | ${s.title} | ${Math.round(s.dur)}s ${s.sr} | ${L} | ${s.desc.slice(0, 260)}`)
}
