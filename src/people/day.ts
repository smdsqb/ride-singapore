// The shape of the day: how busy each kind of place is at each hour, 0..1. Pure.
// The curves are estimates, not counts: office, metro and home follow the hourly totals of docs/research/street/people.md (metro 32, campus 16, side street
// 14 people on 100 m at the evening peak), the others the dossier's remarks on lake, bridge and mall and docs/ALIVE.md. guess: values between its hours.
/** Kinds of place that draw people. Order is fixed: strips store their influence in this order. */
export const PLACE = { ROAD: 0, OFFICE: 1, FOOD: 2, SHOP: 3, METRO: 4, BUS: 5, LAKE: 6, HOME: 7, MALL: 8, BRIDGE: 9 } as const
export const PLACES = 10
//                     h: 0     1     2     3     4     5     6     7     8     9    10    11    12    13    14    15    16    17    18    19    20    21    22    23
const T: number[][] = [
  /* road   */ [.06, .04, .03, .03, .05, .12, .26, .42, .70, .85, .60, .50, .58, .66, .58, .50, .58, .82, 1.0, .95, .72, .50, .30, .14],
  /* office */ [.07, .05, .04, .03, .03, .05, .10, .28, .72, 1.0, .62, .36, .72, 1.0, .66, .36, .42, .80, 1.0, .74, .40, .24, .18, .12],
  /* food   */ [.10, .05, .03, .02, .03, .10, .26, .50, .66, .56, .50, .55, .86, 1.0, .74, .55, .66, .82, .95, 1.0, 1.0, .86, .56, .26],
  /* shop   */ [.02, .01, .01, .01, .01, .02, .05, .10, .20, .34, .52, .62, .60, .56, .52, .55, .66, .82, .98, 1.0, .88, .60, .22, .06],
  /* metro  */ [.04, .02, .01, .01, .02, .06, .16, .34, .84, 1.0, .72, .46, .48, .70, .52, .44, .56, .86, 1.0, .96, .66, .50, .30, .10],
  /* bus    */ [.04, .02, .02, .02, .05, .16, .40, .62, .90, .95, .60, .46, .46, .52, .48, .50, .64, .90, 1.0, .92, .66, .42, .22, .08],
  /* lake   */ [.02, .01, .01, .01, .04, .40, 1.0, .86, .42, .18, .12, .10, .08, .08, .10, .16, .42, .82, 1.0, .86, .60, .34, .14, .04],
  /* home   */ [.05, .03, .02, .02, .05, .18, .34, .54, .62, .60, .56, .56, .58, .62, .56, .56, .66, .84, 1.0, .96, .84, .62, .30, .10],
  /* mall   */ [.02, .01, .01, .01, .01, .01, .02, .04, .08, .20, .46, .60, .64, .62, .60, .64, .74, .88, 1.0, 1.0, .96, .76, .40, .10],
  /* bridge */ [.05, .02, .01, .01, .03, .22, .55, .46, .20, .10, .08, .07, .06, .06, .08, .14, .38, .84, 1.0, .98, .90, .72, .40, .14],
]
export const busy = (place: number, hour: number) => { const t = T[place], h = ((hour % 24) + 24) % 24, i = Math.floor(h), f = h - i; return t[i] * (1 - f) + t[(i + 1) % 24] * f }
/** People per metre of footpath at full bloom for each kind of place, on each side of the road. guess, tuned against the
 * totals of people.md (HITEC City at 9 h: 30 on 100 m by the metro, 14 on a campus road, both sides) and by eye against street photos. The bridge: a full evening. */
export const RATE = [0.045, 0.09, 0.075, 0.07, 0.16, 0.05, 0.06, 0.014, 0.12, 0.12]

/** Who walks about. */
export const ROLE = { OFFICE: 0, STUDENT: 1, WORKER: 2, FAMILY: 3, SHOPPER: 4, RIDER: 5, JOGGER: 6, ELDER: 7, VENDOR: 8, GUARD: 9, SWEEPER: 10, CHILD: 11, POLICE: 12, BUILDER: 13 } as const
export const ROLES = 14
// Shares by hour from the first table of docs/research/street/people.md (its own estimates). Columns: office, others from shops and offices, helpers and
// vendors, construction, drivers and guards off duty, delivery, families and visitors, students, joggers, sweepers.
const AT = [5, 7, 8.5, 11, 13, 14.5, 17, 20, 23]
const HOURS = [[5, 8, 20, 8, 12, 3, 2, 2, 25, 15], [25, 18, 14, 18, 6, 2, 3, 9, 3, 2], [62, 12, 7, 4, 5, 3, 2, 4, 0, 1], [38, 18, 13, 8, 7, 8, 4, 3, 0, 1], [60, 10, 10, 6, 4, 6, 2, 2, 0, 0], [42, 16, 13, 7, 6, 6, 5, 5, 0, 0], [55, 12, 8, 7, 4, 5, 6, 3, 0, 0], [42, 12, 13, 2, 6, 11, 12, 2, 0, 0], [35, 5, 12, 3, 35, 8, 0, 0, 0, 2]]
/** Which way each kind of place leans from that average. guess, except lake, bridge and mall, which follow the dossier's own lines. */
const LEAN: Record<number, number[]> = { [PLACE.OFFICE]: [1.4, .5, .6, .8, 1, 1, .3, .6, .3, 1], [PLACE.FOOD]: [1, 1.1, 1, 1, 1.2, 1.2, 1, 1.2, .2, .6], [PLACE.SHOP]: [.55, 1.5, 1.1, .8, .8, 1, 2, 1.5, .2, 1], [PLACE.HOME]: [.45, 1.6, 1.4, 1, .8, 1, 2.4, 1.8, 1.3, 1.3] }
const COL = [ROLE.OFFICE, ROLE.SHOPPER, ROLE.WORKER, ROLE.BUILDER, ROLE.WORKER, ROLE.RIDER, ROLE.FAMILY, ROLE.STUDENT, ROLE.JOGGER, ROLE.SWEEPER]
const draw = (w: number[], r: number) => { let t = 0; for (const v of w) t += v; r *= t; for (let k = 0; k < w.length; k++) { r -= w[k]; if (r <= 0) return k } return 0 }, row: number[] = new Array(10).fill(0)
export function role(place: number, hour: number, r: number) {
  const h = ((hour % 24) + 24) % 24; let own: [number, number][] | null = null
  if (place === PLACE.LAKE) own = h > 5 && h < 8.3 ? [[70, 6], [14, 7], [10, 3], [6, 1]] : [[72, 3], [12, 1], [9, 6], [7, 7]]; else if (place === PLACE.BRIDGE) own = h > 5 && h < 8.3 ? [[45, 6], [35, 3], [12, 1], [8, 7]] : [[62, 3], [23, 1], [9, 0], [3, 6], [3, 2]]; else if (place === PLACE.MALL) own = [[48, 3], [24, 1], [18, 4], [10, 2]]
  if (own) { for (const [w, k] of own) { r -= w / 100; if (r <= 0) return k } return own[0][1] }
  let b = AT.length - 1; for (let k = 0; k < AT.length; k++) if (h >= AT[k]) b = k; if (h < 5) b = 8; const l = LEAN[place]; for (let k = 0; k < 10; k++) row[k] = HOURS[b][k] * (l ? l[k] : 1)
  const fine = (r * 997) % 1, k = COL[draw(row, r)], school = h > 7.4 && h < 8.8 || h > 15.4 && h < 16.8
  if (k === ROLE.SHOPPER && fine < 0.16) return ROLE.ELDER; if (school && k !== ROLE.OFFICE && fine > 0.7 && place !== PLACE.OFFICE) return ROLE.CHILD; return k
}
/** Share of women, from the dossier: 34 % of IT staff, 30 % of others by day, 12 % after 22 h, half in families. */
export const women = (ro: number, hour: number) => ro === ROLE.OFFICE ? 0.34 : ro === ROLE.FAMILY || ro === ROLE.CHILD ? 0.5 : ro === ROLE.SWEEPER ? 0.7 : ro === ROLE.BUILDER ? 0.15 : ro === ROLE.RIDER || ro === ROLE.GUARD ? 0.04 : ro === ROLE.VENDOR ? 0.3 : ro === ROLE.SHOPPER ? (hour > 22 || hour < 5 ? 0.12 : 0.42) : hour > 22 || hour < 5 ? 0.12 : 0.28
const G = [[72, 20, 7, 1], [18, 32, 38, 12], [55, 28, 14, 3], [12, 44, 32, 12], [10, 38, 40, 12], [45, 30, 20, 5]]
/** Size of a group, from the dossier's table: rush hours alone, lunch and lake together. */
export function party(ro: number, place: number, hour: number, r: number) {
  if (ro === ROLE.JOGGER) return r < 0.82 ? 1 : 2; if (ro === ROLE.RIDER || ro === ROLE.SWEEPER || ro === ROLE.WORKER && r < 0.6) return 1
  const w = place === PLACE.MALL ? 4 : place === PLACE.LAKE || place === PLACE.BRIDGE ? 3 : hour > 12.4 && hour < 14.6 ? 1 : hour > 23 || hour < 5 ? 5 : hour > 7 && hour < 11 ? 0 : 2, k = draw(G[w], r), f = (r * 613) % 1; return ro === ROLE.FAMILY ? Math.max(2, k === 2 ? 3 + (f > 0.5 ? 1 : 0) : k === 3 ? 5 : k + 1) : k < 2 ? k + 1 : k === 2 ? 3 + (f > 0.5 ? 1 : 0) : 5
}
