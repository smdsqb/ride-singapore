import type { Solids } from '../../core/solids'
import type { P } from './frame'
import { BLUE, CORNER, DAM, DT, DY, FY, GY, HOT, HY, OFF, ROSE, ROW1, ROW2, RY, OY } from './middle'
import { ANNEX, ARCH, AT_, AY, ET, EY, GREEN, ISH, IT, IY, LT, LUX, LY, PERF, PT_, PY, SCHOOL, SHOW, ST_, SY, TOWER, TT } from './north'
import { CLIN, CT, CY, HALL, INN, KT, KY, MALL, MT, MY, QT, QY } from './south'
/** What stops a rider: the walls as drawn. Forecourts, canopies and the lanes between the houses stay open. */
export function solids(s: Solids) {
  const ring = (r: readonly P[], y0: number, y1: number) => { for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s.addWall(a[0], a[1], b[0], b[1], y0 - 2, y1) } }
  for (const [r, a, b] of [[LUX, LY, LT], [ARCH, AY, AT_], [SHOW, SY, ST_], [TOWER, SY, TT], [PERF, PY, PT_], [GREEN, SY, SY + 4.6], [ANNEX, PY, PY + 4.8], [SCHOOL, EY, ET], [ISH, IY, IT], [DAM, DY, DT], [BLUE, GY, GY + 19], [ROSE, GY, GY + 19], [CORNER, GY, GY + 14], [HOT[0], HY, HY + 20], [HOT[1], HY, HY + 18], [ROW1[0], RY, RY + 18], [ROW1[1], RY, RY + 15], [ROW1[2], RY, RY + 17], [ROW2[0], OY, OY + 18], [ROW2[1], OY, OY + 16], [ROW2[2], OY, OY + 18], [OFF, FY, FY + 20], [HALL, KY, KT], [INN, QY, QT], [CLIN, CY, CT], [MALL, MY, MT]] as [readonly P[], number, number][]) ring(r, a, b)
  const post = (x: number, z: number, y: number) => s.addCircle(x, z, 0.2, y - 1, y + 4); for (const u of [0.05, 0.35, 0.65, 0.95]) post(LUX[1][0] + (LUX[2][0] - LUX[1][0]) * u + 3.05, LUX[1][1] + (LUX[2][1] - LUX[1][1]) * u - 0.5, LY)
}
