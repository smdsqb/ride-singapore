import type { Mesher } from '../../core/mesh'
import { front, north, south } from './facade'
import { X, W, Y } from './frame'
import { sans, width } from './sans'
/** Names on the top band, right side, right order and right places as they hung in April 2026. Real names in plain lettering, no logo shapes copied. Faces only: they hang 60 m up. */
const WHITE = 0xf1f3f4, paint = (m: Mesher, col: number, glow = 0.85) => m.look({ col, rough: 0.5, glow, age: 0.1 })
/** A name from u0 to u1 as measured, h high. */
const name = (m: Mesher, s: string, u0: number, u1: number, y: number, z: number, h: number, wt = 0.17) => sans(m, s, X((u0 + u1) / 2), y, z, h, 0.1, wt, false, (u1 - u0) / width(s, h))
const bar = (m: Mesher, x: number, y: number, w: number, h: number, z: number) => m.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z])
const round = (m: Mesher, x: number, y: number, r: number, z: number, n = 10) => { const c = m.v(x, y, z, 0, 0, 1, 0, 0); let p = 0; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, q = m.v(x + Math.cos(t) * r, y + Math.sin(t) * r, z, 0, 0, 1, 0, 0); if (i) m.tri(c, p, q); p = q } }
/** CapitaLand with the curved stroke below it. */
function capita(m: Mesher, x: number, z: number, w: number) {
  const h = w * 0.225; paint(m, WHITE); sans(m, 'CapitaLand', x + 0.1, Y(60.4), z, h, 0.1, 0.16, false, w * 0.97 / width('CapitaLand', h)); const n = 7
  for (let i = 0; i < n; i++) { const p = (t: number, k: number) => [x - w * 0.5 + w * t, Y(59.35) + 0.85 * Math.sin(t * 1.75) - 0.02 + k * 0.17 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)), z + 0.1] as const; m.quad(p(i / n, -1), p((i + 1) / n, -1), p((i + 1) / n, 1), p(i / n, 1)) }
}
function two(m: Mesher, a: string, b: string, x: number, y: number, z: number, h: number, wt = 0.16) { sans(m, a, x, y + h * 1.4, z, h, 0.1, wt, false); sans(m, b, x, y, z, h, 0.1, wt, false) }
/** Two lines: U and a dot over ST. guess: the exact spacing; seen small and dotted. */
function ust(m: Mesher, x: number, y: number, z: number, h: number) { sans(m, 'U', x - h * 0.45, y + h * 1.25, z, h, 0.1, 0.22, false); sans(m, 'ST', x, y, z, h, 0.1, 0.22, false); round(m, x + h * 0.42, y + h * 1.7, h * 0.2, z + 0.1, 8) }
/** EY: white on black under a yellow beam. */
function ey(m: Mesher, x: number, z: number, k: number, plate: boolean) {
  if (plate) { m.look({ col: 0x17181b, rough: 0.5 }).box(x, Y(59), z, 3.4 * k, 3 * k, 0.12, 'nb') }
  paint(m, WHITE); sans(m, 'EY', x - 0.35 * k, Y(59.3), z + 0.08, 1.35 * k, 0.05, 0.24, false); paint(m, 0xf4b41c); const y = Y(59.3) + 1.6 * k; m.quad([x - 1.1 * k, y, z + 0.13], [x + 1.4 * k, y + 0.05, z + 0.13], [x + 1.4 * k, y + 0.95 * k, z + 0.13], [x - 1.1 * k, y + 0.02, z + 0.13])
}
export const signs = (m: Mesher) => {
  front(m, () => {
    const z = 0.45; capita(m, X(5.35), z, 6.1)
    paint(m, 0x3557c9); name(m, 'LSEG', 28.7, 34.4, Y(59.6), z, 1.9, 0.19); for (let i = 0; i < 4; i++) bar(m, X(35.9) + (i - 1.5) * 0.5, Y(59.6) + (i % 2) * 0.5, 0.34, 1.35, z + 0.1)
    paint(m, WHITE); name(m, 'Bristol Myers Squibb', 43.5, 53.4, Y(60.35), z, 0.98); bar(m, X(54), Y(60.3), 0.32, 1.1, z + 0.1)
    paint(m, WHITE); name(m, 'RYAN', 70.2, 76.4, Y(59.6), z, 1.95, 0.24); { const x = X(77.6); m.quad([x - 0.9, Y(59.6), z + 0.1], [x - 0.3, Y(59.6), z + 0.1], [x + 0.95, Y(61.5), z + 0.1], [x + 0.35, Y(61.5), z + 0.1]) }
    paint(m, 0xd8232f); name(m, 'COSTCO', 85.1, 90.1, Y(60.55), z, 1.1, 0.26); paint(m, 0x2456a8); for (let i = 0; i < 3; i++) bar(m, X(88.4), Y(59.85) + i * 0.17, 3.2, 0.1, z + 0.1)
    ey(m, X(93.1), z, 1, true); paint(m, WHITE); name(m, 'Cloud4C', 103.1, 106.6, Y(60.1), z, 0.9); ust(m, X(109), Y(59.3), z, 1.1)
    paint(m, 0xe8482c); { const x = X(125.4); m.quad([x - 0.7, Y(60.4), z + 0.1], [x, Y(59.5), z + 0.1], [x + 0.7, Y(60.4), z + 0.1], [x, Y(61.4), z + 0.1]) } paint(m, WHITE); name(m, 'VXI', 121, 124.4, Y(59.7), z, 1.6, 0.2)
    paint(m, WHITE); name(m, 'WARNER BROS.', 135.6, 142.9, Y(60.65), z, 0.98, 0.19); name(m, 'DISCOVERY', 137, 142.9, Y(59.3), z, 0.98, 0.19); paint(m, 0xc9a24a); round(m, X(144.1), Y(60.5), 0.95, z + 0.1)
  })
  south(m, () => { capita(m, 4.45, 0.3, 6.9); ey(m, 24.6, 0.2, 1.05, false)
    paint(m, 0x4a68d8); sans(m, 'LSEG', 24.9, Y(55.6), 0.2, 1.3, 0.1, 0.19, false); for (let i = 0; i < 3; i++) bar(m, 21.6 + i * 0.36, Y(55.6) + (i % 2) * 0.35, 0.24, 0.95, 0.3) }) // LSEG on the same shaft: aerial pictures of 2026; guess: under EY, its size
  // guess: size of the three stacked signs on the north-west shaft; their order is seen
  north(m, () => { const x = W - 24.8; paint(m, WHITE); two(m, 'WARNER BROS.', 'DISCOVERY', x, Y(58.6), 0.2, 0.62, 0.19); sans(m, 'KANTAR', x, Y(55.6), 0.2, 1.05, 0.1, 0.2, false); ust(m, x, Y(51.2), 0.2, 1.25) })
}
