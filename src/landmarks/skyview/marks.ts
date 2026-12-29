import type { Marks } from '../../people/marks'
// Guards at the mouths of the car parks and people waiting under the canopies are seen on photographs of 2022 and 2023. guess: numbers, hours and exact places.
// Heading 262 looks out of the building to the lane.
export const PEOPLE: Marks = {
  work: [
    { x: -844.4, z: 565.7, h: 262, n: 1, note: 'guard at the mouth of the car park, Skyview 10' },
    { x: -823.4, z: 733.3, h: 262, n: 1, note: 'guard at the mouth of the car park, Skyview 20' },
  ],
  exit: [
    { x: -835.8, z: 600.8, h: 262, n: 4, hours: [8, 22], note: 'north entrance of Skyview 10' },
    { x: -812.2, z: 790.4, h: 262, n: 4, hours: [8, 22], note: 'south entrance of Skyview 20' },
  ],
  wait: [
    { x: -838.8, z: 606.8, h: 262, n: 5, hours: [8, 22], note: 'waiting for a cab under the canopy of Skyview 10' },
    { x: -816.7, z: 785.5, h: 262, n: 5, hours: [8, 22], note: 'waiting for a cab under the canopy of Skyview 20' },
  ],
}
