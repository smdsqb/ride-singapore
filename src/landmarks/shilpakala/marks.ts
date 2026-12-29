// Where people and vehicles belong (plain data, src/landmarks/README.md). World metres. Places from the aerial view 27; numbers are a guess.
import type { Marks } from '../../people/marks'
export const PEOPLE: Marks = {
  wait: [
    { x: -271.0, z: -1554.1, h: 51, n: 6, note: 'auto stand on the Kondapur road, view 27' },
    { x: -327.9, z: -1476.6, h: 289, n: 6, hours: [16, 22], note: 'visitors on the maze paving before the show' },
    { x: -332.6, z: -1489.6, h: 243, n: 4, hours: [16, 22], note: 'visitors on the maze paving' },
    { x: -347.9, z: -1481.7, h: 98, n: 5, y: 28.2, hours: [17, 22], note: 'before the door, top of the steps' },
  ],
  work: [
    { x: -259.7, z: -1525.3, h: 159, n: 1, note: 'gatekeeper beside his box' },
    { x: -349.7, z: -1487.4, h: 103, n: 1, y: 28.2, note: 'guard at the hall door' },
  ],
}
export const VEHICLES: Marks = {
  autos: [
    { x: -269.0, z: -1556.3, h: 319, n: 5, note: 'auto stand at the kerb of the Kondapur road, named on the map of view 27' },
  ],
  twoWheelers: [
    { x: -337.6, z: -1442.3, h: 55, n: 10, note: 'edge of the bare car park beside the service road' },
    { x: -308.0, z: -1569.5, h: 155, n: 8, note: 'car park north of the round building' },
  ],
}
