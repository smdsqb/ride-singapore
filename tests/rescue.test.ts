// What the game does when the graphics chip gives up, and on which machines it begins light.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { first, next, Rescue, type Lean, type Note } from '../src/core/rescue.ts'
import { Quality, presets } from '../src/core/quality.ts'
const m = (o = {}) => ({ memory: 16, chrome: 161, chip: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)', ...o })
test('who begins light', () => {
  assert.equal(first(m()), 0); assert.equal(first(m({ memory: 8 })), 0, 'a real machine with 8 GB'); assert.equal(first(m({ memory: 0, chrome: 0 })), 0, 'Safari and Firefox say nothing')
  assert.equal(first(m({ memory: 4 })), 1); assert.equal(first(m({ memory: 4 }), true), 0, 'a phone keeps its own settings'); assert.equal(first(m({ memory: 8, chip: 'ANGLE (VMware, VMware SVGA 3D Direct3D11 vs_5_0 ps_5_0)' })), 1); assert.equal(first(m({ memory: 8, chip: 'ANGLE (Parallels, Parallels Display Adapter (WDDM) Direct3D11)' })), 1)
  assert.equal(first(m({ memory: 16, chip: 'ANGLE (Parallels, Parallels Display Adapter (WDDM) Direct3D11)' })), 0, 'a virtual machine with enough'); assert.equal(first(m({ chip: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)' })), 1); assert.equal(first(m({ chip: 'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11)' })), 1)
})
test('it tries again lighter each time and never for ever', () => {
  for (const hidden of [false, true]) for (const alive of [0, 5, 500]) for (const begin of [0, 1, 2] as Lean[]) { let note: Note | null = null, lean = begin, n = 0; for (; n < 20; n++) { const w = next(note, lean, alive, hidden, 1e6 + n * 1000); if (!w) break; assert.ok(w.lean >= lean); note = w; lean = w.lean } assert.ok(n >= 1 && n <= 3, `${n} restarts`) }
  assert.equal(next(null, 0, 0, false, 1)!.lean, 1); assert.equal(next({ n: 1, lean: 1, at: 1 }, 1, 0, false, 1000)!.lean, 2); assert.equal(next({ n: 2, lean: 2, at: 1 }, 2, 0, false, 1000), null)
  assert.equal(next(null, 0, 300, true, 1)!.lean, 0, 'taken away in the background: the same picture again'); assert.equal(next({ n: 3, lean: 2, at: 1 }, 2, 0, false, 7e5)!.n, 1, 'after ten good minutes the count begins anew')
})
test('the lighter picture is lighter', () => {
  const p = presets(null), a = presets(null, 0, 1), b = presets(null, 0, 2); for (let i = 0; i < 4; i++) { assert.ok(a[i].pixelRatio <= 1 && b[i].pixelRatio < a[i].pixelRatio) } assert.ok(b[0].near < p[0].near && b[0].shadow[1] === 0); assert.equal(presets(null), p)
  const q = new Quality(); q.on(null, 0, 1); q.level = 0; assert.equal(q.p.pixelRatio, 1); q.on(null, 0); assert.equal(q.p, p[0]); assert.ok(presets('phone', 0, 1)[0].pixelRatio <= 1)
})
/** A browser with just enough in it: two stores, and events that the test sends itself. */
function browser() {
  const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v) }, removeItem: (k: string) => { m.delete(k) }, m } }
  const local = store(), g = globalThis as any; let session = store(), on = new Map<string, (() => void)[]>(), hidden = false
  const listen = (k: string, f: () => void) => { on.set(k, [...on.get(k) ?? [], f]) }, send = (k: string) => { for (const f of on.get(k) ?? []) f() }
  const open = (hand: boolean, newTab = false) => { on = new Map(); hidden = false; if (newTab) session = store(); g.localStorage = local; g.sessionStorage = session; g.addEventListener = listen; g.document = { addEventListener: listen, createElement: () => ({ getContext: () => null }), get hidden() { return hidden } }; return new Rescue(new URLSearchParams(), 0, hand) }
  return { open, send, hide: (h: boolean) => { hidden = h; send('visibilitychange') }, local }
}
test('who gets the small pictures', () => {
  for (const memory of [0, 4, 8, 16]) for (const lean of [0, 1, 2]) for (const chosen of [-1, 0, 3]) assert.equal(Quality.small(null, memory, lean, chosen), false, 'never a computer')
  assert.equal(Quality.small('phone', 0, 0, -1), true, 'an iPhone does not say'); assert.equal(Quality.small('phone', 6, 0, -1), true); assert.equal(Quality.small('phone', 8, 0, -1), false, 'a strong phone keeps what it had')
  assert.equal(Quality.small('phone', 0, 0, 2), false, 'its owner wants more'); assert.equal(Quality.small('phone', 0, 1, 2), true, 'but not after a fall'); assert.equal(Quality.small('phone', 8, 2, -1), true)
})
test('the light picture of a phone is lighter than its usual one', () => {
  for (const d of ['phone', 'tablet'] as const) { const p = presets(d), a = presets(d, 0, 1), b = presets(d, 0, 2); for (const k of ['near', 'mid', 'far', 'people', 'cars', 'trees'] as const) assert.ok(b[0][k] < a[0][k] && a[0][k] < p[0][k], `${d} ${k}`) }
})
test('a phone whose page is ended while loading gets lighter pictures and then an answer, never a third round of the same', () => {
  for (const newTab of [false, true]) { // iOS may forget what the tab had stored
    const b = browser(), seen: string[] = []; for (let i = 0; i < 9; i++) { const r = b.open(true, newTab); seen.push(r.stuck ? 'stop' : String(r.lean)) } // every page dies without a word
    assert.deepEqual(seen.slice(0, 6), ['0', '1', '2', 'stop', '2', '2'], seen.join()); assert.equal(seen[6], 'stop', 'after "Try again" two more tries at most')
  }
})
test('a phone that falls during the ride comes back lighter; one that was put away or left does not', () => {
  let b = browser(), r = b.open(true); r.began(); assert.equal(b.open(true).lean, 1, 'ended in the ride')
  b = browser(); r = b.open(true); r.began(); b.hide(true); assert.equal(b.open(true).lean, 0, 'ended in the background')
  b = browser(); r = b.open(true); b.hide(true); b.hide(false); assert.equal(b.open(true).lean, 1, 'came back to it, then it ended')
  b = browser(); r = b.open(true); b.send('pagehide'); assert.equal(b.open(true).lean, 0, 'left while loading')
})
test('computers: as before', () => {
  const b = browser(), seen: string[] = []; for (let i = 0; i < 4; i++) { const r = b.open(false); assert.equal(r.stuck, false); seen.push(String(r.lean)) } assert.deepEqual(seen, ['0', '1', '2', '2'])
  const c = browser(); c.open(false); assert.equal(c.local.getItem('hyd.loading'), null, 'the mark of a computer lies in the tab'); assert.equal(c.open(false, true).lean, 0, 'another tab knows nothing of it')
})
test('a browser that refused the shaders is drawn with WebGL 2 until it is a newer one, a week at most', () => {
  const b = browser(), agent = navigator.userAgent, note = (o = {}) => b.local.setItem('hyd.older', JSON.stringify({ agent, at: Date.now(), ...o })); assert.equal(b.open(false).older, false)
  note(); assert.equal(b.open(false).older, true); note({ agent: agent + ' newer' }); assert.equal(b.open(false).older, false); note({ at: Date.now() - 8 * 864e5 }); assert.equal(b.open(false).older, false)
  const r = b.open(false); assert.equal(r.refused(0, 90), false, 'the usual case'); assert.equal(r.refused(0, 0), false); assert.equal(r.refused(5, 90), false, 'a few alone are no reason to begin again')
})
