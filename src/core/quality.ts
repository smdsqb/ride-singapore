import type { Device } from './device.ts'
export interface Preset { pixelRatio: number; samples: number; shadow: [number, number, number]; near: number; mid: number; far: number; people: number; cars: number; trees: number; bloom: boolean; /** contact shading (core/ao.ts): looks better, but on 25 December it was not shown to stay within 0.6 ms at quality 2, so only 3 has it; ?ao=1 elsewhere */ ao: boolean }
const P: Preset[] = [
  { pixelRatio: 1, samples: 1, shadow: [1024, 1024, 0], near: 160, mid: 420, far: 1800, people: 40, cars: 40, trees: 0.45, bloom: false, ao: false },
  { pixelRatio: 1.15, samples: 4, shadow: [1536, 1536, 1024], near: 230, mid: 620, far: 3000, people: 80, cars: 70, trees: 0.7, bloom: true, ao: false },
  { pixelRatio: 1.5, samples: 4, shadow: [2048, 2048, 2048], near: 300, mid: 850, far: 5000, people: 140, cars: 110, trees: 1, bloom: true, ao: false },
  { pixelRatio: 2, samples: 4, shadow: [3072, 2048, 2048], near: 380, mid: 1100, far: 6000, people: 200, cars: 150, trees: 1.2, bloom: true, ao: true },
]
/**
 * A phone or tablet starts at level 0 with these on top: fewer pixels, one shadow map, shorter reach of everything. Its owner may pick a higher level in the menu; the pixels stay capped.
 * guess: chosen from counts of triangles and draws, not measured on a real phone.
 */
const HAND = {
  phone: { ratio: [1.15, 1.25, 1.25, 1.5], low: { shadow: [1024, 0, 0], near: 110, mid: 280, far: 1400, people: 22, cars: 24, trees: 0.3 } },
  tablet: { ratio: [1.35, 1.4, 1.5, 1.5], low: { shadow: [1024, 0, 0], near: 130, mid: 340, far: 1600, people: 28, cars: 30, trees: 0.38 } },
} satisfies Record<'phone' | 'tablet', { ratio: number[]; low: Partial<Preset> }>
/** An iPhone with much memory (`strong` in device.ts): smooth edges, more pixels and the reach of a tablet. When its frames run long it goes back to the usual picture of a phone. guess: not measured on a real one. */
const RICH: Partial<Preset> = { ...HAND.tablet.low as Partial<Preset>, samples: 4, pixelRatio: 1.5 }
/** What a phone or tablet gets after its page was ended by the system: a shorter reach, fewer people and cars. Fewer pixels alone save next to nothing there (measured in Safari's engine on 26 December). */
const SPARE: Record<1 | 2, Partial<Preset>> = { 1: { near: 80, mid: 190, far: 1000, people: 12, cars: 14, trees: 0.2 }, 2: { shadow: [512, 0, 0], near: 60, mid: 130, far: 700, people: 6, cars: 8, trees: 0.12 } }
/** `lean` (rescue.ts): 1 no more pixels than the screen's plain ones, 2 fewer still, and at the lowest level the short reach of a phone. */
export const presets = (d: Device, memory = 0, lean = 0, rich = false): Preset[] => { if (rich && d && !lean) return presets(d, memory).map((p, i) => i ? p : { ...p, ...RICH }); if (lean) return presets(d, memory).map((p, i) => ({ ...p, ...(d && !i ? SPARE[lean > 1 ? 2 : 1] : lean > 1 && !i ? HAND.phone.low as Partial<Preset> : {}), pixelRatio: Math.min(p.pixelRatio, lean > 1 ? 0.8 : 1) })); if (!d) return P; const h = HAND[d], less = memory && memory < 4 ? 0.85 : 1; return P.map((p, i) => ({ ...p, ...(i ? {} : h.low as Partial<Preset>), pixelRatio: h.ratio[i] * less })) }
/**
 * Graphics chips that are part of the processor or old, by the name the browser gives them, and the level a computer with one starts at: they have a third to a tenth of the pixels and triangles a
 * second of the machine these presets were made on (M4), which shows level 2 in about 8 ms. Before this every computer with eight threads started at level 2, whatever drew the picture.
 * guess: the classes follow published speeds of the chips (UHD 620 about 0.4, Iris Xe 2, Vega 8 1.8, M4 about 4 thousand billion sums a second); none of them was measured with this game.
 */
const CHIPS: [RegExp, 0 | 1 | 3][] = [
  [/\bRTX\b|GTX (9[78]0|10[678]0|1[67]\d0)(?!M)|Apple|Arc\S* [AB]\d{3}|Radeon\S* (RX [4-9]\d{2,3}|RX Vega (56|64)|Pro)/i, 3],
  [/UHD Graphics 7[37]0|Iris\S* Xe|Arc\(TM\) Graphics|Intel\(R\) Graphics|Radeon\S* (Vega ([6-9]|1[01])|[678]\d0M|Graphics)|Radeon\S* RX Vega ([6-9]|1[01])\b|Adreno|GeForce (MX ?[45]\d0|GTX)/i, 1],
  [/Intel.*(Graphics|Iris)|Intel\S* U?HD|Radeon\S* (R[2-7]|HD|Vega)\b|GeForce (GT|MX|\d)|Mali|PowerVR|VideoCore|Quadro (K|M|NVS|P[3-6]00)|NVS /i, 0],
]
/** Highest level to start at with this chip; 3 when its name says nothing against it. */
export const strength = (chip: string): 0 | 1 | 3 => CHIPS.find(([k]) => k.test(chip))?.[1] ?? 3
/** What the last visit found out about this machine: the level its frames kept up with. */
export interface Kept { level: number; at: number }
/** One frame: how long after the one before (ms, not smoothed), and the time chip and processor worked on it, 0 when unknown. */
export interface Seen { raw: number; gpu: number; cpu: number }
/** Quality level plus a resolution scale that gives way first when frames run long. */
export class Quality {
  level: 0 | 1 | 2 | 3 = 2; scale = 1; auto = true; private slow = 0; private fast = 0; /** set once at the start */ device: Device = null; private list = P; private wait = 600; /** the lighter picture of rescue.ts */ lean = 0
  /** Half-size pictures of leaves, clothes, far ground and a few boards (tools/small): for phones and tablets that are short of memory or do not say how much they have, as all of Apple's. */ small = false
  get p(): Preset { return this.list[this.level] }
  /** a strong phone, and whether it has its better picture now */ strong = false; rich = false; /** it went back to the usual one: say so to those who count people and cars */ eased = false; private memory = 0
  on(d: Device, memory = 0, lean = 0, rich = false) { this.device = d; this.memory = memory; this.lean = lean; this.rich = rich && !!d && !lean; this.list = presets(d, memory, lean, this.rich) }
  /** A phone's owner picked a quality in the menu; below 0: the game decides. */
  choose(v: number) { this.pinned = !this.device && v >= 0; if (this.device && !this.lean) this.on(this.device, this.memory, 0, v < 0 && this.strong) }
  /** Asked once, at the start. `chosen`: the quality its owner picked in the menu, if any; whoever asks for more than the lowest gets the large pictures, until the page falls. */
  static small(d: Device, memory: number, lean: number, chosen: number, rich = false): boolean { return !!d && (lean > 0 || !rich && memory < 8 && !(chosen >= 1)) }
  static guess(phone: boolean, cores: number, chip = '', kept: Kept | null = null, now = 0): 0 | 1 | 2 | 3 {
    if (phone) return 0; const by = Math.min(cores >= 8 ? 2 : 1, strength(chip)); return Math.max(0, kept && now - kept.at < 3 * 864e5 && kept.level >= 0 ? Math.min(by, kept.level) : by) as 0 | 1 | 2
  }
  /** Level the ride began with; the way back up ends there. */ private top = -1; /** its owner picked this level: only the pixels give way */ pinned = false; /** level the game chose at the start, for "Auto" in the menu */ best: 0 | 1 | 2 | 3 = 2; /** millions of CSS pixels in the window */ window = 1.35
  /** screen pixels to a CSS pixel */ private screen = 2
  /** ms of the ride in which frames were far too long, one after the other; the frame time when something was last taken away, and the scale before */ private over = 0; private was = 0; private before = 1; private calm = 0; private rest = 1200
  /** how much the frame times scatter, ms */ private stir = 4; private last = 0; /** share of the latest frames that were too long */ private lag = 0; private steady = 0; /** the browser shows 30 a second whatever is drawn (energy saver); found out without a clock on the chip */ private capped = false; private first = 0
  /** Pixels may go down to 0.6 of the preset, on a very large window further, but not under 0.9 million. */
  private get floor() { return Math.min(0.6, Math.max(0.35, Math.sqrt(0.9 / this.window) / this.p.pixelRatio)) }
  /** The scale at which a pixel of the picture is one of the screen: what is above it hardly shows and goes first. */
  private get own() { return Math.min(1, Math.max(this.floor, this.screen / this.p.pixelRatio)) }
  /** Asked once, at the start: the size of the window in CSS pixels and what the screen has to each. A weak chip begins with the screen's own pixels, in a large window with fewer: 2.4 million at level 1, 1.5 at level 0. */
  begin(chip: string, css: number, screen: number) { this.window = css / 1e6; this.screen = screen > 0 ? screen : 2; const most = [1.5, 2.4][this.level]; if (this.device || this.lean || !most || strength(chip) > 1) return; this.scale = Math.min(this.own, Math.max(this.floor, Math.sqrt(most / this.window) / this.p.pixelRatio)) }
  /** To another level in the ride with as many pixels as now: shorter reach, fewer people, vehicles and shadows drawn anew. */
  private go(l: number, scale = this.scale) { const r = this.p.pixelRatio * scale; if (this.top < 0) this.top = this.level; this.level = l as 0; this.scale = Math.min(1, Math.max(this.floor, r / this.p.pixelRatio)); this.eased = true }
  /**
   * A computer whose frames take over 19 ms for most of a second is not a little too slow. It gets a good deal less at once, so that the ride is smooth within some seconds: first the pixels beyond the
   * screen's own, then the level, then pixels again; two of these together under 22 frames a second. When the processor is what is slow, or fewer pixels did not help, the level goes and the pixels stay.
   */
  private late(ms: number, now?: Seen) {
    if (ms <= 19 || this.capped && ms < 36) { this.over = 0; return false } this.calm = 0; if (now && this.lag < 0.3) return false /* a few long pictures among good ones (a street arriving) raise the mean too, but fewer pixels do not help against them */; this.over += Math.min(ms, 400); if (this.over < (now && ms < 36 && now.gpu > 0 && Math.max(now.gpu, now.cpu) < ms * 0.6 ? 2000 /* neither chip nor processor says it is busy: see first whether the beat is even (idle) */ : 800)) return false; this.first ||= ms; this.over = -200 /* the mean needs a moment to follow */
    const low = this.pinned || !this.level, helped = !this.was || ms < this.was * 0.93, slowCpu = !!now && now.gpu > 0 && now.gpu < ms * 0.6 && now.cpu > ms * 0.7; this.was = 0
    if (this.rose) { this.rose = false; this.wait = Math.min(this.wait * 2, 9600); this.scale = Math.max(this.floor, this.scale - 0.1); return true }
    if (slowCpu && !low) { this.go(this.level - 1); return true }
    if (!helped && !low) { this.go(this.level - 1, this.before); return true }
    if (this.scale > this.own + 0.02) { this.was = ms; this.before = this.scale; this.scale = this.own; if (ms > 45 && !low) { this.was = 0; this.go(this.level - 1) } return true }
    if (!low) { this.go(this.level - 1, ms > 45 ? this.scale * 0.85 : this.scale); return true }
    if (this.scale > this.floor) { this.scale = Math.max(this.floor, this.scale * (ms > 28 ? 0.75 : 0.87)); return true }
    // Nothing left to take away, and the frames came at 30 a second before and after: that is the browser and not the load. Everything back.
    if (ms > 32.2 && ms < 34.6 && this.stir < 2.5 && Math.abs(this.first - ms) < 1.5) { this.capped = true; if (this.top > this.level) this.go(this.top, 1); this.scale = 1; return true }
    return false
  }
  /** Do the frames wait for the clock of the screen or the browser, and not for the machine? Known when chip and processor are both done long before the next picture is due, and the beat is even. */
  private idle(ms: number, now?: Seen) { const busy = now ? Math.max(now.gpu, now.cpu) : 0; if (now) { this.lag = this.lag * 0.94 + (now.raw > 19 ? 0.06 : 0); this.stir = this.stir * 0.9 + Math.min(20, Math.abs(now.raw - (this.last || now.raw))) * 0.1; this.last = now.raw } if (!now || now.raw > 36 /* no browser holds back further than to 30: slower than that is slow, whatever the clocks say */ || !(now.gpu > 0) || busy > Math.min(14 /* 20 ms of work show as an even 33 on a screen of 60 */, now.raw * 0.7) || this.stir > 2.5) { this.steady = 0; return false } return ++this.steady > 12 }
  /** Back towards the level the ride began with, after 20 s of full pixels without a long picture; twice as long after every time that was too much. */
  private back(ms: number) { if (this.top <= this.level || this.pinned || this.scale < 1 || ms > 17.6) { this.calm = 0; return false } if (++this.calm < this.rest) return false; this.calm = 0; this.rest = Math.min(this.rest * 3, 40000); this.go(this.level + 1); return true }
  /** Called with the smoothed frame time; returns true when the scale changed. */
  tune(ms: number, target = 13.5, now?: Seen) {
    if (!this.auto) return false; if (this.device) return this.hand(ms, 1.25); const idle = this.idle(ms, now); if (idle && ms > 15.9) { this.slow = this.over = 0; this.sixty = true; return this.hand(Math.min(ms, 16.7), 1) || this.back(16.7) } if (this.late(ms, now)) return true; if (ms > 19) return this.capped ? this.hand(16.7, 1) : false; if (this.back(ms)) return true; if (ms < 14) this.sixty = false; else if (this.top >= 0 && ms > 15.9 && ms < 17.6) this.sixty = true /* found out on the way down */; if (this.sixty) return this.hand(ms, 1)
    if (ms > target * 1.12) { this.slow++; this.fast = 0 } else if (ms < target * 0.72) { this.fast++; this.slow = 0 } else { this.slow = this.fast = 0 }
    // A screen of 60 a second shows 16.7 ms whatever the scale: when two steps down change nothing, that is the screen and not the load. Back to where it began, and from then on the rule for such screens.
    if (this.slow > 45 && ms > 15.9 && ms < 17.6) { if (!this.held++) this.from = this.scale; if (this.held > 2 || this.scale <= 0.6) { this.sixty = true; this.held = this.slow = 0; const up = this.from !== this.scale; this.scale = this.from; return up } } else if (this.slow > 45) this.held = 0
    if (this.slow > 45 && this.scale > 0.6) { this.scale = Math.max(0.6, this.scale - 0.08); this.slow = 0; return true }
    if (this.fast > 240 && this.scale < 1) { this.scale = Math.min(1, this.scale + 0.05); this.fast = 0; return true }
    return false
  }
  /**
   * On a phone or tablet: down after a third of a second, up after ten seconds without a long picture, up to a quarter more than the start. Its screen shows 60 a second at most, so 16.7 ms is
   * the best there is and counts as fast (`tune` above waits for 9.7 ms and would only ever go down there). Each time going up was too much, the next try waits twice as long.
   */
  private hand(ms: number, top: number) {
    if (ms > 19) { this.slow++; this.fast = 0 } else { this.slow = 0; if (ms < 17.6) this.fast++; else this.fast = 0 }
    if (this.slow > 20 && this.rich && this.scale < 0.8) { this.on(this.device, this.memory); this.eased = true; this.scale = 1; this.slow = 0; return true }
    if (this.slow > 20 && this.scale > 0.6) { this.scale = Math.max(0.6, this.scale - 0.12); this.slow = 0; if (this.rose) this.wait = Math.min(this.wait * 2, 9600); this.rose = false; return true }
    if (this.fast > this.wait && this.scale < top) { this.scale = Math.min(top, this.scale + 0.05); this.fast = 0; this.rose = true; return true }
    return false
  } private rose = false; /** the screen shows 60 a second, found out by itself */ private sixty = false; private held = 0; private from = 1
}
