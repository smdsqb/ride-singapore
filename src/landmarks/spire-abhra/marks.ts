import type { Marks } from '../../people/marks'
// Where people and vehicles stop before the Spire and at Abhra's gate. Seen: guards and tea drinkers by the stair in the street frames of 2020 and 2026, a white and red van in the aerial view. guess: the numbers.
export const PEOPLE: Marks = {
  work: [{ x: 223.1, z: 539, h: 38, n: 1, note: 'guard at the east drive of the Spire' }, { x: 164.4, z: 468.6, h: 38, n: 1, note: "guard at Abhra's gate cabin" }, { x: 47, z: 466.4, h: 310, n: 1, note: 'guard at the entry block, Knowledge City Road' }],
  wait: [{ x: 199.6, z: 505.8, h: 38, n: 5, hours: [8, 22], note: 'office workers waiting for a cab at the footpath' }],
  view: [{ x: 175.6, z: 527.5, h: 38, n: 4, hours: [10, 19], note: 'break under the columns' }],
}
export const VEHICLES: Marks = {
  delivery: [{ x: 166.7, z: 502.2, h: 128, n: 1, note: 'white and red van beside the garden' }],
  gate: [{ x: 153.7, z: 465.9, h: 38, n: 2, note: "Abhra's main gate" }, { x: 225.5, z: 530, h: 218, n: 2, note: 'east drive of the Spire' }],
}
