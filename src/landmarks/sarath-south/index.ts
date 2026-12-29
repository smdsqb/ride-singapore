// South and east of Sarath City Capital Mall, in three groups that load for themselves: Aditya Eternia with its gates, Signature Towers with its forecourt, and the building plot between the mall's street and the
// Kothaguda-Kondapur Flyover (fence, earth, machines, sheds, the bare concrete house). Dossier: docs/research/landmarks/sarath-south.md. Modelled in world metres (frame.ts).
import type { Landmark, Part } from '../index'
import type { Mesher } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { EAVE, GATES, PIECES, RING as HOME, gates, shelterAt, top } from './eternia'
import { along, detail, dist, ground, type P } from './frame'
import { D, F, H0, H1, corner, frame, walls, waves } from './house'
import { FENCES, earth, fences, machines, rocks, sheds } from './pit'
import { FLOORS, RING as TOWER, TOP, forecourt, roof, shops } from './signature'
type Fn = (m: Mesher, ctx: Ctx) => void
const world = (at: P, f: Fn): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); try { f(m, ctx) } finally { m.pop() } }
const ring = (s: Solids, p: readonly P[], y0: number, y1: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) })
function group(id: string, name: string, at: P, r: number, near: readonly Fn[], solids: (s: Solids, ctx: Ctx) => void): Landmark {
  const parts = near.map(f => world(at, f)); return { id, name, at: [at[0], at[1]], r, reach: 330, near: parts[0], parts: parts.slice(1), far: world(at, (m, ctx) => { detail(false); try { for (const f of near) f(m, ctx) } finally { detail(true) } }), solids }
}
const ETERNIA: readonly Fn[] = [...PIECES, top, gates], SIGNATURE: readonly Fn[] = [...FLOORS, shops, roof, forecourt], SITE: readonly Fn[] = [fences, earth, rocks, machines, sheds, frame, walls, waves]
const eternia = (s: Solids, ctx: Ctx) => { ring(s, HOME, 36, EAVE); for (const [x, z] of GATES) for (const k of [-1, 1]) s.addCircle(x - 0.5 * k * 4.35, z + 0.866 * k * 4.35, 0.95, 36, 47)
  const a: P = [-1945.5, -1970.1], b: P = [-1979.1, -1911.9]; for (let i = 0; i < 4; i++) { const p = along(a, b, 10 + 10.5 * i, 9.8), q = along(a, b, 20.5 + 10.5 * i, 9.8), g = ground(ctx, p); s.addWall(p[0], p[1], q[0], q[1], g - 1, g + 1.9) } const e: P = [shelterAt[0] - 4, shelterAt[1] + 6.93], g = ground(ctx, shelterAt), u = along(shelterAt, e, 0, -0.8), v = along(shelterAt, e, 8, -0.8); s.addWall(u[0], u[1], v[0], v[1], g - 0.5, g + 2.5) }
const signature = (s: Solids) => ring(s, TOWER, 38, TOP)
const site = (s: Solids, ctx: Ctx) => {
  for (const f of FENCES) for (let i = 0; i + 1 < f.length; i++) { const a = f[i], b = f[i + 1], L = dist(a, b), n = Math.max(1, Math.round(L / 12)); for (let k = 0; k < n; k++) { const p = along(a, b, L * k / n), q = along(a, b, L * (k + 1) / n), g = [ground(ctx, p), ground(ctx, q)]; s.addWall(p[0], p[1], q[0], q[1], Math.min(...g) - 0.5, Math.max(...g) + 2.7) } }
  ring(s, [H0, H1, corner(dist(H0, H1), -D), corner(0, -D)], 34, F[3]); s.addCircle(corner(34, 1.8)[0], corner(34, 1.8)[1], 2.7, 34, 54); for (const [x, z, r] of [[-2030, -2023, 2.2], [-2019, -2031.5, 2.2], [-2002, -2020, 2], [-2052, -2001, 3.4], [-2039, -2003, 3.5]] as const) s.addCircle(x, z, r, 34, 42)
  for (const [a, b] of [[[-2066.1, -2079.6], [-2055.9, -2075.4]], [[-2050.7, -2073.9], [-2043.3, -2070.9]]] as const) s.addWall(a[0], a[1], b[0], b[1], 35, 41)
}
export const each: Landmark[] = [
  group('sarath-south', 'Aditya Eternia', [-1955, -1937], 56, ETERNIA, eternia),
  group('sarath-signature', 'Signature Towers', [-1974, -1866], 36, SIGNATURE, signature),
  group('sarath-site', 'Building plot opposite Sarath City Capital Mall', [-2076, -2043], 110, SITE, site),
]
/** All of them as one place: for the checks in tests/ and tools/accuracy.mjs, which read the default export only. */
const all = group('sarath-south', 'South of Sarath City Capital Mall', [-2030, -1980], 190, [...ETERNIA, ...SIGNATURE, ...SITE], (s, ctx) => { eternia(s, ctx); signature(s); site(s, ctx) })
export default all
