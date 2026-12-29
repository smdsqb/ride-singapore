// What each kind is apart from its shape: how far it is seen, what it is made of for collisions, whether it falls over, when it is open.
export interface Meta {
  /** metres where full detail ends, middle ends, and it disappears */ range?: readonly [number, number, number]
  /** lies on the ground: throws no shadow */ flat?: boolean
  /** upright solid parts, in local metres (x right, z back): circle [x, z, r, h] or wall [x0, z0, x1, z1, h]. Heights from the ground, optional lower edge last. */ solid?: readonly (readonly number[])[]
  /** falls over when touched: mass kg, half sizes (x, y, z), sound, roundness 0..1 (1 rolls) */ loose?: { m: number; h: readonly [number, number, number]; snd: string; round?: number; bounce?: number }
  /** goods that tumble out when the stall is hit */ spill?: readonly [string, number][]
  /** opening hours, e.g. [6, 22]; past 24 means after midnight */ hours?: readonly [number, number]
  /** goes home when closed: nothing stays, not even a covered cart */ gone?: boolean
  /** lamp: height (sets its reach too), light right under it, colour, offsets [x, z] */ lamp?: { h: number; p: number; c?: readonly [number, number, number]; at?: readonly (readonly [number, number])[]; long?: number }
  /** colours for the first and second paint */ tints?: readonly number[]; tintsB?: readonly number[]
  /** pictures to choose from (names in the atlas) */ pics?: readonly string[]
}
export const META: Record<string, Meta> = {}
export const meta = (o: Record<string, Meta>) => { Object.assign(META, o) }
