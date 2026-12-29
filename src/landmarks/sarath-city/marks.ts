// Where people and vehicles belong around the mall, in world metres (x east, z south). Data for the crowd and the traffic; nothing is drawn from it.
import type { Marks } from '../../people/marks'
// guess: numbers of people; photo _50485 shows seats before the planters and riders of delivery firms, photo _20783 the board of the cab and auto stand
export const PEOPLE: Marks = {
  queue: [{ x: -1953.2, z: -2147.0, h: 294, n: 7, note: 'security arch, left' }, { x: -1949.3, z: -2155.6, h: 294, n: 7, note: 'security arch, right' }], wait: [{ x: -1947.4, z: -2135.1, h: 114, n: 10, note: 'cab and auto pick-up' }, { x: -1940.6, z: -2158.9, h: 200, n: 6, note: 'friends meeting beside the doors' }, { x: -2069.4, z: -2112.6, h: 204, n: 5, note: 'app cab riders at the south door' }],
  work: [{ x: -1951.1, z: -2151.2, h: 114, n: 2, note: 'guards at the doors' }], exit: [{ x: -1951.5, z: -2151.4, h: 114, n: 8, note: 'middle doors' }],
}
export const VEHICLES: Marks = { autos: [{ x: -1952.2, z: -2117.6, h: 24, n: 5, note: 'auto stand along the lane' }], cabs: [{ x: -1930.0, z: -2166.8, h: 24, n: 4, note: 'app cabs along the lane' }], drop: [{ x: -2070.7, z: -2109.7, h: 294, n: 3, note: 'drop-off before the south door' }] }
