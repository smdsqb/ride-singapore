// Where people and vehicles belong round Durgam Cheruvu. World metres (x east, z south), form: src/landmarks/README.md, "Marks".
// Seen: visitors before the ticket window and on the forecourt (durgam_cheruvu_76782 and the gate photo of 2018), rescue truck and scooter on the pavers (hydraa_near_durgam_cheruvu_lake),
// guard, scooters and push cart at the closed south entrance (durgam_cheruvu_18952). guess: exact places, numbers and hours; opening hours 5 to 9 and 16 to 20 are on the ticket board.
import type { Marks } from '../../people/marks'
export const PEOPLE: Marks = {
  queue: [{ x: 601.9, z: 206.6, h: 40, n: 5, note: 'at the ticket window of the park', hours: [16, 20] }],
  wait: [{ x: 609.5, z: 222.5, h: 220, n: 6, note: 'families on the forecourt, one has gone for the auto', hours: [16, 21] }, { x: 610.8, z: 227.5, h: 81, n: 4, note: 'taking pictures before the letters', hours: [7, 20] }],
  work: [{ x: 613.2, z: 212.4, h: 220, n: 1, note: 'guard at the open leaf of the gate', hours: [5, 21] }, { x: 576.6, z: 411.6, h: 230, n: 1, note: 'guard of the closed south entrance on his office chair' }, { x: 859.4, z: 689, h: 280, n: 2, note: 'boatmen at the shed', hours: [9, 19] }, { x: 941.2, z: 473, h: 280, n: 1, note: 'at the ticket kiosk of the boats', hours: [9, 19] }],
  view: [{ x: 611.5, z: 779, h: 95, n: 4, note: 'on the promenade, looking over the pitching at the bridge', hours: [6, 20], gap: 3 }, { x: 862, z: 224.6, h: 180, n: 3, note: 'at the hearts above the landing', hours: [7, 20] }, { x: 886, z: 428, h: 270, n: 3, note: 'at the tip of the jetty peninsula', hours: [9, 19] }],
  exit: [{ x: 613, z: 210.8, h: 220, n: 4, note: 'coming out through the gate', hours: [5, 21] }],
}
export const VEHICLES: Marks = {
  twoWheelers: [{ x: 603.4, z: 222.6, h: 40, n: 9, note: 'scooters on the pavers before the bollards', row: 130, gap: 0.85 }, { x: 568.4, z: 403.4, h: 60, n: 4, note: 'scooters at the closed south entrance', row: 150 }],
  cars: [{ x: 587.5, z: 414, h: 300, n: 3, note: 'cars in the small parking place by the lake walk', hours: [6, 21] }],
}
