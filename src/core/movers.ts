/**
 * Moving boxes other systems can hit or avoid: vehicles, people, animals.
 * Two lists: owners `add()` during update(), everybody reads the finished list of the last frame (`d`, `n`, `each`), whatever the
 * order of the systems. The engine calls `flip()` once a frame, after all updates and before the next physics steps.
 */
export const MOVER = { VEHICLE: 0, PERSON: 1, ANIMAL: 2, PROP: 3 } as const
const F = 12, MAX = 1024
class List { readonly d = new Float32Array(F * MAX); n = 0; grid = new Map<number, number[]>() }
export class Movers {
  readonly stride = F; private front = new List(); private back = new List(); private pool: number[][] = []
  /** per mover: x y z heading(rad, 0 north clockwise) halfLength halfWidth height vx vz kind mass id */
  get d() { return this.front.d }
  get n() { return this.front.n }
  private wipe(a: List) { a.n = 0; for (const l of a.grid.values()) { l.length = 0; this.pool.push(l) } a.grid.clear() }
  /** What was added since the last flip becomes what everybody sees. */
  flip() { const f = this.front; this.front = this.back; this.back = f; this.wipe(f) }
  clear() { this.wipe(this.front); this.wipe(this.back) }
  add(x: number, y: number, z: number, heading: number, hl: number, hw: number, h: number, vx: number, vz: number, kind: number, mass: number, id: number) {
    const a = this.back; if (a.n >= MAX) return; const i = a.n++, o = i * F, d = a.d
    d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = heading; d[o + 4] = hl; d[o + 5] = hw; d[o + 6] = h; d[o + 7] = vx; d[o + 8] = vz; d[o + 9] = kind; d[o + 10] = mass; d[o + 11] = id
    const k = (Math.floor(x / 16) + 4096) * 8192 + Math.floor(z / 16) + 4096; let l = a.grid.get(k); if (!l) { l = this.pool.pop() ?? []; a.grid.set(k, l) } l.push(i)
  }
  /** Calls back with the index of every mover whose centre lies within r (plus up to a cell). */
  each(x: number, z: number, r: number, f: (i: number) => void) {
    const g = this.front.grid, x0 = Math.floor((x - r) / 16), x1 = Math.floor((x + r) / 16), z0 = Math.floor((z - r) / 16), z1 = Math.floor((z + r) / 16)
    for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const l = g.get((a + 4096) * 8192 + b + 4096); if (l) for (let k = 0; k < l.length; k++) f(l[k]) }
  }
}
