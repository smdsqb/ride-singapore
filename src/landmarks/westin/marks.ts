import type { Marks } from '../../people/marks'
// Who stands and what stops round the Westin. guess: all numbers; porch, both drives and the gatehouse are where the model has them (docs/research/landmarks/westin.md).
export const PEOPLE: Marks = {
  work: [{ x: -152.3, z: -464.6, h: 190, n: 2, note: 'doormen beside the desk under the porch' }, { x: -76.7, z: -459.9, h: 170, n: 1, note: 'guard at the gatehouse on Huda Techno Enclave Road' }],
  wait: [{ x: -145.7, z: -462.7, h: 190, n: 5, hours: [7, 23], note: 'guests with bags waiting for a cab at the porch' }],
}
export const VEHICLES: Marks = {
  drop: [{ x: -148.6, z: -456.9, h: 101, n: 2, note: 'cars that set guests down on the upper drive under the porch' }],
  cabs: [{ x: -118.5, z: -453.4, h: 101, n: 3, row: 101, note: 'cabs waiting at the N edge of the upper drive, E of the porch' }],
}
