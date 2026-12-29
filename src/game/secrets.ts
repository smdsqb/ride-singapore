// Twelve small surprises beside real roads. The spot is an OpenStreetMap point (n node, or an outline node of a place); the thing itself is made up.
import { MIYAPUR } from '../districts/active.ts'
import { MIYAPUR_SECRETS } from '../districts/legacy.ts'
import { toX, toZ } from '../core/geo.ts'
export interface SecretDef { id: string; name: string; hint: string; found: string; lat: number; lon: number; osm: string; /** metres from the road's edge */ off: number; deck?: boolean; x: number; z: number }
const R: [id: string, name: string, hint: string, found: string, lat: number, lon: number, osm: string, off: number, deck?: 1][] = [
  ['kite', 'A kite that lost its string', 'It came down on the open lawn and gave up half way to the strait. Walk your eyes along the grass.', 'Red paper, one bent stick, still proud.', 1.29810, 103.87250, 'w162525600', -0.9],
  ['sing', 'A songbook left on a bench', 'The pages are full of old songs, the kind the radio played before television. Someone wrote their name in it, then crossed it out.', 'The pencil was a pawn-shop pencil. Still sharp.', 1.28700, 103.85490, 'w164881352', -0.9],
  ['coin', 'A coin from the river trade', 'A Straits dollar, more than a century old, pressed into a crack in the steel of the bridge.', 'The ship on it still sails.', 1.28755, 103.85260, 'w29377116', -0.6],
  ['well', 'A well of Bullock Cart Water', 'Chinatown drank from it for a hundred years. The well is capped, the sign remembers.', 'The cover rings when you knock, politely.', 1.28210, 103.84620, 'n410467863', -0.7],
  ['boot', 'One boot on the hill', 'Left behind by a re-enactor, maybe. Or by the surrender itself, less maybe. It is the left one.', 'The right one has never been found.', 1.29355, 103.84610, 'n6452422810', -0.8],
  ['bottle', 'A message in a green bottle', 'The cork is wax. The paper inside has been brave about the water so far.', 'It starts: to whoever finds this by the quay.', 1.28870, 103.84630, 'w149965088', -0.7],
  ['orchid', 'One metal orchid', 'Not the national flower, but made by someone who loved it enough to cut steel.', 'A brooch pin, filed smooth, worth nothing.', 1.28770, 103.85200, 'n4759240362', -0.5],
  ['otter', 'A family of otters, carved', 'Ten of them, chasing each other along a ledge under the promenade rail, carved by hand.', 'The tenth is only half finished.', 1.28650, 103.85530, 'w43343549', -0.5],
  ['stamp', 'A stamp sheet from the glam', 'One sheet of rubber stamps, inked and stamped and inked again, tucked behind a shutter.', 'The best one is the mosque with the gold dome.', 1.30180, 103.85930, 'w155990076', -0.6],
  ['reed', 'A reed whistle from the gardens', 'Cut from the wetland, tuned to one clear note. It still works, once you find the breath for it.', 'One note, and the whole bay for an audience.', 1.28140, 103.86380, 'w162525600', -0.8],
]

export const SECRETS: readonly SecretDef[] = MIYAPUR ? MIYAPUR_SECRETS : R.map(([id, name, hint, found, lat, lon, osm, off, deck]) => ({ id, name, hint, found, lat, lon, osm, off, deck: !!deck, x: toX(lon), z: toZ(lat) }))
