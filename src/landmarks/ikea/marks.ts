// Where people and vehicles belong at IKEA, in world metres. Data for the crowd and traffic systems; nothing is drawn from it.
import type { Mark, Marks } from '../../people/marks'
// Frame of the building (s along the front, n out of it, see frame.ts) to world metres.
const A = 48 * Math.PI / 180, at = (s: number, n: number, h: number, count: number, note: string, more: Partial<Mark> = {}): Mark => ({ x: +(-806.7 + Math.sin(A) * s + Math.cos(A) * n).toFixed(1), z: +(-39.2 - Math.cos(A) * s + Math.sin(A) * n).toFixed(1), h, n: count, note, ...more })
export const PEOPLE: Marks = {
  queue: [at(104, -9, 228, 9, 'bag check at the doors in the open court, guess')],
  wait: [at(88, 12, 138, 10, 'cab and auto pick-up at the canopy edge, boxes and blue bags'), at(118, 11, 138, 7, 'families waiting for the car with trolleys, drop off'), at(20, 35, 138, 5, 'auto and bus on the main road footpath')],
  exit: [at(74.6, 4.8, 48, 10, 'foot of the steps from the Exit doors, blue bags and trolleys')],
  work: [at(-58.4, 24.6, 138, 2, 'guards at gate 2, photo 431'), at(-17.4, -4, 138, 3, 'loading houses, on the ground in front of the third'), at(158, -58, 98, 1, 'guard at gate 4')],
}
export const VEHICLES: Marks = {
  drop: [at(96, 14.9, 48, 4, 'drop-off lane along the canopy')], cars: [at(-47, -70, 318, 10, 'car park under the building'), at(-24, -70, 318, 12, 'car park under the building')],
  trucks: [at(-22.2, -1.5, 138, 1, 'truck at the second loading house, photo 431'), at(-12.5, -1.5, 138, 1, 'truck at the fourth loading house, photo 431')], gate: [at(-65, 25.5, 318, 1, 'gate 2, way in from the main road, photo 431')],
}
