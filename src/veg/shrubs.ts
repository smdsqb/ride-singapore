// Where low plants stand (hedges, beds, scrub), one bit for each square metre, for walkers: they have no solids, because a bicycle may brush through a bush, but nobody strolls through a bed.
// Light on purpose: whoever needs it imports only this file. Before the plants are read every answer is "free".
let bits: Uint8Array | null = null, x0 = 0, z0 = 0, w = 0, h = 0
export function shrubsReset(ax: number, az: number, width: number, depth: number) { x0 = ax; z0 = az; w = Math.round(width); h = Math.round(depth); bits = new Uint8Array(Math.ceil(w * h / 8)) }
/** Marks the squares whose middle lies within r of the plant, and always the one it stands in. */
export function shrubMark(x: number, z: number, r: number) {
  if (!bits) return; const cx = Math.floor(x - x0), cz = Math.floor(z - z0), n = Math.ceil(r)
  for (let j = cz - n; j <= cz + n; j++) for (let i = cx - n; i <= cx + n; i++) { if (i < 0 || j < 0 || i >= w || j >= h) continue; if ((i !== cx || j !== cz) && Math.hypot(i + 0.5 + x0 - x, j + 0.5 + z0 - z) > r) continue; const k = j * w + i; bits[k >> 3] |= 1 << (k & 7) }
}
/** Is there a shrub, hedge or bed at this place? World metres. */
export function shrubAt(x: number, z: number): boolean { const i = Math.floor(x - x0), j = Math.floor(z - z0); if (!bits || i < 0 || j < 0 || i >= w || j >= h) return false; const k = j * w + i; return (bits[k >> 3] >> (k & 7) & 1) === 1 }
