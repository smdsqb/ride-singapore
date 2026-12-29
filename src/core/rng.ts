/** Small seeded generator (mulberry32). Every random choice in the world comes from one of these, so runs repeat exactly. */
export class Rng {
  private s: number
  constructor(seed: number) { this.s = (seed >>> 0) || 1 }
  next() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  range(a: number, b: number) { return a + (b - a) * this.next() }
  int(n: number) { return Math.floor(this.next() * n) }
  pick<T>(a: readonly T[]): T { return a[Math.floor(this.next() * a.length)] }
  chance(p: number) { return this.next() < p }
  /** Index drawn from a list of weights. */
  weighted(w: readonly number[]) { let t = 0; for (const v of w) t += v; let r = this.next() * t; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i } return w.length - 1 }
}
export const hash2 = (a: number, b: number) => { let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); return (h ^ h >>> 13) >>> 0 }
