import type { Mesher } from '../../core/mesh'
import type { Hole, Pane, Spec } from './spec'
import { bx, ex, face, LOOK, p3, pipe, q4, railing, reveal, wq } from './shape'
import { slats } from './under'
const TOP = -0.3, FOOT = -6.52, V = 10
/** Wall face with holes; no two holes share the same place along the wall. */
export function holed(m: Mesher, k: number, s0: number, s1: number, h0: number, h1: number, v: number, holes: readonly Hole[], look: Parameters<Mesher['look']>[0], deep = 0.16) {
  let a = s0; for (const h of [...holes].sort((p, q) => p[0] - q[0])) { m.look(look); wq(m, k, a, h[0], h0, h1, v); wq(m, k, h[0], h[1], h0, h[2], v, h1); wq(m, k, h[0], h[1], h[3], h1, v, h1); reveal(m, k, h[0], h[1], h[2], h[3], v, deep)
    if (h[4] === 'louvre') slats(m, k, h[0], h[1], h[2], h[3], v); else if (h[4] === 'glass') { m.glass(0xdfe9e6, 0.2, 0.9, Math.round(h[0] * 7 + 90), { spandrel: 0, joints: 0, rooms: 1 }); q4(m, k, p3(h[0], v - deep, h[2]), p3(h[1], v - deep, h[2]), p3(h[1], v - deep, h[3]), p3(h[0], v - deep, h[3]), 0, 0, 1, 0.9) } else if (h[4] !== 'open') { m.look(LOOK.black); wq(m, k, h[0], h[1], h[2], h[3], v - deep) } a = h[1] }
  m.look(look); wq(m, k, a, s1, h0, h1, v)
}
/** Raised band round a group of louvres. */
function band(m: Mesher, k: number, s0: number, s1: number, h0: number, h1: number, look: Parameters<Mesher['look']>[0]) { m.look(look); const w = 0.14; bx(m, k, s0 - w, s1 + w, V, V + 0.05, h1, h1 + w, 'i'); bx(m, k, s0 - w, s1 + w, V, V + 0.07, h0 - w, h0, 'i'); bx(m, k, s0 - w, s0, V, V + 0.05, h0, h1, 'itb'); bx(m, k, s1, s1 + w, V, V + 0.05, h0, h1, 'itb') }
/** One side wall. */
export const side = (S: Spec, k: number) => (m: Mesher) => {
  const L = S.wall ?? LOOK.wall, P: Pane[] = S.sides[k > 0 ? 1 : 0]
  for (const p of P) {
    if (p.kind === 'wall') { holed(m, k, p.s0, p.s1, FOOT, TOP, V, p.holes ?? [], L)
      // groups of louvres get one frame
      const g = (p.holes ?? []).filter(h => h[4] === 'louvre' && h[3] - h[2] > 2), done: [number, number, number, number][] = []; for (const h of g) { const l = done[done.length - 1]; if (l && h[0] - l[1] < 0.6 && l[2] === h[2]) l[1] = h[1]; else done.push([h[0], h[1], h[2], h[3]]) } for (const d of done) band(m, k, d[0], d[1], d[2], d[3], L)
      // grooves in the plaster: two level lines and uprights, broken where a hole is
      m.look(LOOK.groove); const free = (a: number, b: number, c: number, d: number) => !(p.holes ?? []).some(h => h[0] < b + 0.2 && h[1] > a - 0.2 && h[2] < d + 0.2 && h[3] > c - 0.2)
      const n = Math.max(1, Math.round((p.s1 - p.s0) / 5.6)), w = (p.s1 - p.s0) / n; for (let i = 0; i < n; i++) { const a = p.s0 + i * w; if (!S.plain) for (const h of [-2.2, -3.8, -5.9]) if (free(a, a + w, h, h)) wq(m, k, a, a + w, h - 0.015, h + 0.015, V + 0.012, 1e9); if (i && free(a, a, FOOT, -2.2)) wq(m, k, a - 0.015, a + 0.015, FOOT, -2.2, V + 0.012, 1e9) }
      m.look(L); for (const [s, d] of [[p.s0, -1], [p.s1, 1]] as const) if (Math.abs(s) < S.f.L / 2 - 1) { const z = -s, x0 = k * (V - 0.3), x1 = k * V, [a, b] = -d * k > 0 ? [x0, x1] : [x1, x0]; m.quad([a, FOOT, z], [b, FOOT, z], [b, TOP, z], [a, TOP, z]) }
    } else {
      // edge beam over the opening, cross beams that end in it, kerb and railing at the floor
      m.look(L); ex(m, k, [[V - 0.35, -1.5], [V, -1.5], [V, TOP]], p.s0, p.s1); ex(m, k, [[V - 0.35, -0.6], [V - 0.35, -1.5]], p.s0, p.s1)
      ex(m, k, [[V, FOOT], [V, -6.45], [V - 0.2, -6.45], [V - 0.2, -7.3]], p.s0, p.s1)
      if (p.kind === 'blue') { m.look({ col: 0x2d5f94, rough: 0.45, age: 0.2 }); wq(m, k, p.s0, p.s1, -6.45, -1.5, V - 0.3); m.look({ col: 0x24507e, rough: 0.5, age: 0.2 }); for (let s = p.s0 + 1.2; s < p.s1 - 0.3; s += 1.2) wq(m, k, s - 0.012, s + 0.012, -6.45, -1.5, V - 0.29, 1e9) } else railing(m, [[p.s0, k * (V - 0.1), -6.5], [p.s1, k * (V - 0.1), -6.5]])
    }
  }
}
/** Gutter at the height of the platform with its brackets, the red-brown pipe hung below it, drain pipes down the wall. */
export const gutter = (S: Spec, k: number, drains: readonly number[] = []) => (m: Mesher) => {
  const H = S.f.L / 2; m.look(LOOK.trim); ex(m, k, [[V, -0.34], [V + 0.3, -0.34], [V + 0.36, 0.12], [V + 0.3, 0.12], [V + 0.26, -0.26], [V, -0.26]], -H, H); for (const d of [-1, 1] as const) face(m, k, [[V, -0.34], [V + 0.3, -0.34], [V + 0.36, 0.12], [V, 0.12]], d * H, d)
  m.look(LOOK.rim); const n = Math.round(S.f.L / 1.87); for (let i = 0; i <= n; i++) { const s = -H + 0.1 + (S.f.L - 0.2) * i / n; bx(m, k, s - 0.03, s + 0.03, V, V + 0.4, -0.42, -0.34); if (i < n) { bx(m, k, s - 0.02, s + 0.02, V + 0.32, V + 0.36, -1.24, -0.34, 'tb'); bx(m, k, s - 0.02, s + 0.02, V, V + 0.36, -1.28, -1.24) } }
  m.look(LOOK.pipeRed); pipe(m, k, [[-H + 0.5, V + 0.2, -1.13], [H - 0.5, V + 0.2, -1.13]], 0.075, 7)
  m.look(LOOK.pvc); for (const s of drains) pipe(m, k, [[s, V + 0.14, -0.3], [s, V + 0.14, -6.5]], 0.09, 7)
}
/** Side wall of the type measured at Raidurg, E side: from the first end (N) and from the last (S); between them the ticket hall stands open. The blue sheets are placed by eye. `doors`: ways out to the arms. */
export function typical(H: number, hall: readonly [number, number], doors: readonly (readonly [number, number])[] = [], blue: readonly (readonly [number, number])[] = []): Pane[] {
  const A = -H, B = H, first: Hole[] = [6.3, 7.7, 17.2, 18.5].map((c): Hole => [A + c - 0.25, A + c + 0.25, -4.2, -3.4, 'louvre']), last: Hole[] = [3.3, 4.6, 5.8, 7.1, 8.4, 9.4].map((c): Hole => [B - c - 0.225, B - c + 0.225, -2.76, -2.4, 'louvre'])
  for (const [c, n, w] of [[20.3, 2, 1.0], [24.2, 4, 0.92]] as const) for (let i = 0; i < n; i++) { const s = A + c + (i - (n - 1) / 2) * (w + 0.16); first.push([s - w / 2, s + w / 2, -6.36, -3.9, 'louvre']) } for (let i = 0; i < 3; i++) { const s = B - 18.5 + (i - 1) * 1.1; last.push([s - 0.47, s + 0.47, -6.36, -3.9, 'louvre']) }
  const clear = (l: Hole[], a: number, b: number) => [...l.filter(h => !doors.some(d => h[0] < d[1] + 0.3 && h[1] > d[0] - 0.3)), ...doors.filter(d => d[0] > a && d[1] < b).map((d): Hole => [d[0], d[1], -6.5, -4.5, 'open'])]
  const out: Pane[] = [{ s0: A, s1: hall[0], kind: 'wall', holes: clear(first, A, hall[0]).filter(h => h[1] < hall[0] - 0.3) }]; let a = hall[0]; for (const [p, q] of blue) { out.push({ s0: a, s1: p, kind: 'open' }, { s0: p, s1: q, kind: 'blue' }); a = q } out.push({ s0: a, s1: hall[1], kind: 'open' }, { s0: hall[1], s1: B, kind: 'wall', holes: clear(last, hall[1], B).filter(h => h[0] > hall[1] + 0.3) }); return out
}
