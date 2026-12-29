import type { Marks } from '../../people/marks'
// Who stands and what stops round iLabs. guess: all numbers; cabins, gates and drives are seen on the aerials of 2026 and on frames of 2020 (docs/research/landmarks/ilabs.md, section 7).
export const PEOPLE: Marks = {
  work: [{ x: 396.6, z: 553.2, h: 290, n: 1, note: 'guard at the cabin of the upper gate' }, { x: 505.8, z: 603.6, h: 215, n: 1, note: 'guard at the cabin of the lower gate' }],
  wait: [{ x: 456.5, z: 597.8, h: 60, n: 6, hours: [8, 21], note: 'office workers before the hall in the east bay (guess)' }, { x: 390, z: 541.5, h: 20, n: 5, note: 'waiting for a cab or an auto at the upper gate' }],
}
export const VEHICLES: Marks = {
  twoWheelers: [{ x: 445.6, z: 590.2, h: 25, n: 12, row: 115, note: 'row along the east side' }],
  cars: [{ x: 519.6, z: 636.5, h: 250, n: 5, row: 160, note: 'cars on the paved yard below the round end' }],
  gate: [{ x: 389.8, z: 547, h: 187, n: 2, note: 'upper gate' }, { x: 505.5, z: 597.6, h: 215, n: 2, note: 'lower gate' }],
}
