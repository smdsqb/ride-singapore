import type { Marks } from '../../people/marks'
// Where people and vehicles stop before Sattva Knowledge Park. guess: the numbers; the gates are mapped, the drop-off under the wave is seen in the aerial view of 2026.
export const PEOPLE: Marks = {
  work: [{ x: -472.4, z: 804.3, h: 262, n: 1, note: 'guard at the drive in' }, { x: -457.6, z: 876.2, h: 262, n: 1, note: 'guard at the drive out' }, { x: -464.6, z: 899.2, h: 262, n: 1, note: 'guard at gate 9' }],
  wait: [{ x: -457.5, z: 846, h: 90, n: 6, hours: [8, 22], note: 'office workers waiting for a cab at the drop-off' }, { x: -474.6, z: 817, h: 262, n: 4, note: 'waiting at the road beside the drive in' }],
}
export const VEHICLES: Marks = { drop: [{ x: -450.6, z: 838, h: 172, n: 2, note: 'drop-off under the wave' }], gate: [{ x: -476, z: 811, h: 98, n: 2, note: 'drive in' }] }
