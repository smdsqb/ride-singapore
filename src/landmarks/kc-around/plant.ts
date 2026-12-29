import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN } from '../../core/mesh'
import { fine, on, type P, parapet, q, slab } from './frame'
import { cooler } from './kit'
/** The white blind block north of Inorbit (picture 04): a broad lower part with ribbed panels, a set-back upper part whose southern half hangs out over a ledge, green cooling towers and rows of condensers behind a ribbed screen on the roof. What is in it is not known; it looks like chiller and generator rooms. */
export const LOW: readonly P[] = [[386.6, 169.8], [404, 177.7], [420.1, 142.2], [402.7, 134.3]]
const LY = 26.6, TOP = 37.2, WHITE = 0xd9dad8
const D: P = [0.413, -0.911], E: P = [0.911, 0.413], at = (s: number, e: number): P => [386.6 + E[0] * e + D[0] * s, 169.8 + E[1] * e + D[1] * s]
export const UP: readonly P[] = [at(1.6, 0.4), at(1.6, 18), at(38, 18), at(38, 0.4)]
const wall = (m: Mesher, col = WHITE) => m.look({ tex: 18, col, rough: 0.86, age: 0.75 })
export function plant(m: Mesher) {
  for (let i = 0; i < 4; i++) on(m, LOW[i], LOW[(i + 1) % 4], L => {
    wall(m, i === 0 ? WHITE : 0xc6c7c5); q(m, 0, L, 8, LY, 0, 0, 0); slab(m, 0.4, L + 0.15, LY, LY + 0.5, -0.4, 0.15, ''); if (!fine()) return
    // ribbed panels and louvres between flat pilasters
    const n = Math.round(L / 6); for (let k = 0; k < n; k++) { const a = L * k / n + 0.7, b = L * (k + 1) / n - 0.7; if (k % 3 === 1) { m.look({ col: 0x43484a, rough: 0.8 }); q(m, a, b, 13.5, 16.8, 0.02); m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.55, col: 0x9ea3a3 }, BUCKET.CUT); q(m, a, b, 13.5, 16.8, 0.1) } wall(m, 0xb9bbba); for (let x = a; x < b; x += 1.05) slab(m, x, x + 0.28, 18.2, LY - 0.9, 0, 0.14, 'nb') }
    wall(m); for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.3, Math.max(0.3, L * k / n)); slab(m, x - 0.3, x + 0.3, 8, LY, 0, 0.18, 'nbt') } m.look({ tex: 26, col: 0x8b9294, rough: 0.5, metal: 0.4, age: 0.7 }); if (i !== 2) q(m, L / 2 - 2, L / 2 + 2, 10.2, 13.6, 0.2)
  })
  m.look({ tex: 20, col: 0x918d86, rough: 0.9, age: 0.9 }).cap(LOW, LY + 0.1)
  for (let i = 0; i < 4; i++) on(m, UP[i], UP[(i + 1) % 4], L => { wall(m, i ? 0xcfd0ce : WHITE); q(m, 0, L, LY, TOP, 0); if (i === 0) slab(m, -0.3, L + 1.5, 31.6, TOP, 0, 1.6, 'n'); if (i === 1) slab(m, 0, 18, 31.6, TOP, 0, 1.5, 'nw'); if (!fine()) return; m.look({ col: 0x9b9d9b, rough: 0.8, age: 0.8 }); for (let x = 6; x < L - 1; x += 6) slab(m, x - 0.03, x + 0.03, LY, 31.5, 0, 0.03, 'nbt'); if (i !== 3) for (const x of [L * 0.3, L * 0.72]) { m.look({ col: 0x2a2e30, rough: 0.5 }); q(m, x - 0.5, x + 0.5, 29.3, 30, 0.03) } })
  parapet(m, UP, TOP - 0.6, TOP, 0.25, WHITE, 0x8c8983)
  // ribbed screen on the north and west edge
  for (const [i, h] of [[2, 2.4], [3, 2.4]] as const) on(m, UP[i], UP[(i + 1) % 4], L => { m.look({ tex: 25, col: 0xc9cac6, rough: 0.6, metal: 0.3, age: 0.8 }); slab(m, 0, i === 3 ? L * 0.75 : L, TOP, TOP + h, -0.25, -0.15, 'b') })
}
export function machines(m: Mesher) {
  const put = (s: number, e: number, f: () => void) => { const [x, z] = at(s, e); m.push().move(x, TOP - 0.6, z).turn(24.4); f(); m.pop() }
  for (const [s, e] of [[4.4, 4.2], [4.4, 12.6], [10, 8.4], [10, 15]]) put(s, e, () => cooler(m, 5.2, 2.4, 3.6, 2, 0x8fbfa0)); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) put(17 + r * 5, 3 + k * 4, () => cooler(m, 2.9, 1.7, 2, 2, r % 2 ? 0xc4c7c3 : 0xaab0ae)); if (!fine()) return
  put(14, 9, () => { m.look({ tex: 28, rough: 0.5, metal: 0.6, age: 0.7 }); for (const z of [0, 0.6]) m.bar([-8, 0.7, z], [8, 0.7, z], 0.2, 0.2, 7) })
}
