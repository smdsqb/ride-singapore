// Builds the library in node and lists triangle counts: node --import ./tests/props-loader.mjs tests/props-lib.mjs
import { buildLibrary } from '../src/props/kit.ts'
import { SHAPES } from '../src/props/kinds/index.ts'
import { META } from '../src/props/meta.ts'
const t = performance.now(), l = buildLibrary(SHAPES), rows = Object.entries(l.kinds).map(([n, v]) => [n, ...v.map(q => (q.solid?.tris ?? 0) + (q.cut?.tris ?? 0)), ...l.bounds[n].map(x => +x.toFixed(2))])
console.log(rows.sort((a, b) => b[1] - a[1]).map(r => r.join(' ')).join('\n')); console.log('kinds', rows.length, 'verts MB', (l.data.byteLength / 1e6).toFixed(2), l.width, l.height, 'ms', Math.round(performance.now() - t)); const missing = Object.keys(META).filter(k => !SHAPES[k]); if (missing.length) console.log('META without shape:', missing.join(' '))
