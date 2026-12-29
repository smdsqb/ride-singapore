// Conversions between latitude/longitude and the game's local metres. Same constants as pipeline/geo.py.
import region from '../districts/singapore.json' with { type: 'json' }
// The world is Singapore: the Downtown Core around Marina Bay. Constants agree
// with pipeline/geo.py under HYD_DISTRICT=singapore.
export const LAT0 = region.lat, LON0 = region.lon, MX = region.mx, MZ = region.mz, SEA = region.sea
export const TILE = 256
export const BOUNDS = region.bounds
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
