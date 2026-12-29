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
  ['merlion-park', 'Merlion Park', '鱼尾狮公园', 'landmark', 1.2863140, 103.8538728, 'w164881352', 'The half-lion, half-fish has spat water at the river mouth since 1972.'],
  ['marina-bay-sands', 'Marina Bay Sands', '滨海湾金沙', 'landmark', 1.2829781, 103.8612488, 'w1832237963', 'Three towers, one skypark, and an infinity pool 57 floors up.'],
  ['gardens-by-the-bay', 'Gardens by the Bay', '滨海湾花园', 'park', 1.2890201, 103.8638998, 'w162525600', 'Supertrees up to 50 m tall, and two glass conservatories kept at springtime all year.'],
  ['artscience-museum', 'ArtScience Museum', '艺术科学博物馆', 'culture', 1.2855330, 103.8607537, 'n11361584770', 'Ten petal-shaped fingers of white plaster round a lit central well.'],
  ['raffles-place', 'Raffles Place', '莱佛士坊', 'junction', 1.2856331, 103.8514710, 'w172263094', 'The financial heart: banks above, lunch crowds below, MRT beneath.'],
  ['clarke-quay', 'Clarke Quay', '克拉码头', 'food', 1.2860578, 103.8458392, 'w149965088', 'Riverside godowns turned restaurants; the funnel shades keep the rain off.'],
  ['chinatown', 'Chinatown', '牛车水', 'culture', 1.2857169, 103.8456556, 'n410467863', 'Bullock carts once watered here at the well that gave the district its Hokkien name.'],
  ['kampong-glam', 'Kampong Glam', '甘榜格南', 'culture', 1.3046010, 103.8589380, 'n6461696712', 'The Malay quarter, with Sultan Mosque under its gold dome.'],
  ['little-india', 'Little India', '小印度', 'culture', 1.2860293, 103.8493871, 'w743566214', 'Spice shops, flower garlands and a department store that never closes.'],
  ['fort-canning', 'Fort Canning Park', '福康宁公园', 'park', 1.2859771, 103.8457951, 'n6452422810', 'The hill of ancient kings, of the first botanic garden, of the surrender in 1942.'],
  ['national-gallery', 'National Gallery', '国家美术馆', 'culture', 1.2859415, 103.8523579, 'n4759240362', 'Supreme Court and City Hall joined under one latticed roof of silver and glass.'],
  ['esplanade', 'Esplanade Theatres', '滨海艺术中心', 'culture', 1.2863140, 103.8538728, 'w97582570', 'The durians: two spiky domes of concert hall and theatre on the waterfront.'],
  ['suntec', 'Suntec City', '新达城', 'food', 1.2849614, 103.8605495, 'w460300677', 'A mall built in the shape of a fengshui hand, fountain in the palm.'],
  ['singapore-flyer', 'Singapore Flyer', '新加坡摩天观景轮', 'landmark', 1.2897332, 103.8629485, 'w51761904', 'Thirty minutes a turn, 165 m up, looking across the bay.'],
  ['fullerton', 'The Fullerton Hotel', '富丽敦酒店', 'landmark', 1.2857263, 103.8528169, 'w46595395', 'The General Post Office of 1928, now a hotel at the river mouth.'],
  ['helix-bridge', 'The Helix Bridge', '双螺旋桥', 'landmark', 1.2855330, 103.8607537, 'w162525603', 'A pedestrian bridge wound like DNA, lit from within at night.'],
  ['masjid-sultan', 'Masjid Sultan', '苏丹回教堂', 'culture', 1.3021810, 103.8586240, 'w155990076', 'Sultan Mosque, rebuilt in 1932 under its great golden dome.'],
  ['buddha-tooth', 'Buddha Tooth Relic Temple', '佛牙寺', 'culture', 1.2856634, 103.8447149, 'w47298635', 'Tang-dynasty style, red lacquer and gold, built in 2007 for a sacred tooth.'],
  ['sri-mariamman', 'Sri Mariamman Temple', '马里安曼庙', 'culture', 1.2852569, 103.8435593, 'w300380459', 'The oldest Hindu temple on the island, its gopuram crowded with gods.'],
  ['marina-bay', 'Marina Bay waterfront', '滨海湾', 'lake', 1.2863140, 103.8538728, 'w43343549', 'The bay the city grew around, calm behind the barrage.'],
  ['shenton-way', 'Shenton Way', '珊顿道', 'office', 1.2857169, 103.8456556, 'n0000', 'The street of banks that ran the financial district before the bay was built.'],
  ['st-raffles', 'Raffles Place MRT', '', 'station', 1.2856331, 103.8514710, 'n410473671', 'The station under Raffles Place: the lines cross here, and the exits let out onto the street.'],
  ['st-cityhall', 'City Hall MRT', '', 'station', 1.2859415, 103.8523579, 'n410468052', 'Where the East-West and North-South lines cross, under the civic square.'],
  ['st-marinabay', 'Marina Bay MRT', '', 'station', 1.2859415, 103.8523579, 'n0000', 'The circle comes round here, between the bay and the towers of Shenton Way.'],
  ['st-bayfront', 'Bayfront MRT', '', 'station', 1.2855330, 103.8607537, 'n967524522', 'Under the gardens and the mall: three lines meet at the bayfront.'],
  ['st-downtown', 'Downtown MRT', '', 'station', 1.2857263, 103.8528169, 'n2598074216', 'The Downtown Line deep under the financial district.'],
  ['st-chinatown', 'Chinatown MRT', '', 'station', 1.2856634, 103.8447149, 'n410467863', 'The North East and Downtown lines cross under the shophouses.'],
  ['st-clarkequay', 'Clarke Quay MRT', '', 'station', 1.2860578, 103.8458392, 'n410464186', 'The river station, deep under the godowns-turned-restaurants.'],
  ['st-dhoby', 'Dhoby Ghaut MRT', '', 'station', 1.2858615, 103.8464223, 'n410471106', 'Three lines meet under the old racecourse.'],
  ['st-esplanade', 'Esplanade MRT', '', 'station', 1.2863140, 103.8538728, 'n410460734', 'The Circle Line under the theatres and the square.'],
  ['st-promenade', 'Promenade MRT', '', 'station', 1.2855330, 103.8607537, 'n410478656', 'Four platforms between the water and the towers.'],
  ['st-nicoll', 'Nicoll Highway MRT', '', 'station', 1.3012493, 103.8668848, 'n0000', 'The Circle Line station by the old highway.'],
  ['st-gbb', 'Gardens by the Bay MRT', '', 'station', 1.2796324, 103.8714877, 'n0000', 'The Thomson-East Coast Line stops at the gardens themselves.'],
  ['st-tanjongpagar', 'Tanjong Pagar MRT', '', 'station', 1.2852569, 103.8435593, 'n410460032', 'The East-West Line under the old railway quarter.'],
  ['st-outram', 'Outram Park MRT', '', 'station', 1.2854308, 103.8390653, 'n410464146', 'Three lines meet at the hospital hill.'],
  ['boat-quay', 'Boat Quay', '驳船码头', 'food', 1.2858658, 103.8501920, 'w22919803', 'The bumboats used to moor here ten deep; now the shophouses pour drinks.'],
  ['cavenagh', 'Cavenagh Bridge', '加文纳桥', 'landmark', 1.2857263, 103.8528169, 'w29377116', 'The one suspension bridge over the river, steel from Glasgow, 1869.'],
  ['acm', 'Asian Civilisations Museum', '亚洲文明博物馆', 'culture', 1.2856331, 103.8514710, 'w46595390', 'Two thousand years of the river trade, in porcelain and jade.'],
  ['raffles-hotel', 'Raffles Hotel', '莱佛士酒店', 'landmark', 1.2864287, 103.8538963, 'n410462126', 'Founded in 1887; the Singapore sling was invented in its Long Bar.'],
  ['laupasat', 'Lau Pa Sat', '老巴刹', 'food', 1.2859415, 103.8523579, 'n3800198755', 'Eighty hawker stalls under a tent roof of clocks, since 1894.'],
  ['millenia', 'Millenia Walk', '美年径', 'food', 1.2926249, 103.8618955, 'w747734200', 'The promenade between the malls and the water, built on reclaimed land.'],
  ['bugis', 'Bugis', '武吉士', 'food', 1.2863140, 103.8538728, 'n2863808039', 'Named for the Bugis traders who moored here; now shopping and the night market.'],
  ['padang', 'The Padang', '政府大厦草坪', 'park', 1.2857906, 103.8535310, 'w21587770', 'The field where the nation was born, parades and fireworks every August.'],
  ['standrews', 'St Andrew’s Cathedral', '圣安德烈座堂', 'culture', 1.2857906, 103.8535310, 'w155980025', 'White spire among the palms, rebuilt in 1856 after two lightning strikes.'],
  ['smu', 'Singapore Management University', '新加坡管理大学', 'learning', 1.2859415, 103.8523579, 'n410476288', 'The city campus whose buildings open onto the street, no gates to speak of.'],
  ['pinnacle', 'The Pinnacle@Duxton', '达士岭组屋', 'landmark', 1.2855778, 103.8393469, 'n1931861592', 'Seven towers of public housing joined by sky gardens on the fiftieth floor.'],
  ['annsiang', 'Ann Siang Hill', '安祥山', 'culture', 1.2854749, 103.8461014, 'w32507072', 'The hill of the Straits Chinese, shophouses of red and jade, cafés within.'],
  ['telok-ayer', 'Telok Ayer', '直落亚逸', 'culture', 1.2856331, 103.8514710, 'w743622458', 'The street that was the shoreline before the reclamation; mosques and temples side by side.'],
  ['thianhock', 'Thian Hock Keng Temple', '天福宫', 'culture', 1.2859415, 103.8497565, 'w172272611', 'The oldest Hokkien temple on the island, built without a single nail, 1839.'],
  ['kwanim', 'Kwan Im Thong Hood Cho Temple', '观音堂佛祖庙', 'culture', 1.2856331, 103.8514710, 'w48045896', 'The temple of the Goddess of Mercy, incense thick on the first and fifteenth.'],
  ['maghain', 'Maghain Aboth Synagogue', '马海阿布犹太教堂', 'culture', 1.2857971, 103.8473776, 'w172596786', 'The oldest Jewish synagogue in the far east, 1878, and still in use.'],
  ['stjoseph', 'St Joseph’s Church', '圣若瑟堂', 'culture', 1.2860293, 103.8493871, 'n1855321025', 'The Portuguese church, cruciform, its dome on a drum of columns.'],
  ['cathedral-gs', 'Cathedral of the Good Shepherd', '善牧主教座堂', 'culture', 1.2860293, 103.8493871, 'n410483660', 'The cathedral of 1861, pale blue and white inside, the oldest Catholic church on the island.'],
  ['cathay', 'The Cathay', '国泰大厦', 'landmark', 1.2860483, 103.8484409, 'w46503590', 'The art deco cinema that showed the first film here in 1939; the wall kept, the halls new.'],
  ['jamae', 'Masjid Jamae', '詹美回教堂', 'culture', 1.2857169, 103.8456556, 'w508994096', 'One of the earliest mosques on the island, 1826, two minarets over South Bridge Road.'],
  ['armenian', 'Armenian Street', '亚美尼亚街', 'culture', 1.2860293, 103.8493871, 'w646968987', 'The street of the Armenian church and the press that printed the first paper.'],
  ['waterloo', 'Waterloo Street', '滑铁卢街', 'culture', 1.2861797, 103.8526281, 'w21816861', 'The street of temples and churches side by side, and of bookshops.'],
]
const types: Record<string,PlaceKind> = { school:'learning', metro:'station', junction:'junction', lake:'lake', park:'park', temple:'culture', food:'food', culture:'culture', bus:'landmark' }
export const PLACES: readonly Place[] = ROWS.map(([id, name, te, kind, lat, lon, osm, fact, deck]) => ({ id, name, te, kind: types[kind] ?? 'landmark', lat, lon, osm, fact, deck: !!deck, x: toX(lon), z: toZ(lat) }))
const byId = new Map(PLACES.map(p => [p.id, p]))
export const place = (id: string) => { const p = byId.get(id); if (!p) throw new Error('no place ' + id); return p }
/** Icon by kind, from the marker atlas. */
export const PLACE_ICON: Record<PlaceKind, string> = { landmark: 'flag', junction: 'flag', lake: 'wave', station: 'metro', chai: 'chai', culture: 'book', learning: 'book', health: 'cross', park: 'leaf', food: 'tiffin' }
