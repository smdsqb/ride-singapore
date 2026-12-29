// Three-wheelers. The passenger auto-rickshaw, modelled here: body in assets-vehicles-three.mjs, canopy, bars, meter, lettering and plates below.
import * as L from './assets-vehicles-lib.mjs'
import { rickshaw } from './assets-vehicles-three.mjs'
import { surface, patch, slot, disc, line, letters, hazard, lozenge } from './assets-vehicles-decals.mjs'
const { C, V, col, tube, curve, rbox, sheet } = L
const keep = (p, n, d) => { const q = L.cut(p, n, d)[0]; return q.idx.length ? q : null }
/** cloth canopy: a rounded box open at the front and below. b = { w half width, y0, y1 roof, z0, z1, r, crown, tumble, hoops: [z] }, hem: [[z, y] ...] = lower edge */
export function canopy(b, hem, cl) {
  const [nx, ny, nz] = b.n || [10, 9, 16], r = b.r, X = b.w, faces = [], P = (x, y, z) => { // cube point -> rounded box
    const q = [Math.max(-X + r, Math.min(X - r, x)), Math.min(b.y1 - r, y), Math.min(b.z1 - r, z)], d = V.sub([x, y, z], q), l = V.len(d); let p = l > 1e-6 ? V.add(q, V.mul(d, r / l)) : [x, y, z]
    if (l < 1e-6) p = [x, y, z]
    const h = Math.max(0, (p[1] - b.y0) / (b.y1 - b.y0)), k = 1 - (b.tumble || 0) * h; let sag = 0
    if (b.hoops) { for (let i = 1; i < b.hoops.length; i++) if (p[2] > b.hoops[i - 1] && p[2] < b.hoops[i]) sag = Math.sin(Math.PI * (p[2] - b.hoops[i - 1]) / (b.hoops[i] - b.hoops[i - 1])) }
    return [p[0] * k * (1 - .012 * sag), p[1] + h * (b.crown || 0) * (1 - (p[0] / X) ** 2) - .012 * sag * h, p[2] - (b.rake || 0) * h * Math.max(0, (p[2] - b.z0) / (b.z1 - b.z0))] }
  const lin = (a, c, n) => Array.from({ length: n + 1 }, (_, i) => a + (c - a) * i / n), ys = lin(b.y0, b.y1 - r, ny - 4).concat(lin(b.y1 - r, b.y1, 4).slice(1)), xs = [-X, -X + r * .33, -X + r * .66, ...lin(-X + r, X - r, nx - 6), X - r * .66, X - r * .33, X], zs = lin(b.z0, b.z1 - r, nz - 3).concat([b.z1 - r * .66, b.z1 - r * .33, b.z1])
  faces.push(sheet(xs.map(x => zs.map(z => P(x, b.y1, z))), cl, { deg: 60, flip: true }), sheet(zs.map(z => ys.map(y => P(X, y, z))), cl, { deg: 60 }), sheet(zs.map(z => ys.map(y => P(-X, y, z))), cl, { deg: 60, flip: true }), sheet(xs.map(x => ys.map(y => P(x, y, b.z1))), cl, { deg: 60, flip: true }))
  const o = []; for (let i = 1; i < hem.length; i++) { const [z0, y0] = hem[i - 1], [z1, y1] = hem[i]; for (const f of faces) { let p = f; if (i > 1) p = keep(p, [0, 0, 1], z0); if (p && i < hem.length - 1) p = keep(p, [0, 0, -1], -z1); const s = (y1 - y0) / (z1 - z0), n = V.norm([0, 1, -s]); if (p) p = keep(p, n, V.dot(n, [0, y0, z0])); if (p && p.idx.length) o.push(p) } }
  return { parts: o, P } }
export const YEL = '#e9a80f'
// colours read off data/raw/photos/street/kv_2556495001, kv_846825186 and the dossier: black vinyl below, the top piece of the hood faded to grey-green, green seats
const HOOD = col('#16191b', .55), CAP = col('#39454a', .78), SEAT = col('#12403a', .5), LINER = col('#4a4640', .9), PIPING = col('#b9b4a4', .6), SLOT = col('#120d06', .9), RED = col('#a81f1c', .45), NAVY = col('#20307a', .5), GREEN = col('#17804a', .5), CREAM = col('#e4dfd0', .5), GOLD = col('#a58a55', .55), GREY = col('#7f8386', .4, 1), BLINK = { ...C.ind, col: [.56, .33, .16] }
/** What drivers and makers put on the sheet metal, read off photographs of rickshaws in this area. level 2 = finest, 1 = lod0, 0 = lod1. guess: exact sizes, scaled from the photos. */
function dress(body, level, roof) {
  const sheetOf = body.filter(p => p.c === C.paint || p.c === C.matte || p.c === C.black), high = f => { const k = [3.5, 1.6, 1][level]; return Object.assign((u, v, l = .003) => f(u, v, l * k), { s: f.s }) } /* plainer levels lie less exactly on the sheet */, B = high(surface(sheetOf, 1)), F = high(surface(sheetOf, -1)), o = [], n = level > 1 ? 3 : 1, add = (...q) => o.push(...q.flat())
  // back: louvres left and right, FOR HIRE between them, red and white strip on the edge of the tail
  for (const v of [.712, .655, .525, .468]) for (const u of [-.195, .195]) add(level ? slot(B, u, v, .235, .032, SLOT, .003, n) : patch(B, [[u - .12, v - .015], [u + .12, v - .015], [u + .12, v + .015], [u - .12, v + .015]], SLOT, .004))
  if (level) { add(letters(B, 'FOR', -.2, .566, .05, RED, { lift: .004 }), letters(B, 'HIRE', .2, .566, .05, RED, { lift: .004 }), slot(B, 0, .592, .062, .036, C.dark, .004, n), hazard(B, -.5, .33, .3, .038, 18, RED, CREAM, .003), patch(B, [[-.31, .425], [.31, .425], [.31, .431], [-.31, .431]], RED, .003)) }
  else add(hazard(B, -.5, .33, .3, .038, 4, RED, CREAM, .005))
  if (level > 1) { add(letters(B, 'O', 0, .67, .042, GREEN), letters(B, 'K', 0, .478, .042, GREEN), letters(B, 'KEEP DISTANCE', 0, .386, .022, NAVY, { lift: .006 })); add(line(B, [[-.334, .765], [.334, .765], [.334, .372], [-.334, .372]], .004, C.dark, .003, true)); for (const u of [-.322, .322]) for (const v of [.745, .412]) add(disc(B, u, v, .008, GREY, .006, 6)) }
  // front: FOR HIRE with stripes on the band under the windscreen, a bright moulding over the mask
  if (level) { for (const [t, u] of [['FOR', -.19], ['HIRE', .19]]) { if (level > 1) add(letters(F, t, u, .969, .05, CREAM, { t: .011, w: .019, lift: .003 })); add(letters(F, t, u, .969, .05, NAVY, { t: .011, lift: .005 })) }
    for (const k of [-1, 1]) for (const [v, c] of [[.978, RED], [.995, CREAM], [1.012, RED]]) add(line(F, [.355, .41, .455, .49].map(u => [u * k, v]).sort((a, b) => a[0] - b[0]), .01, c, .003)) }
  if (level > 1) add(disc(F, -.325, .994, .016, GREEN, .004), disc(F, .325, .994, .016, RED, .004))
  // stud row and seam piping of the hood
  if (roof) add(roof(level)); return o }
export default {
  auto: { kind: 'auto', paint: [YEL, YEL, '#edb21c', '#dd9a0a', '#e2a512'], commercial: true, lods: [9400, 2100, 240], snap: [.007, .06], src: [], async build(how) {
    const fine = how === true // the bake passes its library here
    const T = n => fine ? Math.round(n * 1.7) : n, U = n => fine ? n * 2 : n
    const made = rickshaw(fine ? 2 : 1, SEAT), body = made.parts
    const hoops = [-.74, -.3, .16, .62, 1.0], hem = [[-.8, 1.6], [-.72, 1.5], [.18, 1.47], [.3, 1.4], [.4, 1.2], [.46, .8], [1.4, .8]], b = { w: .575, y0: .78, y1: 1.69, z0: -.8, z1: 1.29, r: .15, crown: .035, tumble: .07, rake: .06, hoops, n: fine ? [12, 11, 26] : undefined }
    const cn = canopy(b, hem, HOOD), inn = canopy({ ...b, w: .557, y1: 1.67, z1: 1.27, n: undefined }, hem, LINER)
    const side = (p, out) => { let s = 0; const P = i => [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]]; for (let t = 0; t < p.idx.length; t += 3) { const [a, c, d] = [P(p.idx[t]), P(p.idx[t + 1]), P(p.idx[t + 2])]; s += V.dot(V.cross(V.sub(c, a), V.sub(d, a)), V.sub(a, [0, 1.15, .3])) } return s * out < 0 ? L.flipped(p) : p } // cloth faces outwards, lining inwards
    cn.parts = cn.parts.map(p => side(p, 1)); inn.parts = inn.parts.map(p => side(p, -1))
    // the top piece of the hood is another, faded cloth; a light piping runs along the seam
    cn.parts = cn.parts.flatMap(p => [[[0, 1, 0], 1.5, CAP], [[0, -1, 0], -1.5, HOOD]].map(([n, d, c]) => { const q = keep(p, n, d); return q && { ...q, c } }).filter(Boolean))
    const whole = p => fine ? { ...p, c: { ...p.c, keep: true } } : p // the finest level keeps the cloth as it is made here
    body.push(...[...cn.parts, ...inn.parts].map(whole))
    // front edge: a sewn roll with a hem that hangs down to the frame of the windscreen
    const HEM = .085, X = b.w, rim = curve([[-X, 1.6], [-X, 1.66], [-X * .93, b.y1], [-X * .5, b.y1], [0, b.y1], [X * .5, b.y1], [X * .93, b.y1], [X, 1.66], [X, 1.6]].map(([x, y]) => cn.P(x, y, b.z0)), U(2))
    const front = [tube(rim, .011, CAP, T(5)), sheet([0, HEM].map(d => rim.map(p => { const k = V.norm([-p[0], 1.2 - p[1], 0]); return [p[0] + k[0] * d, p[1] + k[1] * d, p[2] + .004 + d * .15] })), HOOD, { deg: 60 })]; if (fine) body.push(...front.map(whole)) // the plainer levels get it as it is, see plain()
    const roof = level => {
      const q = [], ring = y => [...[.22, .5, .8, 1.05, 1.18, b.z1].filter(z => y > 1 || z > .45).map(z => [X, z]), ...[.5, .4, .2, 0, -.2, -.4, -.5].map(x => [x, b.z1]), ...[b.z1, 1.18, 1.05, .8, .5, .22].filter(z => y > 1 || z > .45).map(z => [-X, z])].map(([x, z]) => cn.P(x, y, z))
      if (level) q.push(tube(ring(1.5), .006, PIPING, level > 1 ? 5 : 3, { caps: false }), tube(ring(.806), .007, PIPING, level > 1 ? 5 : 3, { caps: false }))
      const R = surface(cn.parts, 1); if (level) for (let i = -3; i <= 3; i++) q.push(disc(R, i * .14, .838, .013, CREAM, .008, 6))
      if (level > 1) for (const x of [-X, X]) for (const z of [.55, .75, .95]) { const c = cn.P(x, .838, z); q.push(rbox([c[0] + Math.sign(x) * .001, c[1], c[2]], [.008, .02, .02], CREAM, 0)) }
      // band of gold lozenges on the front hem
      const len = [0]; for (let i = 1; i < rim.length; i++) len.push(len[i - 1] + V.len(V.sub(rim[i], rim[i - 1]))); const N = 11, T0 = len.at(-1); if (level) for (let i = 1; i < N - 1; i++) { const t = T0 * (i + .0) / (N - 1), j = Math.max(1, len.findIndex(l => l >= t)), f = (t - len[j - 1]) / (len[j] - len[j - 1]), at = V.add(rim[j - 1], V.mul(V.sub(rim[j], rim[j - 1]), f)), k = V.norm([-at[0], 1.2 - at[1], 0]), a = V.norm(V.sub(rim[j], rim[j - 1])), d = HEM / 2 + .004; q.push(lozenge([at[0] + k[0] * d, at[1] + k[1] * d, at[2] + .004 + d * .15], a, V.norm([k[0], k[1], .15]), [0, 0, -1], T0 / (N - 1) * .46, HEM * .42, GOLD, .004)) }
      if (level > 1) q.push(tube(rim.map(p => { const k = V.norm([-p[0], 1.2 - p[1], 0]); return [p[0] + k[0] * HEM, p[1] + k[1] * HEM, p[2] + .004 + HEM * .15] }), .005, PIPING, 5))
      return q }
    const tails = [-1, 1].flatMap(x => [rbox([x * .41, .572, 1.318], [.128, .238, .044], C.black, 0), rbox([x * .41, .6435, 1.332], [.106, .069, .034], C.tail, 0), rbox([x * .41, .572, 1.332], [.106, .069, .034], BLINK, 0), rbox([x * .41, .5005, 1.332], [.106, .069, .034], C.tail, 0)])
    // what the simplifier would spoil in the plainer levels: hem, lenses, mirrors
    const foot = x => { const p = made.P(x * .6, 1.13); return [p[0], p[1], p[2] - .004] }
    const plain = level => [front[1], ...(level ? [front[0]] : []), ...[-1, 1].flatMap(x => [disc((u, v) => [-u, v, made.lift(x * .342, .8, 0)[2] - (level ? .045 : .056)], -x * .342, .8, level ? .056 : .068, C.head, .0, level ? 12 : 8), L.seg(foot(x), [x * .7, 1.26, -1.05], .008, C.black, 3), rbox([x * .71, 1.31, -1.05], [.094, .134, .028], C.black, 0)])]
    const hung = level => [-1, 1].flatMap(x => [rbox([x * .55, .17, 1.15], [.15, .21, .008], C.rubber, 0), ...(level ? [.47, .4].slice(0, level).map(y => tube([[x * .6, y, .64], [x * .662, y, .7], [x * .662, y, 1.02], [x * .615, y, 1.15], [x * .52, y, 1.235]], .011, GREY, level > 1 ? 6 : 4)) : [])])

    // hoops and posts
    for (const z of [-.3, .16]) body.push(tube(curve([[-.52, 1.47, z], [-.5, 1.6, z], [-.38, 1.66, z], [0, 1.675, z], [.38, 1.66, z], [.5, 1.6, z], [.52, 1.47, z]], U(3)), .011, C.black, T(5)))
    for (const x of [-1, 1]) { body.push(tube(curve([[x * .553, .72, .4], [x * .552, 1.1, .385], [x * .535, 1.4, .27], [x * .522, 1.52, .12]], U(4)), .013, C.black, T(6)))
      body.push(tube([[x * .545, 1.505, -.78], [x * .54, 1.5, .16]], .011, C.black, T(5))) }
    // passenger side facing the traffic (right) is closed with bars
    body.push(L.seg([.56, .86, -.12], [.555, .86, .44], .012, C.chrome, T(6)), L.seg([.56, 1.06, -.12], [.555, 1.06, .43], .012, C.chrome, T(6)), L.seg([.56, .62, -.12], [.548, 1.5, -.12], .013, C.black, T(6)))
    // hand rail behind the driver, rear window, roof piping, fare meter, mirrors
    body.push(tube(curve([[-.5, .8, -.1], [-.49, .98, -.1], [-.42, 1.02, -.1], [.42, 1.02, -.1], [.49, .98, -.1], [.5, .8, -.1]], U(3)), .013, C.chrome, T(6)))
    const back = y => cn.P(0, y, 1.29)[2]; const rw = (y0, y1, w, cl, d) => { const q = [0, 1].flatMap(j => [-w, 0, w].map(x => cn.P(x, j ? y1 : y0, 1.29))).map(p => [p[0], p[1], p[2] + d]); return L.mesh(q, [0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4], cl, 60) }
    // the back of the hood is one wide pane of dark film
    const pane = d => sheet([.862, 1.16, 1.47].map(y => [-.49, -.42, -.21, 0, .21, .42, .49].map(x => { const p = cn.P(x, y, 1.29); return [p[0], p[1], p[2] + d] })), C.window, { deg: 60, flip: true }); body.push(whole(pane(.004)))
    body.push(rbox([-.47, 1.04, -.94], [.1, .13, .07], col('#c9c4b4', .5), .012), rbox([-.47, 1.055, -.904], [.075, .05, .004], C.black, 0))
    for (const x of [-1, 1]) body.push(tube(curve([foot(x), [x * .59, 1.17, -1.0], [x * .67, 1.2, -1.04], [x * .7, 1.26, -1.05]], U(3)), .007, C.black, T(5)), rbox([x * .71, 1.31, -1.05], [.09, .13, .025], C.black, .012), rbox([x * .71, 1.31, -1.036], [.078, .116, .003], C.mirror, 0))
    const pl = L.platesOn(body, .872, .394, { cl: C.plateY, w: .2, h: .1, wr: .2, hr: .1, xr: .4 }); const pod = surface(body.filter(p => p.c === C.black), -1); body.keep = [...pl.parts, ...tails, ...[-1, 1].map(k => line(pod, [.39, .415, .44, .465, .49].map(u => [u * k, 1.064]).sort((a, b) => a[0] - b[0]), .03, BLINK, .003))]
    // lemon and chillies on a thread under the mask, against the evil eye; guess: which rickshaws have it
    const charm = [L.seg([.2, .66, -1.066], [.2, .52, -1.064], .0015, PIPING, 3), rbox([.2, .6, -1.064], [.036, .044, .036], col('#c4ab1c', .5), .015), ...[0, 1, 2, 3, 4].map(i => { const a = i * 2.4, y = .572 - i * .009; return tube([[.2, y, -1.064], [.2 + Math.cos(a) * .022, y - .01, -1.064 + Math.sin(a) * .012], [.2 + Math.cos(a) * .034, y - .034, -1.064 + Math.sin(a) * .016]], .0055, col('#2f6b22', .35), 4) })]
    if (fine) { body.push(...[...dress(body, 2, roof), ...hung(2), ...charm].map(whole)); for (const p of body) if (p.hold) p.c = { ...p.c, keep: true } }
    const w = [{ x: 0, y: .21, z: -1.096, r: .21, steer: true, opt: { w: .105 } }, { x: -.55, y: .21, z: .887, r: .21 }, { x: .55, y: .21, z: .887, r: .21 }]
    const B = L.block, l2 = [L.warp(B([-.57, .26, -1.08], [.57, 1.0, -.72], C.paint), ([x, y, z]) => [y < .5 ? x * .62 : x, y, y < .5 && z < -.9 ? -.95 : z]), L.quad([.5, .62, -1.1], [.52, .93, -1.1], [-.52, .93, -1.1], [-.5, .62, -1.1], C.black), L.warp(B([-.55, 1.0, -1.07], [.55, 1.66, -.75], C.window), ([x, y, z]) => y > 1.3 ? [x * .92, y, z < -.9 ? -.76 : z] : [x, y, z]),
      B([-.5, .22, -.8], [.5, .3, .3], C.paint), B([-.53, .28, .16], [.53, .8, 1.29], C.paint), B([-.565, .795, .42], [.565, 1.5, 1.285], HOOD, [.96, 0, -.02]), B([-.55, 1.5, .42], [.55, 1.7, 1.27], CAP, [.94, 0, -.05]), B([-.55, 1.48, -.78], [.55, 1.7, .43], CAP, [.92, .03, 0]), B([-.24, .3, -.55], [.24, .66, -.15], SEAT), B([-.16, .36, -1.3], [.16, .47, -.9], C.paint), rw(.88, 1.45, .45, C.window, .02), L.quad([-.32, .45, 1.335], [.32, .45, 1.335], [.32, .73, 1.31], [-.32, .73, 1.31], col('#6d4a10', .7)), L.quad([-.5, .28, 1.375], [.5, .28, 1.375], [.5, .32, 1.375], [-.5, .32, 1.375], col('#c57f72', .5)), ...pl.parts.filter(p => p.c === C.plateY),
      ...[-1, 1].flatMap(x => [L.rbox([x * .36, .8, -1.1], [.13, .13, .02], C.head, 0), L.rbox([x * .41, .572, 1.335], [.106, .21, .03], C.tail, 0)])].filter(Boolean)
    return { body, nearBody: fine ? null : (await this.build(true)).body, lodParts: fine ? null : [[...dress(body, 1, roof), ...hung(1), ...plain(1)], [...dress(body, 0, roof), ...hung(0), ...plain(0)], l2], exact: 2, wheels: w, wheelOpt: { w: .115, style: 'steel', rim: .125, rimC: col('#b9b9b4', .45, 1) }, plate: pl.plate, seats: [{ x: 0, y: .66, z: -.42, role: 'driver' }, { x: -.26, y: .64, z: .52 }, { x: .26, y: .64, z: .52 }, { x: 0, y: .64, z: .54 }] } } },
}
