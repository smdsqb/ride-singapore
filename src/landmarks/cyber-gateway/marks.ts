// Where people and vehicles belong at Cyber Gateway, in world metres. Data for the crowd and traffic systems; nothing is drawn from it.
import type { Marks } from '../../people/marks'
export const PEOPLE: Marks = {
  wait: [{ x: -606.2, z: -912.5, h: 104, n: 8, note: 'bus stop on the main road, waiting for bus or auto (photo of 2024)' }],
  work: [{ x: -621.6, z: -983.6, h: 108, n: 1, note: 'guard at the gate to the main road, guess' }, { x: -639.8, z: -897.8, h: 198, n: 1, note: 'guard at the south gate, guess' }],
  exit: [{ x: -632.5, z: -948, h: 108, n: 8, note: 'people come out of the court through the great gate' }],
}
export const VEHICLES: Marks = { autos: [{ x: -602.6, z: -897.5, h: 14, n: 3, note: 'three autos before the bus stop (photo of 2024)' }] }
