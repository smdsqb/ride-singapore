// The files a phone fetches ahead, and how they are handed over. Run: node --test tests/ahead.test.ts
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { Ahead, files, ORDER, VEG, type Early } from '../src/core/ahead.ts'
const pub = new URL('../public/', import.meta.url), src = new URL('../src/', import.meta.url), wait = (ms: number) => new Promise(f => setTimeout(f, ms))
/** Waits for the work, not for a time: on a busy computer 60 ms were too short. */
const until = async (done: () => boolean) => { for (const t = Date.now(); !done() && Date.now() - t < 5000;) await wait(2) }
const file = (p: string): Early => ({ bytes: new TextEncoder().encode(p).buffer as ArrayBuffer, type: 'x/' + p }), name = (e: Early | null) => e && new TextDecoder().decode(e.bytes)

test('every file fetched ahead is there, and none twice', () => {
  for (const half of [true, false]) { const all = Object.values(files(half)).flat(); assert.equal(new Set(all).size, all.length); for (const f of all) assert.ok(existsSync(new URL(f, pub)) && statSync(new URL(f, pub)).size > 20_000, f) }
  assert.ok(files(true).veg.some(f => f.endsWith('.s.webp')) && !Object.values(files(false)).flat().some(f => f.endsWith('.s.webp')))
})
test('every system has its place in the order', () => { const have = readdirSync(src).filter(d => d !== 'core' && existsSync(new URL(d + '/index.ts', src))); assert.deepEqual([...ORDER].sort(), have.sort()); for (const s in files(true)) assert.ok(ORDER.includes(s), s) })
test('the vehicles in the list are those that drive here', () => { const kinds = [...readFileSync(new URL('traffic/types.ts', src), 'utf8').matchAll(/^\s+t\('([a-z_]+)'/gm)].map(m => `assets/vehicles/${m[1]}.glb`); assert.ok(kinds.length > 10); assert.deepEqual([...files(true).traffic].sort(), kinds.sort()) })
test('the plants\' worker reads exactly the files that are handed to it', () => {
  const w = readFileSync(new URL('veg/load.worker.ts', src), 'utf8'); for (const s of ["'models.bin.gz'", "'leaf'", "'imp'", "['col', 'cut', 'dat']", "'.s'"]) assert.ok(w.includes(s), s); assert.equal(VEG(true).length, 7)
})
test('in the order of need, never more than allowed at once; what is skipped is not fetched; nothing before start()', async () => {
  const want = ORDER.flatMap(s => s === 'traffic' ? [] : files(true)[s] ?? []); let now = 0, most = 0; const got: string[] = [], a = new Ahead(true, ['traffic'], async p => { now++; most = Math.max(most, now); got.push(p); await wait(1); now--; return file(p) }, 3)
  await wait(3); assert.equal(got.length, 0); a.start(); await until(() => got.length >= want.length && !now)
  assert.deepEqual(got, want); assert.equal(most, 3)
})
test('a file is handed over once, also while it is still on its way', async () => {
  const a = new Ahead(true, [], async p => { await wait(5); return file(p) }, 2); a.start(); const p = files(true).traffic[0]
  assert.equal(name(await a.take(p)), p); assert.equal(a.take(p), null)
})
test('what has not begun is struck off, a lost file comes as null: nobody ever waits in this line', async () => {
  const got: string[] = [], [first] = files(true).traffic, last = files(true).ui[0], a = new Ahead(true, [], async p => { got.push(p); await wait(1); if (p === first) throw new Error('lost'); return file(p) }, 1); a.start()
  assert.equal(a.take(last), null); assert.equal(await a.take(first), null); await until(() => got.length > 20); await wait(20); assert.ok(!got.includes(last) && got.length > 20); assert.equal(a.take('world/roads.json'), null)
})
test('at the end everything left over is let go and nothing more is fetched', async () => {
  const got: string[] = [], a = new Ahead(true, [], async p => { got.push(p); await wait(2); return file(p) }, 2); a.start(); await wait(1); const left = a.end(), n = got.length; await wait(20)
  assert.equal(got.length, n); assert.equal(left.length, Object.values(files(true)).flat().length); assert.equal(a.take(files(true).traffic[0]), null)
})
