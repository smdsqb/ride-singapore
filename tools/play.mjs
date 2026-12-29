#!/usr/bin/env node
// The copy for playing: a finished build that does not change while agents work on the source.
//   node tools/play.mjs take [dir]   copy dist/ (or dir) to .run/play/<time>, then point .run/play/now at it (a running server serves the new copy from the next page load on)
//   node tools/play.mjs serve  serve .run/play/now on http://127.0.0.1:5200 (this machine only), plain files, honest 404s, gzip for text
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
const base = resolve(dirname(fileURLToPath(import.meta.url)), '..'), home = join(base, '.run/play'), now = join(home, 'now'), PORT = +(process.env.PORT ?? 5200)
const name = () => readFileSync(now, 'utf8').trim()

if (process.argv[2] === 'take') {
  const from = resolve(process.argv[3] ?? join(base, 'dist')); if (!existsSync(join(from, 'index.html'))) { console.error(from + ' has no index.html: run npm run build first'); process.exit(1) }
  const id = new Date().toISOString().replace(/[:.]/g, '-'); mkdirSync(home, { recursive: true }); cpSync(from, join(home, id), { recursive: true })
  const before = existsSync(now) ? name() : null; writeFileSync(now + '.new', id); renameSync(now + '.new', now)
  // The copy before this one stays, because an open tab may still load tiles from it. Older ones, all made by this tool, go.
  for (const d of readdirSync(home)) if (/^\d{4}-\d\d-\d\dT[\d-]+Z$/.test(d) && d !== id && d !== before) rmSync(join(home, d), { recursive: true })
  console.log(`now playing: ${id}`)
} else if (process.argv[2] === 'serve') {
  const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4' }
  const packed = new Map()
  createServer(async (q, r) => {
    let p; try { p = decodeURIComponent(q.url.split('?')[0]) } catch { r.writeHead(400); return r.end() }
    if (p.endsWith('/')) p += 'index.html'
    const all = existsSync(now) ? [name(), ...readdirSync(home).filter(d => d.endsWith('Z') && d !== name())] : []
    for (const id of all) { // an open tab may still ask for a file of the copy before
      const root = join(home, id), f = normalize(join(root, p)); if (!f.startsWith(root + sep)) { r.writeHead(403); return r.end() }
      let b; try { b = await readFile(f) } catch { continue }
      const e = extname(f), h = { 'Content-Type': T[e] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' }
      if (/^\.(html|js|css|json|svg)$/.test(e)) { if (!packed.has(f)) { if (packed.size > 400) packed.clear(); packed.set(f, gzipSync(b)) } b = packed.get(f); h['Content-Encoding'] = 'gzip' }
      r.writeHead(200, h); return r.end(b)
    }
    r.writeHead(404); r.end()
  }).listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}/`))
} else { console.error('usage: play.mjs take | serve'); process.exit(2) }
