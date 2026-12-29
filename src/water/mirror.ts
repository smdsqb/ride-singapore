// What stands round the lake, drawn once more upside down into a small picture, only while water is really on screen.
import { Color, DepthTexture, DirectionalLight, FloatType, HalfFloatType, Matrix4, type Object3D, PerspectiveCamera, Plane, RenderTarget, Vector2, Vector3, Vector4 } from 'three/webgpu'
import type { Ctx } from '../core/types'
const NOT = /^(sky$|ground ring|ground far|deck detail|rain|lake|road spray)|shadow|warm|people|crowd|traffic|animal|rider|bike|plant|tree|grass|crane|lights|pictures|props|wire|bird/i
const LAYER_MIRROR = 5, TWO = new Vector2(), n = new Vector3(), up = new Vector3(), f = new Vector3(), p = new Vector3(), C = new Vector4(), Q = new Vector4(), plane = new Plane(), was = new Color(), inv = new Matrix4()
export class Mirror {
  rt: RenderTarget; cam = new PerspectiveCamera(); draws = 0; chosen = 0; woods = true; /** drawn just as the scene pass draws: same samples, formats and lights. Then three.js finds every shader and pipeline ready made and compiles none for the mirror; on its own it needed 22, nine seconds of the first start */ private shared: boolean; /** the same sun without shadows, seen only here: nobody can tell in a smeared picture, and every pixel gets cheaper */ private sun = new DirectionalLight(); private share: number; private least: number; private picked = -1e9; w = 0; h = 0
  /** share of the screen's width and height; smallest radius of a thing worth mirroring, metres */
  constructor(share: number, least: number, samples = 1, reversed = true, shared = false) { this.share = share; this.least = least; this.shared = shared; this.rt = new RenderTarget(16, 16, { type: HalfFloatType, samples: shared ? samples : 1, depthBuffer: true } as any); if (shared) { const d = this.rt.depthTexture = new DepthTexture(16, 16); if (reversed) d.type = FloatType; d.name = 'lake mirror depth' } this.rt.texture.name = 'lake mirror'; this.cam.layers.set(LAYER_MIRROR); this.sun.layers.set(LAYER_MIRROR); this.sun.castShadow = false }
  /** Big standing things: towers, bridge, skyline, of ground and decks only what borders the lake, and the far trees in their one draw: without them the wooded hills stood bare in the water. Nothing that moves, no near plants, no props, no stand-ins for shadows. */
  private pick(ctx: Ctx, shore: Float32Array | number[], all: boolean) {
    const kinds = new Set<unknown>()
    const by = (x: number, z: number, d: number) => { for (let k = 0; k < shore.length; k += 2) if (Math.hypot(shore[k] - x, shore[k + 1] - z) < d) return true; return false }
    this.chosen = 0; ctx.scene.traverse((o: Object3D) => {
      const m = o as any; if (m.isLight) { if (this.shared) o.layers.enable(LAYER_MIRROR); else if (o !== this.sun) { if (m.castShadow) o.layers.disable(LAYER_MIRROR); else o.layers.enable(LAYER_MIRROR) } return } if (!m.isMesh) return
      let on = false; const mat = Array.isArray(m.material) ? m.material[0] : m.material, g = m.geometry
      if (mat && !mat.transparent && !m.isSkinnedMesh && !NOT.test(m.name) && !/warm/.test(m.parent?.name ?? '')) {
        if (g && !g.boundingSphere && !m.isInstancedMesh && !g.isInstancedBufferGeometry) g.computeBoundingSphere(); const q = m.boundingSphere ?? g?.boundingSphere; on = !!q && q.radius > this.least && q.radius < 1e5
        if (on && !all && /^(ground -?\d|deck)/.test(m.name)) on = by(q.center.x, q.center.z, q.radius + 60)
      }
      if (m.name === 'plants-far') on = this.woods
      if (on) { o.layers.enable(LAYER_MIRROR); this.chosen++; if (all) kinds.add(mat) } else o.layers.disable(LAYER_MIRROR)
    })
    // The samples shown while loading stand in for everything that has their material, near the lake or not.
    if (all) ctx.scene.traverse((o: any) => { if (o.isMesh && !o.frustumCulled && kinds.has(Array.isArray(o.material) ? o.material[0] : o.material)) o.layers.enable(LAYER_MIRROR) })
  }
  /** `all`: behind the loading screen, one mesh of every kind that can ever be mirrored, so that no shader is left for the ride. */
  render(ctx: Ctx, y: number, shore: Float32Array | number[], all = false) {
    const r = ctx.renderer as any, c = ctx.camera, s = r.getDrawingBufferSize(TWO), w = Math.max(16, Math.round(s.x * this.share)), h = Math.max(16, Math.round(s.y * this.share)); if (w !== this.w || h !== this.h) { this.rt.setSize(w, h); this.w = w; this.h = h }
    if (all || ctx.time - this.picked > 2.5 || ctx.time < this.picked) { this.picked = all ? -1e9 : ctx.time; this.pick(ctx, shore, all) }
    const S = this.sun, E = ctx.env; if (!this.shared) { if (!S.parent) ctx.scene.add(S, S.target); S.color.copy(E.sunColor); S.intensity = E.sunPower; S.position.copy(E.lightDir).multiplyScalar(500); S.updateMatrixWorld() }
    // Eye, view and up turned over the water. A camera cannot be left-handed, so the picture comes out flipped left to right.
    const e = c.matrixWorld.elements, m = this.cam; p.set(e[12], 2 * y - e[13], e[14]); f.set(-e[8], e[9], -e[10]); up.set(e[4], -e[5], e[6]); m.position.copy(p); m.up.copy(up); m.lookAt(n.copy(p).add(f)); m.updateMatrixWorld(true); m.near = c.near; m.far = c.far; (m as any).coordinateSystem = c.coordinateSystem; (m as any)._reversedDepth = (c as any)._reversedDepth
    const P = m.projectionMatrix.copy(c.projectionMatrix), a = P.elements; a[8] *= -1
    // Near plane laid on the water, so that nothing below it shows. Reversed depth: w - z = 0 is near, z = 0 is far.
    plane.setComponents(0, 1, 0, -(y - 0.02)); plane.applyMatrix4(m.matrixWorldInverse); C.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
    if ((c as any).reversedDepth) { Q.set((Math.sign(C.x) + a[8]) / a[0], (Math.sign(C.y) + a[9]) / a[5], -1, 1 / c.far); const k = 1 / C.dot(Q); a[2] = -k * C.x; a[6] = -k * C.y; a[10] = -1 - k * C.z; a[14] = -k * C.w }
    else { const gl = (c as any).coordinateSystem === 2000; Q.set((Math.sign(C.x) + a[8]) / a[0], (Math.sign(C.y) + a[9]) / a[5], -1, (1 + a[10]) / a[14]); const k = (gl ? 2 : 1) / C.dot(Q); a[2] = C.x * k; a[6] = C.y * k; a[10] = C.z * k + (gl ? 1 : 0); a[14] = C.w * k }
    m.projectionMatrixInverse.copy(inv.copy(P).invert())
    const rt = r.getRenderTarget(), auto = r.autoClear, al = r.getClearAlpha(), d0 = r.info.render.drawCalls; r.getClearColor(was); r.setRenderTarget(this.rt); r.setClearColor(0x000000, 0); r.autoClear = true; try { r.render(ctx.scene, m) } finally { r.setRenderTarget(rt); r.setClearColor(was, al); r.autoClear = auto } this.draws = r.info.render.drawCalls - d0
  }
}
