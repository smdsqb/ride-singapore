// The air over the city, worked out on the CPU: single scattering by air and dust plus an estimate of light bounced many
// times (after Hillaire 2020), for the sun heights this place sees. No three.js here, so tests and tools can run it.
// Lengths in kilometres. Everything is relative to sunlight above the air = SOLAR.
type V3 = [number, number, number]
export const EL = 48, AZ = 32
const RG = 6360, RT = 6430, HR = 8, HM = 1.5, G = 0.8
// Air and ozone at 645, 545 and 445 nm: between the middle of sRGB's red (615), which leaves the low sun khaki, and the usual
// 680, which turns dusk purple. Chosen against the sunset photos of Durgam Cheruvu.
const BR: V3 = [7.15e-3, 14.0e-3, 31.6e-3], OZ: V3 = [1.75e-3, 1.7e-3, 0.09e-3]
/** Dust and smoke: optical depth straight up at 550 nm. 0.07 fits six open photos at 0.6 to 4 km (docs/research/look.md: 0.03 to 0.12 lost per km); climatology for Hyderabad is higher, 0.3 to 0.5, but nobody uploads hazy days. guess: 0.75 for a smoky winter dawn. */
const AOD = [0.07, 0.75], ALB: V3 = [0.95, 0.925, 0.89], ANG: V3 = [0.80, 1, 1.24]
/** Share of the thick air for a `mist` value: next to nothing on a usual day (0.15), under half on a hazy one (0.4), two thirds at dawn. */
const thickness = (mist: number) => { const t = cl((mist - 0.12) / 0.24, 0, 1); return Math.min(1, 1.05 * mist * t * t * (3 - 2 * t)) }
/** Light lost per metre near the ground, from the same dust the sky is made of, so sky and distance always tell the same story. */
export const loss = (mist: number, stirred = 1) => (AOD[0] + (AOD[1] - AOD[0]) * thickness(mist) / stirred) / (HM * 1000)
export const SOLAR: V3 = [0.93, 1, 1.13]
const ALT = [-14, -12, -10, -8, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5.5, 7, 9, 11.5, 14.5, 18, 22, 27, 33, 40, 48, 60]
/** How bright a day-lit scene should look at each sun height. The real range is a million to one; eyes and cameras adapt. */
const SHOWN = [0.0007, 0.002, 0.007, 0.022, 0.052, 0.074, 0.1, 0.132, 0.168, 0.2, 0.238, 0.275, 0.312, 0.35, 0.395, 0.455, 0.515, 0.585, 0.655, 0.725, 0.79, 0.85, 0.90, 0.945, 0.975, 0.99, 1]
/** Light in open shade per sun height, for clear and for thick air: fitted to sun and shade in street photos (4.3 to 1 at 15.4 h).
 *  It is more than the clean sky gives by itself, since dust, pale walls and ground all send light into the shade. */
const STREET = [[0.0005, 0.0014, 0.0051, 0.0159, 0.0377, 0.0536, 0.0725, 0.0957, 0.1218, 0.145, 0.1725, 0.1983, 0.2152, 0.2183, 0.2159, 0.2065, 0.2007, 0.1978, 0.1969, 0.1987, 0.2015, 0.2045, 0.2049, 0.2043, 0.2009, 0.1952, 0.1884], [0.0002, 0.0007, 0.0034, 0.0096, 0.033, 0.0403, 0.0526, 0.0726, 0.0863, 0.0948, 0.12, 0.1375, 0.1454, 0.1498, 0.15, 0.1455, 0.1499, 0.1584, 0.1736, 0.195, 0.2204, 0.2478, 0.2748, 0.3002, 0.3185, 0.3287, 0.3356]]
const NH = 24, NM = 64, MH = 8, MM = 24, STEPS = 28, rad = Math.PI / 180
const cl = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
/** One table per amount of dust. Slices (one sun height each) are filled when first asked for. */
class Air {
  bs: V3; be: V3; T = new Float32Array(NH * NM * 3); ms = new Float32Array(MH * MM * 3); slice: (Float32Array | null)[] = ALT.map(() => null); eg = new Float32Array(ALT.length * 3); direct = new Float32Array(ALT.length * 3)
  constructor(aod: number) {
    this.be = ANG.map(a => aod * a / HM) as V3; this.bs = this.be.map((b, i) => b * ALB[i]) as V3
    for (let i = 0; i < NH; i++) for (let j = 0; j < NM; j++) { const h = 60 * (i / (NH - 1)) ** 2.2, mu = this.muOf(j), o = (i * NM + j) * 3, od = this.depth(h, mu); for (let c = 0; c < 3; c++) this.T[o + c] = Math.exp(-od[c]) }
    this.bounce()
  }
  private muOf(j: number) { const t = j / (NM - 1) * 2 - 1; return Math.sign(t) * t * t * 0.985 - 0.015 }
  private depth(h: number, mu: number): V3 {
    const r = RG + h, b = r * mu, g = b * b - (r * r - RG * RG), out: V3 = [0, 0, 0]; if (mu < 0 && g > 0) return [60, 60, 60]
    const L = -b + Math.sqrt(b * b - (r * r - RT * RT)), n = 32; let p = 0
    for (let i = 0; i < n; i++) { const q = L * ((i + 1) / n) ** 2, t = (p + q) / 2, d = q - p; p = q; const y = Math.sqrt(r * r + t * t + 2 * r * mu * t) - RG, a = Math.exp(-y / HR), m = Math.exp(-y / HM), o = Math.max(0, 1 - Math.abs(y - 25) / 15); for (let c = 0; c < 3; c++) out[c] += (BR[c] * a + this.be[c] * m + OZ[c] * o) * d }
    return out
  }
  /** Share of sunlight that reaches height h for a sun at cosine mu from straight up. */
  sun(h: number, mu: number, out: V3): V3 {
    const a = (cl(h, 0, 60) / 60) ** (1 / 2.2) * (NH - 1), s = cl((mu + 0.015) / 0.985, -1, 1), b = (Math.sign(s) * Math.sqrt(Math.abs(s)) + 1) / 2 * (NM - 1), i = Math.min(NH - 2, a | 0), j = Math.min(NM - 2, b | 0), u = a - i, v = b - j, T = this.T, o = (i * NM + j) * 3, p = o + NM * 3
    for (let c = 0; c < 3; c++) out[c] = (T[o + c] * (1 - v) + T[o + c + 3] * v) * (1 - u) + (T[p + c] * (1 - v) + T[p + c + 3] * v) * u; return out
  }
  private many(h: number, mu: number, out: V3): V3 {
    const a = Math.sqrt(cl(h, 0, 60) / 60) * (MH - 1), b = cl((mu + 0.3) / 1.3, 0, 1) * (MM - 1), i = Math.min(MH - 2, a | 0), j = Math.min(MM - 2, b | 0), u = a - i, v = b - j, T = this.ms, o = (i * MM + j) * 3, p = o + MM * 3
    for (let c = 0; c < 3; c++) out[c] = (T[o + c] * (1 - v) + T[o + c + 3] * v) * (1 - u) + (T[p + c] * (1 - v) + T[p + c + 3] * v) * u; return out
  }
  private bounce() {
    const ND = 32, t: V3 = [0, 0, 0]
    for (let i = 0; i < MH; i++) for (let j = 0; j < MM; j++) {
      const h = Math.max(0.01, 60 * (i / (MH - 1)) ** 2), mu = j / (MM - 1) * 1.3 - 0.3, r = RG + h, L = [0, 0, 0], F = [0, 0, 0], sx = Math.sqrt(1 - Math.min(1, mu * mu))
      for (let k = 0; k < ND; k++) {
        const y = 1 - (k + 0.5) * 2 / ND, ph = k * 2.39996, s = Math.sqrt(1 - y * y), dx = s * Math.cos(ph), b = r * y, g = b * b - (r * r - RG * RG), hit = y < 0 && g > 0, D = hit ? -b - Math.sqrt(g) : -b + Math.sqrt(b * b - (r * r - RT * RT)), T = [1, 1, 1], n = 14; let p = 0
        for (let q = 0; q < n; q++) {
          const e = D * ((q + 1) / n) ** 2, m = (p + e) / 2, d = e - p; p = e; const rr = Math.sqrt(r * r + m * m + 2 * b * m), yy = rr - RG, a = Math.exp(-yy / HR), mm = Math.exp(-yy / HM), oz = Math.max(0, 1 - Math.abs(yy - 25) / 15), ms = (r * mu + m * (dx * sx + y * mu)) / rr; this.sun(yy, ms, t)
          for (let c = 0; c < 3; c++) { const sc = BR[c] * a + this.bs[c] * mm, ex = BR[c] * a + this.be[c] * mm + OZ[c] * oz, st = Math.exp(-ex * d), I = (1 - st) / Math.max(ex, 1e-9); L[c] += T[c] * sc * t[c] * I / (4 * Math.PI); F[c] += T[c] * sc * I; T[c] *= st }
        }
        if (hit) { this.sun(0.01, mu, t); for (let c = 0; c < 3; c++) L[c] += T[c] * t[c] * Math.max(0, mu) * 0.2 / Math.PI }
      }
      for (let c = 0; c < 3; c++) this.ms[(i * MM + j) * 3 + c] = L[c] / ND / (1 - Math.min(0.96, F[c] / ND))
    }
  }
  /** Radiance over the sky for sun height k: 6 numbers a texel, air + many bounces, then dust without its phase function. Rows are sqrt(sin elevation), columns (1 - cos azimuth from the sun) / 2. */
  get(k: number): Float32Array {
    const had = this.slice[k]; if (had) return had
    const o = new Float32Array(EL * AZ * 6), a0 = ALT[k] * rad, sy = Math.sin(a0), sh = Math.cos(a0), t: V3 = [0, 0, 0], m2: V3 = [0, 0, 0], r = RG + 0.05, E = [0, 0, 0]
    for (let i = 0; i < EL; i++) {
      const y = Math.max(0.002, (i / (EL - 1)) ** 2), xz = Math.sqrt(1 - y * y), b = r * y, D = Math.min(400, -b + Math.sqrt(b * b - (r * r - RT * RT)))
      for (let j = 0; j < AZ; j++) {
        const ca = 1 - 2 * j / (AZ - 1), cs = y * sy + xz * sh * ca, pr = 3 / (16 * Math.PI) * (1 + cs * cs), T = [1, 1, 1], q = (i * AZ + j) * 6; let p = 0
        for (let n = 0; n < STEPS; n++) {
          const e = D * ((n + 1) / STEPS) ** 2.2, mid = (p + e) / 2, d = e - p; p = e; const rr = Math.sqrt(r * r + mid * mid + 2 * b * mid), yy = rr - RG, a = Math.exp(-yy / HR), mm = Math.exp(-yy / HM), oz = Math.max(0, 1 - Math.abs(yy - 25) / 15), ms = (r * sy + mid * cs) / rr
          this.sun(yy, ms, t); this.many(yy, ms, m2)
          for (let c = 0; c < 3; c++) { const R = BR[c] * a, M = this.bs[c] * mm, ex = R + this.be[c] * mm + OZ[c] * oz, st = Math.exp(-ex * d), I = T[c] * (1 - st) / Math.max(ex, 1e-9); o[q + c] += (R * pr * t[c] + (R + M) * m2[c]) * I * SOLAR[c]; o[q + 3 + c] += M * t[c] * I * SOLAR[c]; T[c] *= st }
        }
        // Light falling on level ground from this patch: rows in sqrt(sin), so d(sin) = 2 v dv; azimuth from its cosine.
        const v = i / (EL - 1), wa = (Math.acos(cl(1 - 2 * (j + 0.5) / (AZ - 1), -1, 1)) - Math.acos(cl(1 - 2 * (j - 0.5) / (AZ - 1), -1, 1))) * 2, w = y * 2 * v / (EL - 1) * wa; for (let c = 0; c < 3; c++) E[c] += (o[q + c] + o[q + 3 + c] * phase(cs)) * w
      }
    }
    this.sun(0.05, sy, t); for (let c = 0; c < 3; c++) { this.eg[k * 3 + c] = E[c]; this.direct[k * 3 + c] = t[c] * SOLAR[c] }
    return this.slice[k] = o
  }
}
const hg = (c: number, g: number) => (1 - g * g) / (4 * Math.PI * Math.pow(Math.max(1e-4, 1 + g * g - 2 * g * c), 1.5))
/** Scattering by dust: a strong forward lobe and a weak wide one. Same formula as `dustPhase` in dome.ts. */
export const phase = (c: number) => hg(c, G) * 0.62 + hg(c, 0.2) * 0.38
export interface AirNow { /** EL x AZ x 6, already scaled for showing */ sky: Float32Array; /** sunlight at the ground, on a surface facing it */ sun: V3; /** and at cloud height, where it lasts longer */ high: V3; /** light from the sky dome on level ground */ dome: V3; scale: number; /** how much more light a street's shade gets than this clean sky alone gives, see STREET */ lift: number }
const SHEET: V3 = [0.86, 1.02, 1.2], ALOFT: V3 = [0.68, 1.07, 1.5]
const LOSS: V3 = [0.186, 0.235, 0.756], GREY: V3 = [0.034, 0.061, 0.0787], WARM: V3 = [0.653, 0.479, 0.921]
const airs: Air[] = [], air = (i: number) => airs[i] ??= new Air(AOD[i]), tmp: V3 = [0, 0, 0]
/** Twilight (trial, ?dusk=1), after "Sunset over Hyderabad's Thub": how grey the sky turns above the afterglow, when the smoke lets go of the horizon (start and end, degrees),
 *  the colour of the glow, and between which sun heights the city's own light comes on. */
export const DUSK = { grey: 0.85, /** and how much deeper the orange gets */ rich: 0.5, /** the bright band over the place where the sun went down, how fast it falls with the sine of the height, and how much darker it is far up */ band: 0.12, fall: 3.5, dim: 0.9, from: 0.2, to: -3.4, warm: [3.4, 1.4, 0.3], city: [-1.5, -10] }
/** Fills `out` for a sun height (degrees) and an amount of mist (0 clear .. 1 thick). Smooth in both. */
export function look(alt: number, mist: number, out: AirNow, over = 0, smoke = 0, pale = 0, dusk = 0) {
  const a = cl(alt, ALT[0], 60); let k = 0; while (k < ALT.length - 2 && ALT[k + 1] < a) k++
  const f = cl((a - ALT[k]) / (ALT[k + 1] - ALT[k]), 0, 1), m = thickness(mist), day = air(0); day.get(ALT.length - 1)
  out.sky.fill(0); for (let c = 0; c < 3; c++) out.sun[c] = out.high[c] = out.dome[c] = 0; out.scale = 0
  for (let q = 0; q < 2; q++) for (let s = 0; s < 2; s++) {
    const w = (q ? m : 1 - m) * (s ? f : 1 - f); if (w < 1e-4) continue
    const A = air(q), kk = k + s, S = A.get(kk); day.get(kk); const ref = SHOWN[kk] * (1 - 0.12 * cl((ALT[kk] - 7) / 11, 0, 1)) * total(day, ALT.length - 1) / total(day, kk) * w; /* the sun is stronger through clean air: a camera closes a little */ out.scale += ref
    for (let i = 0; i < S.length; i++) out.sky[i] += S[i] * ref
    A.sun(2, Math.sin(ALT[kk] * rad), tmp); for (let c = 0; c < 3; c++) { out.sun[c] += A.direct[kk * 3 + c] * ref; out.dome[c] += A.eg[kk * 3 + c] * ref; out.high[c] += tmp[c] * SOLAR[c] * ref }
  }
  // An ordinary day has a thin white sheet very high up as well: the open photos show 203/221/228 high in the sky, which dust alone does not reach.
  const sheet = pale * (0.008 + 0.074 * cl(m * 2.6, 0, 1)) * (1 - over) * cl((alt + 2) / 13, 0, 1)
  if (sheet > 0) { const l = (0.2126 * out.high[0] + 0.7152 * out.high[1] + 0.0722 * out.high[2]) / 2, P = out.high.map(v => l + v / 2), H = P.map((v, c) => v * (SHEET[c] + ALOFT[c]) / 2); for (let i = 0; i < EL; i++) { const y = (i / (EL - 1)) ** 2, k = sheet * (1 - 0.45 * Math.exp(-7 * y)), w = cl(y / 0.45, 0, 1); for (let j = 0; j < AZ; j++) { const o = (i * AZ + j) * 6; for (let c = 0; c < 3; c++) out.sky[o + c] += P[c] * (SHEET[c] + (ALOFT[c] - SHEET[c]) * w) * k } } for (let c = 0; c < 3; c++) { out.dome[c] += H[c] * sheet * Math.PI * 0.93; out.sun[c] *= 1 - 1.1 * sheet } }
  const mm = cl(mist, 0, 1), sh = (q: number) => STREET[q][k] * (1 - f) + STREET[q][k + 1] * f, own = 0.2126 * out.dome[0] + 0.7152 * out.dome[1] + 0.0722 * out.dome[2]
  out.lift = 1 + (cl((sh(0) * (1 + 0.45 * pale * cl((alt - 10) / 10, 0, 1)) * (1 - mm) + sh(1) * (1 + 0.3 * pale) * mm) / Math.max(own, 1e-6), 1, 3) - 1) * cl((alt + 8) / 6, 0, 1)
  // Cameras record blue sky much deeper than this air model gives: measured in nine clear-day photos of Madhapur and Durgam
  // Cheruvu the sky is near sRGB 104/144/206 high up and 142/181/235 lower down. Pull blue air (not grey dust or red dusk) there.
  const deep = (0.85 - 0.25 * pale) * (1 - 0.75 * m) * (1 - pale * cl(m * 2.6, 0, 1)) * (1 - over) * cl((alt + 5) / 13, 0, 1); if (deep > 0) for (let i = 0; i < out.sky.length; i += 6) { const S = out.sky, r = S[i], g = S[i + 1], b = S[i + 2], w = 1 + deep * cl((b - r) / Math.max(r, g, b, 1e-9) * 1.8, 0, 1), l = 0.2126 * r + 0.7152 * g + 0.0722 * b; S[i] = Math.max(0, l + (r - l) * w); S[i + 1] = l + (g - l) * w; S[i + 2] = l + (b - l) * w }
  // The horizon by day is a pale blue-grey in all six distance photos (sRGB 130..176 / 158..188 / 189..211), never cream: cool the lowest sky, and with it the haze.
  const cool = (1 - m) * (1 - over) * cl((alt - 7) / 12, 0, 1); if (cool > 0) for (let i = 0; i < EL; i++) { const k = cool * Math.exp(-6 * (i / (EL - 1)) ** 2); for (let j = 0; j < AZ; j++) { const o = (i * AZ + j) * 6; out.sky[o] *= 1 - 0.12 * k; out.sky[o + 1] *= 1 - 0.01 * k; out.sky[o + 2] *= 1 + 0.14 * k } }
  // After sunset the photo shows a deep orange band and, from some 15 degrees up, a violet grey sky, where this model turns pink and then deep blue.
  if (dusk && alt < 2) { const t = cl((2 - alt) / 5, 0, 1), D = out.dome, m = 0.2126 * D[0] + 0.7152 * D[1] + 0.0722 * D[2]; for (let c = 0; c < 3; c++) D[c] += (m - D[c]) * DUSK.grey * t /* walls and roads get their light from that sky */; for (let i = 0; i < out.sky.length; i += 3) { const n = i / 6 | 0, y = (Math.floor(n / AZ) / (EL - 1)) ** 2, near = (1 - (n % AZ) / (AZ - 1)) ** 2, lift = Math.exp(t * (DUSK.band * near * Math.exp(-DUSK.fall * y) - DUSK.dim * (1 - Math.exp(-6 * y)))), S = out.sky; for (let c = 0; c < 3; c++) S[i + c] *= lift; const r = S[i], g = S[i + 1], b = S[i + 2], l = 0.2126 * r + 0.7152 * g + 0.0722 * b, x = (b - r) / Math.max(r, b, 1e-9), k = x > 0 ? -DUSK.grey * t * cl(x * 2, 0, 1) : DUSK.rich * t * cl(-x * 2, 0, 1); for (let c = 0; c < 3; c++) { const v = l * [1, 1 - 0.03 * t, 1 + 0.12 * t][c]; S[i + c] = Math.max(0, k < 0 ? S[i + c] + (S[i + c] - v) * k : l + (S[i + c] - l) * (1 + k)) } } }
  // Evening smoke: a brown layer that swallows light near the horizon, and high dust that glows round the low sun. Three colours
  // of loss, glow and warmth fitted to eight points of one photo, wc_Sunset_at_Durgam_Cheruvu.jpg (docs/research/look.md).
  const s = smoke * (1 - over) * cl((9 - alt) / 5, 0, 1) * (dusk ? cl((alt - DUSK.to) / (DUSK.from - DUSK.to), 0, 1) : cl((alt + 8) / 5, 0, 1))
  if (s > 0.001) {
    let q = 0; while (q < ALT.length - 2 && ALT[q + 1] < alt) q++; const p = cl((alt - ALT[q]) / (ALT[q + 1] - ALT[q]), 0, 1), lit = (SHOWN[q] * (1 - p) + SHOWN[q + 1] * p) / 0.35 * Math.min(1, Math.exp((alt + 0.5) * 0.3)), a0 = Math.max(alt, -1) * rad, sy = Math.sin(a0), sh = Math.cos(a0), aft = cl((1.5 - alt) / 3, 0, 1), loss = [LOSS[0], LOSS[1], LOSS[2] - 0.3 * aft], warm = [WARM[0] * (1 + 1.1 * aft), WARM[1] * (1 + 0.35 * aft), WARM[2] * (1 - 0.45 * aft)] // after sunset the glow turns from gold to rose
    for (let i = 0; i < EL; i++) { const y = (i / (EL - 1)) ** 2, xz = Math.sqrt(1 - y * y), am = 1 / (y + 0.06), t = loss.map(v => Math.exp(-v * am)); for (let j = 0; j < AZ; j++) { const g = Math.exp(-((Math.acos(cl(y * sy + xz * sh * (1 - 2 * j / (AZ - 1)), -1, 1)) / 0.679) ** 2)) * lit, o = (i * AZ + j) * 6; for (let c = 0; c < 3; c++) { const S = out.sky; S[o + c] += (0.4 * ((S[o + c] + warm[c] * g) * t[c] + GREY[c] * (1 - t[c]) * lit) - S[o + c]) * s; S[o + 3 + c] *= 1 + (0.4 * t[c] - 1) * s } } }
    for (let c = 0; c < 3; c++) { out.dome[c] *= 1 - 0.4 * s; out.high[c] *= 1 - 0.35 * s }
  }
  // The last sliver of sun is hidden by roofs and hills; the table alone would keep a dim direct sun below the horizon.
  const set = cl((alt + 0.9) / 1.6, 0, 1); for (let c = 0; c < 3; c++) out.sun[c] *= set
  return out
}
/** How much of the sky's own colour reaches a street; the rest arrives by way of pale walls, dust and road. Low sun lets more through. In seven photos of 8 November
 *  one asphalt reads 183/175/168 in the sun and 73/73/79 in the shade: grey, not blue. */
export const tint = (alt: number, pale: number, mist = 1) => { const low = cl((16 - alt) / 11, 0, 1) * cl((alt + 7) / 5, 0, 1), q = low * low * (3 - 2 * low); return 0.46 + 0.42 * q - (0.2 + 0.22 * cl((0.3 - mist) / 0.15, 0, 1)) * pale * (1 - q) * cl((alt + 2) / 10, 0, 1) }
/** What a camera meters: level ground and walls that face the sun, half and half. */
const total = (A: Air, k: number) => { const s = 0.45 * Math.max(0, Math.sin(ALT[k] * rad)) + 0.4; return 0.2126 * (A.eg[k * 3] + A.direct[k * 3] * s) + 0.7152 * (A.eg[k * 3 + 1] + A.direct[k * 3 + 1] * s) + 0.0722 * (A.eg[k * 3 + 2] + A.direct[k * 3 + 2] * s) }
export const airNow = (): AirNow => ({ sky: new Float32Array(EL * AZ * 6), sun: [0, 0, 0], high: [0, 0, 0], dome: [0, 0, 0], scale: 1, lift: 1 })
/** One table worked out elsewhere (`atmo.worker.ts`), and its way into this copy of the module. */
export interface Baked { q: number; k: number; sky: Float32Array; eg: number[]; direct: number[] }
export function bake(q: number, k: number): Baked { const A = air(q), sky = A.get(k); return { q, k, sky, eg: [...A.eg.subarray(k * 3, k * 3 + 3)], direct: [...A.direct.subarray(k * 3, k * 3 + 3)] } }
export function put(b: Baked) { const A = air(b.q); if (A.slice[b.k]) return; A.eg.set(b.eg, b.k * 3); A.direct.set(b.direct, b.k * 3); A.slice[b.k] = b.sky }
/** Table numbers, nearest to a sun height first, since those are wanted soonest. */
export const order = (alt: number) => ALT.map((a, k) => ({ k, d: Math.abs(a - alt) })).sort((a, b) => a.d - b.d).map(v => v.k)
/** Fills every table in the background: one slice a call, true when nothing is left. */
export function warm() { for (let q = 0; q < 2; q++) { const A = air(q); for (let k = 0; k < ALT.length; k++) if (!A.slice[k]) { A.get(k); return false } } return true }
