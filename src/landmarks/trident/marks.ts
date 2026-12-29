import type { Marks } from '../../people/marks'
// Who stands and what stops at the hotel and the cancer institute. guess: all numbers and hours; gate, drive, doors and steps are where the model has them (docs/research/landmarks/trident.md).
export const PEOPLE: Marks = {
  work: [{ x: -402.9, z: -1342.1, h: 295, n: 2, note: 'guards at the barrier beside the gatehouse' }, { x: -416.2, z: -1316.0, h: 65, n: 2, note: 'doormen in front of the glass doors under the north box' }, { x: -511.1, z: -981.2, h: 299, n: 1, note: 'guard at the steps of the cancer institute' }],
  wait: [{ x: -417.2, z: -1311.8, h: 65, n: 4, hours: [6, 23], note: 'guests with bags waiting for a cab at the doors' }, { x: -515.4, z: -973.9, h: 299, n: 8, hours: [8, 21], note: 'relatives and patients in front of the hospital, looking for an auto' }],
}
export const VEHICLES: Marks = {
  gate: [{ x: -397.0, z: -1337.7, h: 295, n: 2, note: 'way in from the main road, southern lane beside the board' }, { x: -393.6, z: -1350.0, h: 115, n: 2, note: 'way out to the main road' }],
  drop: [{ x: -412.7, z: -1313.7, h: 156, n: 2, note: 'cars that set guests down before the doors' }],
  autos: [{ x: -523.0, z: -968.9, h: 29, n: 3, note: 'autos before the hospital' }],
}
