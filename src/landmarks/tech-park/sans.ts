import type { Mesher } from '../../core/mesh'
import { words, wordsWidth } from '../../build/letters'
/** Upright letters in upper and lower case for the names on this building: the shared strokes of src/build/letters.ts, centred and narrowed to the width of the real sign. */
const GAP = 0.2
/** Width at cap height h; `sx` narrows the letters. */
export const width = (s: string, h: number, sx = 1, weight = 0.15) => wordsWidth(s, h, weight, GAP) * sx
/** Raised letters on the plane facing +z, centred on x, standing on y. `sides` false leaves the edges of the strokes out. */
export function sans(m: Mesher, s: string, x: number, y: number, z: number, h: number, depth = 0.1, weight = 0.15, sides = true, sx = 1) {
  const at = (p: readonly number[]) => [x + p[0] * sx, p[1], p[2]] as [number, number, number], pen = { quad: (a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[]) => m.quad(at(a), at(b), at(c), at(d)) } as unknown as Mesher
  words(pen, s, 0, y, sides ? z : z + depth, h, { w: weight, d: sides ? depth : 0, mid: true, gap: GAP })
}
