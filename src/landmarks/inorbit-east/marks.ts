// Where people and vehicles belong between Inorbit Mall and the lake. World metres, form: src/landmarks/README.md, "Marks".
// Doors, courts and the parking ground stand where the model has them (docs/research/landmarks/inorbit-east.md). guess: the numbers n and the hours.
import type { Marks, Spot } from '../../people/marks'
export const SPOTS: Spot[] = [
  { at: 'door', x: 541, z: 406.5, h: 93, w: 2.8, note: 'Tanvi Towers, steps' }, { at: 'riders', x: 545, z: 421.5, h: 95, note: 'beside the parking ground' },
  { at: 'door', x: 528.6, z: 496.6, h: 111, w: 2.8, n: 2, hours: [12, 24], note: 'Akan, entrance arch' }, { at: 'door', x: 545.4, z: 366.6, h: 94, w: 2, n: 3, note: 'brown glass house' },
]
export const PEOPLE: Marks = { work: [{ x: 532.2, z: 499, h: 100, n: 1, hours: [11, 24], note: 'valet at Akan' }, { x: 541.6, z: 453.4, h: 95, n: 1, note: 'guard at the cabin of the parking ground' }] }
export const VEHICLES: Marks = {
  cars: [{ x: 532, z: 429.4, h: 90, n: 1, note: 'parking ground behind the blue fence (owner\'s picture)' }, { x: 531.6, z: 441, h: 90, n: 3, gap: 2.7, row: 0, note: 'same' }],
  twoWheelers: [{ x: 544.6, z: 411.4, h: 270, n: 6, row: 2, gap: 0.8, hours: [9, 21], note: 'forecourt of Tanvi Towers' }, { x: 549.6, z: 367, h: 270, n: 4, row: 2, gap: 0.8, hours: [9, 22], note: 'forecourt of the brown house' }],
}
