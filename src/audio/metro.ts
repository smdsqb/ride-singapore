import type { Train } from '../traffic/metro.ts'
import { clamp } from './math.ts'
/** Half a train of three cars (m), and how high the ear of a sound sits over the rails: doors, wheels. */
export const HALF = 32, DOOR_UP = 1.6
/** Train slower than this and braking: the squeal of its last metres begins (4.7 s long, and trains slow down by 0.85 m/s each second). */ const SQUEAL = 3.7
/** What the doors are doing: the chime lasts 4.4 s and ends as the leaves start to close, 3.5 s before the train leaves. */ const CHIME = 7.9
export type Cue = 'brake' | 'open' | 'chime' | 'close'
/** What we remember of one train between two frames. fx, fz: the way it points (it keeps that while it stands). */
export interface Known { id: number; x: number; z: number; v: number; open: number; left: number; fx: number; fz: number; acc: number; frame: number; stand: number; motor: number }
export const known = (t: Train): Known => ({ id: t.id, x: t.x, z: t.z, v: t.v, open: t.open, left: t.left, fx: 0, fz: 0, acc: 0, frame: 0, stand: 0, motor: 0 })
/** Follows a train from the last frame to this one and says what is heard for the first time now. A jump (clock moved, train reused) says nothing. */
export function follow(k: Known, t: Train, dt: number, cue: (c: Cue) => void) {
  const dx = t.x - k.x, dz = t.z - k.z, d = Math.hypot(dx, dz), jump = d > 6 + 25 * dt
  if (d > 0.02 && !jump) { k.fx = dx / d; k.fz = dz / d }
  if (!jump && dt > 0) {
    k.acc += (clamp((t.v - k.v) / dt, -1.5, 1.5) - k.acc) * Math.min(1, dt * 6)
    if (k.v > SQUEAL && t.v <= SQUEAL && t.v > 1 && t.v < k.v) cue('brake')
    if (t.station >= 0) { if (k.open <= 0 && t.open > 0 && t.left > CHIME) cue('open'); if (k.left > CHIME && t.left <= CHIME && t.open > 0) cue('chime'); if (k.open >= 1 && t.open < 1) cue('close') }
  } else k.acc = 0
  k.x = t.x; k.z = t.z; k.v = t.v; k.open = t.open; k.left = t.left
}
/** The motors sing while they pull away and, softer, while they brake; not while rolling. gain and pitch by speed (m/s) and what they do (m/s2). */
export const motorGain = (v: number, acc: number) => clamp(Math.abs(acc) / 0.7, 0, 1) * (acc > 0 ? 1 : 0.55) * clamp(v / 1.5, 0, 1) * (1 - 0.45 * clamp((v - 9) / 8, 0, 1))
export const motorRate = (v: number) => clamp(0.35 + v * 0.105, 0.35, 2.1)
/** Offset along the train (m) of the part nearest to a listener. */
export const along = (k: Known, ex: number, ez: number, half = HALF) => clamp((ex - k.x) * k.fx + (ez - k.z) * k.fz, -half, half)
