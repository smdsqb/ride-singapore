#!/usr/bin/env node
// Serves a finished build the way a plain web host does (no Vite, honest 404s, gzip for text), runs one command against it, then stops.
//   node tools/serve-dist.mjs dist -- npm run shot -- --ll 17.4337,78.3829,60 --out shots/dist.png
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { gzipSync } from 'node:zlib'
const [dir, sepArg, ...cmd] = process.argv.slice(2); if (sepArg !== '--' || !cmd.length) { console.error('usage: serve-dist.mjs dir -- cmd...'); process.exit(2) }
const root = resolve(dir), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }; let bytes = 0; const missing = new Set()
const s = createServer(async (q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]), f = normalize(join(root, p.endsWith('/') ? p + 'index.html' : p)); if (!f.startsWith(root + sep)) { r.writeHead(403); return r.end() }
  try { let b = await readFile(f); const h = { 'Content-Type': T[extname(f)] ?? 'application/octet-stream' }; if (/\.(html|js|css|json|svg)$/.test(f)) { b = gzipSync(b); h['Content-Encoding'] = 'gzip' } bytes += b.length; r.writeHead(200, h); r.end(b) } catch { missing.add(p); r.writeHead(404); r.end('not found') }
}).listen(0, '127.0.0.1', () => { const url = `http://127.0.0.1:${s.address().port}/`; const c = spawn(cmd[0], cmd.slice(1), { stdio: 'inherit', env: { ...process.env, HYD_URL: url } }); c.on('exit', code => { console.log(`[serve-dist] sent ${(bytes / 1e6).toFixed(1)} MB; missing: ${[...missing].slice(0, 12).join(', ') || 'nothing'}`); s.close(); s.closeAllConnections(); process.exit(code ?? 1) }) })
