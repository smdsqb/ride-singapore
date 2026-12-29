/** The pixel pattern: squares of white, two greys and black, with square rings among them, whiter towards the top (photos sarath_city_capital_mall_2_hyd and _hyderabad). The order of the squares is our own. */
export const TILE = 0.4 // guess: read off the photo at about 26 px a metre, 0.35 to 0.45
export const NX = 128, NY = 82
export const TONES = ['#23252e', '#5f6475', '#a4a9b6', '#e9ebee'] as const
const h = (a: number, b: number, c: number) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s) }
/** 0 black .. 3 white, and whether the square belongs to a white ring (those stand out from the wall). */
export function tile(i: number, j: number): { t: number; ring: boolean } {
  i = ((i % NX) + NX) % NX; const up = j / NY, bi = Math.floor(i / 6), bj = Math.floor(j / 6)
  if (i < 126 && h(bi, bj, 1) < 0.62) {
    const n = h(bi, bj, 2) < 0.6 ? 5 : 3, x = i - bi * 6 - Math.floor(h(bi, bj, 3) * (7 - n)), y = j - bj * 6 - Math.floor(h(bi, bj, 4) * (7 - n))
    if (x >= 0 && y >= 0 && x < n && y < n) { const c = (n - 1) / 2, d = Math.max(Math.abs(x - c), Math.abs(y - c)); if (d === c) return { t: 3, ring: true }; if (d === 0 && n === 5) return { t: 3, ring: false }; return { t: up > 0.7 ? 1 : 0, ring: false } }
  }
  const r = h(i, j, 5), black = 0.36 - 0.27 * up, dark = black + 0.27 - 0.1 * up, pale = dark + 0.2
  return { t: r < black ? 0 : r < dark ? 1 : r < pale ? 2 : 3, ring: false }
}
