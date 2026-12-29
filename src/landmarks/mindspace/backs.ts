// The foot of the long side walls: what every building of the park has there and no photo of ours shows. All of it is a guess, kept plain.
import { on, rnd, spot, type P } from './kit'
import { B3A, B5A, B5B, B6, B9, G, type Draw } from './site'
/** Building, number of the wall, where it may start and end, how far the things stand out of the mapped line. */
const WALLS: readonly (readonly [readonly P[], number, number, number, number])[] = [[B9, 2, 6, 96, 0.03], [B6, 6, 3, 35, 0.03], [B5A, 1, 4, 40, 0.03], [B5B, 0, 4, 48, 0.03], [B5B, 3, 4, 66, 0.03], [B3A, 0, 2, 18, 0.03]]
export const backs: Draw = (m, ctx, near) => {
  if (!near) return; const g = G(ctx)
  for (const [w, [ring, n, a, b, z]] of WALLS.entries()) { const A = ring[n], B = ring[(n + 1) % ring.length]; on(m, A, B, L => { const end = Math.min(b, L - 2); for (let x = a, k = 0; x < end; x += 7.5 + rnd(w * 7 + k) * 5, k++) { const p = spot(A, B, x, 0.5), y = g(p[0], p[1]), t = (w + k + (rnd(w * 13 + k * 3.3) > 0.6 ? 1 : 0)) % 4
    if (t === 0) { m.look({ col: 0x8f9496, rough: 0.6, age: 0.35 }).box(x, y - 0.2, z + 0.04, 1.9, 2.5, 0.08, 'b'); m.look({ col: 0x5f666b, rough: 0.55, age: 0.3 }).box(x - 0.44, y - 0.2, z + 0.1, 0.84, 2.36, 0.04, 'b').box(x + 0.44, y - 0.2, z + 0.1, 0.84, 2.36, 0.04, 'b'); m.look({ col: 0xfff1cf, glow: 0.9 }).box(x, y + 2.6, z + 0.12, 0.34, 0.14, 0.16, ''); m.look({ col: 0xb23a2a, rough: 0.6 }).box(x + 1.5, y + 0.95, z + 0.1, 0.5, 0.7, 0.2, '') }
    else if (t === 1) { m.look({ col: 0x9aa0a2, rough: 0.6, metal: 0.3, age: 0.3 }); for (let i = 0; i < 7; i++) m.box(x, y + 0.75 + i * 0.17, z + 0.06, 2.2, 0.05, 0.1, 'ew'); m.look({ col: 0x23272a, rough: 0.9 }).box(x, y + 0.65, z + 0.01, 2.2, 1.3, 0.03, 'b') }
    else if (t === 2) { m.look({ col: 0xe2e2dc, rough: 0.6, age: 0.4 }); for (const e of [0, 0.95]) { m.box(x + e, y + 0.1, z + 0.35, 0.82, 0.62, 0.32, ''); } m.look({ col: 0x3b4043, rough: 0.7 }); for (const e of [0, 0.95]) m.box(x + e - 0.12, y + 0.16, z + 0.515, 0.48, 0.48, 0.02, 'b'); m.look({ col: 0xcfcfc8, rough: 0.7 }).bar([x + 0.45, y + 0.7, z + 0.1], [x + 0.45, y + 4.2, z + 0.1], 0.04, 0.04, 5) }
    else { m.look({ col: 0xb9bab4, rough: 0.7, age: 0.4 }); for (const e of [0, 0.3]) m.bar([x + e, y - 0.2, z + 0.09], [x + e, y + 5.2, z + 0.09], 0.055, 0.055, 6); m.look({ col: 0x77797a, rough: 0.6 }).box(x + 0.15, y + 1.1, z + 0.12, 0.55, 0.75, 0.2, '') }
  } }) }
}
