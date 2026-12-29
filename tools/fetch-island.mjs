// Island-wide OSM extracts, one quadrant a time so that Overpass can answer within its timeout. Merges into data/raw/island/osm_<layer>.json.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
const raw = 'data/raw/island'
const Q = [[1.32, 103.57, 1.51, 103.85], [1.32, 103.85, 1.51, 104.13], [1.13, 103.57, 1.32, 103.85], [1.13, 103.85, 1.32, 104.13]]
const BB = 'BB'   // template token, replaced per quadrant
const L = {
  roads: `(way["highway"](${BB});way["railway"](${BB});way["bridge"](${BB});way["man_made"](${BB}););out body geom;`,
  buildings: `(way["building"](${BB});relation["building"](${BB});way["building:part"](${BB}););out body geom;`,
  land: `(way["natural"](${BB});relation["natural"](${BB});way["landuse"](${BB});relation["landuse"](${BB});way["leisure"](${BB});relation["leisure"](${BB});way["waterway"](${BB}););out body geom;`,
  lines: `(way["barrier"](${BB});way["power"](${BB});way["amenity"](${BB});relation["amenity"](${BB});way["tourism"](${BB}););out body geom;`,
  nodes: `(node(${BB})[amenity];node(${BB})[shop];node(${BB})[highway];node(${BB})[natural];node(${BB})[barrier];node(${BB})[power];node(${BB})[tourism];node(${BB})[office];node(${BB})[public_transport];node(${BB})[railway];node(${BB})[man_made];);out body;`,
  routes: `(relation["route"~"subway|light_rail|bus|bicycle"](${BB});relation["restriction"](${BB}););out body;`,
}
const MIRRORS = ['https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']
const layers = process.argv.slice(2)
await mkdir(raw, { recursive: true })
const fetchQ = async (layer, bb) => {
  const q = L[layer].replaceAll('BB', bb)
  for (let t = 0; t < 6; t++) {
    const url = MIRRORS[t % MIRRORS.length]
    try {
      const s = execFileSync('curl', ['-sS', '--max-time', '600', '-G', url, '--data-urlencode', 'data=[out:json][timeout:300];' + q], { maxBuffer: 1 << 30 }).toString()
      if (s.trimStart().startsWith('{') && s.includes('"elements"')) { const n = JSON.parse(s).elements.length; if (n || layer === 'routes') return s; console.log(layer, 'empty', n) }
      console.log(layer, 'retry', s.slice(0, 60).replaceAll('\n', ' '))
    } catch (e) { console.log(layer, 'curl err', e.status ?? '') }
    await new Promise(r => setTimeout(r, 2000 * (t + 1)))
  }
  return null
}
for (const k of layers.length ? layers : Object.keys(L)) {
  const seen = new Set(), out = []
  for (let qi = 0; qi < Q.length; qi++) {
    const s = await fetchQ(k, Q[qi].join(','))
    if (!s) { console.log(k, 'QUADRANT', qi, 'FAILED'); continue }
    for (const e of JSON.parse(s).elements) { const key = e.type + e.id; if (!seen.has(key)) { seen.add(key); out.push(e) } }
    console.log(k, 'q' + qi, out.length, 'cumulative')
    await new Promise(r => setTimeout(r, 1500))
  }
  if (out.length) { await writeFile(`${raw}/osm_${k}.json`, JSON.stringify({ elements: out })); console.log(k, 'DONE', out.length, 'elements') }
}
console.log('island osm complete')
