// The petrol stations OpenStreetMap knows in the ride's area (amenity=fuel, 25 December 2026), in world metres. Plain numbers, no three.js: model, walls, lamps, marks and test read them.
// Company names stand where the map has them, in plain lettering; colours of the bands by eye, no logos.
// Heights, island and pump numbers, offices, boards: guess, by the usual Indian forecourt, except where `src` names a source.
export type P = readonly [number, number]
export type Brand = 'HP' | 'IOC' | 'BP'
export interface Office { /** middle, along the front and towards the road */ u: number; v: number; w: number; d: number }
export interface Station {
  id: string; brand: Brand; /** middle of the canopy */ x: number; z: number; /** compass direction the front looks to: the road */ f: number
  /** canopy along the front and across it, metres */ L: number; W: number; /** top of the canopy in world metres, where something is known */ top?: number
  /** rows of islands, islands in a row */ rows: 1 | 2; segs?: 1 | 2; /** length of one island, and how far the islands are moved along the canopy's long side (+ towards the road if that side runs to it) */ isl?: number; shift?: number; /** pumps on one island */ pumps?: number
  office?: Office; /** price board and air post, world metres */ board?: P; air?: P
  /** the forecourt is the raised island inside the mapped lane loop (0.2 m, kerb in the ground mesh): its middle */ median?: P
  /** how far the concrete goes from the middle of the canopy: along the front to both sides, towards the road, to the back */ slab?: readonly [number, number, number]
  src: string
}
/** Stations that stand near each other share one mesh: six groups, six draws. */
export const GROUPS: readonly { id: string; name: string; at: P; r: number; list: readonly Station[] }[] = [
  { id: 'fuel-west', name: 'HP station, Hitech City Road west', at: [-1853, 33], r: 32, list: [
    { id: 'w356223445', brand: 'HP', x: -1852.9, z: 33.5, f: 218, L: 12, W: 20.4, rows: 2, isl: 7.6, shift: 3, pumps: 1, office: { u: 0, v: -6.2, w: 5.4, d: 2.8 }, slab: [13, 14, 13], board: [-1863.5, 46.2], air: [-1850.6, 20.0], src: 'outline w356223445' }] },
  { id: 'fuel-raidurg', name: 'Petrol stations round Raidurg', at: [-755, -230], r: 480, list: [
    { id: 'w1206817962', brand: 'IOC', x: -875, z: 202.4, f: 274.4, L: 24.9, W: 14.2, rows: 2, segs: 2, isl: 7.4, pumps: 1, slab: [17, 12, 9], board: [-894.4, 200.9], air: [-867.5, 215.5], src: 'outline w1206817962' },
    { id: 'w1206817963', brand: 'IOC', x: -852.9, z: 192.8, f: 41.3, L: 20.8, W: 15, rows: 2, isl: 11, pumps: 2, office: { u: -0.9, v: -11.9, w: 7.4, d: 7 }, slab: [13, 11, 16], board: [-839.4, 177.4], air: [-854.7, 203.2], src: 'outline w1206817963; its small part to the south-west taken as the office' },
    { id: 'g-662_-339', brand: 'HP', x: -662.2, z: -339, f: 90, L: 14, W: 14, top: 40.3, rows: 2, isl: 8, pumps: 1, slab: [13, 12, 14], board: [-643.7, -339.0], air: [-670.2, -331.0], src: 'node of way 1066046353; roof traced from the height raster, 4 columns, 2 pumps, no office: docs/handover/raidurg-north.md' },
    { id: 'g-670_-668', brand: 'IOC', x: -661, z: -670, f: 90, L: 12, W: 18, rows: 2, isl: 9, pumps: 1, office: { u: 0, v: -17, w: 9, d: 4.4 }, slab: [16, 15, 21], board: [-634.0, -670.0], air: [-671.5, -664.0], src: 'plot 1152313440; one roof of about 18 m near the road in aerial 19; guess: its place in the plot' }] },
  { id: 'fuel-madhapur', name: 'Petrol stations in Madhapur', at: [1040, 100], r: 885, list: [
    { id: 'n5017549934', brand: 'BP', x: 573, z: 66.9, f: 93, L: 10, W: 17, rows: 1, isl: 10, pumps: 2, slab: [7, 12, 11], board: [584.0, 67.5], air: [562.5, 75.4], src: 'node 5017549934 and its lane loop; guess: canopy' },
    { id: 'n349267514', brand: 'IOC', x: 895.4, z: -321.3, f: 7.5, L: 13, W: 8.6, rows: 1, isl: 8, pumps: 2, slab: [8, 6, 6], board: [897.7, -338.7], air: [902.5, -313.8], src: 'node 349267514 and its lane loop; guess: canopy' },
    { id: 'n344033815', brand: 'IOC', x: 1772, z: -7.6, f: 56, L: 12, W: 8.6, rows: 1, isl: 7, pumps: 2, median: [1776, -10.3], board: [1790.2, -19.9], air: [1764.1, -11.3], src: 'node 344033815 and its lane loop; guess: canopy' }] },
  { id: 'fuel-south-west', name: 'Petrol stations at Raidurg and Khajaguda', at: [-1140, 760], r: 320, list: [
    { id: 'vcfcf109fa4', brand: 'IOC', x: -901.4, z: 913.7, f: 231.8, L: 16.2, W: 16.2, rows: 2, isl: 9, pumps: 1, office: { u: 0, v: -10.6, w: 7, d: 3.8 }, slab: [12, 12, 13], board: [-922.6, 930.4], air: [-891.2, 911.4], src: 'node 4700619028; guess: the outline vcfcf109fa4 ten metres from it is the canopy' },
    { id: 'n11770988841', brand: 'BP', x: -1373, z: 606, f: 47.2, L: 20, W: 12, rows: 2, isl: 11, pumps: 2, office: { u: 0, v: -12, w: 8, d: 4 }, slab: [15, 11, 14.5], board: [-1352.8, 587.3], air: [-1376.1, 613.7], src: 'node 11770988841 and its lane loop; guess: canopy' }] },
  { id: 'fuel-south', name: 'Petrol stations in the south', at: [-390, 2230], r: 1000, list: [
    { id: 'n2217968824', brand: 'BP', x: 579.5, z: 2221.3, f: 30, L: 12, W: 9, rows: 1, isl: 6.6, pumps: 2, office: { u: 0, v: -13.4, w: 7, d: 4 }, median: [582, 2215.3], board: [585.0, 2211.8], air: [580.9, 2230.8], src: 'node 2217968824 and its lane loop; guess: canopy' },
    { id: 'v8a34b666a6', brand: 'HP', x: -1354.8, z: 2245.9, f: 122.7, L: 25.8, W: 10.9, rows: 1, segs: 2, isl: 7, pumps: 1, slab: [17, 12, 10], board: [-1344.7, 2252.4], air: [-1367.6, 2253.7], src: 'node 14022778121; guess: the outline v8a34b666a6 under it is the canopy' }] },
  { id: 'fuel-north', name: 'Petrol stations at Kondapur', at: [185, -2315], r: 85, list: [
    // The map has a second HP node (6248961888) 87 m further south on the same road, older and without a lane: guess: the same station noted twice, not built.
    { id: 'n11770993370', brand: 'HP', x: 138.2, z: -2281, f: 95, L: 13, W: 10, rows: 1, isl: 7.4, pumps: 2, office: { u: 2, v: -12, w: 7, d: 4 }, median: [149.3, -2281.3], board: [159.1, -2279.2], air: [131.8, -2288.1], src: 'node 11770993370 and its lane loop; guess: canopy' },
    { id: 'w769186091', brand: 'IOC', x: 229, z: -2353, f: 272, L: 12, W: 22, rows: 2, isl: 9, pumps: 1, office: { u: 0, v: -19.5, w: 8, d: 4.6 }, slab: [7.4, 14, 26], board: [201.0, -2354.0], air: [241.3, -2346.6], src: 'plot 769186091; guess: canopy' }] },
]
export const ALL: readonly Station[] = GROUPS.flatMap(g => g.list)
/** Full name for the front of the canopy (the short one is the key, as the map and addresses in it write it), main band, second band, letters. */
export const BRAND: Record<Brand, { name: string; main: number; second: number; ink: number }> = {
  HP: { name: 'HP', main: 0x1c3f94, second: 0xd3232a, ink: 0xf2f3f3 },
  IOC: { name: 'INDIAN OIL', main: 0xe9601f, second: 0x1b2a63, ink: 0xf2f3f3 },
  BP: { name: 'BHARAT PETROLEUM', main: 0xf2c31b, second: 0x1a5ba6, ink: 0x173f7d },
}
/** World place of a point of a station: u along the front (to the right for one who looks at it), v towards the road. */
export const spot = (s: Station, u: number, v: number): [number, number] => { const a = s.f * Math.PI / 180, sx = Math.sin(a), sz = -Math.cos(a); return [s.x + sz * u + sx * v, s.z - sx * u + sz * v] }
/** Long side of the canopy: does it run along the front? a runs along it, b across. */
export const wide = (s: Station) => s.L >= s.W
export const uv = (s: Station, a: number, b: number): [number, number] => wide(s) ? [a, b] : [b, a]
export const ISLAND = 1.2
/** Middles of the islands in a, b. */
export function islands(s: Station): { a: number; b: number }[] {
  const across = Math.min(s.L, s.W), n = s.segs ?? 1, o: { a: number; b: number }[] = [], long = Math.max(s.L, s.W)
  for (const b of s.rows === 2 ? [-across / 4, across / 4] : [0]) for (let i = 0; i < n; i++) o.push({ a: (s.shift ?? 0) + (i - (n - 1) / 2) * long / 2, b }); return o
}
export const length = (s: Station) => s.isl ?? 8
export const columns = (s: Station) => islands(s).flatMap(i => [-1, 1].map(k => ({ a: i.a + k * (length(s) / 2 - 0.7), b: i.b })))
/** Pumps stand between the columns. */
export const pumps = (s: Station) => islands(s).flatMap(i => (s.pumps ?? 2) === 1 ? [{ a: i.a, b: i.b }] : [-1, 1].map(k => ({ a: i.a + k * (length(s) / 2 - 2.1), b: i.b })))
/** Corners of a rectangle given in u, v. */
export const rect = (s: Station, u: number, v: number, w: number, d: number): [number, number][] => [spot(s, u - w / 2, v - d / 2), spot(s, u + w / 2, v - d / 2), spot(s, u + w / 2, v + d / 2), spot(s, u - w / 2, v + d / 2)]
/** What the ground is like for heights: base() plus what a kerb or an island adds. */
export interface Floor { base(x: number, z: number): number; surfaceAt(x: number, z: number): number }
export const stand = (g: Floor, x: number, z: number) => g.base(x, z) + ([8, 9, 11].includes(g.surfaceAt(x, z)) ? 0.2 : [6, 7, 10].includes(g.surfaceAt(x, z)) ? 0.17 : 0)
/** Underside of the canopy: clear of the highest ground below it by 4.6 m (guess), or as recorded. */
export const FASCIA = 0.95
export function topOf(s: Station, g: Floor) { if (s.top) return s.top; let y = -1e9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) y = Math.max(y, stand(g, ...spot(s, i * s.L / 4, j * s.W / 4))); return y + 4.6 + FASCIA }
