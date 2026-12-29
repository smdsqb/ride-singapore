import { TEX } from '../../core/texindex'
import type { Mesher } from '../../core/mesh'
import { G, on, type P, type Piece } from './frame'
/**
 * South end: white block in square relief beside the podium, and behind it two low grey-roofed buildings.
 * The plinth with the green cooling towers (g-400_949) and the long white service building with its six rows of chillers (v1c42d5c208) belong to src/landmarks/commerzone, see docs/handover/commerzone.md.
 */
/** Outline with the outside on the right hand: road side first. Corners measured in aerial view 13 with the solved camera (+-2 m): it stands 8 m before the podium front. Top y 38.6, stepping down to 37 in the south. */
export const RELIEF: readonly P[] = [[-445.4, 927.4], [-442.9, 946.8], [-432.2, 945.3], [-435.2, 925.9]], RTOP = 38.6
/** Long building with a ribbed grey roof behind the cooling towers, and the block south of it. */
const RIBBED: readonly P[] = [[-391.5, 953.8], [-396, 965.4], [-399.8, 974.2], [-383.3, 955.9]]
const LOWB: readonly P[] = [[-396.6, 967.3], [-399.8, 964.7], [-407.1, 973.6], [-406.8, 975.7], [-409, 976], [-411.3, 978.9], [-411, 980.9], [-409, 982.5]]
const SKIN = { tex: TEX.plaster_clean, col: 0xdfe4e8, rough: 0.7, age: 0.4 }, low = (ctx: Parameters<Piece>[1], r: readonly P[]) => Math.min(...r.map(p => G(ctx, p[0], p[1]))) - 0.5
export const relief: Piece = (m, ctx, near) => {
  const y0 = low(ctx, RELIEF); m.look(SKIN).wall(RELIEF, y0, RTOP - 1.6, true); m.look({ tex: TEX.concrete, col: 0xb4b2ac, rough: 0.95, age: 0.6 }).cap(RELIEF, RTOP - 1.6); const N: P[] = [RELIEF[0], [-444.1, 937.4], [-433.7, 935.8], RELIEF[3]]; m.look(SKIN).wall(N, RTOP - 1.6, RTOP, true).cap(N, RTOP); if (!near) return
  // raised squares in a broken rhythm, as in the photo of Tower 2; guess: which ones
  m.look({ col: 0xe7ebee, rough: 0.6, age: 0.3 }); for (const i of [0, 3]) on(m, RELIEF[i], RELIEF[(i + 1) % 4], L => { const n = Math.floor(L / 1.15), w = L / n; for (let r = 0; r < 8; r++) for (let k = 0; k < n; k++) if ((r * 5 + k * 3 + (r >> 1)) % 7 < 3) m.box((k + 0.5) * w, RTOP - 2.85 - r * 1.15, 0.09, w - 0.2, 0.95, 0.18, 'n') })
}
export const plant: Piece = (m: Mesher, ctx, near) => {
  m.look(SKIN).wall(LOWB, low(ctx, LOWB), 38.6, true).wall(RIBBED, low(ctx, RIBBED), 38.2, true); m.look({ tex: TEX.corrugated, col: 0x9a9fa2, rough: 0.6, age: 0.5 }).cap(LOWB, 38.6).cap(RIBBED, 38.2)
}
