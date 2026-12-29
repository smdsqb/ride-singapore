#!/usr/bin/env node
// Pictures and timings of the interface. node tools/heavy.mjs gpu -- node tests/ui-shots.mjs <cover | ride | maps | menus | scene,scene> [size,size] [--extra "ll=..."] [--slow 1]
// --slow 1 delays the world files by 1 to 4 s, to see the opening at work.
import { mkdirSync } from 'node:fs'
import { BASE, open } from '../tools/browser.mjs'
const SIZES = ['1512x893', '1280x720', '390x844', '844x390'], argv = process.argv.slice(2), opt = {}; for (let i = argv.findIndex(a => a.startsWith('--')); i >= 0 && i < argv.length; i += 2) opt[argv[i].slice(2)] = argv[i + 1]
const names = (argv[0] ?? 'ride').split(','), sizes = argv[1] && !argv[1].startsWith('--') ? argv[1].split(',') : SIZES, out = 'shots/ui'; mkdirSync(out, { recursive: true })
const LL = 'll=17.4357,78.382439,126', wait = (p, ms) => p.waitForTimeout(ms), menu = async (p, tab) => { await p.keyboard.press('Escape'); await wait(p, 350); if (tab) { await p.click(`[data-tab="${tab}"]`); await wait(p, 250) } }
/** the card the game shows on arriving somewhere for the first time, with its own words */
const arrive = (p, id) => p.evaluate(async id => { const { PLACES } = await import('/src/game/places.ts'), q = PLACES.find(q => q.id === id); window.__hyd.ui.card({ kind: 'place', id, icon: '', title: q.name, te: q.te, body: q.fact, rupees: 0, bits: [], line: null, secs: 6 }) }, id)
const emit = (p, k, e) => p.evaluate(([k, e]) => { const c = window.__hyd.ctx, a = c.player; c.bus.emit(k, { x: a.x, y: a.y, z: a.z, ...e }) }, [k, e])
const pose = (p, o) => p.evaluate(o => Object.assign(window.__hyd.ctx.player, o), o), ride = async (p, s = 2.6) => { await p.evaluate(() => window.__hyd.drive({ throttle: 1 })); await wait(p, s * 1000) }
const SCENES = {
  hud: { run: async p => { await ride(p) } },
  motorbike: { run: async p => { await p.evaluate(() => window.__hyd.ctx.bus.emit('vehicle', { id: 'bullet' })); await pose(p, { vehicle: 'bullet', rpm: 3900, gear: 3 }); await ride(p) } },
  chat: { run: async p => { await ride(p, 1); await emit(p, 'chat', { text: 'ఎక్కడికి వెళ్ళాలి అన్నా?', roman: 'Ekkadiki vellali anna?', mean: 'Where do you want to go, brother?' }); await wait(p, 700) } },
  arrive: { run: async p => { await arrive(p, 'bridge'); await wait(p, 1100) } },
  route: { run: async p => { await p.evaluate(() => window.__hyd.ui?.goTo?.('cyber-towers')); await wait(p, 1200) } },
  bright: { q: 'hour=12.2&cloud=1&pitch=12&view=free', run: async p => { await emit(p, 'chat', { text: 'ఎక్కడికి వెళ్ళాలి అన్నా?', roman: 'Ekkadiki vellali anna?', mean: 'Where do you want to go, brother?' }); await arrive(p, 'inorbit'); await wait(p, 1100) } },
  night: { q: 'hour=20.5', run: async p => { await wait(p, 900) } },
  map: { run: async p => { await p.keyboard.press('KeyM'); await wait(p, 1500) } },
  place: { run: async p => { await p.keyboard.press('KeyM'); await wait(p, 900); await p.click('[data-place="shilparamam"]'); await wait(p, 1200) } },
  zoom: { run: async p => { await p.keyboard.press('KeyM'); await wait(p, 900); const s = p.viewportSize(); await p.mouse.move(s.width * .62, s.height * .4); for (let i = 0; i < 9; i++) { await p.mouse.wheel(0, -180); await wait(p, 40) } await wait(p, 900) } },
  search: { run: async p => { await p.keyboard.press('KeyM'); await wait(p, 900); await p.fill('#map-q', 'metro'); await wait(p, 400) } },
  pause: { run: p => menu(p) }, picture: { run: p => menu(p, 'picture') }, sound: { run: p => menu(p, 'sound') }, controls: { run: p => menu(p, 'controls') }, journal: { run: p => menu(p, 'journal') }, credits: { run: p => menu(p, 'credits') },
  photo: { run: async p => { await menu(p); await p.click('[data-do="photo"]'); await wait(p, 700) } },
  touch: { touch: true, run: async p => { await wait(p, 900) } },
  time: { q: 'hour=15.4', run: async p => { await p.keyboard.press('KeyT'); await wait(p, 2300) } },
  touchtime: { touch: true, q: 'hour=15.4', run: async p => { await p.tap('[aria-label="Next time of day"]'); await wait(p, 2300) } },
  touchhint: { touch: true, run: async p => { await ride(p, 1); await p.evaluate(() => { window.__hyd.drive(null); const P = window.__hyd.ui.prefs; P.known = { go: 1 } }); await p.tap('.zone', { position: { x: 60, y: 60 } }); await p.evaluate(() => window.__hyd.drive({ throttle: 1 })); await wait(p, 1200) } },
}
// A graphics job may hold its slot for 180 s: run the groups one after the other.
const GROUP = { ride: ['hud', 'motorbike', 'chat', 'arrive', 'route', 'bright', 'night', 'touch'], maps: ['map', 'place', 'zoom', 'search'], menus: ['pause', 'picture', 'sound', 'controls', 'journal', 'credits', 'photo'] }
const list = names.flatMap(n => GROUP[n] ?? [n])
let bad = 0
for (const size of sizes) {
  const [w, h] = size.split('x').map(Number), cover = list.includes('cover')
  const { b, p: p0, log } = await open({ w, h, dpr: w < 900 ? 2 : 1, vsync: true })
  const page = async touch => {
    let p = p0; if (touch) { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); p = await c.newPage(); p.on('pageerror', e => log.push('pageerror: ' + String(e).slice(0, 400))) }
    if (opt.slow && !p.slow) { p.slow = true; await p.route(/\/world\//, async r => { await new Promise(s => setTimeout(s, 900 + 3000 * Math.random())); await r.continue() }) } return p
  }
  const ready = async p => { await p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 45000 }); await wait(p, 800) }
  try {
    if (cover) {
      const p = await page(); await p.goto(BASE + '?q=2&auto=0', { waitUntil: 'commit' })
      for (const t of [300, 1300, 2600]) { await wait(p, t === 300 ? 300 : t - 300); await p.screenshot({ path: `${out}/${size}-cover-${t}.png` }).catch(() => {}) }
      await p.waitForFunction(() => document.querySelector('#cover')?.classList.contains('gone'), null, { timeout: 45000 }); await wait(p, 250); await p.screenshot({ path: `${out}/${size}-cover-go.png` }); await ready(p)
      console.log(size, 'cover', JSON.stringify(await p.evaluate(() => { const m = n => Math.round(performance.getEntriesByName(n)[0]?.startTime ?? -1); return { fcp: m('first-contentful-paint'), drawn: m('cover-drawn'), gone: m('cover-gone') } })))
    }
    for (const n of list) {
      const s = SCENES[n]; if (!s) continue
      try {
        const p = await page(s.touch); await p.goto(`${BASE}?${opt.extra ?? LL}&q=2&auto=0&cap=60&${s.q ?? ''}`, { waitUntil: 'domcontentloaded' }); await ready(p); const gone = await p.evaluate(() => { const l = window.__hyd?.systems.find(s => s.name === 'ui'); return !l ? 'the ui system is not registered (stale file list? touch src/core/registry.ts)' : !l.ok ? l.error : document.querySelector('.hud') ? '' : 'no .hud on the page' }); if (gone) throw new Error(gone); await s.run(p); await p.screenshot({ path: `${out}/${size}-${n}.png` })
        const over = await p.evaluate(() => [...document.querySelectorAll('#ui *, dialog[open] *')].filter(e => { const r = e.getBoundingClientRect(), v = getComputedStyle(e); return r.width && r.height && v.visibility !== 'hidden' && +v.opacity > .05 && !e.closest('[data-scroll], svg, .sr') && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.top < -1) }).slice(0, 6).map(e => e.tagName + '.' + e.className))
        console.log(size, n, over.length ? 'OUTSIDE THE SCREEN: ' + over.join(' | ') : 'ok', JSON.stringify(await p.evaluate(() => Object.fromEntries(Object.entries(window.__hyd.stats().parts).filter(([k]) => k.startsWith('ui.'))))))
      } catch (e) { bad++; console.log(size, n, 'FAILED', String(e).slice(0, 300)) }
    }
  } finally { await b.close() }
  const seen = [...new Set(log)].filter(l => !l.startsWith('log')); if (seen.length) console.log('--- page log\n' + seen.slice(0, 10).join('\n'))
}
process.exit(bad ? 1 : 0)
