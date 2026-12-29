import { Color, Vector3, Vector2 } from 'three/webgpu'
import { renderGroup, uniform } from 'three/tsl'
import { airNow, look, loss, phase, AZ } from '../sky/atmo'
import { clamp, ease, smooth } from './geo'
const LAT = 17.44 * Math.PI / 180
/** Sun position over Hyderabad for a local clock hour (IST) on 30 October, the game's date: the sun then sets at 17:46 on bearing 255, straight down the cable bridge. x east, y up, z south. */
export function sunAt(hour: number, declDeg = -13.85, out = new Vector3()) {
  const H = (hour - 12.0) / 24 * 2 * Math.PI, d = declDeg * Math.PI / 180
  const sinAlt = Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(H)
  const e = -Math.cos(d) * Math.sin(H), n = Math.cos(LAT) * Math.sin(d) - Math.sin(LAT) * Math.cos(d) * Math.cos(H)
  return out.set(e, sinAlt, -n).normalize()
}
/** Uniforms shared by every material: one small buffer written once a frame, instead of a copy per object. */
const U = ((v: any) => (uniform(v) as any).setGroup(renderGroup)) as unknown as typeof uniform
export interface Weather { hour?: number; cloud?: number; rain?: number; wet?: number; mist?: number }
/** Ready-made moments. Sunrise is 6:14 and sunset 17:46 on 30 October. `mist` comes on top of the day's own haze, see `dayHaze`. */
export const PRESETS: Record<string, Required<Weather>> = {
  morning: { hour: 7.0, cloud: 0.18, rain: 0, wet: 0, mist: 0.38 },
  noon: { hour: 12.2, cloud: 0.2, rain: 0, wet: 0, mist: 0.05 },
  afternoon: { hour: 15.4, cloud: 0.26, rain: 0, wet: 0, mist: 0.15 },
  golden: { hour: 16.95, cloud: 0.24, rain: 0, wet: 0, mist: 0.15 },
  sunset: { hour: 17.5, cloud: 0.16, rain: 0, wet: 0, mist: 0.23 },
  dusk: { hour: 18.02, cloud: 0.26, rain: 0, wet: 0, mist: 0.15 },
  night: { hour: 20.6, cloud: 0.3, rain: 0, wet: 0, mist: 0.2 },
  monsoon: { hour: 15.6, cloud: 0.94, rain: 0.8, wet: 1, mist: 0.45 },
}
/** Haze that comes and goes by itself: smoke and mist lie low at dawn, and again from late afternoon until traffic thins. guess: amounts. */
const dayHaze = (h: number) => 0.4 * Math.exp(-(((h - 6.3) / 1.1) ** 2)) + 0.22 * smooth(16.2, 17.5, h) * smooth(21.5, 19, h)
/** The dust of an ordinary day, from the morning until traffic thins: the sky over Hyderabad is pale far more often than blue (46 dated photo days, docs/research/look.md). */
const dayPale = (h: number) => 0.22 * smooth(6.4, 8.6, h) * smooth(21.5, 19, h)
/** Midday heat stirs the same dust through some 3 km of air instead of 1.5, so the view near the ground is clearer than the sky is pale. */
const stirred = (h: number) => 1 + 0.9 * smooth(7, 9.5, h) * smooth(17.3, 15.8, h)
/** 1 on a day of clean blue air, about one in five; never the first. Changes at three at night. */
const blueDay = (t: number) => { const f = (d: number) => { if (d < 1) return 0; const v = Math.sin(d * 91.7) * 43758.5453; return +(v - Math.floor(v) < 0.2) }, d = Math.floor((t - 3) / 24), q = smooth(0, 2, t - 3 - d * 24); return f(d - 1) + (f(d) - f(d - 1)) * q }
/**
 * Time of day, weather and the uniforms every material may read.
 * Light levels are "as shown": a white wall in full sun is near 1, a lamp at night may use the same 1. The real million-to-one
 * range between noon and night is already folded in, so `exposure` only moves by about one stop (under a flyover, in rain).
 */
const between = (a: number, b: number, h: number) => smooth(a - 0.15, a + 0.15, h) * (1 - smooth(b - 0.15, b + 0.15, h))
/** How fast hours go by: half speed round sunrise and sunset, double in the dead of night. A day at 1/60 lasts about 24 minutes. */
export const pace = (h: number) => 1 - 0.5 * (between(5.7, 7.3, h) + between(16.7, 18.8, h)) + (h > 12 ? smooth(22.35, 22.65, h) : 1 - smooth(4.65, 4.95, h))
/** Small clouds grow with the heat of the early afternoon; mornings and nights are clearer. guess: amounts. */
const dayCloud = (h: number) => 0.13 * Math.exp(-(((h - 14.2) / 1.6) ** 2)) - 0.1 * (1 - smooth(7, 11.5, h)) - 0.1 * smooth(18.6, 20.5, h)
/** Slow, repeatable change from hour to hour and day to day, -1..1, 0 at the start. */
const drift = (t: number, k: number) => { const f = (i: number) => { if (i < 1) return 0; const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1 }, i = Math.floor(t), q = t - i; return f(i) + (f(i + 1) - f(i)) * q * q * (3 - 2 * q) }
export class Env {
  hour = 16.2; /** game hours per real second */ rate = 0; wet = 0; /** 0..1 rain falling now */ rain = 0; cloud = 0.24; /** 0 clear air .. 1 thick morning mist */ mist = 0.15
  /** `cloud` with the day's own slow change on top; what the sky shows. Never rain. */ cloudNow = 0.24; /** true while `skip` runs */ skipping = false; /** hours gone by since the start */ passed = 0; /** 0..1 air washed clean by rain, back to dusty over a day */ washed = 0; /** midnights gone by */ days = 0; /** 1 = the ordinary day is pale and dusty; ?pale=0 shows the look before 24 December, for one day */ pale = 1; /** 1 = trial of a greyer twilight, ?dusk=1 */ dusk = 0
  night = 0; sunDir = new Vector3(0, 1, 0); moonDir = new Vector3(0, 1, 0); /** direction light comes from: the sun by day, the moon at night */ lightDir = new Vector3(0, 1, 0)
  sunColor = new Color(1, 1, 1); sunPower = 3; skyColor = new Color(0.55, 0.68, 0.85); hazeColor = new Color(0.72, 0.76, 0.8); /** dimming of light per metre of air near the ground */ haze = 1 / 3200
  wind = new Vector2(1.6, 0.7); version = 0
  /** 0..1, how much of the sun gets past the clouds at the rider (written by the sky) */ sunVis = 1; /** 0..1, the rider is under a deck or inside (written by the sky) */ cover = 0; /** lightning, 0..1 */ flash = 0; /** 0..1, looking into the sun (written by the sky) */ glare = 0
  exposure = 1; /** sunlight against skylight on level ground in the open */ ratio = 5
  /** drying and filling of wet roads by itself; off while a test holds `wet` */ drying = true
  /** set by the sky: shade of passing clouds for a world position, read by the sun's shadow */ clouds: { shadow(pos: any): any } | null = null
  readonly air = airNow(); /** work the sky wants done inside the timed part of a frame */ readonly before: (() => void)[] = []
  readonly u = {
    time: U(0), night: U(0), wet: U(0), rain: U(0), hour: U(12), cloud: U(0.35),
    sunDir: U(new Vector3(0, 1, 0)), sunColor: U(new Color(1, 1, 1)), skyColor: U(new Color()), hazeColor: U(new Color()), haze: U(1 / 3200),
    wind: U(new Vector2(1.6, 0.7)), /** the rider, for bending grass and fading what is close */ eye: U(new Vector3()),
    /** where light and shadows come from, sun or moon */ lightDir: U(new Vector3(0, 1, 0)), moonDir: U(new Vector3(0, 1, 0)), sunVis: U(1), flash: U(0), mist: U(0), exposure: U(1),
    /** haze seen away from the sun, towards it, and the glow round it; per-metre dimming by colour */ hazeAway: U(new Color()), hazeSun: U(new Color()), hazeGlow: U(new Color()), dim: U(new Vector3()), /** dawn mist over the lake: dimming per metre at the water */ low: U(0),
    /** sunlight at cloud height and the sun's own disc */ high: U(new Color()), disc: U(new Color()), /** share of the sky dome a street sees, scales all ambient light */ ambient: U(0.47), /** light on level ground, for bounce */ ground: U(new Color()),
  }
  private was = { alt: 99, mist: 9, night: 9, cloud: 9 }; private goal: (Weather & { left: number }) | null = null
  /** Goes to a ready-made moment, at once or over some seconds (the hour jumps only when at once). */
  preset(name: string, seconds = 0) { const p = PRESETS[name]; if (!p) return false; if (seconds <= 0) { this.set(p); this.version++ } else { const { hour: _h, ...w } = p; this.goal = { ...w, left: seconds } } return true }
  private run: { from: number; span: number; t: number; T: number } | null = null
  /** Runs the clock forward to `hour`, past midnight if need be, within `seconds`, with a soft start and end. `rate` stays as it is. A second call goes on from the hour reached. */
  skip(hour: number, seconds: number) { const span = (((hour - this.hour) % 24) + 24) % 24; if (!Number.isFinite(span) || span < 1e-4) return; if (!(seconds > 0)) { this.passed += span; this.set({ hour: hour % 24 }); return } this.run = { from: this.hour, span, t: 0, T: seconds }; this.skipping = true }
  set(w: Weather) { if (w.hour !== undefined) { this.hour = w.hour; this.run = null; this.skipping = false } if (w.cloud !== undefined) this.cloud = w.cloud; if (w.rain !== undefined) this.rain = w.rain; if (w.wet !== undefined) this.wet = w.wet; if (w.mist !== undefined) this.mist = w.mist }
  update(dt: number, time: number) {
    const go = this.run, h0 = this.hour
    if (go) { go.t += dt; const x = Math.min(1, go.t / go.T); this.hour = (go.from + go.span * x * x * x * (x * (x * 6 - 15) + 10)) % 24; if (x >= 1) { this.run = null; this.skipping = false } }
    else if (this.rate) this.hour = (this.hour + this.rate * dt * (this.rate > 1 / 1800 ? pace(this.hour) : 1) + 24) % 24 // life's own pace runs evenly
    const dh = (this.hour - h0 + 36) % 24 - 12; this.passed += dh; if (dh > 0 && this.hour < h0) this.days++; this.washed = Math.max(0, this.washed - Math.max(0, dh) / 20); if (this.rain > 0.1 && dt > 0) this.washed += (1 - this.washed) * ease(dt, 60)
    this.cloudNow = this.cloud < 0.6 ? clamp(this.cloud + (dayCloud(this.hour) + 0.1 * drift(this.passed / 4, 1)) * smooth(0.02, 0.1, this.cloud) * smooth(0.6, 0.45, this.cloud), 0.02 * +(this.cloud > 0.02), 0.6) : this.cloud
    const g = this.goal; if (g) { const k = Math.min(1, dt / Math.max(1e-3, g.left)); g.left -= dt; this.cloud += (g.cloud! - this.cloud) * k; this.rain += (g.rain! - this.rain) * k; this.mist += (g.mist! - this.mist) * k; if (g.left <= 0) this.goal = null }
    // Roads get wet within a minute of rain and dry over several, faster in the sun.
    if (this.drying && dt > 0) { if (this.rain > 0.02) this.wet += (Math.min(1, 0.35 + this.rain) - this.wet) * ease(dt, 45) * +(this.wet < Math.min(1, 0.35 + this.rain)); else if (this.wet > 0) this.wet = Math.max(0, this.wet - dt / (this.sunPower > 1 ? 260 : 520)) }
    const s = sunAt(this.hour, -13.85, this.sunDir), alt = Math.asin(s.y) * 180 / Math.PI; sunAt(this.hour + 12, 13.85, this.moonDir)
    this.night = 1 - smooth(-7, 1.5, alt); const n = this.night, over = smooth(0.62, 0.98, this.cloudNow), dusty = this.pale * smooth(0.09, 0.14, this.mist) * (1 - Math.max(this.washed * (1 - this.rain), blueDay(this.days * 24 + this.hour))), M = clamp(this.mist + Math.max(dayHaze(this.hour), dusty * dayPale(this.hour) + 0.4 * Math.exp(-(((this.hour - 6.3) / 1.1) ** 2))) + 0.06 * drift(this.passed / 5, 2), 0, 1), u = this.u, w = this.was
    if (alt > -1) this.lightDir.copy(s); else this.lightDir.copy(this.moonDir)
    if (this.lightDir.y < 0.035) { this.lightDir.y = 0.035; this.lightDir.normalize() }
    if (Math.abs(alt - w.alt) > 0.03 || Math.abs(M - w.mist) > 0.004 || Math.abs(n - w.night) > 0.004 || Math.abs(this.cloudNow - w.cloud) > 0.004) {
      w.alt = alt; w.mist = M; w.night = n; w.cloud = this.cloudNow; this.version++; const a = look(alt, M, this.air, over, (this.hour > 12 ? 1 : 0.45) * Math.min(1, 0.45 + M), this.pale, this.dusk), S = LIGHT, dark = smooth(-3, -10, alt)
      // Night has its own light: the moon, a faint sky and the glow of the city on the haze.
      for (let i = 0; i < a.sky.length; i += 6) { const v = Math.floor(i / 6 / AZ) / 47, e = v * v, c = Math.exp(-e * 5.5) * dark * (1 + M); a.sky[i] += (0.0088 * c + 0.0022 * dark); a.sky[i + 1] += (0.0064 * c + 0.0024 * dark); a.sky[i + 2] += (0.0049 * c + 0.0036 * dark) }
      a.dome[0] += 0.011 * dark; a.dome[1] += 0.0095 * dark; a.dome[2] += 0.0125 * dark
      const moon = dark * smooth(0.02, 0.35, this.moonDir.y), clear = 1 - 0.9 * over
      if (alt > -1) C.setRGB(a.sun[0], a.sun[1], a.sun[2]).multiplyScalar(S * clear); else C.setRGB(0.55, 0.72, 1).multiplyScalar(0.12 * moon * clear)
      // The last light is orange, not the pure red of the sum: haze all round adds its own warm share. guess: 0.42 and 0.14.
      if (alt > -1) { C.g = Math.max(C.g, C.r * 0.42); C.b = Math.max(C.b, C.r * 0.14) }
      // With little direct sun the eye reads more from the sky: see `STREET` in atmo.ts.
      u.ambient.value = (0.47 + 0.38 * smooth(14, -2, alt) + 0.16 * smooth(14, 4, alt) * smooth(-7, -1, alt) + 0.1 * over * (1 - n)) * a.lift
      const top = Math.max(C.r, C.g, C.b, 1e-5); this.sunPower = top; this.sunColor.copy(C).multiplyScalar(1 / top)
      const grey = over * 0.96, row = 7 * AZ, at = (j: number, k: number) => { const q = (row + j) * 6; return a.sky[q + k] * S }
      // The horizon as the haze sees it: two ends and a glow. `dome.ts` uses the same three so far towers melt into the sky.
      const mid = (at(AZ - 1, 0) + at(AZ - 1, 1) + at(AZ - 1, 2)) / 3 * 0.9; u.hazeAway.value.setRGB(at(AZ - 1, 0), at(AZ - 1, 1), at(AZ - 1, 2)).lerp(D.setRGB(mid * 0.98, mid, mid * 1.02), grey)
      u.hazeSun.value.setRGB(at(2, 0), at(2, 1), at(2, 2)).lerp(D, grey); u.hazeGlow.value.setRGB(at(3, 3), at(3, 4), at(3, 5)).multiplyScalar(1 - over)
      this.hazeColor.copy(u.hazeAway.value).lerp(u.hazeSun.value, 0.5).add(D.copy(u.hazeGlow.value).multiplyScalar(phase(0)))
      const z = (47 * AZ) * 6, ph = phase(s.y); this.skyColor.setRGB((a.sky[z] + a.sky[z + 3] * ph) * S, (a.sky[z + 1] + a.sky[z + 4] * ph) * S, (a.sky[z + 2] + a.sky[z + 5] * ph) * S)
      u.high.value.setRGB(a.high[0] * S, a.high[1] * S, a.high[2] * S).add(D.setRGB(0.5, 0.68, 1).multiplyScalar(0.10 * moon)); u.disc.value.setRGB(a.high[0], a.high[1], a.high[2]).multiplyScalar(S * clear); if (this.hour > 12) u.disc.value.lerp(D.setRGB(0.2, 0.098, 0.014), smooth(9, 3.5, alt) * clear) // through the smoke the low sun is a small yellow disc one can look at
      const h = Math.max(0, this.lightDir.y); this.ratio = a.dome[1] ? 1 + a.sun[1] * Math.max(0, s.y) / (a.dome[1] * u.ambient.value) : 1
      u.ground.value.setRGB(C.r * h * 0.7 + a.dome[0] * S * a.lift, C.g * h * 0.7 + a.dome[1] * S * a.lift, C.b * h * 0.7 + a.dome[2] * S * a.lift)
    }
    const b = loss(M, 1 + (stirred(this.hour) - 1) * this.pale) + 0.00034 * this.rain; this.haze = b * 1.3
    const wt = Math.min(1, M * 0.6 + this.rain * 1.5); u.dim.value.set(b * (0.84 + 0.13 * wt) + 4e-6, b + 1.1e-5, b * (1.18 - 0.14 * wt) + 2.7e-5 * (1 - 0.6 * wt)) // drops dim all colours alike
    u.low.value = 0.011 * Math.exp(-(((this.hour - 6.15) / 0.62) ** 2)) * (1 - Math.min(1, this.rain * 2)) // guess: amount; gone by about 7.30 h
    // A camera opens up a little under cover, in heavy cloud and after dusk, and does so gently (`cover` is already smoothed).
    // Looking into a low sun it closes only a little: in photos at 17.59 and 18.07 h the road stays a readable grey.
    this.exposure = 1 + 0.75 * this.cover * (1 - n) + 0.45 * over * (1 - n) + 0.25 * Math.max(n, smooth(13, 2, alt)) - 0.12 * this.glare * (1 - over)
    u.time.value = time; u.night.value = n; u.wet.value = this.wet; u.rain.value = this.rain; u.hour.value = this.hour; u.cloud.value = this.cloudNow; u.mist.value = M
    u.sunDir.value.copy(this.sunDir); u.moonDir.value.copy(this.moonDir); u.lightDir.value.copy(this.lightDir); u.sunColor.value.copy(this.sunColor).multiplyScalar(this.sunPower); u.skyColor.value.copy(this.skyColor); u.hazeColor.value.copy(this.hazeColor); u.haze.value = this.haze; u.wind.value.copy(this.wind)
    u.sunVis.value = this.sunVis; u.flash.value = this.flash; u.exposure.value = this.exposure
  }
}
/** Scale from the air model (sunlight above the air = 1) to picture units, where a white wall in the sun is about 1. */
export const LIGHT = 6.2
const C = new Color(), D = new Color()
