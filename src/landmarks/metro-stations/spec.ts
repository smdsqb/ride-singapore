import type { Look } from '../../core/mesh'
import type { Frame } from './line'
/** Opening in a wall: from s0 to s1, h0 to h1. `louvre` slats, `glass` lit room, `dark` hole, `open` nothing behind. */
export type Hole = readonly [s0: number, s1: number, h0: number, h1: number, kind?: 'louvre' | 'glass' | 'dark' | 'open']
/** Part of a side wall. `wall` closed with holes, `open` hall behind a railing, `blue` blue sheets behind the edge of the floor. */
export interface Pane { s0: number; s1: number; kind: 'wall' | 'open' | 'blue'; holes?: Hole[] }
export interface Spec { f: Frame; /** both sides from the first end to the last: [left, right] */ sides: [Pane[], Pane[]]; /** free length of the ticket hall */ hall: [number, number]; /** steel frames of the roof */ bays: number; /** piers under the box, default ten, and how far the first one stands in from the end */ piers?: number; pierIn?: number
  wall?: Look; /** outer face of the roof */ sheet?: Look; /** the curved underside ends here (HITEC City has a flat lower floor in its last part) */ ribTo?: number; /** colour of single piers and of their heads */ pier?: (i: number) => Look; head?: (i: number) => Look
  /** options of single stations; without them everything is as before: arches of the roof and the lining under it */ steel?: Look; lining?: Look; /** walls with upright joints only, no boards on the railing of the platforms */ plain?: boolean
  /** flights between hall and platforms: opening from (near the middle) to (upper end of the stair) */ flights?: readonly (readonly [number, number])[] }
