import type { Marks } from '../../people/marks'
// Where people and vehicles stop at the hotel. Gates and drives are mapped; guess: the numbers.
export const PEOPLE: Marks = {
  work: [{ x: 290.6, z: 577.6, h: 37, n: 1, note: 'guard at the drive in' }, { x: 247.5, z: 572.4, h: 0, n: 2, note: 'doormen under the prow' }, { x: 281.6, z: 626.6, h: 120, n: 1, note: 'guard at the service gate' }],
  wait: [{ x: 238.5, z: 571.5, h: 0, n: 3, hours: [7, 23], note: 'guests waiting for a car under the prow' }],
}
export const VEHICLES: Marks = { drop: [{ x: 252.6, z: 563.6, h: 215, n: 2, note: 'cars at the drop-off' }], gate: [{ x: 296.4, z: 572.6, h: 217, n: 1, note: 'drive in' }] }
