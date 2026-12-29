// Sun City's tennis court between the mall and the south row, from the owner's picture 37; the ground falls 1 m across it, so it lies on a low terrace.
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { fine, on, type P, q } from '../kc-around/frame'
export const COURT: readonly P[] = [[-2158.5, -2174.5], [-2144, -2174.5], [-2144, -2203], [-2158.5, -2203]]
export const LEVEL = 34.8
export function court(m: Mesher) {
  m.look({ tex: 18, col: 0xa39f97, rough: 0.92, age: 0.85 }).wall(COURT, 33, LEVEL + 0.12, true); m.look({ tex: 17, col: 0x2c4f63, rough: 0.9, age: 0.5 }).cap([...COURT], LEVEL); if (!fine()) return
  const x = -2151.2, z = -2188.7, line = (cx: number, cz: number, w: number, d: number) => { m.quad([cx - w / 2, LEVEL + 0.012, cz + d / 2], [cx + w / 2, LEVEL + 0.012, cz + d / 2], [cx + w / 2, LEVEL + 0.012, cz - d / 2], [cx - w / 2, LEVEL + 0.012, cz - d / 2]) }
  m.look({ tex: 17, col: 0x2f73a6, rough: 0.88, age: 0.4 }); m.quad([x - 5.5, LEVEL + 0.006, z + 11.9], [x + 5.5, LEVEL + 0.006, z + 11.9], [x + 5.5, LEVEL + 0.006, z - 11.9], [x - 5.5, LEVEL + 0.006, z - 11.9])
  m.look({ col: 0xe9ebe8, rough: 0.8 }); for (const s of [-1, 1]) { line(x + s * 5.485, z, 0.07, 23.77); line(x + s * 4.115, z, 0.06, 23.77); line(x, z + s * 11.885, 10.97, 0.08); line(x, z + s * 6.4, 8.23, 0.06) } line(x, z, 0.06, 12.8)
  m.look({ tex: PATTERN.net, pitch: 0.06, fill: 0.3, col: 0x24282a }, BUCKET.CUT); on(m, [x - 6.4, z], [x + 6.4, z], L => { q(m, 0, L, LEVEL, LEVEL + 0.95, 0); q(m, L, 0, LEVEL, LEVEL + 0.95, 0) })
  m.look({ col: 0xe9ebe8, rough: 0.7 }).box(x, LEVEL + 0.93, z, 12.8, 0.06, 0.04, ''); m.look({ col: 0x3b5a4a, rough: 0.5, metal: 0.4 }); for (const s of [-1, 1]) m.bar([x + s * 6.4, LEVEL, z], [x + s * 6.4, LEVEL + 1.05, z], 0.04, 0.04, 6)
  // guess: height and mesh of the fence
  COURT.forEach((a, i) => { const b = COURT[(i + 1) % 4]; on(m, a, b, L => {
    m.look({ tex: PATTERN.chain, pitch: 0.06, fill: 0.16, col: 0x4c7a63 }, BUCKET.CUT); q(m, 0, L, LEVEL + 0.12, LEVEL + 3.4, -0.1); q(m, L, 0, LEVEL + 0.12, LEVEL + 3.4, -0.1); m.look({ col: 0x3b5a4a, rough: 0.5, metal: 0.4 }); const n = Math.round(L / 3); for (let k = 0; k < n; k++) m.bar([L * k / n, LEVEL + 0.12, -0.1], [L * k / n, LEVEL + 3.5, -0.1], 0.035, 0.035, 6); m.bar([0, LEVEL + 3.4, -0.1], [L, LEVEL + 3.4, -0.1], 0.03, 0.03, 4) }) })
}
