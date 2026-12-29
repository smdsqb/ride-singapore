// The poses of all clips are one tall table: 64 texels wide, a row for each picture of each clip, near 5000 rows. Many phones take textures up to 4096
// only; there the table never arrives and everybody glides about like a statue (reported from a phone on 25 December, repeated here by refusing larger textures: .run/small.mjs). So it stands in columns side by side.
// Each column ends with a copy of the next one's first row, so that blending between two rows works across the break.
/** rows in a column; with the copied one it stays under 2048, the least that WebGL 2 promises */ export const TALL = 1800
export const columns = (rows: number) => Math.max(1, Math.ceil(rows / TALL))
/** `anim`: 256 numbers a row. Gives the picture and its size in texels. */
export function fold(anim: Uint16Array, rows: number): { data: Uint16Array<ArrayBuffer>; w: number; h: number } {
  const n = columns(rows), h = TALL + 1, data = new Uint16Array(n * 256 * h)
  for (let c = 0; c < n; c++) for (let y = 0; y < h; y++) { const r = Math.min(rows - 1, c * TALL + y); data.set(anim.subarray(r * 256, r * 256 + 256), (y * n + c) * 256) } return { data, w: n * 64, h }
}
/** Where row r (it may lie between two) and texel t of the table are in the picture, 0..1 each. The same sum stands in the shader (`place`). */
export const placeOf = (r: number, t: number, rows: number): [number, number] => { const n = columns(rows), c = Math.floor(r / TALL); return [(c * 64 + t + .5) / (64 * n), (r - c * TALL + .5) / (TALL + 1)] }
