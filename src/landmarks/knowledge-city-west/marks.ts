// Where people and vehicles belong on the Knowledge City Road side. World metres (x east, z south), form: src/landmarks/README.md, "Marks".
// Seen in street views of April 2026 (docs/research/corridor-knowledge.md): "autos and bikes crowd the gate" (A 1400), six to eight motorbikes in a row (A 1450), people sitting on the kerb at gate 7 (A 1750).
// guess: exact places, numbers n and hours; guards are put where the cabins are.
import type { Marks } from '../../people/marks'
import { WIDE } from './road.ts'
const OLD_PEOPLE: Marks = {
  work: [
    { x: -317.0, z: 598.5, h: 220, n: 2, note: 'guards at the booms of gate 11 and 10' },
    { x: -187.2, z: 707.1, h: 220, n: 1, note: 'guard at the cabin of gate 8' },
    { x: -292.5, z: 620.1, h: 220, n: 1, note: 'guard at gate 9, way out of the basement', hours: [7, 23] },
  ],
  wait: [
    { x: -328.9, z: 598.7, h: 220, n: 6, note: 'waiting for an auto or a cab beside gate 11', hours: [8, 22] },
    { x: -307.8, z: 610.8, h: 200, n: 4, note: 'colleagues on a break before the water wall', hours: [9, 20] },
    { x: -202.3, z: 703.6, h: 220, n: 4, note: 'waiting for a cab at gate 8', hours: [8, 23] },
    { x: -91.5, z: 612.5, h: 60, n: 4, note: 'people at the kerb of gate 7, looking out for a ride', hours: [8, 22] },
  ],
}
const OLD_VEHICLES: Marks = {
  autos: [
    { x: -336.6, z: 596.2, h: 129.6, n: 4, note: 'autos at the kerb before gate 11', hours: [7, 24] },
    { x: -209.5, z: 701.4, h: 129.6, n: 3, note: 'autos at the kerb before gate 8', hours: [7, 24] },
  ],
  twoWheelers: [{ x: -303.0, z: 616.0, h: 39.6, n: 8, note: 'six to eight motorbikes in a row before the water wall', row: 129.6, gap: 0.85 }],
  drop: [{ x: -312.0, z: 616.7, h: 129.6, n: 2, note: 'cabs stopping behind gate 10', hours: [8, 22] }],
  gate: [{ x: -321.3, z: 600.4, h: 39.6, n: 1, note: 'gate 11, way in' }, { x: -313.2, z: 607.1, h: 219.6, n: 1, note: 'gate 10, way out' }, { x: -291.8, z: 624.8, h: 219.6, n: 1, note: 'gate 9, way out of the basement' }, { x: -193.0, z: 706.6, h: 39.6, n: 1, note: 'gate 8' }],
}
/** The same on the wide road (road.ts), from the frame of front.ts; the last wait is the bus shelter before the ORWELL pavilion. */
const WIDE_PEOPLE: Marks = {
  work: [
    { x: -307.3, z: 591.6, h: 220, n: 1, note: 'guard at the boom of gate 11' }, { x: -302.6, z: 595.7, h: 220, n: 1, note: 'guard at the boom of gate 10' },
    { x: -184.9, z: 695.7, h: 220, n: 1, note: 'guard at the cabin of gate 8' }, { x: -280.3, z: 617.0, h: 220, n: 1, note: 'guard at gate 9, way out of the basement', hours: [7, 23] },
  ],
  wait: [
    { x: -326.1, z: 586.7, h: 220, n: 6, note: 'waiting for an auto or a cab beside gate 11', hours: [8, 22] }, { x: -292.1, z: 616.2, h: 200, n: 4, note: 'colleagues on a break before the water wall', hours: [9, 20] },
    { x: -192.6, z: 700.7, h: 220, n: 4, note: 'waiting for a cab at gate 8', hours: [8, 23] }, { x: -196.4, z: 696.7, h: 220, n: 4, note: 'waiting for a bus at the red shelter', hours: [7, 22] },
    OLD_PEOPLE.wait![3],
  ],
}
const WIDE_VEHICLES: Marks = {
  autos: [{ x: -335.6, z: 585.5, h: 130.2, n: 4, note: 'autos at the kerb before gate 11', hours: [7, 24] }, { x: -211.8, z: 690.0, h: 130.2, n: 3, note: 'autos at the kerb before gate 8', hours: [7, 24] }],
  twoWheelers: [{ x: -296.4, z: 610.4, h: 40.2, n: 8, note: 'six to eight motorbikes in a row before the water wall', row: 130.2, gap: 0.85 }],
  drop: [{ x: -304.2, z: 612.0, h: 130.2, n: 2, note: 'cabs stopping behind gate 10', hours: [8, 22] }],
  gate: [{ x: -314.3, z: 592.2, h: 40.2, n: 1, note: 'gate 11, way in' }, { x: -302.7, z: 602.0, h: 220.2, n: 1, note: 'gate 10, way out' }, { x: -279.9, z: 619.9, h: 220.2, n: 1, note: 'gate 9, way out of the basement' }, { x: -184.3, z: 701.9, h: 40.2, n: 1, note: 'gate 8' }],
}
export const PEOPLE = WIDE ? WIDE_PEOPLE : OLD_PEOPLE, VEHICLES = WIDE ? WIDE_VEHICLES : OLD_VEHICLES
