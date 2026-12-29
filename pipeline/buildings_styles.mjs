// Writes src/build/styles.json, the JSON twin of src/build/styles.ts. `--check` only compares.
import { readFileSync, writeFileSync } from 'node:fs'
import { STYLES } from '../src/build/styles.ts'
const hex = /^#[0-9a-f]{6}$/
for (const [k, s] of Object.entries(STYLES)) {
  if (s.id !== k) throw new Error(`${k}: id is ${s.id}`)
  for (const p of s.palettes) for (const c of Object.values(p)) if (!hex.test(c)) throw new Error(`${k}: bad colour ${c}`)
}
const out = new URL('../src/build/styles.json', import.meta.url), text = JSON.stringify(STYLES, null, 1) + '\n'
if (process.argv.includes('--check')) { if (readFileSync(out, 'utf8') !== text) { console.error('styles.json is out of date: run node pipeline/buildings_styles.mjs'); process.exit(1) } }
else writeFileSync(out, text)
console.log(Object.keys(STYLES).length, 'styles')
