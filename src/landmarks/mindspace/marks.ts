// Where people and vehicles belong at the gates and doors of my blocks. World metres (x east, z south), form: src/landmarks/README.md, "Marks".
// Guard cabins stand where gates are modelled (yard.ts). Walkers with backpacks, autos and motorbikes: dossier, photos 30932 and 32581. guess: all numbers n, the hours and who waits where.
import type { Marks } from '../../people/marks'
export const PEOPLE: Marks = {
  work: [
    { x: -558.6, z: -348.2, h: 270, n: 1, note: 'guard at the main gate, way in, beside the north pier' }, { x: -558.6, z: -318.2, h: 90, n: 1, note: 'guard at the main gate, way out, on the footpath by the south pier' },
    { x: -491.8, z: -333.7, h: 202, n: 1, note: 'cabin at the west gate of 6' }, { x: -354.1, z: -335.9, h: 120, n: 1, note: 'cabin at the gate of 5' }, { x: -187.6, z: -405.1, h: 5, n: 1, note: 'cabin at the east gate of 9' },
    { x: -336.4, z: -524.9, h: 90, n: 1, note: 'cabin at the gate of 4' }, { x: -358, z: -684.9, h: 185, n: 1, note: 'cabin at the gate of 2B' },
  ],
  wait: [
    { x: -397.4, z: -228.6, h: 20, n: 7, note: 'waiting for a cab on the pavement before Mindspace Social', hours: [10, 23] }, { x: -390.6, z: -226.4, h: 0, n: 4, note: 'friends meeting under the letters of Mindspace Social', hours: [11, 24] },
    { x: -422.6, z: -303.4, h: 214, n: 6, note: 'colleagues outside the portal of 6', hours: [8, 21] }, { x: -357.6, z: -329.8, h: 210, n: 4, note: 'tea and phone break outside the gate of 5', hours: [9, 20] },
  ],
}
export const VEHICLES: Marks = {
  drop: [{ x: -425, z: -300, h: 124, n: 2, note: 'cabs stopping before the portal of 6', hours: [7, 23] }],
  gate: [{ x: -551, z: -344.1, h: 90, n: 1, note: 'main gate, way in' }, { x: -551, z: -330, h: 270, n: 1, note: 'main gate, way out' }],
}
