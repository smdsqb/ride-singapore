#!/usr/bin/env node
// node tools/heavy.mjs gpu -- node tools/assets-tex/view.mjs "set=solid" out.png     loads the arrays in Chromium and takes a picture
import { open, BASE } from '../browser.mjs'
const [query = 'set=solid', out = 'data/raw/tex/_sheets/view.png'] = process.argv.slice(2), { b, p, log } = await open({ w: 1700, h: 1100 })
try { await p.goto(BASE + 'tools/assets-tex/view.html?' + query, { timeout: 20000 }); await p.waitForFunction(() => document.documentElement.dataset.done, null, { timeout: 40000 }); console.log(query, JSON.stringify(await p.evaluate(() => { const v = { ...window.__view }; return v }))); await p.locator('canvas').screenshot({ path: out }) } catch (e) { console.log('FAILED', String(e).slice(0, 500)) } finally { await b.close() }
console.log([...new Set(log)].slice(0, 8).join('\n'))
