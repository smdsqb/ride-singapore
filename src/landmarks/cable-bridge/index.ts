import type { Landmark, Part } from '../index'
import { AT, PY, S0, S1, T, frame, world } from './frame'
import { build, PIECES } from './model'
import { Live } from './live'
let live: Live | null = null
const pieces = PIECES.map((p): Part => (m, ctx, y) => p(m, frame(ctx.ground), (x, z) => ctx.ground.base(x, z), y))
/** Durgam Cheruvu cable bridge: two pylons 233.85 m apart, 52 stays in one plane, 425.85 m of deck. Measured from photos, see docs/research/landmarks/cable-bridge.md. */
const bridge: Landmark = {
  id: 'cable-bridge', name: 'Durgam Cheruvu Cable Bridge', at: AT, r: 222,
  far(m, ctx, y) { build(m, frame(ctx.ground), (x, z) => ctx.ground.base(x, z), y); if (ctx.scene) { live ??= new Live(ctx, frame(ctx.ground), y); Promise.resolve().then(() => live!.dress(ctx, 'cable-bridge:far')) } },
  near: pieces[0], parts: pieces.slice(1),
  extra(ctx) { live!.dress(ctx, 'cable-bridge'); return live!.detail() },
  update(_, ctx) { live?.update(ctx.player) },
  solids(s, ctx) {
    const f = frame(ctx.ground), n = 18, bow = (s: number) => { const k = Math.max(0, 1 - (s - S0) / 6, 1 - (S1 - s) / 6); return 0.6 * k * k } // rails open a little at both ends, so that nobody rides into the end of one where the narrower approach begins
    for (const t of [T.median, T.road + 0.02, T.ripple[2]]) for (const w of [1, -1]) for (let i = 0; i < n; i++) { const at = (i: number) => i === 0 ? S0 : i === n ? S1 : S0 + 6 + (S1 - S0 - 12) * (i - 1) / (n - 2), a = at(i), b = at(i + 1), o = (s: number) => w * (t + (t < 2 ? -bow(s) : t < 12 ? bow(s) : 0)), p = world(f, a, o(a), 0), q = world(f, b, o(b), 0); s.addWall(p[0], p[2], q[0], q[2], Math.min(p[1], q[1]) - 0.4, Math.max(p[1], q[1]) + (t > 12 ? 1.5 : 1.02)) }
    for (const p of PY) { const y = f.road(p), g = ctx.ground.base(f.x + f.dx * p, f.z + f.dz * p); for (const [h, k, lo, hi] of [[2.25, 1.33, y - 0.4, y + 28], [2.9, 1.95, g - 1, y - 8]]) { const c = [[-h, -k], [h, -k], [h, k], [-h, k]].map(([a, b]) => world(f, p + a, b, 0)); for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; s.addWall(a[0], a[2], b[0], b[2], lo, hi) } } }
  },
}
export default bridge
