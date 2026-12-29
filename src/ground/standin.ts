// Texture layers arrive in parts. Until all are on the GPU, a layer that is still missing holds the plain first one, and soil or dust drawn
// with it looks like snow. So the tables of the ground material point at a grey layer of the first part, tinted to the missing layer's own
// mean colour, and swap back once. Costs the shader nothing.
import type { Vector4 } from 'three/webgpu'
import { TEX_SETS, type Solid } from '../core/texindex.ts'
import { LAYER_OF } from './looks.ts'
const first = new Set(TEX_SETS.solid.parts[0].layers), grey = LAYER_OF.asphalt_worn
export interface Row { layer: Solid; /** x = layer id, y = 1 / metres */ row: Vector4; /** rgb factor on the texture */ mul: Vector4 }
export class StandIn {
  private saved: { r: Row; id: number; per: number; mul: [number, number, number] }[] = []; full = true
  add(r: Row) { if (!first.has(r.layer.id)) this.saved.push({ r, id: r.row.x, per: r.row.y, mul: [r.mul.x, r.mul.y, r.mul.z] }) }
  /** false: draw the late layers with the stand-in; true: with their own texture. */
  set(full: boolean) {
    if (full === this.full) return; this.full = full
    for (const { r, id, per, mul } of this.saved) {
      if (full) { r.row.x = id; r.row.y = per; r.mul.x = mul[0]; r.mul.y = mul[1]; r.mul.z = mul[2]; continue }
      const l = r.layer, g = [0, 1, 2].map(i => mul[i] / l.mul[i] * l.mean[i] / (grey.mean[i] / grey.mul[i])); r.row.x = grey.id; r.row.y = 1 / grey.m; r.mul.x = g[0]; r.mul.y = g[1]; r.mul.z = g[2]
    }
  }
}
