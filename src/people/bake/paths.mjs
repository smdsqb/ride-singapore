#!/usr/bin/env node
// Lake walks that are not in the game's road graph: OpenStreetMap footways, paths, steps and tracks (ODbL) within 90 m of Durgam Cheruvu's shore, added to
// places.json as `paths` [half width, x, z, x, z, ...] in metres. Run after places.mjs: node src/people/bake/paths.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { toX, toZ } from '../../core/geo.ts'
const P = JSON.parse(readFileSync('src/people/places.json', 'utf8')), osm = JSON.parse(readFileSync('data/raw/osm_roads.json', 'utf8')), roads = JSON.parse(readFileSync('public/world/roads.json', 'utf8')), out = []
const foot = roads.edges.filter(e => e.cls === 'foot'), land = JSON.parse(readFileSync('data/raw/osm_land.json', 'utf8')), lake = land.elements.find(e => e.tags?.name === 'Durgam Cheruvu' && e.geometry).geometry.map(q => [toX(q.lon), toZ(q.lat)])
const HALF = { track: 1.3, path: 0.7, footway: 0.9, pedestrian: 1.5, steps: 0.8 } // guess: widths are not mapped
for (const e of osm.elements) {
  const h = e.tags?.highway; if (!HALF[h] || !e.geometry || e.tags.access === 'private' || e.tags.bridge || e.tags.footway === 'crossing') continue
  const g = e.geometry.filter(Boolean).map(q => [toX(q.lon), toZ(q.lat)]); let len = 0; for (let i = 1; i < g.length; i++) len += Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]); if (len < 12) continue
  const near = g.filter(p => lake.some(s => Math.hypot(s[0] - p[0], s[1] - p[1]) < 90)).length; if (near < g.length * 0.6) continue
  const m = g[g.length >> 1]; if (foot.some(f => f.pts.some(q => Math.hypot(q[0] - m[0], q[2] - m[1]) < 4))) continue
  out.push([HALF[h], ...g.flat().map(v => +v.toFixed(1))]); console.log(h, Math.round(len) + ' m', g.length)
}
P.paths = out; writeFileSync('src/people/places.json', JSON.stringify(P)); console.log(out.length, 'paths')
