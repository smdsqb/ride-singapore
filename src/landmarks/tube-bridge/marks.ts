// Where people wait at the bridge. World metres; form: src/landmarks/README.md, "Marks". The stair foot itself is walked by the crowd over the deck net.
// Seen: people waiting for cabs at the kerb by both stairs (docs/research/corridor-knowledge.md, 50 m and 100 m, October 2026); motorbikes under the south piers (KartaView 2070394, 2078886).
// guess: the numbers n.
import type { Marks } from '../../people/marks'
export const PEOPLE: Marks = {
  exit: [{ x: 188.7, z: 494.4, h: 131, n: 5, note: 'foot of the south stair tube' }, { x: 211.1, z: 465.6, h: 131, n: 5, note: 'foot of the north stair tube' }],
  wait: [{ x: 191.9, z: 491.3, h: 38, n: 4, note: 'waiting for a cab beside the south stair' }],
}
export const VEHICLES: Marks = { twoWheelers: [{ x: 171.4, z: 477.9, h: 38, n: 4, row: 308, gap: 0.9, note: 'motorbikes under the south piers' }] }
