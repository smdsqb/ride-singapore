import test from 'node:test'
import assert from 'node:assert/strict'
import { loadGraph, soak, worldFile } from './traffic-soak.ts'
const graph = worldFile ? loadGraph(worldFile) : null

/** Everybody who enters a turn: how many were more than 2 m beside the place the turn starts from, measured on the road just before the line. */
export function wrong(name: string, x: number, z: number, secs: number, seeds: number[]) {
  let all = 0, out = 0; for (const seed of seeds) { const was = new Int32Array(200).fill(-1), aim = new Int32Array(200), off = new Float32Array(200)
    soak(name, graph!, x, z, secs, { seed, hour: 18, dt: 1 / 30, each: (s: any) => { const n = s.net; for (let i = 0; i < s.cap; i++) { if (!s.on[i]) { was[i] = -1; continue } const l = s.sg[i * 4]; if (l !== was[i]) { if (was[i] >= 0 && n.con[l] && aim[i] === l) { all++; if (off[i] > 2) out++ } was[i] = l } if (!n.con[l]) { const c = aim[i] = s.sg[i * 4 + 1], W = s.types[s.type[i]].W / 2; off[i] = c < 0 ? 0 : Math.max(n.w0[c] + W - s.d[i], s.d[i] - n.w1[c] + W) } } } }) }
  return { all, out }
}
test('nobody cuts across all lanes into a turn: who comes too late takes the arm that fits', { skip: !graph }, () => {
  const r = wrong('cyber', -200, -1500, 200, [3, 4, 5, 6]); assert.ok(r.all > 2500, 'entries ' + r.all); assert.ok(r.out <= 2, `${r.out} of ${r.all} entered a turn more than 2 m beside its start`)
})
