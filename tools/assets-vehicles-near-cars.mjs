// What each car gets on its finest level: lamp insides, shut lines, wipers, seals. All in metres in the final frame (front -z,
// up y); outlines and lines were read off flat views of the sources, so they follow the shut lines of the models themselves.
// Each entry: body = the parts that get rounded (lamp windows are cut into them), extra(b) = small parts laid on the rounded body b.
import * as L from './assets-vehicles-lib.mjs'
import * as N from './assets-vehicles-near.mjs'
import { HOLLOW } from './assets-vehicles-specs-cars.mjs'
import { cabMarks, cabInside } from './assets-vehicles-specs-variants.mjs'
const { C, M, V } = L, { look, seam, wiper, seal, sides, round, inlay, dish, stitch, unit, ditch, hollow, FRAME } = N
const is = (b, ...k) => b.filter(p => k.includes(p.c.kind)), mir = (pts, s) => pts.map(([x, y]) => [x * s, y])
const K = 3017 / 2576, DEEP = { ...C.tail, col: [.17, .004, .006] }
// K: the flat views of the last five cars were read at a smaller scale
/** Lamp insides, on both sides of the car: [kind, outline, class]. */
const windows = (body, list) => { const lamp = body.filter(p => /light/.test(p.c.kind)).map(p => p.c === C.head ? { ...p, c: C.bowl } : p), rest = body.filter(p => !/light/.test(p.c.kind))
  const done = list.reduce((ps, [kind, pts, cl]) => [-1, 1].reduce((q, s) => inlay(q, mir(pts, s), cl, p => p.c.kind === kind), ps), lamp); return [...rest, ...stitch(done)] }
/** round lenses in both headlamps: [x, y, r] */
const eyes = (b, ...l) => { const at = look(b.filter(p => p.c.sock), 'f'); return sides(s => l.flatMap(([x, y, r]) => unit(at, x * s, y, r))) }
/** shark fin on the roof */
const fin = (b, z, cl = C.paint) => { const q = look(is(b, 'paint'), 't')(0, z); return q ? [L.warp(L.rbox([0, q.p[1] + .018, z], [.034, .05, .15], cl, .006), ([x, y, zz]) => { const t = Math.max(0, (y - q.p[1]) / .045); return [x * (1 - .7 * t), y, zz + .035 * t - (zz < z ? -.045 * t : 0)] })] : [] }
/** lines on both sides of the car, given as [z, y] */
const doors = (b, lines, o) => { const ps = is(b, 'paint', 'trim'); return sides((s, k) => { const at = look(ps, k); return lines.flatMap(l => seam(at, round(l.map(q => [...q, 0]), false, 1, 60), o)) }) }
/** fuel flap on the left flank */
const flap = (b, z, y, w = .15, h = .14) => seam(look(is(b, 'paint'), 'l'), [[z, y], [z + w, y], [z + w, y + h], [z, y + h]], { closed: true, w: .003, soft: .004, dark: .55 })
const skin = b => is(b, 'paint', 'trim', 'taillight', 'headlight'), isLamp = p => /light|indicator/.test(p.c.kind) || p.c === C.reverse
/** bezel around the lamps: only around lenses that can be seen, not around the layers inside */
const rim = b => { const A = [look(skin(b), 'f'), look(skin(b), 'b')]; return seal(b.filter(p => isLamp(p) && !(p.c.kind === 'headlight' || L.box([p]).min[2] < 0)), .0028, FRAME, { min: .4, seg: 3, test: l => { const at = A[l.pts[0][2] < 0 ? 0 : 1]; let n = 0; for (const p of l.pts) { const h = at(p[0] * .985, p[1]); if (h && Math.abs(h.p[2] - p[2]) < .025) n++ } return n > l.pts.length * .5 } }) }
const NEAR = {
  suv_box: v => { const px = (x, y) => [2.2 - x / 380, 1.58 - y / 380], rx = q => [(q[0] - 423) / 420, 1.58 - q[1] / 420], tail = is(v.body, 'taillight'), at = look(tail, 'b')
    // the source lamp is a stack of loose layers: a clean lens in the same outline lies over it, behind and on the flank
    const lamp = sides((s, k) => [...dish(at, mir([[653, 193], [696, 196], [713, 319], [653, 321]].map(rx), s), C.tail), ...dish(look(tail, k), [[1.985, 1.115], [1.876, 1.118], [1.922, .815], [2.03, .815]], C.tail, { axes: [2, 1, 0], nu: 3 })]), body = v.body.concat(lamp)
    return { body: windows(body, [['taillight', [[657, 208], [694, 230], [696, 246], [664, 232]].map(rx), C.reverse], ['taillight', [[676, 278], [704, 290], [706, 305], [674, 305]].map(rx), C.reverse], ['taillight', [[657, 252], [674, 266], [668, 308], [657, 308]].map(rx), C.ind], ['taillight', [[676, 252], [702, 262], [703, 272], [677, 262]].map(rx), DEEP], ['headlight', [[.40, .834], [.63, .834], [.62, .848], [.42, .848]], C.ind]]), extra: b => [
      ...doors(b, [[px(497, 42), px(402, 250), px(410, 268), px(470, 305), px(500, 350), px(527, 405), px(550, 445), px(590, 463)], [px(754, 35), px(766, 130), px(782, 210), px(793, 300), px(797, 465)], [px(1171, 168), px(1182, 250), px(1193, 330), px(1182, 415), px(1178, 450), px(1150, 466)], [px(590, 463), px(797, 465), px(1150, 466)], [px(110, 268), px(150, 295), px(218, 355)], [px(1465, 347), px(1510, 325), px(1572, 315)]]),
      ...seam(look(skin(b), 'b'), [[196, 325], [201, 385], [216, 401], [423, 406], [630, 401], [645, 385], [650, 325]].map(rx)), ...flap(b, 1.34, .86), ...eyes(b, [.555, .782, .046], [.447, .795, .03]), ...rim(is(b, 'headlight', 'indicator').filter(p => p.c.kind === 'headlight' || L.box(p).min[2] < 0)), ...seal(lamp, .0028, FRAME, { min: .3 }),
      ...wiper(look(b, 'f'), [.52, 1.075], [.27, 1.1], [.53, 1.105], [.02, 1.1]), ...wiper(look(b, 'f'), [-.03, 1.085], [-.27, 1.1], [-.02, 1.112], [-.5, 1.098]), ...wiper(look(b, 'b'), [0, 1.12], [.2, 1.15], [.02, 1.155], [.38, 1.165]), ...fin(b, 1.25)] } },
  sedan_mid: v => { const px = (x, y) => [2.25 - x / 380, 1.51 - (y - 556) / 380], rx = q => [(q[0] - 384) / 420, 1.51 - (q[1] - 614) / 420]
    return { body: windows(v.body, [['taillight', [[556, 928], [578, 896], [604, 900], [588, 932]].map(rx), C.reverse], ['taillight', [[640, 868], [686, 862], [686, 880], [634, 886]].map(rx), C.ind], ['headlight', [[.665, .705], [.7, .7], [.7, .672], [.668, .665]], C.ind]]), extra: b => [
      ...doors(b, [[px(412, 712), px(385, 760), px(373, 795), px(395, 840), px(440, 890), px(490, 935), px(515, 975), px(525, 1000), px(575, 1025)], [px(784, 745), px(790, 830), px(791, 1027)], [px(1237, 775), px(1238, 860), px(1228, 980), px(1218, 1035), px(1205, 1045)], [px(575, 1025), px(800, 1031), px(1205, 1045)], [px(115, 860), px(165, 885), px(250, 895), px(285, 905)], [px(1480, 915), px(1497, 900), px(1535, 888)]]),
      ...seam(look(skin(b), 'b'), [[178, 868], [232, 945], [245, 968], [384, 968], [524, 968], [538, 945], [592, 868]].map(rx)), ...flap(b, 1.3, .8, .14, .12), ...eyes(b, [.6, .67, .038], [.505, .612, .032]), ...rim(b),
      ...wiper(look(b, 'f'), [.5, .985], [.27, 1.01], [.53, 1.01], [.02, 1.005]), ...wiper(look(b, 'f'), [-.03, .99], [-.27, 1.01], [-.02, 1.02], [-.5, 1.005]), ...fin(b, .95)] } },
  hatch_modern: v => { const px = (x, y) => [2.03 - x / 380, 1.54 - (y - 1101) / 380], rx = q => [(q[0] - 394) / 420, 1.54 - (q[1] - 1216) / 420]
    return { body: windows(v.body, [['taillight', [[611, 1502], [668, 1498], [662, 1521], [607, 1524]].map(rx), C.reverse], ['taillight', [[616, 1474], [672, 1464], [670, 1486], [614, 1492]].map(rx), C.ind], ['headlight', [[.705, .775], [.74, .775], [.74, .7], [.71, .69]], C.ind]]), extra: b => [
      ...doors(b, [[px(250, 1175), px(247, 1245), px(270, 1320), px(298, 1400), px(350, 1430), px(400, 1490), px(425, 1545), px(432, 1567)], [px(640, 1300), px(648, 1400), px(653, 1570)], [px(1043, 1330), px(1042, 1420), px(1035, 1520), px(1025, 1575)], [px(432, 1567), px(653, 1572), px(1025, 1575)], [px(110, 1385), px(185, 1445)], [px(1290, 1450), px(1335, 1420)]]),
      ...seam(look(skin(b), 'b'), [[215, 1590], [240, 1612], [394, 1615], [550, 1612], [573, 1590]].map(rx)), ...flap(b, 1.2, .78, .14, .14), ...eyes(b, [.635, .722, .042], [.505, .674, .035]), ...rim(b),
      ...wiper(look(b, 'f'), [.5, 1.045], [.27, 1.07], [.53, 1.07], [.02, 1.06]), ...wiper(look(b, 'f'), [-.03, 1.05], [-.27, 1.07], [-.02, 1.075], [-.5, 1.06]), ...wiper(look(b, 'b'), [0, 1.09], [.18, 1.12], [.02, 1.12], [.34, 1.125]), ...fin(b, 1.25)] } },
  suv_ladder: v => { const px = (x, y) => [2.28 - x / 380, 2.11 - y / 380], rx = q => [(q[0] * K - 375) / 380, 2.11 - q[1] * K / 380]
    return { budget: 15500, body: windows(v.body, [['taillight', [[566, 299], [588, 299], [588, 313], [566, 313]].map(rx), C.reverse], ['taillight', [[566, 317], [596, 317], [596, 328], [566, 328]].map(rx), C.ind]]), extra: b => [
      ...doors(b, [[px(425, 300), px(420, 380), px(455, 430), px(520, 500), px(545, 560), px(548, 605)], [px(765, 330), px(770, 480), px(795, 610)], [px(1150, 340), px(1155, 480), px(1160, 622)], [px(548, 607), px(795, 612), px(1160, 622)]]),
      ...seam(look(skin(b), 'b'), [[88, 354], [160, 380], [480, 380], [552, 354]].map(rx)), ...flap(b, 1.3, 1.0), ...eyes(b, [.68, .985, .058], [.56, .965, .034]), ...rim(b),
      ...wiper(look(b, 'f'), [.6, 1.262], [.3, 1.3], [.62, 1.305], [.04, 1.3]), ...wiper(look(b, 'f'), [-.02, 1.27], [-.3, 1.3], [-.01, 1.318], [-.58, 1.305]), ...wiper(look(b, 'b'), [0, 1.42], [.2, 1.47], [.02, 1.475], [.4, 1.49])] } },
  suv_soft: v => { const px = (x, y) => [2.2 - x / 380, 1.63 - (y - 715) / 380], rx = q => [(q[0] * K - 394) / 380, 1.63 - (q[1] * K - 715) / 380]
    return { body: windows(v.body, [['taillight', [[508, 803], [545, 810], [545, 821], [520, 816]].map(rx), C.reverse], ['taillight', [[545, 779], [590, 785], [590, 795], [545, 791]].map(rx), C.ind], ['headlight', [[.745, .93], [.79, .935], [.79, .9], [.75, .89]], C.ind]]), extra: b => [
      ...doors(b, [[px(385, 885), px(370, 915), px(372, 950), px(388, 1010), px(400, 1030)], [px(735, 908), px(742, 960), px(742, 1168)], [px(1108, 935), px(1125, 985), px(1122, 1040), px(1110, 1180)], [px(163, 948), px(185, 1000), px(210, 1045)], [px(1442, 1008), px(1408, 1050)]]),
      ...flap(b, 1.32, .88), ...eyes(b, [.7, .891, .034], [.575, .862, .03]), ...rim(b), ...wiper(look(b, 'f'), [.56, 1.1], [.28, 1.12], [.58, 1.125], [.04, 1.12]), ...wiper(look(b, 'f'), [-.02, 1.105], [-.28, 1.12], [-.01, 1.135], [-.54, 1.122]), ...fin(b, 1.2)] } },
  sedan_city: v => { const px = (x, y) => [2.26 - x / 380, 1.54 - (y - 1260) / 380], rx = q => [(q[0] * K - 332.5) / 380, 1.54 - (q[1] * K - 1260) / 380]
    return { body: windows(v.body, [['taillight', [[430, 1262], [462, 1262], [462, 1277], [430, 1277]].map(rx), C.reverse], ['taillight', [[478, 1248], [521, 1256], [521, 1269], [478, 1264]].map(rx), C.ind], ['headlight', [[.725, .782], [.765, .787], [.765, .75], [.725, .738]], C.ind]]), extra: b => [
      ...doors(b, [[px(391, 1447), px(405, 1495), px(440, 1555), px(480, 1615), px(540, 1690), px(570, 1718), px(600, 1735)], [px(780, 1470), px(785, 1600), px(785, 1737)], [px(1200, 1502), px(1205, 1600), px(1190, 1722), px(1170, 1737)], [px(600, 1736), px(785, 1738), px(1170, 1737)], [px(112, 1526), px(170, 1545), px(262, 1625)], [px(1590, 1606), px(1450, 1625)]]),
      ...seam(look(skin(b), 'b'), [[166, 1272], [172, 1300], [150, 1352], [418, 1352], [396, 1300], [402, 1272]].map(rx)), ...flap(b, 1.32, .78, .14, .12), ...eyes(b, [.645, .733, .036], [.495, .697, .031]), ...rim(b),
      ...wiper(look(b, 'f'), [.5, 1.022], [.27, 1.05], [.53, 1.05], [.02, 1.045]), ...wiper(look(b, 'f'), [-.03, 1.03], [-.27, 1.05], [-.02, 1.06], [-.5, 1.045]), ...fin(b, .95)] } },
  hatch_micro: v => { const px = (x, y) => [1.6 - x / 380, 1.71 - y / 380], rx = q => [(q[0] * K - 398) / 380, 1.71 - (q[1] * K - 1798) / 380]
    return { share: .92, body: windows(v.body, [['taillight', [[550, 1762], [573, 1762], [573, 1792], [551, 1792]].map(rx), C.reverse], ['taillight', [[548, 1722], [571, 1722], [572, 1754], [549, 1754]].map(rx), C.ind], ['headlight', [[.6, 1.005], [.68, 1.005], [.68, .965], [.58, .965]], C.ind]]), extra: b => [
      ...doors(b, [[px(187, 220), px(180, 260), px(190, 330), px(205, 365), px(228, 400)], [px(518, 247), px(536, 520)], [px(848, 277), px(868, 320), px(872, 370), px(868, 440), px(842, 526)], [px(366, 515), px(536, 520), px(842, 526)]]),
      ...eyes(b, [.585, .89, .048], [.475, .795, .028]), ...rim(b)] } },
  mpv: v => { const px = (x, y) => [2.24 - x / 380, 1.83 - (y - 590) / 380], rx = q => [(q[0] * K - 410.5) / 380, 1.83 - (q[1] * K - 2388) / 380]
    return { share: .92, body: windows(v.body, [['taillight', [[560, 2214], [598, 2214], [601, 2234], [562, 2234]].map(rx), C.reverse], ['taillight', [[552, 2184], [588, 2184], [593, 2206], [556, 2206]].map(rx), C.ind], ['headlight', [[.6, 1.03], [.72, 1.0], [.7, .985], [.58, 1.012]], C.ind]]), extra: b => [
      ...doors(b, [[px(432, 675), px(375, 845), px(385, 890), px(430, 1010), px(495, 1130), px(520, 1150), px(548, 1158)], [px(770, 853), px(785, 1000), px(783, 1160)], [px(1235, 875), px(1250, 940), px(1240, 1060), px(1225, 1130), px(1200, 1160), px(1170, 1167)], [px(548, 1158), px(783, 1162), px(1170, 1167)], [px(162, 835), px(158, 900), px(150, 933), px(230, 1024)]]),
      ...flap(b, 1.3, .9), ...eyes(b, [.7, .945, .042], [.575, .925, .032]), ...rim(b), ...wiper(look(b, 'f'), [.56, 1.175], [.28, 1.21], [.58, 1.21], [.04, 1.205]), ...wiper(look(b, 'f'), [-.02, 1.185], [-.28, 1.21], [-.01, 1.225], [-.54, 1.21])] } },
}
// behind the windows: half width, floor, belt, headlining, front and back of the cabin; guess: seats and trim; the driver's shirt takes its colour in the game
const dun = { ...C.seat, col: [.15, .125, .095] }, CAB = {
  hatch_modern: { x: .66, y0: .36, belt: .98, roof: 1.41, zd: -.85, zb: 1.2 }, hatch_micro: { x: .62, y0: .34, belt: .98, roof: 1.5, zd: -.82, zb: 1.2, cl: dun },
  sedan_city: { x: .7, y0: .34, belt: .9, roof: 1.38, zd: -.82, zb: 1.35, shelf: 1.5, cl: dun }, sedan_mid: { x: .66, y0: .34, belt: .94, roof: 1.38, zd: -.88, zb: 1.25, shelf: 1.3 },
  suv_box: { x: .68, y0: .42, belt: 1.0, roof: 1.46, zd: -.86, zb: 1.35 }, suv_soft: { x: .72, y0: .42, belt: 1.06, roof: 1.5, zd: -.86, zb: 1.4 },
  suv_ladder: { x: .76, y0: .5, belt: 1.18, roof: 1.8, zd: -.98, zb: 2.0, rows: 3, cl: dun }, mpv: { x: .7, y0: .36, belt: 1.02, roof: 1.6, zd: -.85, zb: 1.85, rows: 3, cl: dun } }
// roofs: pressed channels (guess: number and place), extra crown where the source is flat, and where the black strip in the roof joint is too wide a narrow one
const CHROME = { ...C.chrome, col: [.45, .46, .47], r: .2 }, SLAT = { ...C.gloss, col: [.05, .05, .052], r: .3 }
// fronts: bars of the grilles as [height, half length], chrome strips; guess: their number
const bars = (b, l) => { const at = look(is(b, 'trim'), 'f'); return l.flatMap(([y, x]) => seam(at, [[-x, y], [0, y - .004], [x, y]], { w: .008, cl: SLAT, lift: .005, soft: 0, jump: .02 })) }
const FACE = {
  sedan_mid: { bars: [[.268, .33], [.303, .36], [.338, .385], [.645, .37], [.622, .34]], strip: [[-.4, .665], [-.36, .628], [-.3, .601], [-.15, .592], [0, .59], [.15, .592], [.3, .601], [.36, .628], [.4, .665]], sill: .222 },
  sedan_city: { bars: [[.628, .36], [.602, .34], [.576, .31]], shine: q => q[1] > .652 && q[1] < .74 && q[2] < -1.8 && Math.abs(q[0]) < .4 }, hatch_modern: { bars: [[.665, .28], [.635, .29], [.605, .29]] } }
/** Unpainted lower edge all round, below height y. */
const skirt = (ps, y) => ps.flatMap(p => p.c.kind !== 'paint' || p.w ? [p] : L.cut(p, [0, 1, 0], y).map((q, i) => i ? { ...q, c: C.black } : q).filter(q => q.idx.length))
const ROOF = {
  hatch_modern: { press: { x: [.33], z: [0, 1.0], y0: 1.36 } }, sedan_city: { press: { x: [.33], z: [-.02, .74], y0: 1.4 }, joint: [-.42, 1.5] }, sedan_mid: { press: { x: [.32], z: [-.02, .64], y0: 1.37 }, joint: [-.42, 1.35] },
  suv_box: { press: { x: [.3], z: [.02, 1.3], y0: 1.44 }, joint: [-.3, 1.9] }, suv_ladder: { press: { x: [.12, .34], z: [.2, 1.75], y0: 1.8, crown: .02, half: .62, cz: [-.25, 2.05] } }, mpv: { press: { x: [.3], z: [.05, 1.35], y0: 1.6, crown: .014, half: .62, cz: [-.3, 1.6] } } }
const GRIP = { sedan_city: [[1.02, .815], [.02, .79]] }
for (const [id, cab] of Object.entries(CAB)) { const f = NEAR[id], roof = ROOF[id] ?? {}; NEAR[id] = v => { const r = f(v); let body = r.body.filter(p => p.c !== HOLLOW), line = []; if (roof.joint) [body, line] = ditch(body, roof.joint); const face = FACE[id] ?? {}; if (face.shine) body = body.flatMap(p => p.c.kind === 'trim' && !p.w ? L.classify(p, q => face.shine(q) ? CHROME : p.c) : [p]); if (face.sill) body = stitch(skirt(body, face.sill))
  return { ...r, body, cab, press: roof.press, extra: b => [...r.extra(b), ...bars(b, face.bars ?? []), ...(face.strip ? seam(look(is(b, 'trim'), 'f'), face.strip, { w: .014, cl: CHROME, lift: .006, soft: 0 }) : []), ...(line.length ? sides(s => seam(look(is(b, 'paint', 'trim'), 't'), line.map(([x, z]) => [x * s, z]), { w: .007, cl: FRAME, soft: .005, dark: .6 })) : []), ...sides(s => (GRIP[id] ?? []).map(([z, y]) => hollow(is(b, 'paint'), y, z, s)))] } } }
// rickshaw: its source is fine enough, the finest level only keeps more of it
NEAR.auto = v => ({ body: v.nearBody, plain: true, budget: 21500, share: 1, extra: () => [] })
NEAR.sedan_cab = v => { const r = NEAR.sedan_city(v); return { ...r, extra: b => [...r.extra(b), ...cabMarks(b, { glass: -.004 }), ...cabInside(r.cab)] } } // the same car with the marks of a cab
export default NEAR
