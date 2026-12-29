// The finest level of one vehicle (public/assets/vehicles/near/<id>.glb): unpacked and laid out as the GPU reads it, in a worker. Pure.
import { KIND, packGeo, readGlb, split } from './glb.ts'

/** Widths of the two textures all shapes lie in (draw.ts): vertices and triangle corners. */
export const VW = 1024, IW = 2048
export interface Near { /** whole rows of the two textures */ verts: Uint32Array; index: Uint32Array; /** corners of the solid triangles, then of the windows */ ni: number; ng: number; /** the person at the wheel: first vertex, first corner, corners */ driver: { v0: number; i0: number; ni: number } | null; nv: number }
export function cook(bytes: ArrayBuffer, decoder: any): Near {
  const [near, man] = readGlb(bytes, decoder, ['near', 'driver']); if (!near) throw new Error('no node called near'); const [glass, solid] = split(near, k => k === KIND.GLASS), parts = man ? [solid, glass, man] : [solid, glass]
  const nv = parts.reduce((a, g) => a + g.pos.length / 3, 0), ni = parts.reduce((a, g) => a + g.idx.length, 0), verts = new Uint32Array(Math.ceil(nv / VW) * VW * 4), index = new Uint32Array(Math.ceil(ni / IW) * IW), na = solid.pos.length / 3, v1 = na + glass.pos.length / 3; let v = 0, i = 0
  for (const g of parts) { packGeo(g, verts, v); const add = g === glass ? na : 0; for (const q of g.idx) index[i++] = q + add; v += g.pos.length / 3 }
  return { verts, index, ni: solid.idx.length, ng: glass.idx.length, driver: man ? { v0: v1, i0: solid.idx.length + glass.idx.length, ni: man.idx.length } : null, nv }
}
