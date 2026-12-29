// People on vehicles, for the traffic: the crowd's bodies, clothes and clips, all riders in one draw and their shadows in a second one.
//   const R = await riders(ctx, 120)                       null when there is no real pack (the stand-ins cannot sit on a bike)
//   R.dress(i, { fem, rider: false, seed })                once for each new rider, i = 0..n-1
//   R.begin()
//   R.put(i, x, y, z, heading, pitch, roll, 'ride_scooter', phase, yaw, px)   every frame for those in view; the point is the seat, angles in radians,
//                                                          nose up and leaning right positive, px = height on the screen in pixels
//   R.end()
// Clips with their origin at the seat: ride_scooter, ride_bike, ride_classic, ride_cycle, drive_auto, pillion, pillion_side.
import type { Ctx } from '../core/types'
import { ROLE } from './day'
import { dress, riderBody } from './looks'
import { gear, THING } from './gear'
import { load, type PackData } from './pack'
import { CrowdDraw } from './render'
import { drawer } from './drawer'
import { box } from './beasts'
// road helmets, square root of linear light as in the palette texture; shares are a guess: black 45 %, then grey, white, red, blue, a few loud ones
const enc = (c: number) => [16, 8, 0].map(k => { const v = (c >> k & 255) / 255; return Math.round(Math.sqrt(v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * 255) })
const LIDS = [0x15161a, 0x3a3d42, 0x3a3d42, 0xe4e4e0, 0xe4e4e0, 0x9c1f22, 0x9c1f22, 0x23457f, 0x23457f, 0xd8b21e, 0x2f7a45, 0xc65a86].map(enc)
let shared: Promise<{ pack: PackData; things: number[][] }> | null = null; let first: CrowdDraw | null = null
/** The pack with everything added to it; loaded once for crowd and traffic. */
export const thePack = (ctx: Ctx) => shared ??= load(ctx.assets, !!ctx.quality.small).then(p => p.name === 'standin' ? { pack: p, things: [] } : gear(p))
/** The crowd's own draw lends its textures. */
export const lend = (d: CrowdDraw) => { first = d }
export async function riders(ctx: Ctx, max = 120) { const p = await thePack(ctx); if (p.pack.name === 'standin') return null; const lamp = await import('../props/lightgrid').then(m => m.lampLight, () => null); return new Riders(ctx, p.pack, p.things, Math.min(380, max), lamp) }
export class Riders {
  private d: CrowdDraw; private p: PackData; private things: number[][]; private mesh: Int16Array; private clip = new Map<string, number>(); private shade: Int16Array; private ns = 0; private helmet: Uint8Array; private who: ({ fem?: boolean; seed: number; delivery?: boolean; helmet?: boolean } | null)[] = []; private none = new Int16Array(1)
  constructor(ctx: Ctx, p: PackData, things: number[][], max: number, lamp: any) { this.p = p; this.things = things; this.mesh = new Int16Array(max).fill(-1); this.shade = new Int16Array(max); this.helmet = new Uint8Array(max); this.d = new (drawer(ctx))(ctx, p, 'riders', { tilt: true, lamp, pulled: true, exact: true, share: first ?? undefined }); if (!first) first = this.d; p.skels.forEach((s, k) => s.clips.forEach((c, i) => this.clip.set(k + c.name, i))) }
  /** Astride or side-saddle only shows with the first pose: who wears a saree, lungi or abaya and turns out to sit astride gets other clothes at once. */
  dress(i: number, o: { fem?: boolean; seed: number; /** delivery colours */ delivery?: boolean; helmet?: boolean }, astride = false) {
    const k = riderBody(this.p.meshes, !!o.fem, o.seed, !!o.delivery, !astride), m = this.p.meshes[k]; this.mesh[i] = k; this.who[i] = m.tags.includes('wrapped') ? o : null; this.helmet[i] = o.helmet === false ? 0 : (o.seed >>> 9) & 1 ? THING.LID : THING.VISOR
    dress(this.d.palette, i * 64, o.delivery ? ROLE.RIDER : ROLE.OFFICE, !!o.fem, o.seed, m.id, m.palettes.length ? this.p.palettes[m.palettes[(o.seed >>> 13) % m.palettes.length]] : null); const c = o.delivery && (o.seed >>> 4) % 10 < 5 ? null : LIDS[(o.seed >>> 17) % 100 < 45 ? 0 : 1 + (o.seed >>> 11) % (LIDS.length - 1)], q = this.d.palette, z = i * 64 + 48; if (c) for (const e of [0, 4]) { q[z + e] = c[0]; q[z + e + 1] = c[1]; q[z + e + 2] = c[2] } else { q.copyWithin(z, i * 64 + 8, i * 64 + 16); q[z + 3] = q[z + 7] = 255 }
    this.d.palDirty = true; box(this.d.data, i, m, this.p.skels[m.skel].rest)
  }
  begin() { this.d.begin(); this.ns = 0 }
  put(i: number, x: number, y: number, z: number, heading: number, pitch: number, roll: number, clip: string, phase: number, yaw = 0, px = 100, shadow = true) {
    if (this.who[i] && clip !== 'pillion_side') this.dress(i, this.who[i]!, true); const k = this.mesh[i]; if (k < 0) return; const m = this.p.meshes[k], s = this.p.skels[m.skel], c = s.clips[this.clip.get(m.skel + clip) ?? 0], X = this.d.data, o = i * 32, row = s.row0 + c.row0 + (phase - Math.floor(phase)) * c.n
    X[o] = x; X[o + 1] = y; X[o + 2] = z; X[o + 3] = heading; X[o + 4] = X[o + 5] = row; X[o + 6] = 1; X[o + 7] = 1; X[o + 8] = yaw; X[o + 9] = 1; X[o + 10] = 0; X[o + 11] = -0.1; X[o + 16] = pitch; X[o + 17] = roll; X[o + 18] = 0
    if (px > 3) { this.d.packet(m, px > 150 ? 1 : 2, i); if (this.helmet[i] && px > 24) this.d.packet(this.p.pieces[this.things[k][this.helmet[i]]], px > 150 ? 0 : 1, i) } if (shadow) this.shade[this.ns++] = i
  }
  end() { this.d.endFar(); for (let k = 0; k < this.ns; k++) this.d.packet(this.p.meshes[this.mesh[this.shade[k]]], 2, this.shade[k]); this.d.end(this.none, 0) }
  get tris() { return this.d.tris }
}
