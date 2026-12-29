// Materials that let one level melt into the next: a fixed screen pattern, so that two levels never leave a hole between them.
import { BufferAttribute, type Material, type Mesh, type MeshStandardNodeMaterial, type Object3D } from 'three/webgpu'
import { attribute, dot, float, fract, positionLocal, screenCoordinate, select, uniformArray, userData, varying, vec2, vec3 } from 'three/tsl'
const noise = (): any => fract(float(52.9829189).mul(fract(dot(screenCoordinate.xy, vec2(0.06711056, 0.00583715)))))
const soft = new Map<Material, MeshStandardNodeMaterial>(), back = new Map<Material, MeshStandardNodeMaterial>()
/** The same material with a share `mesh.userData.fade` of its pixels drawn. */
export function fading(m: Material) { let c = soft.get(m); if (!c) { c = (m as MeshStandardNodeMaterial).clone() as MeshStandardNodeMaterial; const f: any = userData('fade', 'float'), old = (m as any).maskNode, mask = noise().lessThan(f); c.maskNode = old ? old.and(mask) : mask; c.name = m.name + '-fade'; soft.set(m, c) } return c }
/** How much of each block the detailed level has taken over, 0..1; read by the far mesh through its `cell` attribute. */
export class Blocks {
  v: number[]; private u: any; constructor(n: number) { this.v = new Array(Math.max(1, n)).fill(0); this.u = uniformArray(this.v, 'float') }
  far(m: Material) { let c = back.get(m); if (!c) { c = (m as MeshStandardNodeMaterial).clone() as MeshStandardNodeMaterial; const w: any = this.u.element((attribute<'float'>('cell', 'float') as any).add(0.5).toInt()), v: any = varying(w), old = (m as any).maskNode, mask = noise().greaterThanEqual(v); c.maskNode = old ? old.and(mask) : mask; c.positionNode = select(w.greaterThan(0.999), vec3(0, -2000, 0), positionLocal) as any; c.name = m.name + '-far'; back.set(m, c) } return c }
}
export const cellAttr = (g: Mesh['geometry'], a: Float32Array) => g.setAttribute('cell', new BufferAttribute(a, 1))
export type { Object3D }
