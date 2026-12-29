import type { Marks } from '../../people/marks'
// Where people and vehicles stop along the row. Seen in October 2020 (guard on a chair and two-wheelers beside the white cabin, frame kv3095906_0028). guess: the numbers and hours.
const at = (x: number, z: number) => ({ x: Math.round((-174.3 + x * 0.7679 - z * 0.6406) * 10) / 10, z: Math.round((142.5 + x * 0.6406 + z * 0.7679) * 10) / 10 })
export const PEOPLE: Marks = {
  work: [{ ...at(-36.9, 10.1), h: 220, n: 1, note: 'guard on a chair beside the white cabin' }, { ...at(66.9, 7.4), h: 220, n: 1, note: "guard at Solitaire's second gate" }, { ...at(-88.9, 10.4), h: 220, n: 1, note: 'guard at the gate of N Heights' }],
  wait: [{ ...at(-117.4, 11.2), h: 40, n: 2, hours: [7, 23], note: 'at the ATM' }, { ...at(-12, 11), h: 220, n: 3, hours: [8, 21], note: 'waiting for a cab at the kerb' }],
}
export const VEHICLES: Marks = {
  twoWheelers: [{ ...at(-31.6, 10.6), h: 130, n: 4, note: 'two-wheelers on the footpath beside the cabin' }],
  drop: [{ ...at(-14, 13.3), h: 130, n: 2, note: "cabs before Solitaire's first gate" }],
  gate: [{ ...at(-4.8, 9), h: 40, n: 2, note: 'gate 1 of Solitaire' }, { ...at(64.4, 9), h: 40, n: 2, note: 'gate 2 of Solitaire' }, { ...at(-85.3, 9), h: 40, n: 2, note: 'gate of N Heights' }],
}
