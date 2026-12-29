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
  ['acm', 'Acm', '', 'landmark', 1.2880074, 103.8511479, 'w46595390', 'Two thousand years of the river trade, in porcelain and jade.'],
  ['annsiang', 'Annsiang', '', 'landmark', 1.2815006, 103.8454968, 'w32507072', 'The hill of the Straits Chinese, shophouses of red and jade, cafés within.'],
  ['armenian', 'Armenian', '', 'landmark', 1.2937997, 103.8491524, 'w646968987', 'The street of the Armenian church and the press that printed the first paper.'],
  ['artscience-museum', 'ArtScience Museum', '艺术科学博物馆', 'culture', 1.2861382, 103.8592297, 'n11361584770', 'Ten petal-shaped fingers of white plaster round a lit central well.'],
  ['boat-quay', 'Boat Quay', '', 'landmark', 1.288961, 103.8490344, 'w22919803', 'The bumboats used to moor here ten deep; now the shophouses pour drinks.'],
  ['buddha-tooth', 'Buddha Tooth Relic Temple', '佛牙寺', 'culture', 1.2814901, 103.8445207, 'w47298635', 'Tang-dynasty style, red lacquer and gold, built in 2007 for a sacred tooth.'],
  ['bugis', 'Bugis', '', 'landmark', 1.2997563, 103.8552719, 'n2863808039', 'Named for the Bugis traders who moored here; now shopping and the night market.'],
  ['cathay', 'Cathay', '', 'landmark', 1.2999299, 103.8479136, 'w46503590', 'The art deco cinema that showed the first film here in 1939; the wall kept, the halls new.'],
  ['cathedral-gs', 'Cathedral Gs', '', 'landmark', 1.2953422, 103.8511679, 'n410483660', 'The cathedral of 1861, pale blue and white inside, the oldest Catholic church on the island.'],
  ['cavenagh', 'Cavenagh', '', 'landmark', 1.2868151, 103.8522113, 'w29377116', 'The one suspension bridge over the river, steel from Glasgow, 1869.'],
  ['chinatown', 'Chinatown', '牛车水', 'culture', 1.2852835, 103.8445216, 'n410467863', 'Bullock carts once watered here at the well that gave the district its Hokkien name.'],
  ['clarke-quay', 'Clarke Quay', '克拉码头', 'food', 1.2911196, 103.844157, 'w149965088', 'Riverside godowns turned restaurants; the funnel shades keep the rain off.'],
  ['esplanade', 'Esplanade Theatres', '滨海艺术中心', 'culture', 1.2892255, 103.8563507, 'w97582570', 'The durians: two spiky domes of concert hall and theatre on the waterfront.'],
  ['fort-canning', 'Fort Canning Park', '福康宁公园', 'park', 1.2961076, 103.8474003, 'n6452422810', 'The hill of ancient kings, of the first botanic garden, of the surrender in 1942.'],
  ['fullerton', 'The Fullerton Hotel', '富丽敦酒店', 'landmark', 1.2862226, 103.8527136, 'w46595395', 'The General Post Office of 1928, now a hotel at the river mouth.'],
  ['gardens-by-the-bay', 'Gardens by the Bay', '滨海湾花园', 'park', 1.2854981, 103.8606589, 'w162525600', 'Supertrees up to 50 m tall, and two glass conservatories kept at springtime all year.'],
  ['gardens-east', 'Gardens East', '', 'landmark', 1.2844682, 103.8717478, 'w884118657', 'Gardens East, on the map.'],
  ['helix-bridge', 'The Helix Bridge', '双螺旋桥', 'landmark', 1.2871603, 103.8605212, 'w162525603', 'A pedestrian bridge wound like DNA, lit from within at night.'],
  ['jamae', 'Jamae', '', 'landmark', 1.2831032, 103.8452778, 'w508994096', 'One of the earliest mosques on the island, 1826, two minarets over South Bridge Road.'],
  ['kampong-glam', 'Kampong Glam', '甘榜格南', 'culture', 1.3050553, 103.8660981, 'n6461696712', 'The Malay quarter, with Sultan Mosque under its gold dome.'],
  ['kwanim', 'Kwanim', '', 'landmark', 1.301145, 103.8528979, 'w48045896', 'The temple of the Goddess of Mercy, incense thick on the first and fifteenth.'],
  ['laupasat', 'Laupasat', '', 'landmark', 1.2804121, 103.8508078, 'n3800198755', 'Eighty hawker stalls under a tent roof of clocks, since 1894.'],
  ['little-india', 'Little India', '小印度', 'culture', 1.3077625, 103.8479172, 'w743566214', 'Spice shops, flower garlands and a department store that never closes.'],
  ['maghain', 'Maghain', '', 'landmark', 1.2981806, 103.8508054, 'w172596786', 'The oldest Jewish synagogue in the far east, 1878, and still in use.'],
  ['marina-bay', 'Marina Bay waterfront', '滨海湾', 'lake', 1.2886472, 103.862008, 'w43343549', 'The bay the city grew around, calm behind the barrage.'],
  ['marina-bay-sands', 'Marina Bay Sands', '滨海湾金沙', 'landmark', 1.2817723, 103.8574685, 'n1832237963', 'Three towers, one skypark, and an infinity pool 57 floors up.'],
  ['masjid-sultan', 'Masjid Sultan', '苏丹回教堂', 'culture', 1.3023625, 103.8587989, 'w155990076', 'Sultan Mosque, rebuilt in 1932 under its great golden dome.'],
  ['merlion-park', 'Merlion Park', '鱼尾狮公园', 'landmark', 1.286848, 103.8541212, 'w164881352', 'The half-lion, half-fish has spat water at the river mouth since 1972.'],
  ['millenia', 'Millenia', '', 'landmark', 1.2930276, 103.8589473, 'w747734200', 'The promenade between the malls and the water, built on reclaimed land.'],
  ['national-gallery', 'National Gallery', '国家美术馆', 'culture', 1.2902557, 103.8514709, 'n4759240362', 'Supreme Court and City Hall joined under one latticed roof of silver and glass.'],
  ['padang', 'Padang', '', 'landmark', 1.289682, 103.8518683, 'w21587770', 'The field where the nation was born, parades and fireworks every August.'],
  ['pinnacle', 'Pinnacle', '', 'landmark', 1.2755813, 103.8413189, 'n1931861592', 'Seven towers of public housing joined by sky gardens on the fiftieth floor.'],
  ['queen-st', 'Queen St', '', 'landmark', 1.3028102, 103.8562455, 'w21809836', 'The street of schools and cathedrals, from the cathedral to the convent.'],
  ['raffles-hotel', 'Raffles Hotel', '', 'landmark', 1.2945685, 103.854012, 'n410462126', 'Founded in 1887; the Singapore sling was invented in its Long Bar.'],
  ['raffles-place', 'Raffles Place', '莱佛士坊', 'junction', 1.2848046, 103.8513597, 'w172263094', 'The financial heart: banks above, lunch crowds below, MRT beneath.'],
  ['singapore-flyer', 'Singapore Flyer', '新加坡摩天观景轮', 'landmark', 1.2896642, 103.8629144, 'w51761904', 'Thirty minutes a turn, 165 m up, looking across the bay.'],
  ['smu', 'Smu', '', 'landmark', 1.296126, 103.8496233, 'n410476288', 'The city campus whose buildings open onto the street, no gates to speak of.'],
  ['sri-mariamman', 'Sri Mariamman Temple', '马里安曼庙', 'culture', 1.2827589, 103.8450421, 'w300380459', 'The oldest Hindu temple on the island, its gopuram crowded with gods.'],
  ['st-bayfront', 'Bayfront MRT', '', 'station', 1.2834626, 103.8599213, 'n967524522', 'The station under Bayfront: the lines cross here, and the exits let out onto the street.'],
  ['st-chinatown', 'Chinatown MRT', '', 'station', 1.2852835, 103.8445216, 'n410467863', 'The station under Chinatown: the lines cross here, and the exits let out onto the street.'],
  ['st-cityhall', 'Cityhall MRT', '', 'station', 1.2921058, 103.8513328, 'n410468052', 'The station under Cityhall: the lines cross here, and the exits let out onto the street.'],
  ['st-clarkequay', 'Clarkequay MRT', '', 'station', 1.2890834, 103.8472136, 'n410464186', 'The station under Clarkequay: the lines cross here, and the exits let out onto the street.'],
  ['st-dhoby', 'Dhoby MRT', '', 'station', 1.2982955, 103.8452598, 'n410471106', 'The station under Dhoby: the lines cross here, and the exits let out onto the street.'],
  ['st-downtown', 'Downtown MRT', '', 'station', 1.2793996, 103.8527877, 'n2598074216', 'The station under Downtown: the lines cross here, and the exits let out onto the street.'],
  ['st-esplanade', 'Esplanade MRT', '', 'station', 1.2942894, 103.8550459, 'n410460734', 'The station under Esplanade: the lines cross here, and the exits let out onto the street.'],
  ['st-outram', 'Outram MRT', '', 'station', 1.2789965, 103.8385905, 'n410464146', 'The station under Outram: the lines cross here, and the exits let out onto the street.'],
  ['st-promenade', 'Promenade MRT', '', 'station', 1.2933384, 103.8607085, 'n410478656', 'The station under Promenade: the lines cross here, and the exits let out onto the street.'],
  ['st-raffles', 'Raffles MRT', '', 'station', 1.2820939, 103.8508796, 'n410473671', 'The station under Raffles: the lines cross here, and the exits let out onto the street.'],
  ['st-tanjongpagar', 'Tanjongpagar MRT', '', 'station', 1.2758255, 103.8462973, 'n410460032', 'The station under Tanjongpagar: the lines cross here, and the exits let out onto the street.'],
  ['standrews', 'Standrews', '', 'landmark', 1.2925497, 103.8520421, 'w155980025', 'White spire among the palms, rebuilt in 1856 after two lightning strikes.'],
  ['stjoseph', 'Stjoseph', '', 'landmark', 1.2977082, 103.8532023, 'n1855321025', 'The Portuguese church, cruciform, its dome on a drum of columns.'],
  ['suntec', 'Suntec City', '新达城', 'food', 1.2936352, 103.8570734, 'w460300677', 'A mall built in the shape of a fengshui hand, fountain in the palm.'],
  ['telok-ayer', 'Telok Ayer', '', 'landmark', 1.2820391, 103.8485483, 'w743622458', 'The street that was the shoreline before the reclamation; mosques and temples side by side.'],
  ['thianhock', 'Thianhock', '', 'landmark', 1.2813638, 103.8474264, 'w172272611', 'The oldest Hokkien temple on the island, built without a single nail, 1839.'],
  ['waterloo', 'Waterloo', '', 'landmark', 1.299681, 103.8522895, 'w21816861', 'The street of temples and churches side by side, and of bookshops.'],
]
const types: Record<string,PlaceKind> = { school:'learning', metro:'station', junction:'junction', lake:'lake', park:'park', temple:'culture', food:'food', culture:'culture', bus:'landmark' }
export const PLACES: readonly Place[] = ROWS.map(([id, name, te, kind, lat, lon, osm, fact, deck]) => ({ id, name, te, kind: types[kind] ?? 'landmark', lat, lon, osm, fact, deck: !!deck, x: toX(lon), z: toZ(lat) }))
const byId = new Map(PLACES.map(p => [p.id, p]))
export const place = (id: string) => { const p = byId.get(id); if (!p) throw new Error('no place ' + id); return p }
/** Icon by kind, from the marker atlas. */
export const PLACE_ICON: Record<PlaceKind, string> = { landmark: 'flag', junction: 'flag', lake: 'wave', station: 'metro', chai: 'chai', culture: 'book', learning: 'book', health: 'cross', park: 'leaf', food: 'tiffin' }
