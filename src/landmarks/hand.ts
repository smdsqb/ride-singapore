// Landmarks on a phone or tablet. No three.js: tests/device.test.ts asks it.
import type { Spot } from './plan.ts'
/** Triangles of all places together, the massings of all of them (about 115,000) included; 400,000 on a desktop. Within `calm` metres detail stays whatever the limit says. guess: not measured on a phone. */
export const HAND = { phone: { limit: 190e3, calm: 40 }, tablet: { limit: 240e3, calm: 60 } }
/**
 * plan() lets nothing within 150 m change while it is in the picture, limit or not, and beside Knowledge City that alone is several hundred thousand triangles. A phone cannot have that: here the places
 * that show least go back to their massing until the limit is kept, and only what is within `calm` metres is safe. So on a phone a building may gain its detail in view. Comes after plan(), which sorts best first.
 */
export function trim(all: Spot[], sum: number, limit: number, calm: number): number {
  for (let i = all.length - 1; i >= 0 && sum > limit; i--) { const s = all[i]; if (s.want > 1 && s.gap >= calm / 2) { sum -= s.close; s.want = 1; s.due = Math.min(s.due, 1) } if (s.want && s.gap >= calm && sum > limit) { sum -= s.near - s.far; s.want = s.due = 0 } }
  return sum
}
