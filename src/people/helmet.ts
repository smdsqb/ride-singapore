// Road helmets: open face with a peak and a chin strap, and full face with a dark visor. Laid round the measured head, painted with the colour of
// zone 6; padding, rubber edge and glass have their own colours. Two levels, about 640 and 220 triangles.
// guess: shape after the usual ones sold here, no maker's model.
type V = [number, number, number]
interface Bench { put(p: V, n: V, zone: number, col: number): number; index: number[] }
/** The head it sits on: half width, top, middle and half depth, m. */
export interface Head { hx: number; top: number; hc: number; hz: number }
const PAINT = 6, OWN = 7, RUBBER = 0x141518, PAD = 0x2a2b2f, GLASS = 0x12161b, D = Math.PI / 180
const norm = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

export function helmet(b: Bench, { hx, top, hc, hz }: Head, full: boolean, far: boolean) {
  const ax = hx + 0.03, az = hz + 0.034, ay = 0.15, yc = top - 0.122, W = (full ? 66 : 74) * D, brow = top - (full ? 0.05 : 0.052), sill = 0.6 // sill: how far down the face the opening of a full one reaches
  /** lower edge at an angle from the front: chin bar, ears, neck */
  const low = (t: number) => top - (full ? 0.226 : 0.212) + (full ? 0.012 : 0.004) * (1 - Math.cos(t)) * 0.5 + 0.014 * Math.max(0, -Math.cos(t))
  /** half width of the shell at a height, as a share */
  const wide = (y: number) => { const u = (y - yc) / ay; return u > 0 ? Math.max(0, 1 - Math.abs(u) ** 2.25) ** (1 / 2.25) : 1 - 0.13 * Math.min(1.2, -u * 1.5) ** 2 }
  /** a point of the shell: angle from the front (to the left positive), height, and how far off it, m */
  const at = (t: number, y: number, off = 0): V => { const w = wide(y), nose = full ? 0.016 * Math.max(0, Math.cos(t)) ** 3 * Math.min(1, Math.max(0, (brow - y) / 0.09)) : 0; return [Math.sin(t) * (ax * w + off), y, hc - Math.cos(t) * (az * w + off) - nose] }
  const out = (t: number, y: number): V => { const e = 0.004, a = at(t - 0.03, y), c = at(t + 0.03, y), u = at(t, y + e), d = at(t, y - e), p: V = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], q: V = [u[0] - d[0], u[1] - d[1], u[2] - d[2]], n = norm([p[2] * q[1] - p[1] * q[2], p[0] * q[2] - p[2] * q[0], p[1] * q[0] - p[0] * q[1]]), m = at(t, y); return (n[0] * m[0] + n[2] * (m[2] - hc) + n[1] * (y - yc)) < 0 ? [-n[0], -n[1], -n[2]] : n }
  const seen = new Map<string, number>(), dot = (k: string, p: V, n: V, zone: number, col: number) => { const q = `${k}|${zone}|${col}`; let i = seen.get(q); if (i === undefined) { i = b.put(p, n, zone, col); seen.set(q, i) } return i }
  const cell = (i: number[]) => b.index.push(i[0], i[1], i[2], i[0], i[2], i[3])
  // columns: across the opening, the rubber edge, round the back
  const cols: number[] = [], nf = far ? 4 : 8, nb = far ? 6 : 12, edge = 0.075; for (let k = 0; k <= nf; k++) cols.push(-W + 2 * W * k / nf); for (let k = 0; k <= nb; k++) cols.push(W + edge + (Math.PI * 2 - 2 * W - 2 * edge) * k / nb); cols.push(Math.PI * 2 - W)
  const front = (k: number) => k < nf, rim = (k: number) => k === nf || k === cols.length - 2
  /** rows below the brow bend towards the middle at the sides, so that the opening has round corners */
  const bend = (t: number) => { const a = Math.abs(t > Math.PI ? t - Math.PI * 2 : t); return a <= W ? (a / W) ** 4 : Math.max(0, 1 - (a - W) / 0.7) }
  const rowY = (s: number, t: number) => { const y = brow + (low(t) - brow) * s, m = brow + (low(t) - brow) * sill * 0.5; return full && s <= sill + 0.08 ? y + (m - y) * 0.52 * bend(t) * (s > sill ? 1 - (s - sill) / 0.08 * 0.3 : 1) : y }
  const up = far ? [90, 58, 30] : [90, 74, 58, 43, 31]; const rows: ((t: number) => number)[] = up.map(a => () => yc + ay * Math.sin(a * D) * 0.9999); const crown = rows.length
  const down = full ? [0, 0.3, sill, sill + 0.07, 1] : far ? [0, 0.5, 1] : [0, 0.3, 0.65, 1]; for (const s of down) rows.push(t => rowY(s, t))
  for (let r = 0; r + 1 < rows.length; r++) for (let k = 0; k + 1 < cols.length; k++) {
    const s = r - crown, hole = s >= 0 && front(k) && (full ? s < 2 : true); if (hole) continue
    const dark = s === -1 && front(k) || rim(k) && s >= 0 && !full || full && s === 2 && front(k), z = dark ? OWN : PAINT, c = dark ? RUBBER : full && s === 3 && !front(k) ? 0xe2e2e2 : 0xffffff
    cell(([[r, k], [r, k + 1], [r + 1, k + 1], [r + 1, k]] as const).map(([i, j]) => { const t = cols[j], y = rows[i](t); return dot(`${i},${j % (cols.length - 1)}`, at(t, y), i === 0 ? [0, 1, 0] : out(t, y), z, c) }))
  }
  // the edge turns inwards and padding fills the room up to the head: along the lower edge and round the opening
  const lip = (l: [number, number][], into: V) => { for (let k = 0; k + 1 < l.length; k++) for (const [o0, d0, o1, d1, c] of (far ? [[0, 0, 0.03, 0.008, PAD]] : [[0, 0, 0.012, 0.002, RUBBER], [0.012, 0.002, 0.036, 0.022, PAD]]) as number[][]) cell(([[k, o0, d0], [k + 1, o0, d0], [k + 1, o1, d1], [k, o1, d1]] as const).map(([i, o, d]) => { const [t, y] = l[i], p = at(t, y, -o), n = out(t, y); return b.put([p[0] + into[0] * d, p[1] + into[1] * d, p[2] + into[2] * d], norm([-into[0] - n[0] * 0.3, -into[1] - n[1] * 0.3, -into[2] - n[2] * 0.3]), OWN, c) })) }
  const last = rows.length - 1, foot = cols.map((t, k) => [t, rows[last](t), k] as const).filter(q => full || q[2] === 0 || q[2] >= nf).sort((p, q) => p[0] - q[0]); if (full) lip(foot.map(q => [q[0], q[1]]), [0, 1, 0]); else lip([...foot.filter(q => q[0] >= W - 1e-6)].map(q => [q[0], q[1]]), [0, 1, 0])
  if (!full) { const side = (t: number): [number, number][] => rows.slice(crown).map(f => [t, f(t)]); lip(side(-W), [0, 0, 1]); lip(side(W), [0, 0, 1]); lip(cols.slice(0, nf + 1).map(t => [t, rows[crown](t)]), [0, 0.2, 1]) }
  // the peak, a hand's breadth of black plastic over the brow; the strap under the chin
  if (!full) {
    const n = far ? 3 : 6, P = W * 0.86, tip = (t: number, o: number): V => { const p = at(t, brow + 0.012, 0.002), q = o * Math.cos(t / P * Math.PI / 2) ** 0.5; return [p[0] * (1 + q * 0.6), p[1] - q * 0.16, p[2] - q * 1] }
    for (let k = 0; k < n; k++) { const t0 = -P + 2 * P * k / n, t1 = t0 + 2 * P / n; for (const [o0, o1, c, u] of [[0, 0.034, 0x1b1c1f, 1], [0.034, 0.034, 0x1b1c1f, 0]] as const) { if (!u) continue; cell([tip(t0, o0), tip(t1, o0), tip(t1, o1), tip(t0, o1)].map(p => b.put(p, norm([p[0] * 2, 0.8, -0.3]), OWN, c))) } }
    if (!far) { const y0 = low(W + 0.3) + 0.004, y1 = top - 0.236, z1 = hc - hz * 0.52, path: V[] = [-1, -0.62, 0, 0.62, 1].map(u => [u * (hx - 0.004) * (Math.abs(u) === 1 ? 1.06 : 0.86), y0 + (y1 - y0) * (1 - Math.abs(u) ** 1.6), hc - hz * 0.2 + (z1 - hc + hz * 0.2) * (1 - Math.abs(u) ** 2)] as V); for (let k = 0; k + 1 < path.length; k++) { const p = path[k], q = path[k + 1], n = norm([(p[0] + q[0]) * 3, -0.4, -0.5]); cell([[p[0], p[1], p[2] - 0.008], [q[0], q[1], q[2] - 0.008], [q[0], q[1], q[2] + 0.008], [p[0], p[1], p[2] + 0.008]].map(v => b.put(v as V, n, OWN, RUBBER))) } }
    return
  }
  // the visor: a dark pane a little outside the shell, lower at its ends, on a round pivot
  const n = far ? 6 : 14, V0 = W + 0.12, m = far ? 1 : 3, pane = (t: number, u: number) => { const hi = brow + 0.007, lo = brow + (low(t) - brow) * (sill + 0.05), c = (hi + lo) / 2, h = (hi - lo) / 2 * (1 - 0.6 * (Math.abs(t) / V0) ** 5); return c + h * (1 - 2 * u) }
  for (let k = 0; k < n; k++) for (let r = 0; r < m; r++) cell(([[k, r], [k + 1, r], [k + 1, r + 1], [k, r + 1]] as const).map(([i, j]) => { const t = -V0 + 2 * V0 * i / n, y = pane(t, j / m); return dot(`v${i},${j}`, at(t, y, far ? 0.012 : 0.0095), out(t, y), OWN, GLASS) }))
  if (!far) for (const side of [-1, 1]) { const t = side * (V0 + 0.02), y = pane(V0, 0.5), c = at(t, y, 0.013), nn = out(t, y), mid = b.put(c, nn, OWN, 0x3a3c40), ring: number[] = []; for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI * 2; ring.push(b.put([c[0] - nn[0] * 0.004, c[1] + Math.sin(a) * 0.015, c[2] + Math.cos(a) * 0.015], nn, OWN, 0x26282b)) } for (let k = 0; k < 8; k++) b.index.push(mid, ring[k], ring[k + 1]) }
  // two air slots over the brow
  if (!far) for (const t of [-0.3, 0.3]) { const y = brow + 0.034; cell([[-0.09, 0.006], [0.09, 0.006], [0.09, -0.006], [-0.09, -0.006]].map(([a, d]) => b.put(at(t + a, y + d, 0.0015), out(t + a, y + d), OWN, RUBBER))) }
}
