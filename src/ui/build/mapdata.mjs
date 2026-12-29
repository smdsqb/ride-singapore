#!/usr/bin/env node
// Makes the drawing data of the interface from the OpenStreetMap extract. Run: node tools/heavy.mjs cpu -- node src/ui/build/mapdata.mjs
//   public/assets/ui/map.json        lake, parks, metro, stations, places, areas, Telugu street names
//   public/assets/ui/footprints.bin  building outlines for the full map (gzip)
//   index.html                       the opening drawing, between the cover-data markers
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const LAT0 = 17.438, LON0 = 78.383, MX = 106212, MZ = 110668, B = { x0: -2230, x1: 2230, z0: -2435, z1: 2435 }
const raw = f => JSON.parse(readFileSync(`data/raw/${f}.json`, 'utf8')).elements
const X = lon => (lon - LON0) * MX, Z = lat => -(lat - LAT0) * MZ, r1 = v => Math.round(v * 10) / 10
const line = e => (e.geometry ?? []).filter(Boolean).map(g => [X(g.lon), Z(g.lat)])
const near = (p, m = 0) => p[0] > B.x0 - m && p[0] < B.x1 + m && p[1] > B.z0 - m && p[1] < B.z1 + m
/** Douglas-Peucker */
const simplify = (p, tol) => {
  if (p.length < 3) return p
  const keep = new Uint8Array(p.length), st = [[0, p.length - 1]]; keep[0] = keep[p.length - 1] = 1
  while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; const [ax, az] = p[a], dx = p[b][0] - ax, dz = p[b][1] - az, L = Math.hypot(dx, dz); for (let i = a + 1; i < b; i++) { const d = L < 1e-6 ? Math.hypot(p[i][0] - ax, p[i][1] - az) : Math.abs((p[i][0] - ax) * dz - (p[i][1] - az) * dx) / L; if (d > m) { m = d; k = i } } if (m > tol) { keep[k] = 1; st.push([a, k], [k, b]) } }
  return p.filter((_, i) => keep[i])
}
/** cut a line to the play area plus a margin; returns the pieces */
const clip = (p, m) => { const out = []; let cur = []; for (const q of p) { if (near(q, m)) cur.push(q); else { if (cur.length > 1) out.push(cur); cur = [] } } if (cur.length > 1) out.push(cur); return out }
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1] } return s / 2 }
const centroid = p => { let s = 0, x = 0, z = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; s += c; x += (a[0] + b[0]) * c; z += (a[1] + b[1]) * c } return Math.abs(s) < 1e-6 ? p[0] : [x / 3 / s, z / 3 / s] }
/** outer rings of a way or multipolygon relation */
const rings = e => { if (e.type === 'way') return [line(e)]; const seg = (e.members ?? []).filter(m => m.role !== 'inner' && m.geometry).map(line), out = []; while (seg.length) { let c = seg.shift(), more = true; while (more) { more = false; for (let i = 0; i < seg.length; i++) { const s = seg[i], end = c.at(-1), eq = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5; if (eq(end, s[0])) { c = c.concat(s.slice(1)); seg.splice(i, 1); more = true; break } if (eq(end, s.at(-1))) { c = c.concat(s.reverse().slice(1)); seg.splice(i, 1); more = true; break } } } out.push(c) } return out }

const roads = raw('osm_roads'), land = raw('osm_land'), lines = raw('osm_lines'), nodes = raw('osm_nodes'), blds = raw('osm_buildings')
const byId = new Map([...land, ...lines, ...nodes, ...blds, ...roads].map(e => [e.type[0] + e.id, e]))
const flat = p => p.flatMap(q => [r1(q[0]), r1(q[1])])

// ---- places. Position is the centre of the OSM element; Telugu is name:te from OSM or the Wikidata label (CC0). `r` is how close counts as arrived.
// `b:` takes the middle of one or more buildings of public/world/buildings/all.json (the ground the game really draws). The last field: `lm`, the folders in src/landmarks that this name stands for,
// so that they do not add a second one (src/ui/places.ts); `minor`, shown on the map only from closer up.
const P = [
  ['cable-bridge', 'Durgam Cheruvu cable bridge', 'దుర్గం చెరువు తీగల వంతెన', 'w761604461', 190, 'bridge', 'Q97738380'],
  ['durgam-cheruvu', 'Durgam Cheruvu', 'దుర్గం చెరువు', 'w28131043', 0, 'lake', 'osm', { lm: ['durgam-lake'] }],
  ['inorbit', 'Inorbit Mall', 'ఇనార్బిట్ మాల్', 'w68871414', 130, 'mall', 'osm'],
  ['knowledge-city', 'Sattva Knowledge City', '', 'w551147907', 190, 'office', '', { lm: ['knowledge-city-west'] }],
  ['t-hub', 'T-Hub', '', 'w1410023093', 90, 'office', ''],
  ['t-works', 'T-Works', '', 'w1410024118', 90, 'office', ''],
  ['itc-kohenur', 'ITC Kohenur', '', 'b:w499025233', 90, 'hotel', ''],
  ['ikea', 'IKEA', '', 'w122796947', 140, 'mall', ''],
  ['mindspace', 'Mindspace', 'రహేజా మైండ్‌స్పేస్', 'n655159152', 110, 'office', 'Q7283367', { lm: ['mindspace-south'] }],
  ['westin', 'The Westin', '', 'w89897992', 80, 'hotel', ''],
  ['cyber-towers', 'Cyber Towers', 'సైబర్ టవర్స్', 'n655158856', 110, 'office', 'osm'],
  ['cyber-gateway', 'Cyber Gateway', 'సైబర్ గేట్‌వే', 'w31522039', 120, 'office', 'osm'],
  ['deccan-park', 'TCS Deccan Park', 'టి.సి.ఎస్ డెక్కన్ పార్క్', 'w31658080', 140, 'office', 'osm'],
  ['shilparamam', 'Shilparamam', 'శిల్పారామం', 'w29251806', 140, 'culture', 'Q7496780'],
  ['shilpakala-vedika', 'Shilpakala Vedika', 'శిల్పకళా వేదిక', 'w108237849', 80, 'culture', 'Q7496771'],
  ['trident', 'Trident', 'ట్రైడెంట్ హోటల్', 'w416945180', 80, 'hotel', 'osm'],
  ['lemon-tree', 'Lemon Tree Premier', '', 'w1152313450', 70, 'hotel', ''],
  ['bhuja', 'My Home Bhooja', '', 'name:My Home Bhuja', 150, 'homes', '', { lm: ['bhooja'] }],
  ['skyview', 'The Skyview', '', 'b:w793742591,w793742592', 130, 'office', ''],
  ['biodiversity-park', 'Biodiversity Park', 'జీవ వైవిద్య ఉద్యానవనం', 'w543750079', 160, 'park', 'Q24906616'],
  ['art-gallery', 'State Gallery of Art', '', 'name:State Art Gallery', 100, 'culture', ''],
  ['sarat-city', 'Sarat City Capital Mall', 'శరత్ సిటీ కాపిటల్ మాల్', 'w574673965', 140, 'mall', 'osm'],
  ['sitaramanjaneya', 'Sri Sita Ramanjaneya Temple', 'శ్రీ సీతా రామాంజనేయ దేవస్థానం', 'w112652210', 70, 'temple', 'osm'],
  ['timmidkunta', 'Timmidkunta Lake', '', 'w90770155', 120, 'lake', ''],
  ['commissionerate', 'Cyberabad Police Commissionerate', '', 'n2170579980', 100, 'office', ''],
  ['metro-raidurg', 'Raidurg metro', 'రాయదుర్గం మెట్రో', 'n2422173105', 70, 'metro', 'Q58814837', { lm: ['metro-stations'] }],
  ['metro-hitec', 'HITEC City metro', 'హైటెక్ సిటీ మెట్రో', 'metro:HITEC City', 70, 'metro', 'Q56701859'],
  ['metro-durgam', 'Durgam Cheruvu metro', 'దుర్గం చెరువు మెట్రో', 'n6451675812', 70, 'metro', 'Q83554384'],
  ['metro-madhapur', 'Madhapur metro', 'మాదాపూర్ మెట్రో', 'metro:Madhapur', 70, 'metro', 'Q83637027'],
  // offices, homes and hotels along the ride that are modelled one by one. No Telugu name: neither OSM nor Wikidata has one.
  ['tech-park', 'International Tech Park', '', 'b:w1496345307', 90, 'office', ''],
  ['nexity', 'RMZ Nexity', '', 'b:w1273264872,g-17_763,w1273264873', 110, 'office', ''],
  ['palladium', 'Gowra Palladium', '', 'b:w1586368262', 60, 'office', '', { lm: ['nexity'], minor: 1 }],
  ['spire', 'RMZ Spire', '', 'b:w1273264874', 70, 'office', '', { lm: ['spire-abhra'] }],
  ['abhra', 'My Home Abhra', '', 'b:w558351783', 70, 'homes', '', { lm: ['spire-abhra'], minor: 1 }],
  ['ilabs', 'iLabs Centre', '', 'b:w51327327', 80, 'office', ''],
  ['ilabs-oval', 'iLabs Oval Office', '', 'b:w292730757', 45, 'office', '', { lm: ['ilabs'], minor: 1 }],
  ['vega', 'Vega Block', '', 'b:w68875336', 65, 'office', '', { minor: 1 }],
  ['sumukhi-orbit', 'Sumukhi Orbit', '', 'b:w356201447', 50, 'homes', '', { lm: ['vega'], minor: 1 }],
  ['solitaire', 'DivyaSree Solitaire', '', 'b:w292769248', 50, 'office', '', { lm: ['flyover-offices'], minor: 1 }],
  ['cyient', 'Cyient', '', 'b:w68907571,w356200229', 80, 'office', '', { lm: ['flyover-offices'] }],
  ['galaxy', 'Galaxy', '', 'b:w852979203', 90, 'office', ''],
  ['orbit', 'Orbit', '', 'b:w940530591', 70, 'office', ''],
  ['twitza', 'My Home Twitza', '', 'b:w940530592', 55, 'office', '', { lm: ['orbit'], minor: 1 }],
  ['niloufer', 'Cafe Niloufer', '', 'n13906515288', 30, 'food', '', { lm: ['orbit'], minor: 1 }],
  ['dallas', 'Dallas Centre', '', 'b:w1122214740', 50, 'office', '', { lm: ['t-hub'], minor: 1 }],
  ['knowledge-park', 'Sattva Knowledge Park', '', 'b:w1133269186,w1133460475', 110, 'office', ''],
  ['commerzone', 'Commerzone Raidurg', '', 'b:w1133460476', 110, 'office', ''],
  ['trinity', 'DivyaSree Trinity', '', 'w1120726023', 150, 'office', '', { lm: ['raidurg-north'] }],
  ['cyber-pearl', 'Cyber Pearl', '', 'b:w89914112,w89914725', 80, 'office', '', { lm: ['raidurg-north'], minor: 1 }],
  ['deloitte', 'Deloitte, Shilpa Layout', '', 'b:w122795103,w416916164', 140, 'office', ''],
]
let drawn = null; const building = id => (drawn ??= new Map(JSON.parse(readFileSync('public/world/buildings/all.json', 'utf8')).map(b => [b.id, b]))).get(id)
const where = ref => {
  if (ref.startsWith('b:')) { const c = ref.slice(2).split(',').map(id => building(id)).filter(Boolean).map(b => centroid(b.p)); return c.length ? [c.reduce((s, p) => s + p[0], 0) / c.length, c.reduce((s, p) => s + p[1], 0) / c.length] : null }
  if (ref.startsWith('metro:')) { const n = nodes.find(e => e.tags?.name === ref.slice(6) && (e.tags.railway === 'station' || e.tags.public_transport === 'station')) ?? nodes.find(e => e.tags?.name === ref.slice(6) && e.tags.railway); return n && [X(n.lon), Z(n.lat)] }
  const e = ref.startsWith('name:') ? [...blds, ...land, ...lines].find(e => e.tags?.name === ref.slice(5)) : byId.get(ref); if (!e) return null
  return e.type === 'node' ? [X(e.lon), Z(e.lat)] : centroid(rings(e)[0])
}
const places = []; for (const [id, name, te, ref, r, kind, teSrc, more] of P) { const c = where(ref); if (!c) { console.warn('no position for', id, ref); continue } if (!near(c)) { console.warn('outside the play area', id, c.map(Math.round)); continue } places.push({ id, name, ...(te && { te }), x: Math.round(c[0]), z: Math.round(c[1]), r, kind, src: ref, ...(teSrc && { teSrc }), ...more }) }

// ---- areas: the name under the street name. Anchor points come from named OSM areas, streets or Wikidata coordinates; the border between two is halfway. guess: real localities have no drawn border.
const mid = (list, f) => { const a = list.filter(f).map(e => { const p = line(e); return p[p.length >> 1] ?? [X(e.lon), Z(e.lat)] }); const s = k => a.map(p => p[k]).sort((x, y) => x - y)[a.length >> 1]; return a.length ? [s(0), s(1)] : null }
const ll = (la, lo) => [X(lo), Z(la)]
const areas = [
  ['HITEC City', 'హైటెక్ సిటీ', ll(17.4478, 78.3780), 0], ['HITEC City', 'హైటెక్ సిటీ', ll(17.4500, 78.3815), 0, 1], ['Mindspace', 'మైండ్‌స్పేస్', where('w292816639'), 150], ['Madhapur', 'మాదాపూర్', ll(17.440556, 78.391111), 250],
  ['Knowledge City', '', where('w551147907'), 150], ['Raidurg', 'రాయదుర్గం', ll(17.422778, 78.381944), 250], ['Jubilee Hills', 'జూబ్లీ హిల్స్', ll(17.4285, 78.4020), 200], ['Kondapur', 'కొండాపూర్', ll(17.4585, 78.3655), 150],
  ['Kothaguda', '', mid(roads, e => e.tags?.name === 'Kothaguda Village Road'), 0], ['Gachibowli', 'గచ్చిబౌలి', ll(17.4400, 78.3640), 150], ['Khajaguda', 'ఖాజాగూడ', ll(17.4185, 78.3690), 0], ['Kavuri Hills', '', mid(roads, e => e.tags?.name === 'kavuri hills road'), 0],
  ['Ayyappa Society', '', mid([...land, ...nodes], e => e.tags?.name === 'Ayyappa Society Park'), 100], ['Borabanda', 'బోరబండ', ll(17.4555, 78.4010), 0], ['Telecom Nagar', '', where('w122805508'), 0],
].filter(a => a[2]).map(([name, te, c, pull, hide]) => ({ name, ...(te && { te }), x: Math.round(c[0]), z: Math.round(c[1]), pull, ...(hide && { hide: 1 }) }))

const water = land.filter(e => e.tags?.natural === 'water').flatMap(rings).filter(p => p.length > 3 && Math.abs(area(p)) > 900 && p.some(q => near(q, 300))).map(p => flat(simplify(p, 1.5)))
const parks = land.filter(e => ['park', 'garden', 'nature_reserve', 'golf_course'].includes(e.tags?.leisure) || ['wood', 'scrub', 'grassland'].includes(e.tags?.natural) || ['grass', 'forest', 'meadow'].includes(e.tags?.landuse)).flatMap(rings).filter(p => p.length > 3 && Math.abs(area(p)) > 1500 && p.some(q => near(q))).map(p => flat(simplify(p, 2.5)))
const metro = roads.filter(e => e.tags?.railway === 'subway').map(line).filter(p => p.length > 1).flatMap(p => clip(p, 400)).map(p => flat(simplify(p, 0.8)))
const streets = {}; for (const e of roads) { const t = e.tags ?? {}; if (t.highway && t.name && t['name:te']) streets[t.name] = t['name:te'] }
// The baked road graph calls the bridge by its full name and writes a dash where OSM has a hyphen.
streets['Durgam Cheruvu Cable Bridge'] = places.find(p => p.id === 'cable-bridge').te; if (streets['Cyber Towers - Madhapur Main Road']) streets['Cyber Towers–Madhapur Main Road'] = streets['Cyber Towers - Madhapur Main Road']
writeFileSync('public/assets/ui/map.json', JSON.stringify({ places, areas, water, parks, metro, streets }))

// ---- building outlines: u16 count of polygons, then for each u8 n and n pairs of i16 (1/8 m)
const poly = blds.flatMap(rings).filter(p => p.length > 3 && near(p[0]) && Math.abs(area(p)) > 45).map(p => simplify(p.slice(0, -1), 0.8)).filter(p => p.length > 2 && p.length < 256)
const buf = Buffer.alloc(2 + poly.reduce((s, p) => s + 1 + p.length * 4, 0)); let o = buf.writeUInt16LE(poly.length, 0); for (const p of poly) { o = buf.writeUInt8(p.length, o); for (const q of p) { o = buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(q[0] * 8))), o); o = buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(q[1] * 8))), o) } }
const gz = gzipSync(buf, { level: 9 }); writeFileSync('public/assets/ui/footprints.bin', gz)

// ---- the opening drawing: every polyline as characters. First char is the kind, then the start (2 chars an axis), then steps of 5 m, one char an axis.
const K = ['lake', 'bridge', 'major', 'middle', 'minor', 'metro'], CU = 5, A = "()*+,-./0123456789:;=?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~", HALF = A.length >> 1
const start = where('w761604461') // the middle of the bridge: the drawing grows from here
const enc = (kind, p) => {
  let q = p.map(v => [Math.round(v[0] / CU), Math.round(v[1] / CU)]); if (kind !== 0 && Math.hypot(p[0][0] - start[0], p[0][1] - start[1]) > Math.hypot(p.at(-1)[0] - start[0], p.at(-1)[1] - start[1])) q.reverse()
  const two = v => { const n = v + 3000; return A[Math.floor(n / A.length)] + A[n % A.length] }; let s = K[kind][0] === 'm' ? 'MmnT'[kind - 2] : 'LB'[kind]; s += two(q[0][0]) + two(q[0][1]); let [x, z] = q[0]
  for (const [a, b] of q.slice(1)) { let dx = a - x, dz = b - z; if (!dx && !dz) continue; const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / (HALF - 1)); for (let i = 1; i <= n; i++) { const tx = x + Math.round(dx * i / n), tz = z + Math.round(dz * i / n), px = x + Math.round(dx * (i - 1) / n), pz = z + Math.round(dz * (i - 1) / n); s += A[tx - px + HALF] + A[tz - pz + HALF] } x = a; z = b }
  return s
}
const kindOf = t => t.name === 'Durgam Cheruvu Bridge' ? 1 : /^(motorway|trunk|primary)$/.test(t.highway) ? 2 : /^(secondary|tertiary|motorway_link|primary_link|secondary_link)$/.test(t.highway) ? 3 : /^(residential|unclassified|living_street|tertiary_link)$/.test(t.highway) ? 4 : -1
// ways that continue each other become one line, so that the drawing runs along a road
const join = list => { const ends = new Map(), key = p => p[0].toFixed(1) + p[1].toFixed(1), use = new Set(list); for (const l of list) for (const k of [key(l[0]), key(l.at(-1))]) ends.set(k, [...(ends.get(k) ?? []), l]); const out = []; for (const l of list) { if (!use.has(l)) continue; use.delete(l); let c = l; for (let side = 0; side < 2; side++) { for (;;) { const e = c.at(-1), cand = (ends.get(key(e)) ?? []).filter(m => use.has(m)), n = cand.find(m => { const d = key(m[0]) === key(e) ? m : [...m].reverse(), a = Math.atan2(e[1] - c.at(-2)[1], e[0] - c.at(-2)[0]), b = Math.atan2(d[1][1] - e[1], d[1][0] - e[0]); return Math.cos(a - b) > 0.8 }); if (!n) break; use.delete(n); c = c.concat((key(n[0]) === key(e) ? n : [...n].reverse()).slice(1)) } c = [...c].reverse() } out.push(c) } return out }
const len = p => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0), draw = []
const lake = rings(byId.get('w28131043'))[0]; draw.push(enc(0, simplify(lake, 7)))
for (const k of [1, 2, 3, 4]) for (const p of join(roads.filter(e => e.tags?.highway && kindOf(e.tags) === k).flatMap(e => clip(line(e), 500)))) if (len(p) > [0, 0, 40, 60, 75][k]) draw.push(enc(k, simplify(p, [0, 3, 6, 6, 9][k])))
for (const p of join(roads.filter(e => e.tags?.railway === 'subway').flatMap(e => clip(line(e), 500)))) if (len(p) > 300) draw.push(enc(5, simplify(p, 5)))
const data = draw.join(' '), html = readFileSync('index.html', 'utf8'), cut = /(<script type="text\/plain" id="cover-data">)[^]*?(<\/script>)/
if (cut.test(html)) writeFileSync('index.html', html.replace(cut, (_, a, b) => a + data + b)); else console.warn('index.html has no cover-data block yet')

const kb = f => (readFileSync(f).length / 1024).toFixed(0) + ' KB'
console.log({ places: places.length, areas: areas.length, water: water.length, parks: parks.length, metro: metro.length, streets, buildings: poly.length, footprints: kb('public/assets/ui/footprints.bin'), map: kb('public/assets/ui/map.json'), cover: (data.length / 1024).toFixed(1) + ' KB, ' + draw.length + ' lines, gz ' + (gzipSync(data).length / 1024).toFixed(1) })
