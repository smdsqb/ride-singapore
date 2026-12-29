// Checks src/build/shopnames.ts: every trade has names, no duplicates, the Telugu is well formed and says the same as the English.
// node pipeline/buildings_names.mjs [--read]   (--read prints every name with its Telugu spelled out in Latin letters)
import { SHOP_NAMES, namesOf, shopName } from '../src/build/shopnames.ts'
import { readFileSync } from 'node:fs'
const trades = [...readFileSync(new URL('../src/build/styles.ts', import.meta.url), 'utf8').match(/export type Trade =([\s\S]*?)\n\n/)[1].matchAll(/'([a-z]+)'/g)].map(m => m[1])
const C = { క: 'k', ఖ: 'kh', గ: 'g', ఘ: 'gh', ఙ: 'n', చ: 'ch', ఛ: 'ch', జ: 'j', ఝ: 'jh', ఞ: 'n', ట: 't', ఠ: 'th', డ: 'd', ఢ: 'dh', ణ: 'n', త: 't', థ: 'th', ద: 'd', ధ: 'dh', న: 'n', ప: 'p', ఫ: 'f', బ: 'b', భ: 'bh', మ: 'm', య: 'y', ర: 'r', ఱ: 'r', ల: 'l', ళ: 'l', వ: 'v', శ: 'sh', ష: 'sh', స: 's', హ: 'h' }
const V = { అ: 'a', ఆ: 'aa', ఇ: 'i', ఈ: 'ee', ఉ: 'u', ఊ: 'oo', ఋ: 'ru', ఎ: 'e', ఏ: 'e', ఐ: 'ai', ఒ: 'o', ఓ: 'o', ఔ: 'au' }, S = { 'ా': 'aa', 'ి': 'i', 'ీ': 'ee', 'ు': 'u', 'ూ': 'oo', 'ృ': 'ru', 'ె': 'e', 'ే': 'e', 'ై': 'ai', 'ొ': 'o', 'ో': 'o', 'ౌ': 'au' }
const latin = t => { let o = ''; for (let i = 0; i < t.length; i++) { const c = t[i], n = t[i + 1]; o += c in C ? C[c] + (n === '్' || n in S ? '' : 'a') : V[c] ?? S[c] ?? (c === 'ం' ? 'm' : c === 'ః' ? 'h' : c === '్' || c === '\u200c' ? '' : c) } return o }
// consonant skeleton with sounds that the two spellings write differently folded together
const bones = s => s.toLowerCase().replace(/ph/g, 'f').replace(/tion/g, 'shn').replace(/ck|q/g, 'k').replace(/x/g, 'ks').replace(/ce|ci/g, 's').replace(/c(?!h)/g, 'k').replace(/z/g, 'j').replace(/w/g, 'v').replace(/sh/g, 's').replace(/([bcdgjkt])h/g, '$1').replace(/m(?=[^aeiou])/g, 'n').replace(/[^a-z]|[aeiouhy]/g, '').replace(/(.)\1+/g, '$1')
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q } return p[b.length] }
const bad = [], far = []
for (const t of trades) if (!SHOP_NAMES.some(n => n.trade === t)) bad.push(`no names for ${t}`)
const seen = new Set()
for (const n of SHOP_NAMES) {
  if (seen.has(n.en)) bad.push(`twice: ${n.en}`); seen.add(n.en)
  if (n.en.length > 40) bad.push(`too long for a board: ${n.en}`)
  if (!/^[A-Za-z0-9&'. ]+$/.test(n.en)) bad.push(`odd character: ${n.en}`)
  if (n.te !== n.te.normalize('NFC')) bad.push(`not NFC: ${n.te}`)
  for (const w of n.te.split(' ')) {
    if (!w || w === '&' || /^\d+$/.test(w)) continue
    if (/[^\u0c00-\u0c7f\u200c]/.test(w)) bad.push(`foreign character in ${n.te}`)
    if (/^[\u0c3e-\u0c4d\u0c02\u0c03\u200c]/.test(w) || /[\u0c3e-\u0c4c][\u0c3e-\u0c4d]/.test(w) || /్[\u0c3e-\u0c4d]/.test(w) || /[\u0c05-\u0c14][\u0c3e-\u0c4d]/.test(w) || /\u200c$/.test(w)) bad.push(`malformed Telugu: ${w}`)
  }
  if (n.te) { const a = bones(n.en), b = bones(latin(n.te)), d = lev(a, b) / Math.max(a.length, b.length); if (d > .34) far.push([d, n]) }
}
if (shopName('tea', 5) !== shopName('tea', 5) || !namesOf('tea').length) bad.push('picker is not stable')
const te = SHOP_NAMES.filter(n => n.te).length
console.log(`${SHOP_NAMES.length} names, ${te} with Telugu (${Math.round(te / SHOP_NAMES.length * 100)} %), ${trades.length} trades, fewest ${Math.min(...trades.map(t => SHOP_NAMES.filter(n => n.trade === t).length))} in a trade`)
if (process.argv.includes('--read')) for (const n of SHOP_NAMES) console.log(`${n.trade.padEnd(11)} ${n.en.padEnd(38)} ${latin(n.te)}   ${n.te}`)
else { console.log(`Telugu that reads differently from the English (translations, or mistakes: look at them): ${far.length}`); for (const [d, n] of far.sort((a, b) => b[0] - a[0])) console.log(`  ${d.toFixed(2)} ${n.en} = ${n.te} (${latin(n.te)})`) }
console.log(bad.length ? 'FAULTS\n' + bad.join('\n') : 'no faults'); process.exit(bad.length ? 1 : 0)
