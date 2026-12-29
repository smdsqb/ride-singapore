// Allwyn X Roads, where the road to Gachibowli leaves NH 65: the buildings that everybody who passes knows, in five places. All of them are drawn in world
// metres (site.ts); measured from eight pictures of the owner, so heights are good to about a metre at the crossing and to two or three in the east.
import type { Landmark } from '../../../../landmarks/index.ts'
import { bank, clinic, CORNER, EAST, flats, frame, hall, hoarding, hotel, kiosk, lean, madhura, mall, mayura, pale, pink, red, back, ROAD, shed, shop, SLAB, slab, stairs, store, tip, turret, WEST, wide, yard } from './site.ts'
import { fence, foot, place, type Draw, type Point } from './kit.ts'
import { clinicHouse, cornerClose, forecourts, furniture, rear, redHall, restaurant, tipShops, toys } from './corner.ts'
import { bankHouse, banquet, clinics, greyClinic, paving, plot, westClose } from './west.ts'
import { kerbside, pinkHouse, roadClose, skeleton, stepped, whiteHouse } from './road.ts'
import { eastClose, metroMall, petrol, slabShell, stacks, whiteHotel } from './east.ts'

const group = (id: string, name: string, at: Point, r: number, draws: Draw[], close: ((...a: Parameters<Draw>) => void) | null, walls: [Point[], number][], o: { far?: Draw[]; reach?: number; closeReach?: number; more?: Landmark['solids'] } = {}): Landmark => ({
  id, name, at, r, reach: o.reach ?? 330, closeReach: o.closeReach ?? 70,
  far: place(at, (m, g) => { for (const d of o.far ?? draws) d(m, g, true) }, true),
  near: place(at, draws[0]), parts: draws.slice(1).map(d => place(at, d)), close: close ? place(at, close) : undefined,
  solids(s, ctx, y) { for (const [ring, top] of walls) fence(s, ring, foot(ctx.ground, ring) - 1, top); o.more?.(s, ctx, y) },
})

export const each: Landmark[] = [
  group('allwyn-x-corner', 'Allwyn X Roads, south-east corner', CORNER, 70, [furniture, toys, restaurant, redHall, clinicHouse, rear, tipShops, forecourts], cornerClose,
    [[store, 29], [shop, 19], [hall, 19], [red, 18], [yard, 16.6], [turret, 20], [pale, 29.4], [back, 29.2], [tip, 19.6], [lean, 15.8]], { far: [furniture, toys, restaurant, redHall, clinicHouse, rear, tipShops] }),
  group('allwyn-x-west', 'Allwyn X Roads, south-west side', WEST, 72, [banquet, clinics, greyClinic, bankHouse, plot, paving], westClose,
    [[madhura, 37.4], [clinic, 26.8], [mayura, 29.7], [bank, 29.3], [stairs, 33], [shed, 17.6], [kiosk, 16.8]],
    { far: [banquet, clinics, greyClinic, bankHouse, plot], more(s, ctx) { for (let i = 0; i + 1 < hoarding.length; i++) { const y = ctx.ground.base(...hoarding[i]); s.addWall(...hoarding[i], ...hoarding[i + 1], y - 1, y + 2.4) } } }),
  group('allwyn-x-road', 'Allwyn X Roads, Gachibowli-Miyapur Road', ROAD, 96, [whiteHouse, skeleton, pinkHouse, stepped, kerbside], roadClose, [[wide, 32.2], [frame, 30.7], [pink, 32], [flats, 30.6]], { far: [whiteHouse, skeleton, pinkHouse, stepped] }),
  group('allwyn-x-mall', 'SMR Vinay Metro Mall and its neighbour', EAST, 72, [metroMall, whiteHotel], eastClose, [[mall, 43], [hotel, 41.6]], { reach: 380 }),
  group('allwyn-x-slab', 'Apartment slab and petrol station on NH 65', SLAB, 74, [slabShell, ...stacks, petrol], null, [[slab, 56.5]],
    { far: [slabShell, petrol], reach: 380, more(s, ctx) { for (const z of [101.6, 108.4, 114.6]) { const y = ctx.ground.base(-983.6, z); s.addWall(-983.6, z - 2.2, -983.6, z + 2.2, y - 1, y + 5) } } }),
]
export default each[0]
