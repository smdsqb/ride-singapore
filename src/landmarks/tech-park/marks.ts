import type { Marks } from '../../people/marks'
// Where people and vehicles stop in front of Block A. Seen in April and October 2026, see docs/research/landmarks/tech-park.md, section 5. guess: the numbers.
// The bus bay really is at u 154; the ride starts there, so its cabs and shuttles stop 30 m further on.
export const PEOPLE: Marks = {
  work: [
    { x: 32.2, z: 315.5, h: 218, n: 1, note: 'guard at the drive of gate 2' },
    { x: 57.5, z: 331.8, y: 31.45, h: 218, n: 1, note: 'guard at the desk under the white parasol, gate 3' },
    { x: -71.2, z: 232.8, h: 218, n: 1, note: 'guard at gate 1' },
  ],
  wait: [
    { x: 55.5, z: 341.9, h: 218, n: 9, note: 'waiting for an auto or a cab at gate 3' },
    { x: 67.5, z: 334, y: 31.45, h: 218, n: 5, hours: [8, 22], note: 'office workers on the plaza before the entrance (guess)' },
    { x: -25.9, z: 278.1, h: 218, n: 5, note: 'waiting for the shuttle and cabs, bus bay' },
  ],
}
export const VEHICLES: Marks = {
  autos: [{ x: 54.6, z: 347.2, h: 128, n: 7, note: 'row of autos at the kerb, gate 3' }],
  twoWheelers: [{ x: 39.8, z: 335.3, h: 128, n: 6, note: 'riders waiting at the kerb' }],
  drop: [{ x: -29.5, z: 282.7, h: 128, n: 2, note: 'drop-off for cabs and shuttle buses' }],
  gate: [{ x: 37.0, z: 320.2, h: 38, n: 2, note: 'gate 2, garage' }, { x: -75.8, z: 231.5, h: 38, n: 2, note: 'gate 1' }],
}
