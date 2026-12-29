// Addresses with a version (src/core/dated.ts) and what browsers may keep (public/_headers). Run: node --test tests/dated.test.ts
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
const root = new URL('..', import.meta.url).pathname, walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.ts$/.test(f) ? [p] : [] })
const rules = readFileSync(root + 'public/_headers', 'utf8').split('\n').filter(l => l.startsWith('/')), folders = rules.map(r => r.slice(1).replace(/\/(\*|:file)$/, '')).filter(f => f !== 'assets')
test('only files with a hash in their name are kept for good, and index.html never', () => { const t = readFileSync(root + 'public/_headers', 'utf8'); assert.equal(t.match(/immutable/g)!.length, 1); assert.match(t, /^\/assets\/:file\n {2}Cache-Control: public, max-age=31536000, immutable$/m); assert.ok(rules.length <= 100 && !rules.some(r => r === '/*' || r.includes('index'))); assert.ok(readdirSync(root + 'public/assets').every(f => statSync(join(root, 'public/assets', f)).isDirectory()), 'a file directly in public/assets has no hash in its name') })
test('whoever reads such a folder by itself puts the version into the address', () => {
  const at = new RegExp(`['"\`/](${folders.map(f => f.replace('/', '\\/')).join('|')})\\/`), bad: string[] = []
  for (const f of walk(root + 'src')) readFileSync(f, 'utf8').split('\n').forEach((l, i) => { for (const m of l.matchAll(/(?<![.\w])(fetch|getJson|get|loadAsync|src:)\s*\(([^;]{0,90})/g)) if (at.test(m[2]) && !/dated\(|assets\.url\(|\burl\(/.test(m[2]) && !l.trim().startsWith('//')) bad.push(`${f.slice(root.length)}:${i + 1} ${m[0].slice(0, 90)}`) })
  assert.deepEqual(bad, [])
})
test('without a finished build an address stays as it is', async () => { const { dated } = await import('../src/core/dated.ts'); assert.equal(dated('world/ground/t_0_0.bin'), 'world/ground/t_0_0.bin') })
