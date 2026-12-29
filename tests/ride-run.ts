// Starts one of the ride scripts in its own process and reads the JSON line it prints.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
export const skip = existsSync(new URL('../public/world/roads.json', import.meta.url)) ? false : 'no public/world: run npm run bake'
export const run = (file: string, ...a: (string | number)[]) => new Promise<any>((ok, no) => { const p = spawn('nice', ['-n', '8', process.execPath, fileURLToPath(new URL('./' + file, import.meta.url)), ...a.map(String)]); let s = '', e = ''; p.stdout.on('data', d => { s += d }); p.stderr.on('data', d => { e += d }); p.on('close', c => { try { ok(JSON.parse(s)) } catch { no(new Error(`${file} ended with ${c}: ${e.slice(-800) || s.slice(-300)}`)) } }) })
export const list = (f: any[]) => f.slice(0, 12).map(q => `${q.kind} ${q.by} ${q.id} (${q.x}, ${q.z}) ${q.note ?? ''}`).join('\n')
