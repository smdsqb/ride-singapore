// What a tower is made of. The base is docs/TOWERS.md; fields marked (+) are additions that any recipe may leave out.
import { hash2 } from '../core/rng.ts'
import type { P2 } from './poly.ts'
import type { DomeR } from './dome.ts'
import type { RigR } from './rig.ts'
export type Hex = string
export type Sys = 'curtain' | 'ribbon' | 'punched' | 'balcony' | 'louvre' | 'frame' | 'panel'
export interface SideR {
  sys?: Sys; glass?: string; tint?: Hex; bay?: number; floor?: number; mullion?: 'vertical' | 'horizontal' | 'grid' | 'none'; spandrel?: number
  fins?: { every?: number; deep?: number; col?: Hex; /** (+) width */ w?: number; /** (+) 'h' = level sunshades, one per floor */ dir?: 'v' | 'h'; /** (+) level blades per floor */ n?: number; /** (+) one storey high, shifted half a step from floor to floor */ stagger?: boolean; /** (+) places as shares of the width instead of every so many bays. Wider than half a metre they are ribs of the wall's own panels and run down to the ground */ at?: number[] }
  bands?: { from?: number; to?: number; col?: Hex; h?: number; /** (+) */ deep?: number }[]
  /** (+) wall or panel colour, second colour, reflectance of the glass 0..1 */ col?: Hex; trim?: Hex; mirror?: number
  /** (+) window width, height, sill in metres, and windows per bay */ win?: [number, number, number]; pair?: number
  /** (+) share of panes that are opaque panels, in this colour */ vary?: { share: number; col: Hex }
  /** (+) thick frame round the facade */ frame?: { w: number; deep: number; col: Hex }
  /** (+) diamond lines over the glass: width in metres, height in floors */ lattice?: { w: number; floors: number; col: Hex }
  /** (+) vertical light lines at these shares of the width */ led?: { at: number[]; col: Hex }
  /** (+) flats: window columns end in a round arch under every cornice; the last `up` floors are one tall glazed strip */ arch?: { up: number; every: number; tint?: Hex; col?: Hex }
  /** (+) openings read off photographs, for `punched`: middle in metres from the left end of the wall as seen from outside (negative: from the right end), width, kind: w window, s small window, l loggia with an arched head */ cols?: [number, number, 'w' | 's' | 'l'][]; /** (+) repeats `cols` every so many metres */ rep?: number; /** (+) window bands run round the corners without a pier */ wrap?: boolean; /** (+) raised strips on both sides of each window column, in this colour */ surround?: Hex
  /** (+) ledge every n floors */ cornice?: { every: number; h: number; deep: number; col: Hex }
  /** (+) sun hood over windows, depth */ hood?: number; /** (+) window grilles, split units, washing, 0..1 */ grille?: number; ac?: number; wash?: number
  /** (+) upright parts of the facade with a system of their own; u = shares of the width, d = metres in front (or behind when negative) */ zones?: (SideR & { u: [number, number]; d?: number; /** only on walls from this length up to that one, metres */ len?: [number, number] })[]
  /** (+) balcony edges that swing up to the next floor in slanting ribbons, one every so many metres, shifted from floor to floor */ weave?: { every: number; w: number; col: Hex }
  /** (+) like zones, but only from floor f[0] up to (not with) floor f[1], ground = 0; `open` = an open terrace with plants and a glass rail, `edge` = colour of its slab edges */ boxes?: (SideR & { u: [number, number]; f: [number, number]; d?: number; len?: [number, number]; open?: boolean; edge?: Hex })[]
  /** (+) projecting frames round one or two bays, one storey high, shifted from floor to floor; share of the bays that have one */ crates?: { share: number; deep: number; w: number; col: Hex }
  /** (+) ceramic print on the glass, 0..3 */ frit?: number
  /** (+) windows of a staircase: cold white on every floor, all night */ stair?: boolean
  /** (+) `punched` with windows of its own on every floor: share of bays without one; share of the wall patched with panels in these other tones */ scatter?: { skip: number; share: number; cols: Hex[] }
  /** (+) a ring with a cross on every storey of a closed strip: radius in metres */ rings?: { r: number; col?: Hex }
  /** (+) slanting strips of glass over the wall: its edges at the foot and at the top, as shares of the width */ slash?: { foot: [number, number]; top: [number, number]; tint?: Hex }[]
}
export interface Recipe {
  name?: string; family?: string; h?: number; floors?: number
  podium?: { floors: number; use?: 'parking' | 'retail' | 'lobby'; face?: 'louvre' | 'glass' | 'panel' | 'open' | 'green'; col?: Hex; grow?: number; /** (+) storey height */ fh?: number }
  ground?: { h?: number; face?: 'glass' | 'shops' | 'stilt' | 'panel' | 'louvre'; entrance?: string; canopy?: boolean; /** (+) ground floor stands back this far behind columns */ recess?: number; /** (+) */ col?: Hex }
  sides?: Record<string, SideR>
  shape?: { from: number; to: number; inset: number; /** (+) moves this part, metres east and south */ shift?: [number, number]; /** (+) takes away this share of the plan on the side of this heading: terraces */ cut?: [number, number]; /** (+) outline of its own for these storeys */ p?: P2[] }[]
  corner?: 'sharp' | 'chamfer' | 'round'; /** (+) */ cornerSize?: number
  balcony?: { every?: number; deep?: number; rail?: 'glass' | 'bars' | 'wall'; sides?: string[]; /** (+) */ col?: Hex; /** (+) upright walls between balconies */ fin?: boolean }
  crown?: { type?: 'flat' | 'parapet' | 'screen' | 'slope' | 'fins' | 'helipad' | 'frame' | 'arch'; h?: number; col?: Hex; /** (+) heading the slope rises towards */ to?: number; /** (+) tiled caps over the corner bays, in this colour */ caps?: Hex; /** (+) outer face of a parapet over a curtain wall, in this colour instead of glass */ wall?: Hex }
  roof?: string[]; signs?: { text: string; side?: string; at?: 'top' | 'podium' | 'entrance' | 'gate' | 'edge' | 'roof' | /** (+) column of tenants' boards, names divided by | */ 'stack'; col?: Hex; h?: number; lit?: boolean; /** (+) place along the wall, 0..1 */ u?: number; /** (+) share of the height, for a name part of the way up */ v?: number }[]
  night?: { lit?: number; crownLight?: Hex | null; wash?: Hex | null }
  site?: { wall?: boolean; gate?: string; cabin?: boolean; drop?: boolean; trees?: string; /** (+) */ kind?: 'wall' | 'rail' | 'glass' | 'sheet'; col?: Hex; flags?: number }
  state?: 'built' | 'construction'; /** (+) share of the height that is already clad */ clad?: number; /** (+) safety net along every slab edge of a frame, in this colour */ net?: Hex
  /** (+) walls out of the upright: the wall facing `to` stands `by` metres further out at the top than at the foot; `span` = how much of the plan leans along (default all), `upto` = share of the height over which it leans (default 1) */ lean?: { to: string; by: number; span?: number; upto?: number; /** which end keeps the measured outline (default roof) */ keep?: 'foot' | 'roof' }[]
  /** (+) outline of the storeys above the ground floor, metres east and south, where they reach out over it (a drive may pass below) */ over?: P2[]
  /** (+) deep shafts between the towers of one slab. `at`: middle in metres from the left end of the wall as seen from outside, width; `min`: only walls at least this long */ shafts?: { side: string; at: [number, number][]; deep: number; min?: number }[]
  /** (+) walls inside the shafts, beams that bridge them (top at floor line f), width of the piers beside the openings under the highest beam */ shaft?: { wall?: SideR; beams?: { f: number; h: number }[]; pier?: number; col?: Hex }
  /** (+) one part of a wall that shafts divide, counted from the left, with a description of its own */ parts?: (SideR & { side: string; i: number })[]
  /** (+) small raised roofs with a cornice and red tiles over parts of a wall: metres from its left end, width */ pavilions?: { side: string; at: number[]; w: number; h?: number; col?: Hex; min?: number }[]
  /** (+) large plant on the roof, placed from a photo; it stands along the wall that faces `heading` */ rig?: { heading: number; items: RigR[] }
  /** (+) a glass dome instead of a building with walls */ dome?: DomeR
  evidence?: Record<string, string>
}
/** Plot outline and gates, worked out by the bake so that nothing stands on a road. Gate: x, z, heading out of the gate (-1 = plain opening), width, and what has room: 1 cabin before the gate, 2 behind it, 4 name wall. */
export interface Site { ring: P2[]; gates: number[][] }
/** A shopfront OpenStreetMap has: middle on the wall, width, name, Telugu name. */
export interface Front { p: P2; w: number; n: string; te?: string }
/** A name on the tenants' board: name, Telugu name. */
export type Tenant = readonly [string, string?]
export interface Tower { id: string; fronts?: Front[]; tenants?: Tenant[]; p: P2[]; holes?: P2[][]; y: number; dy?: number; h: number; lv: number; use: string; seed: number; name?: string; r: Recipe; site?: Site }
export const hex = (s: string | undefined, d: number) => { if (!s) return d; const v = parseInt(s.replace('#', ''), 16); return Number.isFinite(v) ? v : d }
/** Even random number 0..1 for a purpose; the same on every level of detail. */
export const rnd = (seed: number, a: number, b = 0) => (hash2(Math.imul(seed, 7919) + a, b) >>> 6 & 0xfffff) / 0x100000
export const pick = <T>(l: readonly T[], seed: number, a: number, b = 0): T => l[Math.min(l.length - 1, Math.floor(rnd(seed, a, b) * l.length))]
/** Lightens (f > 0) or darkens a colour. */
/** Outdoor paint: no wall sends back more than 60 % of the light, however white it was ordered. Recipe colours come from sunlit photos and would burn out in our own sun. */
export const dusty = (c: number) => { const t = Math.max(c >> 16 & 255, c >> 8 & 255, c & 255); if (t <= 203) return c; const g = (v: number) => Math.round(v * 203 / t); return g(c >> 16 & 255) << 16 | g(c >> 8 & 255) << 8 | g(c & 255) }
export const shade = (c: number, f: number) => { const g = (v: number) => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))); return g(c >> 16 & 255) << 16 | g(c >> 8 & 255) << 8 | g(c & 255) }
export const blend = (a: number, b: number, t: number) => { const g = (s: number) => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return g(16) << 16 | g(8) << 8 | g(0) }
const HEAD: Record<string, number> = { north: 0, n: 0, northeast: 45, ne: 45, east: 90, e: 90, southeast: 135, se: 135, south: 180, s: 180, southwest: 225, sw: 225, west: 270, w: 270, northwest: 315, nw: 315 }
export const headingOf = (s: string | undefined) => s === undefined ? undefined : HEAD[s.toLowerCase().trim()]
export const apart = (a: number, b: number) => Math.abs(((a - b) % 360 + 540) % 360 - 180)
/** Is a wall facing `face` on the side called `name`? Shares out the compass between the four sides. */
export const onSide = (name: string, face: number) => { const h = headingOf(name); return name === 'all' || h !== undefined && apart(h, face) <= 46 }
