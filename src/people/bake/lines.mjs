#!/usr/bin/env node
// docs/research/street/chatter.md -> src/people/lines.json. Run: node src/people/bake/lines.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const out = []; for (const l of readFileSync(new URL('../../../docs/research/street/chatter.md', import.meta.url), 'utf8').split('\n')) { const m = l.match(/^\|\s*([TDE]\d\d)\s*\|(.+)\|\s*$/); if (!m) continue; const [who, when, text, roman, mean] = m[2].split('|').map(s => s.trim()); out.push([m[1], who, when, text, m[1][0] === 'E' ? '' : roman, mean]) }
writeFileSync(new URL('../lines.json', import.meta.url), JSON.stringify(out)); const c = {}; for (const l of out) c[l[2]] = (c[l[2]] ?? 0) + 1; console.log(out.length, c)
