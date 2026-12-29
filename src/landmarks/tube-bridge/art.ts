// The two pictures on the billboards, drawn on one canvas. Both advertisers are invented, the same as on the smaller boards in src/props/art.ts.
// Real boards here carried a telephone and a mobile network in 2020; what hangs there changes every few weeks.
import { BufferAttribute, BufferGeometry, CanvasTexture, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardNodeMaterial, SRGBColorSpace } from 'three/webgpu'
import { exp, float, floor, fract, texture, uv, vec3 } from 'three/tsl'
import { Mesher, type V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { LAMPS, ends } from './boards'
import { BOARD, frame } from './frame'
const W = 2048, H = 276, TE = 'InTe, "Noto Sans Telugu", sans-serif', EN = 'InEn, "Arial Narrow", Arial, sans-serif'
let g: CanvasRenderingContext2D
const wash = (x: number, y: number, w: number, h: number, dx: number, dy: number, ...c: string[]) => { const q = g.createLinearGradient(x, y, x + dx, y + dy); c.forEach((s, i) => q.addColorStop(i / (c.length - 1), s)); g.fillStyle = q; g.fillRect(x, y, w, h) }
const text = (s: string, x: number, y: number, size: number, col: string, font = EN, w = 700, al: CanvasTextAlign = 'center', max = 1e4) => { g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.font = `${w} ${size}px ${font}`; const k = g.measureText(s).width; if (k > max) g.font = `${w} ${size * max / k}px ${font}`; g.fillText(s, x, y) }
const blob = (col: string | CanvasGradient, p: number[][]) => { g.fillStyle = col; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2) } g.closePath(); g.fill() }
const rnd = (s: number) => () => (s = Math.imul(s, 48271) >>> 0) / 4294967296
/** A silk shop: blue roller bird (palapitta), folds of sari cloth, names in gold. */
function silks() {
  wash(0, 0, W, H, W, 60, '#4a0d20', '#8d1b3c', '#6d1230', '#3a0a18')
  const R = rnd(5); g.fillStyle = 'rgba(243,207,106,.16)'; for (let i = 0; i < 150; i++) { const x = R() * W, y = R() * H; g.beginPath(); for (let k = 0; k < 4; k++) g.ellipse(x, y, 7, 2.2, k * Math.PI / 4, 0, 7); g.fill() }
  // Cloth falling from the right edge: five saris, each with a gold border and woven dots.
  const C = [['#0f7a5f', '#0a4a3b'], ['#e0a021', '#97630c'], ['#c2185b', '#7a0f39'], ['#3b2a8c', '#221757'], ['#d8431f', '#8a240d']]
  C.forEach(([a, b], k) => { g.save(); g.translate(1560 + k * 104, -30); g.transform(1, 0, -0.28, 1, 0, 0); const q = g.createLinearGradient(0, 0, 112, 0); q.addColorStop(0, b); q.addColorStop(0.3, a); q.addColorStop(0.55, b); q.addColorStop(0.8, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 116, H + 60); g.fillStyle = '#edc65c'; g.fillRect(4, 0, 15, H + 60); g.fillStyle = '#a5741d'; for (let j = 0; j < 30; j++) { g.beginPath(); g.moveTo(5, j * 12); g.lineTo(18, j * 12 + 6); g.lineTo(5, j * 12 + 12); g.fill() } g.fillStyle = 'rgba(247,220,144,.85)'; for (let j = 0; j < 12; j++) for (const x of [44, 82]) { g.beginPath(); g.ellipse(x, j * 30 + (x > 50 ? 15 : 0), 4, 7, 0, 0, 7); g.fill() } g.restore() })
  // The bird on a branch.
  g.save(); g.translate(70, 6); g.strokeStyle = '#c99a3c'; g.lineWidth = 7; g.beginPath(); g.moveTo(-90, 232); g.quadraticCurveTo(110, 208, 330, 236); g.stroke()
  blob('#0e4f8f', [[60, 120], [40, 180], [70, 262], [98, 200], [110, 150]]); blob('#1b8fc4', [[72, 128], [96, 88], [150, 84], [196, 112], [196, 160], [150, 206], [96, 196]]); blob('#b98a72', [[150, 70], [206, 78], [214, 130], [186, 176], [158, 150]]); blob('#37b3dc', [[70, 132], [110, 104], [160, 132], [130, 188], [76, 204]]); blob('#123c86', [[62, 160], [112, 150], [132, 184], [84, 216], [56, 214]])
  blob('#a87760', [[152, 40], [190, 24], [222, 44], [220, 82], [180, 98], [150, 76]]); blob('#2196c9', [[156, 38], [190, 22], [214, 36], [186, 46]]); blob('#2a2320', [[218, 52], [262, 66], [218, 70]]); g.fillStyle = '#17120f'; g.beginPath(); g.arc(203, 54, 5, 0, 7); g.fill(); g.restore()
  text('పాలపిట్ట సిల్క్స్', 400, 86, 104, '#ffe39a', TE, 800, 'left', 620); text('PALAPITTA SILKS', 402, 178, 74, '#ffffff', EN, 800, 'left', 610); text('GADWAL  |  POCHAMPALLY  |  NARAYANPET', 404, 230, 27, '#f0cf86', EN, 700, 'left', 600)
  text('పెళ్లి పట్టు చీరలు', 1240, 92, 74, '#ffffff', TE, 700, 'center', 400); text('WEDDING SEASON', 1240, 162, 44, '#ffe39a', EN, 800, 'center', 400); text('FROM 14 NOVEMBER', 1240, 206, 28, '#ffffff', EN, 700, 'center', 400)
  wash(0, H - 16, W, 16, W, 0, '#a5741d', '#f5d87c', '#b98226', '#f5d87c', '#a5741d')
}
/** A fibre network: light trails over a town at dusk. */
function fibre() {
  wash(0, 0, W, H, 0, H, '#1b1147', '#5a1e78', '#c23f6b', '#f08a4b'); const R = rnd(11)
  g.fillStyle = '#1a1036'; for (let x = 0; x < W; x += 26 + R() * 30) { const h = 26 + R() * R() * 120, w = 20 + R() * 34; g.fillRect(x, H - h, w, h); g.fillStyle = '#ffcf7a'; for (let i = 0; i < w / 9 - 1; i++) for (let j = 0; j < h / 10 - 1; j++) if (R() < 0.42) g.fillRect(x + 3 + i * 9, H - h + 4 + j * 10, 4, 5); g.fillStyle = '#1a1036' }
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 44; i++) { const y = 210 - i * 3.4 + R() * 18, x = -100 + R() * 500; g.strokeStyle = `rgba(${[90, 255, 255][i % 3]},${[200, 180, 240][i % 3]},${[255, 90, 255][i % 3]},${0.1 + R() * 0.32})`; g.lineWidth = 1 + R() * 4; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 500, y + 40, x + 900, y - 130 + R() * 30, x + 1500 + R() * 600, y - 90 + R() * 60); g.stroke() } g.globalCompositeOperation = 'source-over'
  text('VEGAM FIBER', 90, 104, 122, '#ffffff', EN, 800, 'left', 700); text('వేగం ఫైబర్', 94, 204, 72, '#ffd46b', TE, 800, 'left', 420); text('HOME INTERNET', 540, 208, 34, '#ffffff', EN, 700, 'left', 260)
  text('ఆగదు. తగ్గదు.', 1130, 92, 78, '#ffffff', TE, 700, 'center', 470); text('NO BUFFERING. NO DRAMA.', 1130, 160, 36, '#ffe6b0', EN, 700, 'center', 470)
  g.fillStyle = '#ffd046'; g.beginPath(); g.ellipse(1730, 128, 230, 104, 0, 0, 7); g.fill(); text('300 Mbps', 1730, 104, 82, '#2b1450', EN, 800, 'center', 380); text('₹ 499 A MONTH', 1730, 170, 42, '#2b1450', EN, 800, 'center', 340)
}
/** Printed cloth that has hung for some weeks: welds between the strips, creases at the lacing, dust, streaks from the top. */
function worn(seed: number) {
  const R = rnd(seed); for (let x = 196; x < W; x += 196) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, 0, 1.5, H); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 1.5, 0, 1.5, H) }
  for (let i = 0; i < 70; i++) { const x = R() * W, l = 14 + R() * 40; g.strokeStyle = `rgba(${R() < 0.5 ? '255,255,255' : '0,0,0'},.1)`; g.lineWidth = 1 + R() * 2; g.beginPath(); const y = R() < 0.5 ? 0 : H; g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 24, y ? H - l : l); g.stroke() }
  for (let i = 0; i < 90; i++) { const x = R() * W, h = 30 + R() * 160; wash(x, 0, 2 + R() * 7, h, 0, h, 'rgba(70,55,40,.16)', 'rgba(70,55,40,0)') } g.fillStyle = 'rgba(196,178,150,.09)'; g.fillRect(0, 0, W, H); wash(0, H * 0.7, W, H * 0.3, 0, H * 0.3, 'rgba(120,95,70,0)', 'rgba(120,95,70,.22)')
}
async function fonts(ctx: Ctx) { const have = new Set<string>(); document.fonts.forEach(f => have.add(f.family.replace(/"/g, ''))); await Promise.all([['InTe', 'te.woff2', '400 800'], ['InEn', 'en.woff2', '400 900']].filter(f => !have.has(f[0])).map(async ([n, f, w]) => { try { const q = new FontFace(n, `url(${ctx.assets.url('assets/props/' + f)})`, { weight: w }); await q.load(); (document.fonts as any).add(q) } catch (e) { console.warn('[tube-bridge] font', n, e) } })) }
/** Drawn once and kept: near() comes back every time the rider does, the canvas, its texture and the shader must not. A failed attempt is not kept. */
let paper: Promise<MeshStandardNodeMaterial> | undefined
async function material(ctx: Ctx): Promise<MeshStandardNodeMaterial> {
  await fonts(ctx); await document.fonts.ready
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H * 2; g = cv.getContext('2d')!; for (const [i, f] of [silks, fibre].entries()) { g.save(); g.translate(0, i * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); f(); worn(31 + i); g.restore() }
  const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.name = 'tube-bridge pictures'
  // At night each lamp throws a pool of light that is brightest a metre under the upper edge and fades towards the foot of the board.
  const mat = new MeshStandardNodeMaterial(); mat.name = 'tube-bridge pictures'; mat.roughness = 0.6; const c: any = (texture(t) as any).rgb, q: any = uv(), v: any = fract(q.y.mul(2)), odd: any = floor(q.y.mul(2)), x: any = fract(q.x.add(odd.mul(0.02)).mul(LAMPS)).sub(0.5).abs(), pool: any = exp(x.mul(x).mul(-9)).mul(exp((v as any).sub(0.22).abs().mul(-1.9))).mul(0.8).add(exp((v as any).mul(-1.6)).mul(0.3))
  mat.colorNode = c.mul(0.9); mat.emissiveNode = c.mul(vec3(0.96, 0.98, 1)).mul(pool).mul((ctx.env.u.night as any).mul(float(1.1)))
  return mat
}
export async function pictures(ctx: Ctx, y0: number): Promise<Group> {
  const G = new Group(); G.name = 'tube-bridge:pictures'; if (typeof document === 'undefined') return G; const mat = await (paper ??= material(ctx).catch(e => { paper = undefined; throw e }))
  const F = frame(ctx), m = new Mesher(), pos: number[] = [], uvs: number[] = [], [a, b] = ends(F), e = 0.06
  F.draw(m, y0, () => { for (const [i, k] of [[0, -1], [1, 1]] as const) { const s = k * (BOARD.out + 0.012), L = k > 0 ? a + e : b - e, Q = k > 0 ? b - e : a + e, P: [V3, number, number][] = [[[s, BOARD.lo + e, -L], 0, i + 0.998], [[s, BOARD.lo + e, -Q], 1, i + 0.998], [[s, BOARD.hi - e, -Q], 1, i + 0.002], [[s, BOARD.hi - e, -L], 0, i + 0.002]]; const c = P.map(([p, u, v]) => { const n = m.look({}).v(p[0], p[1], p[2], k, 0, 0, 0, 0); return { p: m.b[0].pos.slice(n * 3, n * 3 + 3), u, v: v / 2 } }); for (const j of [0, 1, 2, 0, 2, 3]) { pos.push(...c[j].p); uvs.push(c[j].u, c[j].v) } } })
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2)); geo.computeVertexNormals()
  const mesh = new Mesh(geo, mat); mesh.name = 'tube-bridge pictures'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; G.add(mesh); return G
}
