#!/usr/bin/env node
// The type check, shared by everybody.   node tools/types.mjs [path ...]      prints only errors under these paths; exit 1 if there are any
// One incremental run serves all who ask while the files stay the same. Do not wrap it in heavy.mjs.
import { spawnSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { measuring } from './quiet.mjs'
const want = process.argv.slice(2).map(p => p.replace(/^\.\//, '').replace(/^.*\/hyd_3d\//, '')), OUT = '.run/types.json', LOCK = '.run/types-lock', roots = ['src', 'tests', 'tsconfig.json', 'package-lock.json']
/** Changes whenever a source file is saved, added or removed. */
const state = () => { let n = 0, t = 0; const see = p => { const s = statSync(p); if (s.isDirectory()) { for (const f of readdirSync(p)) if (!f.startsWith('.')) try { see(join(p, f)) } catch {} } else if (/\.(ts|json)$/.test(p)) { n++; t = (t + s.mtimeMs * (1 + n % 97)) % 1e15 } }; for (const r of roots) see(r); return `${n}:${Math.round(t)}` }
const read = () => { try { return JSON.parse(readFileSync(OUT, 'utf8')) } catch { return null } }, alive = pid => { try { process.kill(pid, 0); return true } catch { return false } }
mkdirSync('.run', { recursive: true }); let r; for (const t = Date.now(); measuring() && Date.now() - t < 90000;) await new Promise(f => setTimeout(f, 500)) // not beside a frame-time run
for (;;) {
  const s = state(); r = read(); if (r?.state === s) break
  try { mkdirSync(LOCK); writeFileSync(LOCK + '/pid', String(process.pid)) } catch { let pid = 0; try { pid = +readFileSync(LOCK + '/pid', 'utf8') } catch {} if (pid && !alive(pid)) rmSync(LOCK, { recursive: true, force: true }); await new Promise(f => setTimeout(f, 700)); continue }
  try {
    if (read()?.state === state()) continue // somebody finished while we took the lock
    const t = Date.now(), q = spawnSync('nice', ['-n', '5', 'node_modules/.bin/tsc', '--noEmit', '-p', '.', '--incremental', '--tsBuildInfoFile', '.run/types.tsbuildinfo', '--pretty', 'false'], { encoding: 'utf8', maxBuffer: 1 << 26 })
    if (q.error || q.status === null || (q.status && !/error TS/.test(q.stdout))) { console.error('the type check itself failed:', q.error ?? q.signal ?? q.stderr + q.stdout); process.exitCode = 2; break }
    const errors = []; for (const l of q.stdout.split('\n')) if (/^\S.*error TS/.test(l)) errors.push(l); else if (l.trim() && errors.length) errors[errors.length - 1] += '\n' + l
    r = { state: s, ms: Date.now() - t, at: new Date().toTimeString().slice(0, 8), errors }; writeFileSync(OUT, JSON.stringify(r)); break // files saved meanwhile change the state: the next caller checks again
  } finally { rmSync(LOCK, { recursive: true, force: true }) }
}
if (!process.exitCode && r) { const e = r.errors.filter(l => !want.length || want.some(w => l.startsWith(w))); for (const l of e) console.log(l.split('\n').slice(0, 2).join('\n')); console.log(`types: ${e.length} errors${want.length ? ' under ' + want.join(', ') : ''}, ${r.errors.length} in the whole project (checked ${r.at}, ${(r.ms / 1000).toFixed(1)} s)`); process.exitCode = e.length ? 1 : 0 }
