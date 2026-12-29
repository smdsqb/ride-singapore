import { TEX } from '../../../../core/texindex.ts'
import { BUCKET, PATTERN, type Mesher } from '../../../../core/mesh.ts'
import { align, granite, panel, white } from './campus.ts'

// The yard as the school's photograph shows it: bare red earth, a brick path with white kerbs along the east galleries, planters in front of
// them, one net between two white posts. Where the photograph shows nothing (the west side behind the buses), nothing stands here either.
const earth = { tex: TEX.soil_red, col: 0xdba079, rough: .95, age: .4, bump: .35 }
const brick = { tex: TEX.paver_zigzag, col: 0xc98d72, age: .35 }
const kerb = { ...white, col: 0xece6da, age: .3 }
const soil = { tex: TEX.soil_red, col: 0x8a5b41, rough: .95 }
const leaf = { col: 0x4d7434, rough: .9 }
const NET: [number, number][] = [[-11.5, -2.2], [-2.2, -5.6]]

export function courtyard(m: Mesher) {
  m.look(earth).box(-.1, .008, -5, 69.3, .054, 39)
  // Concrete floor before the middle galleries, level with the two towers.
  m.look({ ...granite, col: 0xb8aea3 }).box(-.2, .03, 12.6, 13, .16, 4.3)
  // Brick path: along the east wing, then round towards the nameplate tower.
  m.look(brick).box(31.4, .05, -4.6, 3.6, .06, 27.6)
  m.box(24.3, .05, 10.9, 17.4, .06, 2.7)
  m.look(kerb)
  for (const x of [29.5, 33.2]) m.box(x, .03, -4.6, .16, .2, 27.6)
  m.box(22.6, .03, 9.5, 13.8, .2, .16).box(24.3, .03, 12.3, 17.4, .2, .16)
  // Low planters, their sides painted in blocks of red, green and blue.
  const bed = (x: number, z: number, w: number, turn: number) => {
    m.push().move(x, 0, z).turn(turn)
    const n = Math.max(1, Math.round(w / 1.5))
    for (let i = 0; i < n; ++i) {
      m.look({ col: [0x7d3c3b, 0x74843f, 0x5c93ab][i % 3], rough: .85, age: .35 }).box((i + .5) * w / n - w / 2, .03, 0, w / n, .42, .7, 't')
      m.look(leaf).lathe((i + .5) * w / n - w / 2, .45, 0, [[.1, 0], [.34, .16], [.3, .42 + (i % 3) * .12], [0, .62 + (i % 3) * .14]], 6)
    }
    m.look(soil).cap([[-w / 2, -.35], [w / 2, -.35], [w / 2, .35], [-w / 2, .35]], .43)
    m.pop()
  }
  bed(30, 13.4, 6.2, 180)
  bed(19.4, 13.4, 7.6, 180)
  bed(33.75, -5.8, 5, 90)
  bed(33.75, -11.7, 5, 90)
  // The net, slack between its posts.
  const [[ax, az], [bx, bz]] = NET
  m.look(white).bar([ax, .06, az], [ax, 2.2, az], .035, .03, 6, true).bar([bx, .06, bz], [bx, 2.2, bz], .035, .03, 6, true)
  const w = Math.hypot(bx - ax, bz - az)
  m.push().move((ax + bx) / 2, 0, (az + bz) / 2).turn(Math.atan2(bz - az, bx - ax) * 180 / Math.PI)
  for (const s of [0, 180]) {
    m.push().turn(s)
    m.look({ col: 0x5a514c, tex: PATTERN.mesh, pitch: .1, fill: .08 }, BUCKET.CUT)
    panel(m, 0, 1.3, 0, w, .76)
    m.pop()
  }
  m.look(white).bar([-w / 2, 2.12, 0], [0, 2.06, 0], .015, .015, 4).bar([0, 2.06, 0], [w / 2, 2.12, 0], .015, .015, 4)
  m.pop()
  // White line of a playing court, seen from above in two pictures (its other two sides lie under the trees).
  m.look({ ...white, col: 0xe9e2d6, age: .4 })
  m.box(10.7, .058, -19.8, 27.5, .008, .08, 'bnsew').box(-3.3, .058, -7.1, .08, .008, 25.4, 'bnsew')
  // Play set beside the western tower: a post frame under a green roof, a yellow slide to the east, a blue one to the west.
  m.push().move(-20.9, .05, 11.9)
  m.look({ col: 0x7a4a33, rough: .8, age: .3 })
  for (const a of [-.55, .55]) for (const b of [-.55, .55]) m.bar([a, 0, b], [a, 2.6, b], .045, .045, 6)
  m.box(0, 1.4, 0, 1.2, .08, 1.2, '')
  m.look({ col: 0x4f9a55, rough: .6, age: .2 }).lathe(0, 2.55, 0, [[1.1, 0], [1.1, .06], [0, .75]], 4)
  for (const [s, len, col] of [[1, 2.4, 0xd9b23c], [-1, 1.7, 0x3f7fb4]] as const) {
    m.look({ col, rough: .5, age: .2 }).bar([s * .6, 1.42, 0], [s * (.6 + len), .18, 0], .26, .03, 4)
    for (const k of [-.27, .27]) m.bar([s * .6, 1.52, k], [s * (.6 + len), .28, k], .025, .07, 4)
  }
  m.pop()
  // A yellow pole stands alone in the yard.
  m.look({ col: 0xd8a72c, rough: .6, age: .3 }).bar([18.1, .05, 3.5], [18.1, 2.6, 3.5], .05, .05, 8, true)
}
export const COURT = align(courtyard)
