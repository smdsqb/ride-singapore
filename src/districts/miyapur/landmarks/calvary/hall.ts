// The hall behind the front: one very large, nearly flat ribbed roof, a brown band under the eave on the south side, a pale one on the north, and what
// stands along both long sides. Read off aerial pictures (December 2026); positions along the walls are good to about 0.5 m,
// heights to about 1 m. The west end is hidden behind a lower annex and stays plain.
import type { Mesher, V3 } from '../../../../core/mesh.ts'
import { edge } from '../../geometry.ts'
import { S, N, W, E, eave, rise, beige, black, blueGrey, bright, brown, concrete, coping, dark, orange, pale, roofing, slab, white, whiteRoof } from './site.ts'

export const roofAt = (x: number) => eave(x) + .12
const wallS = (m: Mesher, a: number, b: number, y: (x: number) => number, t: (x: number) => number, z: number) => m.quad([a, y(a), z], [b, y(b), z], [b, t(b), z], [a, t(a), z])
const wallN = (m: Mesher, a: number, b: number, y: (x: number) => number, t: (x: number) => number, z: number) => m.quad([b, y(b), z], [a, y(a), z], [a, t(a), z], [b, t(b), z])

export function shell(m: Mesher, far: boolean) {
  const E1 = 50, low = () => -1.6
  // Roof in lengths, ribs across the hall; a white strip at the west end, wider at its south corner. The strip along the front belongs to the front.
  const R = (a: number, b: number, z0: number, z1: number) => { const [p, q] = [a, b]; m.quad([p, roofAt(p), z0], [q, roofAt(q), z0], [q, roofAt(q), z1], [p, roofAt(p), z1]) }
  m.look(roofing); R(-46.5, E1, S, -37); R(-48, E1, -37, N)
  m.look(whiteRoof); R(W, -46.5, S, -37); R(W, -48, -37, N)
  // South wall.
  m.look(beige); wallS(m, W, E1, low, x => eave(x) - 6.4, S)
  m.look(blueGrey); wallS(m, W, E1, x => eave(x) - 6.4, x => eave(x) - 1.6, S)
  m.look(brown); wallS(m, W, E1, x => eave(x) - 1.75, x => eave(x) + .14, S + .3)
  m.quad([W, eave(W) + .14, S + .3], [E1, eave(E1) + .14, S + .3], [E1, eave(E1) + .12, S], [W, eave(W) + .12, S])
  m.look(dark).quad([W, eave(W) - 1.75, S], [E1, eave(E1) - 1.75, S], [E1, eave(E1) - 1.75, S + .3], [W, eave(W) - 1.75, S + .3])
  // North wall: thin brown edge, high pale band, grey wall.
  m.look(concrete); wallN(m, W, E1, low, x => eave(x) - 2.6, N)
  m.look(pale); wallN(m, W, E1, x => eave(x) - 2.8, x => eave(x) - .12, N - .45)
  m.look(brown); wallN(m, W, E1, x => eave(x) - .12, x => eave(x) + .14, N - .5)
  m.quad([W, eave(W) + .12, N], [E1, eave(E1) + .12, N], [E1, eave(E1) + .14, N - .5], [W, eave(W) + .14, N - .5])
  m.look(dark).quad([E1, eave(E1) - 2.8, N], [W, eave(W) - 2.8, N], [W, eave(W) - 2.8, N - .45], [E1, eave(E1) - 2.8, N - .45])
  // Ends.
  m.look(concrete).quad([W, -1.6, N], [W, -1.6, S], [W, eave(W) + .12, S], [W, eave(W) + .12, N])
  m.look(white).quad([E1, -1.6, S], [E1, -1.6, N], [E1, eave(E1) + .12, N], [E1, eave(E1) + .12, S])
}

/** Middle of each air conditioner along the two edges of the roof, counted: 27 on the south side, 31 on the north side. */
const ACS = [-50.9, -48.8, -47, -45.2, -41.5, -39.5, -36.8, -34, -32.1, -28.8, -26.3, -24.5, -21.9, -19.7, -17.7, -15.1, -5, -2.7, -.9, 1.1, 3, 5.8, 7.9, 10, 29.3, 31.5, 33.6]
const ACN = [36.3, 34.3, 31.8, 20, 17.7, 15.4, 11.7, 9.6, 3.5, 1.3, -1.2, -5, -7.1, -10.2, -12.9, -15.1, -17.4, -21.4, -23.6, -26.1, -29.7, -32, -34.4, -38, -40.1, -42.6, -46.7, -48.7, -50.9, -52.6, -54]
export function coolers(m: Mesher) {
  for (const [list, z, d] of [[ACS, S - .95, 1], [ACN, N + 1.1, -1]] as const) for (const x of list) {
    const y = roofAt(x)
    m.look({ ...white, age: .3 }).box(x, y + .12, z, 1.25, 1.3, .95)
    m.look(dark).box(x, y, z, 1.05, .12, .8, 'nsewtb'.replace(d > 0 ? 's' : 'n', ''))
    // Its dark grille looks away from the roof.
    const k = z + d * .49
    if (d > 0) m.quad([x - .5, y + .3, k], [x + .3, y + .3, k], [x + .3, y + 1.25, k], [x - .5, y + 1.25, k]); else m.quad([x + .5, y + .3, k], [x - .3, y + .3, k], [x - .3, y + 1.25, k], [x + .5, y + 1.25, k])
    m.quad([x - .63, y + .3, z - .35], [x - .63, y + .3, z + .35], [x - .63, y + 1.2, z + .35], [x - .63, y + 1.2, z - .35])
  }
}

const PORCH = { x0: 15.5, x1: 27.4, z: S + 1.4 }, BAY = 7.15, FIRST = -47.8
const covered = (x: number, list: readonly (readonly [number, number])[]) => list.some(([a, b]) => x > a && x < b)
export const canopyS: [number, number][] = [[-40.6, -33.6], [-17.6, -10.8]], canopyN: [number, number][] = [[22.2, 28.5], [-15.4, -9], [-38, -31.7]]

export function south(m: Mesher) {
  // Seams of the wall sheets, a thin line, two small windows to a bay and a dark slot at the ground.
  for (let i = 0; i < 14; ++i) {
    const x = FIRST + i * BAY; if (x > 46 || covered(x, [[PORCH.x0, PORCH.x1]])) continue
    m.look(coping).box(x, -.4, S + .04, .16, eave(x) - 1.3, .08, 'nbt')
  }
  m.look(coping)
  for (const [a, b] of [[W, PORCH.x0], [PORCH.x1, 50]]) m.quad([a, eave(a) - 6.46, S + .03], [b, eave(b) - 6.46, S + .03], [b, eave(b) - 6.36, S + .03], [a, eave(a) - 6.36, S + .03])
  for (let i = 0; i < 27; ++i) {
    const x = -53.2 + i * BAY / 2, y = 1.15 + rise(x) * .55; if (x > 45 || covered(x, [[PORCH.x0 - .6, PORCH.x1 + .4], [canopyS[0][0] + .5, canopyS[0][1] - 1], [canopyS[1][0] + .5, canopyS[1][1] - 1]])) continue
    m.look(pale).box(x, y - .08, S + .05, 1.5, 1.62, .1, 'nb')
    m.look(black)
    for (const d of [-.34, .34]) m.quad([x + d - .3, y, S + .11], [x + d + .3, y, S + .11], [x + d + .3, y + 1.45, S + .11], [x + d - .3, y + 1.45, S + .11])
  }
  m.look(dark)
  for (let i = -1; i < 13; ++i) { const a = Math.max(W, FIRST + i * BAY + .3), b = FIRST + (i + 1) * BAY - .3; if (b > 15 && a < 27.4) continue; m.quad([a, -.1, S + .02], [b, -.1, S + .02], [b, .85, S + .02], [a, .85, S + .02]) }
  for (const [a, b] of canopyS) canopy(m, a, b, S, 1)
}
/** Flat canopy on two posts over a dark way in. */
function canopy(m: Mesher, a: number, b: number, z: number, d: number) {
  const y = 3.25, w = b - a, x = (a + b) / 2, out = 3.7
  m.look(slab).box(x, y, z + d * out / 2, w, .28, out, '')
  m.look(bright).box(x, y + .02, z + d * (out + .03), w + .1, .3, .1, '')
  for (const s of [-1, 1]) m.look(coping).box(x + s * (w / 2 - .25), -.4, z + d * (out - .35), .3, 3.7, .3, 'bt')
  m.look(dark)
  const k = z + d * .05, l = x - w * .36, r = x + w * .36
  if (d > 0) m.quad([l, -.1, k], [r, -.1, k], [r, 2.75, k], [l, 2.75, k]); else m.quad([r, -.1, k], [l, -.1, k], [l, 2.75, k], [r, 2.75, k])
}

export function north(m: Mesher) {
  m.look(coping)
  for (let i = 0; i < 15; ++i) { const x = -53.4 + i * 7.15; if (x > 47) continue; m.box(x, eave(x) - 2.7, N - .48, .16, 2.5, .08, 'sbt'); m.box(x, -.4, N - .04, .16, eave(x) - 2.3, .08, 'sbt') }
  // Windows about 4 m apart with orange sunshades.
  for (let i = 0; i < 24; ++i) {
    const x = 47.4 - i * 4.07, y = 2 + rise(x) * .3; if (x < -53 || covered(x, canopyN.map(([a, b]) => [a - .5, b + .5] as const))) continue
    m.look(pale).box(x, y - .08, N - .05, 1.55, 1.5, .1, 'sb')
    m.look(black).quad([x + .68, y, N - .11], [x - .68, y, N - .11], [x - .68, y + 1.34, N - .11], [x + .68, y + 1.34, N - .11])
    m.look(orange).quad([x + .85, y + 1.2, N - .7], [x - .85, y + 1.2, N - .7], [x - .85, y + 1.75, N - .02], [x + .85, y + 1.75, N - .02])
    m.quad([x - .85, y + 1.2, N - .7], [x + .85, y + 1.2, N - .7], [x + .85, y + 1.75, N - .02], [x - .85, y + 1.75, N - .02])
  }
  // Reddish strip along the foot of the wall.
  m.look({ ...beige, col: 0xa98672 }).box((W + 46) / 2, -.4, N - .55, 46 - W, .75, 1.1)
  for (const [a, b] of canopyN) canopy(m, a, b, N, -1)
}

/** Porch on the south side: a white slab on posts, a long window over it and a low gable with a small cross. */
export function porch(m: Mesher, far: boolean) {
  const { x0, x1, z } = PORCH, h = 1.6, L = 9.5 + h, R = 9 + h, A: V3 = [21.2, 10.7 + h, z]
  m.look(blueGrey)
  m.quad([x0, -.5, z], [x1, -.5, z], [x1, R, z], [x0, L, z]).quad([x0, L, z], [x1, R, z], A, A)
  m.quad([x1, -.5, z], [x1, -.5, S], [x1, R, S], [x1, R, z]).quad([x0, -.5, S], [x0, -.5, z], [x0, L, z], [x0, L, S])
  m.look(whiteRoof).quad([x0, L, z], A, [A[0], A[1], S - 2], [x0, L, S - 2]).quad(A, [x1, R, z], [x1, R, S - 2], [A[0], A[1], S - 2])
  m.look(pale).quad([x1, R - .4, S - 2], [x0, L - .4, S - 2], [x0, L, S - 2], [x1, R, S - 2]).quad([x1, R, S - 2], [x0, L, S - 2], [A[0], A[1], S - 2], [A[0], A[1], S - 2])
  m.look(bright)
  const band = (a: V3, b: V3) => { m.quad([a[0], a[1] - .35, z + .16], [b[0], b[1] - .35, z + .16], [b[0], b[1] + .12, z + .16], [a[0], a[1] + .12, z + .16]); m.quad([a[0], a[1] + .12, z + .16], [b[0], b[1] + .12, z + .16], [b[0], b[1] + .12, z - .4], [a[0], a[1] + .12, z - .4]) }
  band([x0 - .15, L, z], A); band(A, [x1 + .15, R, z])
  // Slab and its posts; the way in under it is in shadow in every picture.
  m.box((x0 + x1) / 2, 5, z + 2.5, x1 - x0 + .5, .42, 5.1, '')
  m.look(dark).quad([x0 + .8, -.1, z + .03], [x1 - .8, -.1, z + .03], [x1 - .8, 3.6, z + .03], [x0 + .8, 3.6, z + .03])
  m.look(white)
  for (const x of [17.4, 20.2, 24.7, 26.8]) m.box(x, -.4, z + 4.3, .36, 5.4, .36, 'bt')
  if (far) { m.look(bright).box(22.6, 12, z + .1, .22, 3.4, .22).box(22.6, 14.3, z + .1, 1.5, .22, .2, ''); return }
  m.look(brown).quad([x0 + 1.6, L - .55, z + .02], [x1 - 1.6, R - .5, z + .02], [A[0], A[1] - .5, z + .02], [A[0], A[1] - .5, z + .02])
  const y = 5.7 + h
  m.look(coping).box(21.1, y - .12, z + .04, 8.9, 1.6, .08, 'nb')
  m.look({ ...black, col: 0x2c4a6b, glow: .05 })
  for (let i = 0; i < 6; ++i) { const a = 16.8 + i * 1.45; m.quad([a, y, z + .09], [a + 1.36, y, z + .09], [a + 1.36, y + 1.36, z + .09], [a, y + 1.36, z + .09]) }
  m.look(bright).box(22.6, 12, z + .1, .22, 3.4, .22).box(22.6, 14.3, z + .1, 1.5, .22, .2, '')
}

/** Lower buildings at the west end: a grey flat-roofed annex with a stair head and two round tanks, and a beige block of two storeys that runs south. */
export function annex(m: Mesher, far: boolean) {
  const back = [[W, -40.5], [W, 4.1], [-62.2, 4.1], [-66.4, 3.4], [-66, -14.6], [-75, -15.1], [-69.5, -40.5]] as [number, number][]
  m.look(concrete).prism(back, -1.6, 8.3, false); m.look(slab).cap(back, 8.3)
  const block = [[-54.6, 4.1], [-56.8, 33], [-65.4, 32], [-62.6, 4.1]] as [number, number][]
  m.look(beige).prism(block, -1.6, 7.9, false); m.look(slab).cap(block, 7.9)
  m.look(concrete).box(-58, 8.1, 1.2, 7.4, 2.9, 5.2)
  if (far) return
  m.look(bright)
  for (const [x, z] of [[-59.6, 2.2], [-59.6, .2]]) m.lathe(x, 11, z, [[.75, 0], [.75, 1.3], [.5, 1.55], [0, 1.6]], 14)
  const face = (x: number, y: number, w: number, h: number, z = .03) => m.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z])
  // West face of the annex: six long windows with smaller ones above.
  edge(m, back[6], back[5], () => {
    m.look(black)
    for (let i = 0; i < 6; ++i) { face(-10.2 + i * 3.9, 3.2, 2.7, .9); if (i) face(-10.2 + i * 3.9, 5.9, i === 1 ? 1 : 2.3, .7) }
  })
  // East face of the beige block: brown band between the storeys, five windows above and three below, between thin brown fins.
  edge(m, block[1], block[0], () => {
    m.look(brown); face(0, 3.4, 28.4, .5); face(0, 7.35, 28.7, .55, .1)
    for (const x of [-11.6, -5.8, 0, 5.8, 11.2]) { m.look(brown); face(x - 1.25, 3.9, .16, 3.4, .05); face(x + 1.25, 3.9, .16, 3.4, .05); m.look(pale); face(x, 4.9, 1.7, 1.2, .04); m.look(black); face(x, 5, 1.5, 1, .06) }
    for (const x of [-6, .4, 6.8]) { m.look(pale); face(x, 1, 1.7, 1.2, .04); m.look(black); face(x, 1.1, 1.5, 1, .06) }
  })
}
