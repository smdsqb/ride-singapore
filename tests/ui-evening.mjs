#!/usr/bin/env node
// Evening of 25 December, one browser, under 180 s: how the real loading bar moves (first visit, then a second one), then the ten pictures of shots/ui-evening.json with their checks.
// node tools/heavy.mjs gpu -- node tests/ui-evening.mjs
import { mkdirSync, readFileSync } from 'node:fs'
import { BASE, open } from '../tools/browser.mjs'
const jobs = JSON.parse(readFileSync('shots/ui-evening.json', 'utf8')), { b, p, log } = await open({ vsync: true }), wait = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a); let bad = 0; mkdirSync('shots/ui', { recursive: true })
const ok = (t, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', t, x) }
await p.addInitScript(() => { const L = window.__bar = []; const look = () => { const a = document.getElementById('cover-pct')?.textContent, w = document.getElementById('cover-text')?.textContent, l = L.at(-1); if (a && (!l || l[1] !== a || l[2] !== w)) L.push([Math.round(performance.now()), a, w]) }; new MutationObserver(look).observe(document, { subtree: true, childList: true, characterData: true }) })
const bar = async name => {
  const t = await ev(() => window.__bar), n = t.map(r => parseInt(r[1])); let still = [0, '']; for (let i = 1; i < t.length; i++) if (t[i][0] - t[i - 1][0] > still[0]) still = [t[i][0] - t[i - 1][0], `at ${t[i - 1][1]} "${t[i - 1][2]}"`]
  console.log(`     ${name}:`, t.filter((r, i) => !i || i === t.length - 1 || r[2] !== t[i - 1][2]).map(r => `${(r[0] / 1000).toFixed(1)} s ${r[1]} ${r[2]}`).join(' | ')); ok(`${name}: the bar never runs back and ends at 100`, n.every((v, i) => !i || v >= n[i - 1]) && n.at(-1) === 100, `${t.length} steps`); ok(`${name}: it stands still for less than 2.5 s`, still[0] < 2500, `longest ${(still[0] / 1000).toFixed(1)} s ${still[1]}`)
}
const load = async j => { await p.goto(`${BASE}?ll=${j.ll}&hour=${j.hour}&q=2&auto=0&cap=60`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 90000 }); await wait(400) }
const line = () => ev(() => document.querySelector('.area').textContent), open_ = async () => { if (!await ev(() => !!document.querySelector('dialog.fullmap[open]'))) { await p.keyboard.press('KeyM'); await wait(900) } }, shut = async () => { while (await ev(() => !!document.querySelector('dialog[open]'))) { await p.keyboard.press('Escape'); await wait(300) } }
const DO = {
  map: open_, zoom: async j => { await open_(); await p.click(`[data-place="${j.at}"]`); await wait(700); for (let i = 0; i < Math.round(Math.log(j.by) / Math.log(1.4)); i++) await p.keyboard.press('Equal'); await wait(700) },
  search: async j => { await open_(); await p.fill('#map-q', j.text); await wait(400); ok('the list finds offices', (await p.locator('.fullmap li button').count()) > 12); },
  travel: async j => { await open_(); await p.fill('#map-q', ''); await wait(200); const name = await p.locator(`[data-place="${j.to}"] b`).first().textContent(); await p.click(`[data-place="${j.to}"]`); await wait(300); await p.click('text=Go there now'); await wait(7000); await shut(); await wait(800); const l = await line(); ok(`put down at ${name}: the line says so`, l.includes(name.split(',')[0]), l) },
  stuck: async () => { await shut(); await ev(() => dispatchEvent(new Event('touchstart'))); await ev(() => window.__hyd.ctx.bus.emit('toast', { text: 'Stuck?', sub: 'R puts you back on the road.' })); await wait(700); const s = await ev(() => document.querySelector('.plate').innerText); ok('on a phone the sign asks for a tap', /Tap here to get back/.test(s) && !/\bR\b/.test(s), s.replace(/\s+/g, ' ')) },
  border: async () => { const at = () => ev(() => { const q = window.__hyd.ctx.player; return [q.x, q.z] }), a = await at(); await p.click('.plate.tap.on'); await wait(1200); const c = await at(); ok('the tap takes the sign down, and the hints stay those of a phone', await ev(() => !document.querySelector('.plate.on') && !document.querySelector('.hint.on kbd')), `rider moved ${Math.hypot(a[0] - c[0], a[1] - c[1]).toFixed(1)} m`); await ev(() => window.__hyd.ctx.bus.emit('toast', { text: 'The map ends here', sub: 'Hyderabad goes on. Turn round, or press R.' })); await wait(700); ok('the border sign too', /or tap here/.test(await ev(() => document.querySelector('.plate').innerText))) },
}
try {
  await load(jobs[0]); await bar('first visit'); await load(jobs[0]); await bar('second visit'); await wait(4500)
  const names = await ev(() => { window.__hyd.ui.full.show(); const n = [...document.querySelectorAll('[data-place] b')].map(e => e.textContent); window.__hyd.ui.full.close(); return n }); ok('folders without an entry in our table bring their own names', names.includes('Mindspace Junction') && names.includes('Blue tube foot bridge'), `${names.length} places`)
  for (const j of jobs) { if (j.size) { const [width, height] = j.size.split('x').map(Number); await p.setViewportSize({ width, height }); await wait(400) } try { if (j.do) await DO[j.do](j); await p.screenshot({ path: j.out }); console.log('    ', j.out) } catch (e) { ok(j.out, false, String(e).slice(0, 200)) } }
} finally { await b.close() }
const seen = [...new Set(log)].filter(l => !l.startsWith('log')); if (seen.length) console.log('--- page log\n' + seen.slice(0, 8).join('\n')); console.log(bad ? `${bad} failed` : 'all good'); process.exit(bad ? 1 : 0)
