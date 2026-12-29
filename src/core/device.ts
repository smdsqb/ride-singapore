// What is it that the game runs on? A phone, a tablet, or a machine with keyboard and mouse (null). No three.js, no DOM: tests/device.test.ts asks it.
export type Device = 'phone' | 'tablet' | null
export interface Facts { /** the main pointer is a finger */ coarse: boolean; /** fingers at once */ touch: number; /** smaller side of the screen in CSS pixels */ side: number; /** GB as the browser tells it, 0 when it does not (Safari, Firefox) */ memory: number; /** longer side of the screen */ long?: number; /** screen pixels to a CSS pixel */ ratio?: number }
/** An iPad calls itself a Macintosh, so the user agent is not asked. A laptop with a touch screen has a fine main pointer and stays a laptop; a touch wall larger than any tablet does too. */
export const device = (f: Facts): Device => !f.coarse || f.touch < 1 || !(f.side > 0) || f.side > 1100 ? null : f.side < 600 ? 'phone' : 'tablet'
/**
 * iPhones never say how much memory they have, but some screens only came with 8 GB or more: 402x874 and 440x956 (16 Pro, 16 Pro Max: 8 GB, MacRumors 9 September 2024), 420x912 (Air).
 * guess: what came later with the same screens (17, 17 Pro, Air) has no less. 393x852 and 430x932 are shared by phones of 6 and 8 GB and stay out; there the menu decides.
 */
const LARGE = new Set(['402x874', '420x912', '440x956'])
export const strong = (f: Facts): boolean => device(f) === 'phone' && !f.memory && f.ratio === 3 && LARGE.has(`${f.side}x${f.long}`)
export const facts = (): Facts => ({ coarse: matchMedia('(pointer: coarse)').matches, touch: navigator.maxTouchPoints || 0, side: Math.min(screen.width, screen.height), memory: (navigator as any).deviceMemory || 0, long: Math.max(screen.width, screen.height), ratio: devicePixelRatio })
