// Where people stand on the cable bridge, and the two-wheelers they came on. World metres (x east, z south, y up), form: src/landmarks/README.md, "Marks".
// Places from the lead, on the finished model: 0.44 m inside the outer ripple rail (12.28 m from the axis). They look away from the road, over the water.
// How many come at which hour follows the crowd's daily curve for the bridge (busiest 17 to 21 h, docs/research/street/people.md). guess: the numbers n.
import type { Marks } from '../../people/marks'
const S = 165.7, N = 345.7 // square to the axis, which runs to 75.7 degrees (frame.ts, W pylon to E pylon)
export const PEOPLE: Marks = {
  view: [
    { x: 720.6, y: 22.2, z: 714.3, h: S, n: 3, note: 'south rail, main span' }, { x: 732.2, y: 22.2, z: 711.3, h: S, n: 2, note: 'south rail' }, { x: 748.7, y: 22.2, z: 707.1, h: S, n: 4, note: 'south rail, middle of the span' }, { x: 766.2, y: 22.3, z: 702.7, h: S, n: 3, note: 'south rail' },
    { x: 714.5, y: 22.2, z: 690.5, h: N, n: 2, note: 'north rail, main span' }, { x: 726.2, y: 22.2, z: 687.5, h: N, n: 3, note: 'north rail' }, { x: 742.6, y: 22.2, z: 683.3, h: N, n: 4, note: 'north rail, middle of the span' }, { x: 760.1, y: 22.3, z: 678.9, h: N, n: 2, note: 'north rail' },
    { x: 553, y: 21.4, z: 757, h: S, n: 3, note: 'west end, south rail' }, { x: 546.9, y: 21.4, z: 733.2, h: N, n: 2, note: 'west end, north rail' },
    { x: 640.2, y: 22, z: 734.8, h: S, n: 2, note: 'by the west pylon' }, { x: 851.2, y: 22.5, z: 655.7, h: N, n: 2, note: 'by the east pylon' },
  ],
}
// Beside them on the carriageway, 10.3 m from the axis: 0.45 m off the kerb. Traffic keeps left, so the north side faces east and the south side west.
const E = 75.7, W = 255.7, hours: [number, number] = [17, 22], note = 'stopped at the kerb to look at the water'
export const VEHICLES: Marks = {
  twoWheelers: [
    { x: 720.1, y: 22.2, z: 712.4, h: W, n: 2, row: W, gap: 2.4, hours, note }, { x: 748.2, y: 22.2, z: 705.2, h: W, n: 3, row: W, gap: 2.4, hours, note }, { x: 765.7, y: 22.3, z: 700.8, h: W, n: 2, row: W, gap: 2.4, hours, note },
    { x: 726.7, y: 22.2, z: 689.4, h: E, n: 2, row: E, gap: 2.4, hours, note }, { x: 743.1, y: 22.2, z: 685.2, h: E, n: 3, row: E, gap: 2.4, hours, note }, { x: 552.5, y: 21.4, z: 755.1, h: W, n: 1, hours, note },
  ],
}
