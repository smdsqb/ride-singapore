// How light the tarmac of each main road is, against the common grey of looks.ts (0.073). Trial, with `gx=aerial`.
// Judged by eye on the owner's aerial pictures as the ratio of one road to the others in the same picture (docs/research/apple-views.md 01, 02, 03, 05, 08, 09, 11, 19). Knowledge City Road also from a
// dashcam photo of 2020 against the grey card (kv3277305_0159: 0.108 on average, a ratio of 1.5). guess: everything not listed stays at 1.
interface Road { name?: string; pts: readonly (readonly number[])[] }
const NAMED: Record<string, number> = { 'Knowledge City Road': 1.5, 'Dallas Centre Road': 1.4, 'Mindspace Road': 1.15, 'Durgam Cheruvu Road': 0.9, 'Durgam Cheruvu Cable Bridge Approach': 0.85 }
/** Stretches without a name in OpenStreetMap: x, z of both ends, half width of the strip, tone. */
const STRIPS: [number, number, number, number, number, number][] = [
  [345, 600, 55, 938, 24, 1.65], // south of the ITC hotel: the lightest of all (05)
  [50, 932, -195, 727, 24, 1.5], // Knowledge City Road, southern end
]
const inStrip = (x: number, z: number, [ax, az, bx, bz, r]: readonly number[]) => { const ex = bx - ax, ez = bz - az, t = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez); return t > -0.05 && t < 1.05 && Math.abs((x - ax) * ez - (z - az) * ex) / Math.hypot(ex, ez) < r }
export function toneOf(e: Road): number {
  const mid = e.pts[e.pts.length >> 1]; if (e.name === 'HITEC City Main Road') return mid[2] > -400 ? 1.25 : 1 // its northern part is in none of the pictures
  if (e.name && NAMED[e.name]) return NAMED[e.name]; for (const s of STRIPS) if (e.pts.every(p => inStrip(p[0], p[2], s))) return s[5]; return 1
}
