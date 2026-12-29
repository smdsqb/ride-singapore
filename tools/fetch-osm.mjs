// Fetches the OSM layers for the play area, one file per layer, with retry across mirrors.
// Usage: node tools/fetch-osm.mjs [layer ...]   (default: every layer that is missing)
import { writeFile, stat, mkdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import sgRegion from '../src/districts/singapore.json' with { type: 'json' }
import islandRegion from '../src/districts/island.json' with { type: 'json' }
const which = process.argv.includes('--island') ? 'island' : 'singapore'
const region2 = which === 'island' ? islandRegion : sgRegion
const singapore = which === 'singapore'
const raw = singapore ? 'data/raw/singapore' : 'data/raw/island'
const BB = region2.fetch.join(',')
const MIRRORS = ['https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter']
const L = {
  roads: `(way["highway"](${BB});way["railway"](${BB});way["bridge"](${BB});way["man_made"](${BB}););out body geom;`,
  buildings: `(way["building"](${BB});relation["building"](${BB});way["building:part"](${BB}););out body geom;`,
  land: `(way["natural"](${BB});relation["natural"](${BB});way["landuse"](${BB});relation["landuse"](${BB});way["leisure"](${BB});relation["leisure"](${BB});way["waterway"](${BB}););out body geom;`,
  lines: `(way["barrier"](${BB});way["power"](${BB});way["amenity"](${BB});relation["amenity"](${BB});way["tourism"](${BB}););out body geom;`,
  nodes: `(node(${BB})[amenity];node(${BB})[shop];node(${BB})[highway];node(${BB})[natural];node(${BB})[barrier];node(${BB})[power];node(${BB})[tourism];node(${BB})[office];node(${BB})[public_transport];node(${BB})[railway];node(${BB})[man_made];);out body;`,
  routes: `(relation["route"~"subway|light_rail|bus|bicycle"](${BB});relation["restriction"](${BB}););out body;`,
}
await mkdir(raw, { recursive: true })
const want = process.argv.slice(2).filter(k => !k.startsWith('--'))
const has = async f => (await stat(f).catch(() => null))?.size > 2000
const layers = []
for (const k of want.length ? want : Object.keys(L)) if (want.length || !(await has(`${raw}/osm_${k}.json`))) layers.push(k)
await Promise.all(layers.map(async (k, i) => {
  for (let t = 0; t < 8; t++) {
    const url = MIRRORS[(i + t) % MIRRORS.length], t0 = Date.now()
    try {
      let s = ''
      try { s = execFileSync('curl', ['-sS', '--max-time', '600', '-G', url, '--data-urlencode', 'data=' + '[out:json][timeout:300];' + L[k]], { maxBuffer: 1 << 30 }).toString() } catch (e) { console.log(k, 'curl err', e.status ?? '') }
      if (s.trimStart().startsWith('{')) { const n = JSON.parse(s).elements.length; if (n) { await writeFile(`${raw}/osm_${k}.json`, s); console.log(k, n, 'elements', (s.length / 1e6).toFixed(1) + 'MB', new URL(url).host, Date.now() - t0 + 'ms'); return } }
      console.log(k, 'retry', s.slice(0, 80), new URL(url).host)
    } catch (e) { console.log(k, 'retry', e.name, new URL(url).host) }
    await new Promise(r => setTimeout(r, 1500 * (t + 1)))
  }
  console.log(k, 'FAILED'); process.exitCode = 1
}))
