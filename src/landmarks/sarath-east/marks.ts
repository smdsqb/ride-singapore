// Where people and vehicles belong before the row east of the flyover. World metres, form: src/landmarks/README.md, "Marks". Parked cars and two-wheelers on the forecourts are seen on the owner's picture 38; guess: the numbers n and the hours.
import type { Marks, Spot } from '../../people/marks'
export const SPOTS: Spot[] = [{ at: 'door', x: -1922.5, z: -2010.2, h: 298, w: 3, n: 3, note: 'silver showroom, supermarket door' }, { at: 'door', x: -1886.2, z: -2104, h: 295, w: 2, note: 'Al Taza' }, { at: 'door', x: -1874.5, z: -2093.5, h: 300, w: 2.4, n: 2, hours: [12, 24], note: 'Barbeque Nation' }]
export const PEOPLE: Marks = { work: [{ x: -1929, z: -2010, h: 298, n: 1, hours: [9, 23], note: 'guard at the forecourt of the showroom' }, { x: -1878, z: -2090, h: 300, n: 1, hours: [12, 24], note: 'valet at Barbeque Nation' }] }
export const VEHICLES: Marks = {
  cars: [{ x: -1933.5, z: -2006, h: 298, n: 5, row: 28, gap: 2.8, note: 'forecourt of the silver showroom' }, { x: -1922, z: -2046, h: 298, n: 4, row: 28, gap: 2.8, note: 'before the car dealers' }, { x: -1864.5, z: -2136, h: 298, n: 4, row: 28, gap: 2.8, note: 'before the white office row' }],
  twoWheelers: [{ x: -1893, z: -2071.5, h: 298, n: 8, row: 28, gap: 0.8, hours: [9, 22], note: 'behind the board of the dealers' }, { x: -1881.5, z: -2086.5, h: 298, n: 7, row: 28, gap: 0.8, hours: [11, 24], note: 'Barbeque Nation' }],
}
