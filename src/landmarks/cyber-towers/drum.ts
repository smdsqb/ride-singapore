// The round building: stone drum with its window bands, the free-standing lattice, the pergola ring, roof and ground floor.
import type { V3 } from '../../core/mesh'
import { BUCKET, GLASS, Mesher, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { letters } from '../../build/letters'
import { BAY, FH, FOOT, HALVES, LEDGE, PANELS, PERG, POD, R, RL, ROOF, SILL, SKIRT, SLABS, STONE, TOP, US, VS, WHITE, WIN, flat, hoop, p3, pt, ring, spin, strut } from './kit'

const PANES = [0, 0.14, 0.305, 0.67, 0.84, 1], DEG = 180 / Math.PI, OFF = 0.4, windows = (m: Mesher, seed: number) => m.glass(0x4c5964, 0.36, 0.42, seed, { joints: 0, spandrel: 0.2 })
/** Stone, windows and piers of one panel: 16 windows on each of 10 floors. */
function panel(m: Mesher, c: number, seed: number) {
  const h0 = c - BAY * 8, dp = 0.1 / R * DEG
  m.look(SLABS); for (let i = 0; i < 16; i++) { const a = h0 + i * BAY; let y = SKIRT; for (let f = 0; f <= 10; f++) { const s = f < 10 ? SILL + f * FH : TOP - 1.2; ring(m, R, a, a + BAY, y, s, 1, true, US, VS); y = s + WIN } }
  for (let f = 0; f < 10; f++) { const y = SILL + f * FH, t = y + WIN; flat(m, R - OFF, R, h0, h0 + 16 * BAY, y, 16); flat(m, R - OFF, R, h0, h0 + 16 * BAY, t, 16, false)
    for (let i = 0; i <= 16; i++) { const h = h0 + i * BAY, a = i ? h - dp : h, b = i < 16 ? h + dp : h; ring(m, R, a, b, y, t, 1); if (i) m.quad(p3(R, a, y), p3(R - OFF, a, y), p3(R - OFF, a, t), p3(R, a, t)); if (i < 16) m.quad(p3(R - OFF, b, y), p3(R, b, y), p3(R, b, t), p3(R - OFF, b, t)) } }
  windows(m, seed); for (let f = 0; f < 10; f++) for (let i = 0; i < 16; i++) { const a = h0 + i * BAY + dp, b = h0 + (i + 1) * BAY - dp, y = SILL + f * FH, v = 0.27; m.quad(p3(R - OFF, b, y), p3(R - OFF, a, y), p3(R - OFF, a, y + WIN), p3(R - OFF, b, y + WIN), 16 - i - 0.92, f + v, 16 - i - 0.08, f + v + WIN / FH) }
}
/** Light aluminium frames. Every window has a wide fixed pane in the middle and two narrow ones on each side (77219): mullions at 0.14, 0.305, 0.67 and 0.84 of its width. The frames at the ends lie in the shadow of the piers and are left out; so are the two outer mullions from the third office floor up and all of them from the seventh (28 m up, where they are thinner than a pixel). */
export function mullions(o: Mesher) { const m = new Mesher(), h0 = -BAY * 8, dp = 0.1 / R * DEG
  m.look({ col: 0x9a9da0, rough: 0.5, metal: 0.4, age: 0.3 }); const dm = 0.028 / R * DEG; for (let f = 0; f < 6; f++) for (let i = 0; i < 16; i++) for (let k = f < 2 ? 1 : 2; k < (f < 2 ? 5 : 4); k++) { const h = h0 + i * BAY + dp + dm + PANES[k] * (BAY - 2 * dp - 2 * dm), y = SILL + f * FH; ring(m, R - OFF + 0.05, h - dm, h + dm, y, y + WIN, 1) } spin(o, m, PANELS, POD) }
/** Loose safety net behind the feet of the lattice (2025). */
export function net(m: Mesher) { m.look({ tex: PATTERN.net, pitch: 0.06, fill: 0.3, col: 0x6f6b5c }, BUCKET.CUT); for (const c of PANELS) for (let i = 0; i < 16; i++) { const a = c + (i - 8) * BAY, b = a + BAY, lo = (k: number) => 5.15 - (k % 2) * 0.28, r = RL - 0.35; m.quad(p3(r, b, lo(i + 1)), p3(r, a, lo(i)), p3(r + 0.15, a, 6.25), p3(r + 0.15, b, 6.25), 0, 0, 3.2, 1.1) } }
/** Diamond lattice: 11 rows of nodes, 8 diamonds wide and 5 high on each panel. One column of diamonds is built and copied to all 32 places. */
export function lattice(m: Mesher) {
  const q = new Mesher(), end = new Mesher(), h0 = -BAY * 8, N = (r: number, i: number): V3 => p3(RL, h0 + (r % 2 ? 2 * i + 1 : 2 * i) * BAY, FOOT + r * FH), knot = (o: Mesher, r: number, h: number) => { o.push().move(0, FOOT + r * FH, 0).turn(h); node(o); o.pop() }
  q.look(WHITE); for (let r = 0; r < 10; r++) for (const e of [0, 1]) { const A = r % 2 ? N(r, 0) : N(r, e), B = r % 2 ? N(r + 1, e) : N(r + 1, 0), x = A[0] + B[0], z = A[2] + B[2], l = Math.hypot(x, z); strut(q, A, B, 0.235, 0.5, [x / l, 0, z / l]) }
  for (let r = 0; r <= 10; r++) knot(q, r, h0 + (r % 2) * BAY); end.look(WHITE); for (let r = 0; r <= 10; r += 2) knot(end, r, h0)
  spin(m, q, PANELS.flatMap(c => Array.from({ length: 8 }, (_, i) => c + 2 * i * BAY)), POD); spin(m, end, PANELS.map(c => c + 16 * BAY), POD)
}
function node(m: Mesher) {
  // Block 0.58 m wide and 0.88 m high with narrow cut edges, on a stub that ties it to the drum (measured in 77219: bars 0.22 to 0.25 m wide in front, blocks 0.57 x 0.88 m).
  const f = 0.235, F = 0.37, b = 0.29, B = 0.44, z = -RL - 0.36, w = -RL - 0.22, e = -RL + 0.3
  m.quad([f, -F, z], [-f, -F, z], [-f, F, z], [f, F, z]).quad([f, F, z], [-f, F, z], [-b, B, w], [b, B, w]).quad([b, -B, w], [-b, -B, w], [-f, -F, z], [f, -F, z]).quad([b, -B, w], [f, -F, z], [f, F, z], [b, B, w]).quad([-f, -F, z], [-b, -B, w], [-b, B, w], [-f, F, z])
  m.box(0, -B, (w + e) / 2, 2 * b, 2 * B, e - w, 'n').box(0, -0.25, -(R + RL) / 2 + 0.1, 0.44, 0.5, RL - R - 0.2, 'ns')
}
/** The four stone panels with their windows. The building comes in several pieces so that none holds up a frame for more than 12 ms. */
export function drum(m: Mesher) { const q = new Mesher(); panel(q, 0, 11); spin(m, q, PANELS, POD, [11, 18, 25, 32]) }
export function crown(m: Mesher) {
  // Plain strips between the panels (3.7 m, with a rain pipe) and the flush piers beside the slots.
  m.look(SLABS); for (const [a, b] of [[-35.8, -31.2], [144.2, 148.8]]) ring(m, R, a, b, SKIRT, TOP - 1.2, 2, true, US, VS)
  m.look({ col: 0xb9b3ab, rough: 0.6 }); for (const h of [-33.9, 146.9]) { const [x, z] = pt(R + 0.1, h); m.bar([x, SKIRT, z], [x, TOP - 1, z], 0.09, 0.09, 6) }
  // White ledge out to the lattice and stone parapet, the walk behind it, the pergola on its two circles of posts. Radii and heights cast from the solved cameras of 34390, cybertowers_hyd and 52853:
  // ledge 42.5, its edge 46.5 m out; two hoops 44.4 to 44.95; outer band 45.25 to 46.4 at 48.55 m. Radii of the two hoops (45 and 43.35) and the inner ends of the beams from the aerial 27. The last beam of each half rests on the tip of the slot wall.
  HALVES.forEach(([a, b], q) => {
    const n = 34; m.look(WHITE); hoop(m, R, 46.5, a + 3.6, b - 3.6, LEDGE, LEDGE + 0.2, n); for (const [u, v] of [[a, a + 3.75], [b - 3.75, b]]) hoop(m, R, 47.1, u, v, LEDGE, LEDGE + 0.2, 3); m.look(STONE); hoop(m, R + 0.1, R + 0.5, a + 0.4, b - 0.4, TOP - 1.2, TOP, n)
    m.look(PERG); hoop(m, 48.2, 48.55, a, b, 45.25, 46.38, n); hoop(m, 44.85, 45.17, a, b, 44.42, 44.95, n); hoop(m, 43.2, 43.5, a, b, 44.42, 44.95, n)
    const c = q ? [146.9, 146.9] : [-33.5, -33.5], hs = Array.from({ length: 33 }, (_, i) => c[0] + (i - 16) * BAY).filter(h => h > a + 1 && h < b - 1); hs.unshift(a + 0.3); hs.push(b - 0.3)
    for (const h of hs) { const o: V3 = [0, 1, 0]; const end = h < a + 1 || h > b - 1; strut(m, p3(end ? 46.4 : 42.9, h, 45.22), p3(48.25, h, end ? 45.7 : 45.3), 0.28, 0.55, o); if (end) continue; m.push().turn(h); m.box(0, ROOF, -45.01, 0.28, 44.42 - ROOF, 0.28, 'bt').box(0, ROOF, -43.35, 0.28, 44.42 - ROOF, 0.28, 'bt')
      for (const r of [45.01, 43.35]) m.quad([-0.14, 44.3, -r + 0.14], [0.14, 44.3, -r + 0.14], [0.14, 44.98, -r + 0.6], [-0.14, 44.98, -r + 0.6]).quad([0.14, 44.3, -r - 0.14], [-0.14, 44.3, -r - 0.14], [-0.14, 44.98, -r - 0.6], [0.14, 44.98, -r - 0.6]); m.pop() }
  })
}
/** Roof slab: a fan round the centre reaches every corner, because the slot walls run almost straight at it. */
function slab(m: Mesher, y: number, r: number) {
  const o: (readonly [number, number])[] = []; for (const [i, [a, b]] of HALVES.entries()) { for (let k = 0; k <= 28; k++) o.push(pt(r, a + (b - a) * k / 28)); const s = i ? [[-30.1, 8.4], [-19, 25.1]] : [[18.5, -24.2], [29.7, -7.2]]; o.push(...(i ? [[-19, 25.1] as const, [-30.1, 8.4] as const] : s as [number, number][])) }
  const c = m.v(0, y, 0, 0, 1, 0, 0, 0); let p = -1, f = -1; for (const q of o) { const v = m.v(q[0], y, q[1], 0, 1, 0, q[0], q[1]); if (p >= 0) m.tri(c, v, p); else f = v; p = v } m.tri(c, f, p)
}
/** Low cone of ribbed sheet over the middle of the building: height at a radius. Rings, ribs and feet solved from the aerial 27 (camera fitted to 20 lattice nodes, 2 px): edge 24.7 m out and 44.5 up, top about 46.6. */
const DISC = 24.7, CONE = (r: number) => 46.6 - 0.085 * r, CORES = [11.5, 101.5, 191.5, 281.5], OVAL = { rc: 15.25, a: 9, b: 4.75, rim: 47.05, floor: 46.6 }
/** The four stair and plant rooms with white sheet roofs at the rim of the cone: headings of their middles, each 28 degrees wide. */
const CABINS = [15, 98, 193, 281]
const cone = (m: Mesher, r0: number, r1: number, a: number, b: number, up = 0) => m.quad(p3(r1, b, CONE(r1) + up), p3(r1, a, CONE(r1) + up), p3(r0, a, CONE(r0) + up), p3(r0, b, CONE(r0) + up))
/** Oval plant deck at heading 0: a white wall round a flat grey floor. */
function oval(m: Mesher, n: number, fine: boolean) {
  const { rc, a, b, rim, floor } = OVAL, P = (t: number, k: number, y: number): V3 => [(a - k) * Math.sin(t), y, -rc - (b - k) * Math.cos(t)], T = (i: number) => i * 2 * Math.PI / n
  m.look({ tex: TEX.plaster_stained, col: 0xb9b8bb, rough: 0.9, age: 0.7 }); for (let i = 0; i < n; i++) { const s = T(i), t = T(i + 1); m.quad(P(t, 0, 44.7), P(s, 0, 44.7), P(s, 0, rim), P(t, 0, rim)); if (fine) m.quad(P(t, 0, rim), P(s, 0, rim), P(s, 0.25, rim), P(t, 0.25, rim)).quad(P(s, 0.25, floor), P(t, 0.25, floor), P(t, 0.25, rim), P(s, 0.25, rim)) }
  const k = fine ? 0.25 : 0, y = fine ? floor : rim; m.look({ tex: TEX.plaster_old, col: 0x8d867e, rough: 1, age: 0.9 }); for (let i = 0; i < n / 2; i++) { const o = P(T(i), k, y), q = P(T(i + 1), k, y); m.quad(o, [-o[0], y, o[2]], [-q[0], y, q[2]], q, o[0], o[2], q[0], q[2]) }
}
/** Curved room at heading 0, its roof falling outwards from 47.1 to 46.2. */
function cabin(m: Mesher, n: number) {
  const H = 14, I = 20.9, O = 26; m.look({ tex: TEX.plaster_stained, col: 0xb7b7bb, rough: 0.9, age: 0.5 }); ring(m, O, -H, H, ROOF, 46.2, n); ring(m, I, -H, H, 44.8, 47.05, n, false)
  for (const e of [-1, 1]) { const a = p3(I, e * H, ROOF), b = p3(O, e * H, ROOF), c = p3(O, e * H, 46.2), d = p3(I, e * H, 47.05); if (e > 0) m.quad(a, b, c, d); else m.quad(b, a, d, c) }
  m.look({ tex: TEX.corrugated, col: 0xd6d8da, rough: 0.6, age: 0.3 }); for (let i = 0; i < n; i++) { const a = -H - 0.4 + (2 * H + 0.8) * i / n, b = a + (2 * H + 0.8) / n; m.quad(p3(O + 0.2, b, 46.18), p3(O + 0.2, a, 46.18), p3(I - 0.2, a, 47.1), p3(I - 0.2, b, 47.1), 0, 0, 13 / n, 5.5) }
}
/** White insulation sheets on the ring roof by half and row (inner, outer): numbers of the fields that are dark in the aerial 27. */
const FIELDS: readonly { from: number; dark: readonly (readonly number[])[] }[] = [{ from: -100, dark: [[3], []] }, { from: 80, dark: [[0, 1, 2, 8, 9, 10], [9]] }]
/** Roof as the aerial 27 shows it: ribbed cone in the middle with four oval plant decks and four curved rooms, white sheets with square vents on the ring round it; dish and phone antennas from street photos. The red and white mast of the 2012 photos is gone. */
export function roof(m: Mesher) {
  m.look({ tex: TEX.plaster_old, col: 0x74726e, rough: 0.95, age: 0.9 }); slab(m, ROOF, R + 0.1)
  const q = new Mesher(), N = 10, S = 90 / N; q.look({ tex: TEX.plaster_old, col: 0x807d79, rough: 0.8, age: 0.5 }); for (let i = 0; i < N; i++) { const a = -45 + i * S; cone(q, 12, DISC, a, a + S); cone(q, 0.05, 12, a, a + S) }
  q.look({ tex: TEX.plaster_stained, col: 0xa3a19d, rough: 0.9, age: 0.8 }); ring(q, DISC, -45, 45, ROOF, CONE(DISC), N)
  // Ribs, counted along the front edge: one every 2.9 degrees outside, half as many in each ring further in. Those under the decks and rooms are left out.
  const free = (h: number, r: number) => ((r * Math.cos(h / DEG) - OVAL.rc) / OVAL.b) ** 2 + (r * Math.sin(h / DEG) / OVAL.a) ** 2 > 1
  q.look({ col: 0xbdbcb9, rough: 0.7, age: 0.4 }); for (const [n, r0, r1] of [[31, 12.1, 23.3], [16, 7.5, 11.9], [8, 0.8, 7.3]]) for (let i = 0; i < n; i++) { const h = -45 + (i + 0.5) * 90 / n; let s = r1; while (s - 0.4 > r0 && free(h, s - 0.4)) s -= 0.4; if (s - 0.4 <= r0) s = r0; if (r1 - s < 1) continue; const o = 0.07 / r1 * DEG, w = 0.07 / s * DEG; q.quad(p3(r1, h + o, CONE(r1) + 0.03), p3(r1, h - o, CONE(r1) + 0.03), p3(s, h - w, CONE(s) + 0.03), p3(s, h + w, CONE(s) + 0.03)) }
  for (const r of [7.4, 12, 23.4]) for (let i = 0; i < N; i++) cone(q, r - 0.08, r + 0.08, -45 + i * S, -45 + (i + 1) * S, 0.035)
  oval(q, 20, true); spin(m, q, CORES, POD); const c = new Mesher(); cabin(c, 4); c.look({ tex: TEX.plaster_stained, col: 0xc6c7ca, age: 0.4 }).box(0, 46.4, -22, 1.2, 1.35, 2.2); spin(m, c, CABINS, POD)
  m.look({ col: 0x23262a, rough: 0.7 }); for (const h of [24, 86.5]) ring(m, 26.03, h - 1.1, h + 1.1, ROOF, ROOF + 2.05, 1); m.look({ col: 0x3b3430, rough: 1, age: 0.6 }); for (const [r, h] of [[15.9, 136], [17, 174.5], [18, -64]]) m.push().turn(h).box(0, OVAL.floor, -r, 0.35, 1.8, 0.35).pop()
  for (const { from, dark } of FIELDS) for (let i = 0; i < 11; i++) for (const row of [0, 1]) { if (dark[row].includes(i)) continue; m.look({ tex: PATTERN.mesh, pitch: 1.7, fill: 0.8, col: from > 0 && !i ? 0xa6a8ad : 0xd2d3d5, rough: 0.7 }, BUCKET.CUT); const r0 = row ? 34.55 : 27.6, r1 = row ? 42.3 : 34.35
    for (const k of [0, 1]) { const a = from + i * 12.15 + 0.15 + k * 5.93, b = a + 5.93, w = r1 * 5.93 / DEG; m.quad(p3(r1, b, ROOF + 0.06), p3(r1, a, ROOF + 0.06), p3(r0, a, ROOF + 0.06), p3(r0, b, ROOF + 0.06), k * w, 0, (k + 1) * w, r1 - r0) } }
  // Cable duct on the N half, a row of pale stepping slabs on the E, the brown-roofed shed on the W, two grey plant boxes on the SE. guess: heights of the shed and the boxes, +-0.5 m.
  m.look({ col: 0x55534f, rough: 1, age: 0.8 }); m.push().turn(1.5).box(0, ROOF, -34.8, 0.7, 0.22, 14.5).pop(); m.look({ tex: TEX.plaster_old, col: 0xc9c7c2, age: 0.5 }); for (let i = 0; i < 14; i++) flat(m, 28.9, 29.5, 82 + i * 1.8, 83.2 + i * 1.8, ROOF + 0.05, 1)
  m.push().turn(291.4).look({ tex: TEX.plaster_stained, col: 0xaeb0b4, age: 0.6 }).box(0, ROOF, -29, 8.6, 2.7, 4.8, 'bt').look({ tex: TEX.rust, col: 0x6b5a4c, age: 0.6 }).box(0, ROOF + 2.7, -29, 9, 0.12, 5.2, '').pop()
  m.look({ tex: TEX.plaster_stained, col: 0x9ea3ad, age: 0.5 }); for (const [h, r, w, d, y] of [[128, 33.5, 3.4, 2.8, 2.4], [164, 36.4, 4, 3, 2.4]]) m.push().turn(h).box(0, ROOF, -r, w, y, d).pop()
  m.look(WHITE).lathe(-37.5, ROOF, -7.1, [[2.2, 0], [2.2, 3.2], [1.1, 3.4], [0.9, 5.4]], 14)
  m.push().move(-37.5, 50.4, -7.1).tilt(22); m.look({ col: 0xeeeeec, rough: 0.55, age: 0.5 }); const dish: [number, number][] = [[0.6, 0], [2, 0.28], [3.2, 0.72], [4.5, 1.45]]; m.lathe(0, 0, 0, dish, 20); m.lathe(0, 0.07, 0, [...dish].reverse(), 20)
  m.look({ col: 0x9a9c9c, rough: 0.6 }); for (let i = 0; i < 10; i++) { const t = i * 36 / DEG, c = Math.cos(t), s = Math.sin(t); m.bar([c * 0.9, -1.1, s * 0.9], [c * 3.6, 0.85, s * 3.6], 0.05, 0.05, 4) } for (let i = 0; i < 3; i++) { const t = (i * 120 + 30) / DEG; m.bar([Math.cos(t) * 4.3, 1.4, Math.sin(t) * 4.3], [0, 4.4, 0], 0.045, 0.045, 4) } m.look(WHITE).lathe(0, 3.9, 0, [[0.12, 0], [0.3, 0.3], [0.3, 0.8], [0, 0.9]], 8).lathe(0, -1.3, 0, [[1, 0], [1, 1.3]], 8); m.pop()
  // Clusters of phone antennas, placed from photos (34390, kv3058882_379; the one at 210 also in the aerial 27).
  for (const [h, r, y, big] of [[12, 41, 5.6, 1], [-14, 40.5, 6.4, 1], [-24, 41, 4.4, 0], [214, 42.3, 9.2, 1], [210.5, 42.3, 7.6, 0], [199, 42.3, 6.8, 1], [187, 41, 5.6, 0]]) {
    m.push().turn(h).move(0, ROOF, -r); m.look({ col: 0x8d8f8f, rough: 0.6, metal: 0.5 }).bar([0, 0, 0], [0, y, 0], 0.05, 0.04, 5); if (big) { m.bar([0.5, 0, 0.3], [0.5, y * 0.8, 0.3], 0.04, 0.04, 4).bar([0, 1, 0], [0.5, 1, 0.3], 0.03, 0.03, 4).bar([0, y * 0.7, 0], [0.5, y * 0.7, 0.3], 0.03, 0.03, 4) }
    m.look({ col: 0xe6e6e2, rough: 0.6 }); for (let k = 0; k < (big ? 3 : 1); k++) { m.push().turn(k * 110 - 50); m.box(0, y - 2.2, -0.28, 0.28, 1.9, 0.12, '').pop() } if (big) m.push().move(0.5, y * 0.62, 0).tilt(80).lathe(0, 0, 0, [[0.05, 0], [0.45, 0.12]], 10).lathe(0, 0.12, 0, [[0.45, 0], [0.05, -0.1]], 10).pop(); m.pop() }
}
/** Ground floor under the overhang: white shop walls on the N, dark glass on the NW, open undercroft with fat columns on the E and S. */
export function floor0(m: Mesher) {
  const W = { tex: TEX.plaster_stained, col: 0xe6e2da, rough: 0.9, age: 0.45 }, r = 42.5, wall = (a: number, b: number, y0 = 0, y1 = SKIRT) => ring(m, r, a, b, y0, y1, Math.max(1, Math.round((b - a) / 4)))
  m.look({ tex: TEX.plaster_stained, col: 0x9c8b7e, age: 0.6 }); for (const [a, b] of [[-100.4, 33.4], [79.6, 213.4]]) flat(m, 34, R, a, b, SKIRT, 32, false)
  // Counted and placed from the photo from the N: Thomas Cook window, dark window, frosted pane, door.
  m.look(W); wall(6.9, 9.4); wall(-4.9, -0.6); wall(-15.2, -8.8); wall(-26.9, -15.2, 2.3); wall(-26.9, -15.2, 0, 0.5); wall(-31, -26.9); wall(-32.9, -31, 2.3); wall(-44, -32.9); wall(-0.6, 6.9, 4.1); wall(-8.8, -4.9, 4.1); m.look({ col: 0x7d8a8c, rough: 0.5 }); wall(-32.9, -31, 0, 2.3)
  m.glass(...GLASS.clear, 0.9, 5, { rooms: ROOMS.shop, spandrel: 0, joints: 0 }); const pane = (a: number, b: number, y0: number, y1: number, n: number, q = r - 0.15) => { for (let i = 0; i < n; i++) { const u = a + (b - a) * i / n, v = a + (b - a) * (i + 1) / n; m.quad(p3(q, v, y0), p3(q, u, y0), p3(q, u, y1), p3(q, v, y1), n - i - 1, 0, n - i, y1 / 4.4) } }
  pane(-0.6, 6.9, 0, 4.1, 2); m.glass(0x3a4145, 0.5, 0.6, 6, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); pane(-8.8, -4.9, 0, 4.1, 2); m.glass(0x9fc4c2, 0.3, 0.8, 7, { rooms: ROOMS.empty, spandrel: 0, joints: 2, frit: 3 }); pane(-26.9, -15.2, 0.5, 2.3, 4, r - 0.05)
  m.glass(0x39424a, 0.5, 0.5, 8, { rooms: ROOMS.office, joints: 2 }); pane(-100.4, -44, 1, 3.6, 13); m.look(W); wall(-100.4, -44, -0.6, 1); wall(-100.4, -44, 3.6)
  m.look({ col: 0x3a3532, rough: 0.8 }); ring(m, 38, 9.4, 36, 3.4, SKIRT, 7); for (const h of [9.4, 36]) { const a = p3(38, h, 0), b = p3(r, h, 0), c = p3(r, h, SKIRT), d = p3(38, h, SKIRT); if (h < 10) m.quad(a, b, c, d); else m.quad(b, a, d, c) } m.glass(0x4a4f52, 0.4, 0.85, 9, { rooms: ROOMS.lobby, joints: 2, spandrel: 0 }); pane(9.4, 36, 0, 3.4, 8, 38)
  sign(m, 27, 3.35, 5.6, 0.8, 0x7c1f1c, 'ICICI BANK', 0.42, 41.6)
  // The open side: round-ended columns under the drum, a dark inner wall, the bays between them used for parking.
  m.look({ tex: TEX.plaster_stained, col: 0x8d7f74, age: 0.6 }); ring(m, 34, 76.4, 217.4, 0, SKIRT, 24)
  m.look({ tex: TEX.plaster_stained, col: 0xcdb9a9, age: 0.5 }); for (let i = 0; i < 17; i++) { const h = 82.2 + i * 2 * BAY; m.push().turn(h); const o: [number, number][] = []; for (let k = 0; k <= 5; k++) { const t = k * 36 / DEG; o.push([0.55 * Math.cos(t), -43.6 - 0.55 * Math.sin(t)]) } for (let k = 0; k <= 5; k++) { const t = Math.PI + k * 36 / DEG; o.push([0.55 * Math.cos(t), -41.4 - 0.55 * Math.sin(t)]) } m.prism(o, -0.8, SKIRT, false).pop() }
  m.look({ col: 0xfff1d8, glow: 0.35, rough: 0.8 }); for (let i = 0; i < 16; i += 2) { m.push().turn(82.2 + (2 * i + 1) * BAY).box(0, SKIRT - 0.08, -40, 1.2, 0.07, 0.16, 't').pop() }
}
/** Bars and posters of the two north windows, measured in 20483 (November 2025): one white poster carries the name, there is no board. guess: what the other posters show; adverts of a travel counter without a firm's name, drawn here. */
export function shopfront(m: Mesher) {
  const bay = (a: number, b: number, n: number, f: (w: number, i: number) => void) => { for (let i = 0; i < n; i++) { const h = b - (b - a) * (i + 0.5) / n; m.push().turn(h + 180).move(0, 0, 42.42); f((b - a) / n / DEG * 42.42, i); m.pop() } }
  const bars = (w: number, rows: number[], last: boolean) => { m.look({ col: 0x9da1a3, rough: 0.5, metal: 0.3, age: 0.5 }); for (const x of last ? [-w / 2, w / 2] : [-w / 2]) m.box(x, 0, 0, 0.06, 4.1, 0.08, 'tbn'); for (const y of rows) m.box(0, y, 0, w, 0.06, 0.07, 'ewn') }
  type Q = [number, number]
  const sheet = (x: number, y: number, w: number, h: number, col: number, z = 0.02) => { m.look({ col, rough: 0.6, age: 0.25 }).quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]) }
  const peak = (a: Q, b: Q, c: Q, col: number, z: number) => m.look({ col, rough: 0.6 }).quad([...a, z], [...b, z], [...c, z], [...c, z]), text = (s: string, x: number, y: number, h: number, col: number) => { m.look({ col, rough: 0.6 }); letters(m, s, x, y, 0.04, h, 0.003, 0.2) }
  const disc = (x: number, y: number, r: number, col: number, z: number) => { const p = (i: number): [number, number, number] => [x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6), z]; m.look({ col, rough: 0.6 }); for (let i = 0; i < 12; i += 2) m.quad([x, y, z], p(i), p(i + 1), p(i + 2)) }
  const sea = (w: number) => { sheet(0, 1.9, w, 1.72, 0x8fc3dc); disc(w * 0.27, 3.14, 0.13, 0xf2c14a, 0.026); sheet(0, 2.32, w, 0.4, 0x2b7f9c, 0.026); sheet(0, 1.9, w, 0.42, 0xe3cf9c, 0.026); peak([-0.3, 2.66], [-0.06, 2.66], [-0.1, 3.08], 0xf6f3ea, 0.032); peak([-0.02, 2.66], [0.1, 2.66], [-0.05, 2.98], 0xe2623a, 0.032); sheet(-0.1, 2.58, 0.46, 0.07, 0x5a3422, 0.032); text('SEA AND SUN', 0, 3.42, 0.09, 0x17324a); text('3 NIGHTS BY TRAIN', 0, 2.08, 0.055, 0x7a3b1c) }
  const hills = (w: number) => { const k = w / 2; sheet(0, 1.9, w, 1.72, 0xf0b98a); disc(-0.2, 3.06, 0.15, 0xfbe6a8, 0.024); peak([-k, 2.4], [k * 0.5, 2.4], [-0.16, 3.0], 0x7c86a6, 0.027); peak([-k * 0.3, 2.4], [k, 2.4], [k * 0.45, 3.2], 0x55618a, 0.029); peak([k * 0.23, 3.0], [k * 0.61, 3.0], [k * 0.45, 3.2], 0xf4f4f2, 0.032); sheet(0, 2.2, w, 0.24, 0x3f6b41, 0.032); sheet(0, 1.9, w, 0.3, 0x24452c, 0.034); text('HILL TOURS', 0, 3.42, 0.095, 0x5b1f1a); text('ASK INSIDE', 0, 2.0, 0.08, 0xf6efd8) }
  const rates = (w: number) => { sheet(0, 1.9, w, 1.72, 0x1b4b58); text('MONEY CHANGED', 0, 3.42, 0.08, 0xf3d27a); for (const [x, y] of [[-0.24, 3.12], [0, 3.16], [0.24, 3.12]]) { disc(x, y, 0.11, 0xb98a2c, 0.026); disc(x, y, 0.08, 0xe6bd58, 0.032) } sheet(0, 2.02, w * 0.84, 0.88, 0xe9ecea, 0.026); for (let i = 0; i < 5; i++) { sheet(-w * 0.2, 2.1 + i * 0.16, w * 0.3, 0.06, 0x52666c, 0.032); sheet(w * 0.22, 2.1 + i * 0.16, w * 0.2, 0.06, 0xb0472f, 0.032) } }
  bay(-0.6, 6.9, 4, (w, i) => { bars(w, [0.04, 0.66, 1.78, 3.68], i === 3); if (i === 0) sheet(0, 1.9, w * 0.82, 1.72, 0xd9dbdb); else [sea, hills, rates][i - 1](w * 0.82); if (i === 0) { sheet(0.14, 0.8, w * 0.72, 0.9, 0xb23a26); text('FESTIVAL', 0.14, 1.44, 0.095, 0xfbe6a8); text('FARES', 0.14, 1.26, 0.095, 0xfbe6a8); for (let k = 0; k < 5; k++) { disc(-0.2 + k * 0.17, 0.98, 0.055, 0xe39a2e, 0.026); peak([-0.225 + k * 0.17, 1.03], [-0.175 + k * 0.17, 1.03], [-0.2 + k * 0.17, 1.15], 0xfbe6a8, 0.028) } } if (i === 2) { sheet(0, 0.8, w * 0.72, 0.9, 0x2f5f86); text('VISA HELP', 0, 1.44, 0.095, 0xffffff); for (const y of [1.28, 1.16, 1.04, 0.92]) sheet(-0.04, y, w * 0.5, 0.05, 0xc4d6e2, 0.028) }
    if (i === 0) { m.look({ col: 0x2a4a78, rough: 0.6 }); letters(m, 'THOMAS COOK', 0, 3.1, 0.022, 0.11, 0.004, 0.17); for (const y of [2.8, 2.62, 2.44]) sheet(-0.1, y, w * 0.5, 0.07, 0x3f5f8c, 0.026) } })
  bay(-8.8, -4.9, 3, (w, i) => { bars(w, [0.04, 0.8, 1.95, 3.68], i === 2) })
}
function sign(m: Mesher, h: number, y: number, w: number, t: number, col: number, text: string, cap: number, r: number) { m.push().turn(h + 180).move(0, 0, r - 0.05); m.look({ col, rough: 0.4, glow: 0.35 }).box(0, y, 0.12, w, t, 0.2, 'n'); m.look({ col: 0xf4f4f0, rough: 0.5, glow: 0.8 }); letters(m, text, 0, y + (t - cap) / 2, 0.22, cap, 0.03, 0.17); m.pop() }
/** The whole drum with at most 3,000 triangles for far views. */
export function farDrum(m: Mesher) {
  PANELS.forEach((c, i) => { const a = c - 32.3, b = c + 32.3; m.look(STONE); ring(m, R - 0.15, a - 2.3, b + 2.3, SKIRT, TOP, 9)
    m.glass(0x56636e, 0.45, 0.42, 11 + i * 7, { joints: 0 }); for (let f = 0; f < 10; f++) for (let k = 0; k < 8; k++) { const p = a + k * 2 * BAY, y = SILL + f * FH; m.quad(p3(R, p + 2 * BAY, y), p3(R, p, y), p3(R, p, y + WIN), p3(R, p + 2 * BAY, y + WIN), 14 - 2 * k, f + 0.27, 16 - 2 * k, f + 0.615) }
    m.look(WHITE); for (let r = 0; r < 10; r++) for (let k = 0; k < 8; k++) for (const e of [0, 1]) { const u = a + (2 * k + 1) * BAY, v = a + 2 * (k + e) * BAY, h0 = r % 2 ? u : v, h1 = r % 2 ? v : u, y = FOOT + r * FH, w = 0.38, d = 0.26 / RL * DEG; void w; m.quad(p3(RL, h0 + d, y), p3(RL, h0 - d, y), p3(RL, h1 - d, y + FH), p3(RL, h1 + d, y + FH)) } })
  m.look({ tex: TEX.plaster_old, col: 0x74726e, age: 0.9 }); slab(m, ROOF, R); m.look({ col: 0xb9babb, rough: 0.8 }); for (const [a, b] of HALVES) flat(m, 27.6, 42.3, a + 4, b - 4, ROOF + 0.08, 12)
  m.look({ tex: TEX.plaster_old, col: 0x8a8784, age: 0.5 }); for (let i = 0; i < 16; i++) cone(m, 0.05, DISC, i * 22.5, (i + 1) * 22.5); const q = new Mesher(); oval(q, 10, false); spin(m, q, CORES, POD); const c = new Mesher(); cabin(c, 2); spin(m, c, CABINS, POD); m.look(PERG); for (const [a, b] of HALVES) { ring(m, 48.55, a, b, 45.25, 46.38, 18); ring(m, 48.2, a, b, 45.25, 46.38, 14, false); ring(m, 46.5, a, b, LEDGE, LEDGE + 0.2, 14) }
  m.look({ col: 0x6d6058, rough: 0.9 }); ring(m, 42, 0, 360, 0, SKIRT, 24); m.look({ col: 0xeeeeec, rough: 0.6 }).lathe(-37.5, ROOF, -7.1, [[2, 0], [0.9, 7]], 6).push().move(-37.5, 50.4, -7.1).tilt(22).lathe(0, 0, 0, [[0.6, 0], [4.5, 1.45]], 12).lathe(0, 0.05, 0, [[4.5, 1.45], [0.6, 0]], 12).pop()
}
