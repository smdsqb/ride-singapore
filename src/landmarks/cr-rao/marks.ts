// Where people and vehicles belong before the shops of Prof CR Rao Road. World metres, form: src/landmarks/README.md, "Marks".
// Parked cars and two-wheelers before both rows are seen in the owner's pictures 23 and 33. guess: the numbers, the hours and who stands where.
import type { Mark, Marks, Spot } from '../../people/marks'
/** Point s metres from A towards B and `out` metres before the front AB, as in frame.ts (which cannot be imported here). */
const at = (a: readonly [number, number], b: readonly [number, number], s: number, out: number) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / L, z = (b[1] - a[1]) / L; return { x: a[0] + x * s - z * out, z: a[1] + z * s + x * out } }
/** Fronts, left end first seen from the road; h = compass heading from the road to the shop. */
const PAK = [[-617.3, 1324.3], [-636.2, 1310.8]] as const, ICICI = [[-632.8, 1305.4], [-656.3, 1288.6]] as const, SHAH = [[-673.6, 1268.2], [-716, 1229]] as const
const ROW = [[-649.6, 1199.2], [-582, 1256]] as const, NORTH = [[-745, 1108.8], [-692, 1162.7]] as const, OPT = [[-523.4, 1310.5], [-503.2, 1327.5]] as const
const bikes = (l: readonly (readonly [number, number])[], s: number, n: number, h: number, note: string, out = 2.2): Mark => ({ ...at(l[0], l[1], s, out), h, n, gap: 0.78, hours: [9, 23], note })
const cars = (l: readonly (readonly [number, number])[], s: number, n: number, h: number, note: string, out = 4.6): Mark => ({ ...at(l[0], l[1], s, out), h, n, gap: 2.6, hours: [9, 23], note })
export const VEHICLES: Marks = {
  twoWheelers: [bikes(PAK, 6, 7, 216, 'before Zafrani Mandi'), bikes(ICICI, 6, 8, 216, 'before the bank'), bikes(SHAH, 9, 9, 223, 'before Ramana Fire Works'), bikes(SHAH, 33, 12, 223, 'before Shah Ghouse'), bikes(ROW, 10, 9, 40, 'Chetak showroom'), bikes(ROW, 32, 8, 40, 'Husle Lifestyle'), bikes(ROW, 65, 7, 40, 'Vensai Global'), bikes(ROW, 76, 6, 40, 'The Helmet Zone'), bikes(NORTH, 84, 9, 45, 'TVS showroom'), bikes(NORTH, 30, 6, 45, 'north shops'), bikes(OPT, 14, 7, 40, 'opticians')],
  cars: [cars(PAK, 16, 3, 216, 'forecourt, pictures 23 and 33'), cars(ICICI, 19, 4, 216, 'forecourt, pictures 23 and 33'), cars(SHAH, 21, 4, 223, 'forecourt, picture 23', 4.4), cars(ROW, 50, 3, 40, 'white cars before the row, picture 33')],
}
export const SPOTS: Spot[] = [
  { at: 'door', ...at(SHAH[0], SHAH[1], 40, 1.2), h: 43, w: 2.6, hours: [11, 24], note: 'Shah Ghouse' }, { at: 'riders', ...at(SHAH[0], SHAH[1], 50, 3), h: 43, note: 'delivery riders at Shah Ghouse' },
  { at: 'tea', x: -725.2, z: 1212.2, h: 228, note: 'Venkatesh Tea Shop' }, { at: 'tea', x: -476.6, z: 1353.8, h: 48, n: 4, note: 'Choudhury Pan Shop' },
]
