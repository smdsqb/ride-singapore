// Signs for the markers, drawn once into a small picture: white on nothing, 4 x 4 fields. Own drawings.
export const ICONS = ['tiffin', 'chai', 'cross', 'metro', 'camera', 'auto', 'flower', 'cycle', 'sun', 'book', 'rain', 'card', 'flag', 'bridge', 'hand', 'dot'] as const
const at = new Map<string, number>(ICONS.map((n, i) => [n, i]))
export const iconId = (name: string) => at.get(name) ?? 15
type C = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
const T = Math.PI * 2
const rr = (c: C, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill() }
const line = (c: C, w: number, ...p: number[]) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() }
const ring = (c: C, x: number, y: number, r: number, w: number) => { c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, T); c.stroke() }
const disc = (c: C, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, T); c.fill() }
const cut = (c: C, f: () => void) => { c.globalCompositeOperation = 'destination-out'; f(); c.globalCompositeOperation = 'source-over' }
/** Each works in a box of 100 x 100. */
const DRAW: Record<(typeof ICONS)[number], (c: C) => void> = {
  tiffin: c => { for (const y of [32, 54, 76]) rr(c, 24, y, 52, 18, 5); line(c, 6, 18, 88, 18, 22, 34, 12, 66, 12, 82, 22, 82, 88) },
  chai: c => { c.beginPath(); c.moveTo(26, 38); c.lineTo(74, 38); c.lineTo(66, 92); c.lineTo(34, 92); c.closePath(); c.fill(); cut(c, () => line(c, 5, 33, 52, 67, 52)); c.lineWidth = 6; for (const x of [40, 58]) { c.beginPath(); c.moveTo(x, 30); c.bezierCurveTo(x - 9, 22, x + 9, 16, x, 6); c.stroke() } },
  cross: c => { rr(c, 38, 12, 24, 76, 4); rr(c, 12, 38, 76, 24, 4) },
  metro: c => { rr(c, 22, 10, 56, 66, 14); cut(c, () => { rr(c, 31, 24, 38, 24, 4); disc(c, 35, 62, 5); disc(c, 65, 62, 5) }); line(c, 7, 34, 80, 24, 94); line(c, 7, 66, 80, 76, 94) },
  camera: c => { rr(c, 10, 30, 80, 52, 8); rr(c, 34, 18, 32, 18, 5); cut(c, () => disc(c, 50, 56, 19)); disc(c, 50, 56, 11) },
  auto: c => { c.beginPath(); c.moveTo(14, 66); c.lineTo(22, 26); c.quadraticCurveTo(24, 18, 34, 18); c.lineTo(80, 18); c.quadraticCurveTo(88, 18, 88, 28); c.lineTo(88, 72); c.lineTo(14, 72); c.closePath(); c.fill(); cut(c, () => { c.beginPath(); c.moveTo(29, 28); c.lineTo(48, 28); c.lineTo(48, 52); c.lineTo(23, 52); c.closePath(); c.fill(); rr(c, 56, 28, 23, 24, 2) }); disc(c, 26, 78, 11); disc(c, 74, 78, 11); cut(c, () => { disc(c, 26, 78, 4); disc(c, 74, 78, 4) }) },
  flower: c => { for (let i = 0; i < 6; i++) disc(c, 50 + Math.cos(i / 6 * T) * 24, 50 + Math.sin(i / 6 * T) * 24, 15); cut(c, () => disc(c, 50, 50, 14)); disc(c, 50, 50, 9) },
  cycle: c => { ring(c, 25, 66, 18, 6); ring(c, 75, 66, 18, 6); line(c, 6, 25, 66, 38, 38, 66, 38, 50, 66, 25, 66); line(c, 6, 50, 66, 36, 32); line(c, 6, 75, 66, 63, 28, 74, 24); line(c, 7, 29, 30, 43, 30) },
  sun: c => { c.save(); c.beginPath(); c.rect(0, 0, 100, 68); c.clip(); disc(c, 50, 68, 22); c.restore(); for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 0.5) / 5 * Math.PI, x = Math.cos(a), y = Math.sin(a); line(c, 7, 50 + x * 32, 68 + y * 32, 50 + x * 46, 68 + y * 46) } line(c, 7, 8, 80, 92, 80) },
  book: c => { c.beginPath(); c.moveTo(50, 28); c.quadraticCurveTo(30, 14, 10, 20); c.lineTo(10, 78); c.quadraticCurveTo(30, 72, 50, 86); c.quadraticCurveTo(70, 72, 90, 78); c.lineTo(90, 20); c.quadraticCurveTo(70, 14, 50, 28); c.fill(); cut(c, () => line(c, 5, 50, 30, 50, 82)) },
  rain: c => { c.beginPath(); c.arc(50, 50, 40, Math.PI, 0); c.quadraticCurveTo(80, 40, 70, 50); c.quadraticCurveTo(60, 40, 50, 50); c.quadraticCurveTo(40, 40, 30, 50); c.quadraticCurveTo(20, 40, 10, 50); c.fill(); c.lineWidth = 6; c.beginPath(); c.moveTo(50, 46); c.lineTo(50, 82); c.arc(41, 82, 9, 0, Math.PI); c.stroke() },
  card: c => { line(c, 6, 28, 6, 50, 34, 72, 6); rr(c, 20, 32, 60, 60, 7); cut(c, () => { disc(c, 50, 52, 9); rr(c, 34, 66, 32, 6, 3); rr(c, 38, 77, 24, 5, 2) }) },
  flag: c => { line(c, 7, 20, 8, 20, 94); c.lineWidth = 5; c.strokeRect(22, 13, 64, 44); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) c.fillRect(22 + i * 16, 13 + j * 14.7, 16, 14.7) },
  bridge: c => { line(c, 8, 50, 6, 50, 90); for (const d of [14, 27, 40]) { line(c, 4, 50, 12 + d * 0.25, 50 - d, 66); line(c, 4, 50, 12 + d * 0.25, 50 + d, 66) } line(c, 8, 4, 68, 96, 68) },
  hand: c => { rr(c, 30, 42, 42, 46, 14); for (const [x, y] of [[30, 20], [41, 12], [52, 14], [63, 22]]) rr(c, x, y, 9, 44, 4.5); c.save(); c.translate(32, 66); c.rotate(-0.8); rr(c, -26, -5, 32, 10, 5); c.restore() },
  dot: c => disc(c, 50, 50, 20),
}
export function drawIcons(size = 512): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d')!, q = size / 4; c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'
  ICONS.forEach((n, i) => { c.save(); c.translate((i & 3) * q + q * 0.08, (i >> 2) * q + q * 0.08); c.scale(q * 0.84 / 100, q * 0.84 / 100); DRAW[n](c); c.restore() }); return cv
}
