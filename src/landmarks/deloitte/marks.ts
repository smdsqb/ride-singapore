import type { Marks } from '../../people/marks'
// Where people and vehicles stop at the two gates and in the court. Lanes and cabins as mapped and as seen in the owner's aerial picture 21. guess: numbers and hours.
const at = (x: number, z: number) => ({ x: Math.round((-1435 + x * 0.8499 - z * 0.527) * 10) / 10, z: Math.round((-500.9 + x * 0.527 + z * 0.8499) * 10) / 10 })
export const PEOPLE: Marks = {
  work: [{ ...at(43.6, -10), h: 302, n: 1, note: 'guard beside the north lodge' }, { ...at(55.4, 172), h: 122, n: 1, note: 'guard beside the south lodge' }],
  wait: [{ ...at(35.5, -25), h: 32, n: 4, hours: [8, 21], note: 'waiting for a cab at the north gate' }, { ...at(52, 70), h: 212, n: 5, hours: [11, 17], note: 'break in the court' }],
}
export const VEHICLES: Marks = { gate: [{ ...at(40, -21), h: 212, n: 3, note: 'north gate, lane beside tower 1' }, { ...at(61, -21), h: 32, n: 3, note: 'north gate, lane beside tower 2' }] }
