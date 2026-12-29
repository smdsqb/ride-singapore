// Named places in the play area. Positions are OpenStreetMap coordinates of the element in `osm` (data/raw/osm_*.json, ODbL).
// For large sites the point is a corner of the outline next to a public road; `n` numbers after the element are that node.
// Every fact has its source and the quoted sentence in docs/research/places.md. Nothing here may be a guess.
import { toX, toZ, toLat, toLon } from '../core/geo.ts'
import { MIYAPUR } from '../districts/active.ts'

export type PlaceKind = 'landmark' | 'junction' | 'lake' | 'station' | 'chai' | 'culture' | 'learning' | 'health' | 'park' | 'food'
export interface Place {
  id: string; name: string; /** Telugu */ te: string; kind: PlaceKind; lat: number; lon: number; osm: string
  /** true and sourced */ fact: string
  /** on the flyover or bridge, not on the road below */ deck?: boolean
  x: number; z: number
}
type Row = [id: string, name: string, te: string, kind: PlaceKind, lat: number, lon: number, osm: string, fact: string, deck?: 1]
const ROWS: [string, string, string, string, number, number, string, string, number?][] = [
  ['merlion-park', 'Merlion Park', '鱼尾狮公园', 'landmark', 1.2868, 103.8544, 'w495576673', 'The half-lion, half-fish has spat water at the river mouth since 1972.'],
  ['marina-bay-sands', 'Marina Bay Sands', '滨海湾金沙', 'landmark', 1.2834, 103.8607, 'w1336856752', 'Three towers, one skypark, and an infinity pool 57 floors up.'],
  ['gardens-by-the-bay', 'Gardens by the Bay', '滨海湾花园', 'park', 1.2816, 103.8637, 'w211662426', 'Supertrees up to 50 m tall, and two glass conservatories kept at springtime all year.'],
  ['artscience-museum', 'ArtScience Museum', '艺术科学博物馆', 'culture', 1.2838, 103.8597, 'w132253325', 'Ten petal-shaped fingers of white plaster around a lit central well.'],
  ['raffles-place', 'Raffles Place', '莱佛士坊', 'junction', 1.2845, 103.8510, 'n339487948', 'The financial heart: banks above, lunch crowds below, MRT beneath.'],
  ['clarke-quay', 'Clarke Quay', '克拉码头', 'food', 1.2890, 103.8460, 'w32323189', 'Riverside godowns turned restaurants; the funnel shades keep the rain off.'],
  ['chinatown', 'Chinatown', '牛车水', 'culture', 1.2820, 103.8460, 'n4043995419', 'Bullock carts once watered here at the well that gave the district its Hokkien name.'],
  ['kampong-glam', 'Kampong Glam', '甘榜格南', 'culture', 1.3015, 103.8590, 'w421571940', 'The Malay quarter, with Sultan Mosque under its gold dome.'],
  ['little-india', 'Little India', '小印度', 'culture', 1.3043, 103.8495, 'w913127433', 'Spice shops, flower garlands and the Mustafa department store that never closes.'],
  ['fort-canning', 'Fort Canning Park', '福康宁公园', 'park', 1.2930, 103.8455, 'w138984177', 'The hill of ancient kings, of Raffles\' first botanic garden, of the surrender in 1942.'],
  ['national-gallery', 'National Gallery', '国家美术馆', 'culture', 1.2875, 103.8520, 'w162796321', 'Supreme Court and City Hall joined under one latticed roof of silver and glass.'],
  ['esplanade', 'Esplanade Theatres', '滨海艺术中心', 'culture', 1.2915, 103.8555, 'w504210352', 'The durians: two spiky domes of concert hall and theatre on the waterfront.'],
  ['suntec', 'Suntec City', '新达城', 'food', 1.2965, 103.8580, 'w46366209', 'A mall built in the shape of a fengshui hand, fountain in the palm.'],
  ['singapore-flyer', 'Singapore Flyer', '新加坡摩天观景轮', 'landmark', 1.2893, 103.8697, 'w501712079', 'Thirty minutes a turn, 165 m up, looking across to the bay.'],
  ['marina-barrage', 'Marina Barrage', '滨海堤坝', 'landmark', 1.2800, 103.8705, 'w168624467', 'A dam, a reservoir and the city\'s favourite kite lawn, all in one.'],
  ['marina-bay', 'Marina Bay', '滨海湾', 'lake', 1.2790, 103.8580, 'w138559459', 'The bay the city grew around, calm behind the barrage.'],
  ['fullerton', 'The Fullerton Hotel', '富丽敦酒店', 'landmark', 1.2860, 103.8530, 'w1339345221', 'The General Post Office of 1928, now a hotel at the river mouth.'],
  ['helix-bridge', 'The Helix Bridge', '双螺旋桥', 'landmark', 1.2870, 103.8595, 'w504210052', 'A pedestrian bridge wound like DNA, lit from within at night.'],
  ['masjid-sultan', 'Masjid Sultan', '苏丹回教堂', 'culture', 1.3020, 103.8600, 'w748485871', 'Sultan Mosque, rebuilt in 1932 under its great golden dome.'],
  ['buddha-tooth', 'Buddha Tooth Relic Temple', '佛牙寺', 'culture', 1.2815, 103.8445, 'w395187729', 'Tang-dynasty style, red lacquer and gold, built in 2007 for a sacred tooth.'],
  ['sri-mariamman', 'Sri Mariamman Temple', '马里安曼庙', 'culture', 1.2830, 103.8440, 'w395196221', 'The oldest Hindu temple in Singapore, its gopuram crowded with gods.'],
]
const types: Record<string,PlaceKind> = { school:'learning', metro:'station', junction:'junction', lake:'lake', park:'park', temple:'culture', food:'food', culture:'culture', bus:'landmark' }
export const PLACES: readonly Place[] = ROWS.map(([id, name, te, kind, lat, lon, osm, fact, deck]) => ({ id, name, te, kind: types[kind] ?? 'landmark', lat, lon, osm, fact, deck: !!deck, x: toX(lon), z: toZ(lat) }))
const byId = new Map(PLACES.map(p => [p.id, p]))
export const place = (id: string) => { const p = byId.get(id); if (!p) throw new Error('no place ' + id); return p }
/** Icon by kind, from the marker atlas. */
export const PLACE_ICON: Record<PlaceKind, string> = { landmark: 'flag', junction: 'flag', lake: 'wave', station: 'metro', chai: 'chai', culture: 'book', learning: 'book', health: 'cross', park: 'leaf', food: 'tiffin' }
