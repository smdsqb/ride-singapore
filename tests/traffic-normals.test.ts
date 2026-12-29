// Normals on their way to the GPU: folded onto an octahedron and back as the vertex shader in draw.ts does it.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { join, packGeo, type Geo } from '../src/traffic/glb.ts'

const one = (nrm: Int8Array | Int16Array): Geo => { const n = nrm.length / 3; return { pos: new Float32Array(n * 3), nrm, col: new Uint8Array(n * 4).fill(255), look: new Uint8Array(n * 4), idx: new Uint32Array(0) } }
const back = (w: number) => { const u = ((w & 4095) - 2048) / 2047, v = ((w >>> 12 & 4095) - 2048) / 2047, z = 1 - Math.abs(u) - Math.abs(v), t = Math.max(-z, 0), x = u - (u < 0 ? -t : t), y = v - (v < 0 ? -t : t), l = Math.hypot(x, y, z); return [x / l, y / l, z / l] }
test('normals arrive within 0.06 degrees, also those looking back and along the axes', () => {
  const N: number[][] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; for (let k = 0; k < 4000; k++) { const y = 1 - 2 * (k + 0.5) / 4000, a = k * 2.39996, q = Math.sqrt(1 - y * y); N.push([q * Math.cos(a), y, q * Math.sin(a)]) }
  const g = one(Int16Array.from(N.flat().map(v => Math.round(v * 32767)))), out = new Uint32Array(N.length * 4); packGeo(g, out, 0); let worst = 0
  N.forEach((n, i) => { const b = back(out[i * 4 + 2]), c = Math.hypot(n[1] * b[2] - n[2] * b[1], n[2] * b[0] - n[0] * b[2], n[0] * b[1] - n[1] * b[0]); assert.ok(n[0] * b[0] + n[1] * b[1] + n[2] * b[2] > 0); worst = Math.max(worst, Math.asin(Math.min(1, c)) * 180 / Math.PI); assert.equal(out[i * 4 + 2] >>> 24, 255) })
  assert.ok(worst < 0.06, `${worst.toFixed(3)} degrees`)
})
test('coarse and fine normals can be joined', () => {
  const g = join([one(Int8Array.from([0, 127, 0])), one(Int16Array.from([0, 32767, 0]))]), out = new Uint32Array(8); packGeo(g, out, 0); assert.equal(out[2], out[6])
})
