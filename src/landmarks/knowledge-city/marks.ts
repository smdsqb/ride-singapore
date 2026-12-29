import type { Marks } from '../../people/marks'
// Where people belong before Octave. Seen in April 2026 (docs/research/corridor-knowledge.md, rows 350 and 500): people on the stone wall at the way in, crowds on the forecourt,
// people waiting for buses beyond the Novartis gate. guess: the numbers, which of the two low walls they sit on, and the guards (their cabins are seen, they are not).
// The forecourt lies at ground level, so no place needs a floor height.
export const PEOPLE: Marks = {
  sit: [{ x: 4.2, z: 352.2, h: 50, n: 4, hours: [8, 21], note: 'on the low stone wall beside the way out of Octave' }],
  wait: [
    { x: -7, z: 365.9, h: 39, n: 6, hours: [8, 22], note: 'office workers talking before the entrance of Octave' },
    { x: -110.7, z: 255.7, h: 39, n: 6, note: 'people waiting for buses' },
  ],
  work: [
    { x: 27.7, z: 375.9, h: 39, n: 1, note: 'guard at the glass cabin, way in' },
    { x: -44.9, z: 318.5, h: 309, n: 1, note: 'guard at the way out' },
  ],
}
