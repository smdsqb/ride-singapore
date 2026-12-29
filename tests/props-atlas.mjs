// Draws the picture atlas in a blank page and saves it: node tools/heavy.mjs gpu -- node tests/props-atlas.mjs [out.png] [x y w h scale]
import { writeFileSync } from 'node:fs'
import { open, BASE } from '../tools/browser.mjs'
const [out = 'shots/props/atlas.png', ...crop] = process.argv.slice(2), n = crop.map(Number)
const { b, p, log } = await open({ w: 800, h: 600 })
try {
  await p.route('**/blank.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' })); await p.goto(BASE + 'blank.html')
  const d = await p.evaluate(async ({ n }) => {
    const a = await import('/src/props/art.ts'), l = await import('/src/props/atlas-layout.ts'); const t0 = performance.now(); await a.loadFonts(q => '/' + q); const t1 = performance.now()
    const c = document.createElement('canvas'); c.width = l.ATLAS.w; c.height = l.ATLAS.h; const g = await a.drawAtlas(c)
    let names = []; try { const r = await fetch('/world/scatter/props_names.json'); names = (await r.json()).names } catch {} ; if (!names.length) names = [['హైటెక్ సిటీ మెయిన్ రోడ్', 'HITEC City Main Road'], ['దుర్గం చెరువు రోడ్', 'Durgam Cheruvu Road', 'GHMC · SERILINGAMPALLY']]
    a.drawNames(g, names); g.getImageData(0, 0, 1, 1); const t2 = performance.now(); const [x, y, w, h, s] = n.length ? n : [0, 0, l.ATLAS.w, l.ATLAS.h, 0.5]; const o = document.createElement('canvas'); o.width = w * s; o.height = h * s; const q = o.getContext('2d'); q.fillStyle = '#446'; q.fillRect(0, 0, o.width, o.height); q.imageSmoothingQuality = 'high'; q.drawImage(c, x, y, w, h, 0, 0, o.width, o.height)
    return { url: o.toDataURL('image/png'), fonts: t1 - t0, draw: t2 - t1 }
  }, { n })
  writeFileSync(out, Buffer.from(d.url.split(',')[1], 'base64')); console.log(out, 'fonts ms', d.fonts.toFixed(0), 'draw ms', d.draw.toFixed(0))
} finally { await b.close() } if (log.length) console.log(log.join('\n'))
