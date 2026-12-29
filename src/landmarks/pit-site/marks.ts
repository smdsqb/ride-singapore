// People and vehicles at the building site. Form: src/landmarks/README.md, "Marks". Seen in the owner's picture 35: four to six buses and lorries in a row beside the fence of Dallas Centre Road. guess: numbers of people, hours.
import type { Marks } from '../../people/marks'
export const PEOPLE: Marks = {
  work: [{ x: -482.5, z: 88.5, h: 50, n: 2, note: 'guards at the fence of the site, Dallas Centre Road' }, { x: -553, z: 160.5, h: 50, n: 2, hours: [7, 20], note: 'site staff in helmets at the fence' }],
  wait: [{ x: -514, z: 121.5, h: 50, n: 6, hours: [7, 19], note: 'workers on a break beside the parked buses' }],
}
export const VEHICLES: Marks = {
  buses: [{ x: -534, z: 145, h: 41, n: 2, row: 41, gap: 13, note: 'parked staff buses at the fence, picture 35' }, { x: -505, z: 113, h: 41, n: 2, row: 41, gap: 13, note: 'parked staff buses at the fence, picture 35' }],
  trucks: [{ x: -487, z: 98, h: 41, n: 2, row: 41, gap: 10, note: 'lorries waiting at the fence, picture 35' }],
}
