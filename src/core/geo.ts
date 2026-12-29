// Conversions between latitude/longitude and the game's local metres. Same constants as pipeline/geo.py.
import { MIYAPUR } from '../districts/active.ts'
import region from '../districts/miyapur.json' with { type: 'json' }
// The main world is Singapore (Downtown Core around Marina Bay); the optional
// second district is Miyapur. Constants agree with pipeline/geo.py.
import region0 from '../districts/singapore.json' with { type: 'json' }
export const LAT0 = MIYAPUR ? region.lat : region0.lat, LON0 = MIYAPUR ? region.lon : region0.lon, MX = MIYAPUR ? 106212 : region0.mx, MZ = MIYAPUR ? 110668 : region0.mz, SEA = MIYAPUR ? 560 : region0.sea
export const TILE = 256
export const BOUNDS = MIYAPUR ? region.bounds : region0.bounds
export const toX = (lon: number) => (lon - LON0) * MX
export const toZ = (lat: number) => -(lat - LAT0) * MZ
export const toLon = (x: number) => LON0 + x / MX
export const toLat = (z: number) => LAT0 - z / MZ
/** Degrees clockwise from north to a unit direction (x east, z south). */
export const headingDir = (deg: number) => { const a = deg * Math.PI / 180; return { x: Math.sin(a), z: -Math.cos(a) } }
export const dirHeading = (x: number, z: number) => (Math.atan2(x, -z) * 180 / Math.PI + 360) % 360
/** three.js yaw (rotation.y) for a model that faces -z, given a compass heading. */
export const headingYaw = (deg: number) => -deg * Math.PI / 180
export const tileOf = (x: number, z: number) => ({ i: Math.floor(x / TILE), j: Math.floor(z / TILE) })
export const tileKey = (i: number, j: number) => `${i}_${j}`
export const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Frame-rate independent approach: fraction to move towards a target in dt with time constant tau. */
export const ease = (dt: number, tau: number) => 1 - Math.exp(-dt / tau)
