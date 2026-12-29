// Ambient light and reflections: the sky (with its clouds) drawn into a small cube and blurred for every roughness.
// Three.js does all of that in one go (about 40 passes); here it is one slice a frame, in place. In place matters: swapping to
// another texture is not noticed by meshes whose material has no nodes of its own (three.js skips their refresh).
import { BackSide, CubeCamera, Mesh, MeshBasicNodeMaterial, PMREMGenerator, Scene, SphereGeometry, type WebGPURenderer } from 'three/webgpu'
import { normalize, pmremTexture, positionWorld, renderGroup, smoothstep, uniform } from 'three/tsl'
import type { Env } from '../core/env'
import type { Air } from './dome'
import type { Clouds } from './clouds'
type Step = { face: number[]; lod: number } // lod -1 draws the sky itself
export class Ambient {
  node: any; gain = uniform(1).setGroup(renderGroup); /** share of the night light missing high above the street: in two open photos cream towers are 5 to 9 times darker on top than at the foot */ tall = uniform(0).setGroup(renderGroup); /** height of the street under the viewer */ foot = uniform(0).setGroup(renderGroup); done = 0; private gen: any; private cam: CubeCamera; private scene = new Scene(); private map: any; private src: any; private at = -1; private steps: Step[] = []; private box: Mesh; private want: Step | null = null; private r: WebGPURenderer
  constructor(r: WebGPURenderer, env: Env, air: Air, clouds: Clouds | null) {
    this.r = r; const m = new MeshBasicNodeMaterial(); m.side = BackSide; m.fog = false; m.depthWrite = m.depthTest = false; m.colorNode = air.world(normalize(positionWorld as any), clouds); m.name = 'sky light'
    const s = new Mesh(new SphereGeometry(5, 24, 16), m); s.frustumCulled = false; this.scene.add(s)
    const g = this.gen = new PMREMGenerator(r as any) as any; g._setSize(256); this.map = g._allocateTarget(); this.src = g._getSourceTarget(false)
    const c = this.cam = new CubeCamera(0.1, 20, this.src); (c as any).coordinateSystem = r.coordinateSystem; (c as any).updateCoordinateSystem(); c.updateMatrixWorld(true)
    this.box = g._cubeMapGenerator._boxMesh
    // The generator sets the uniforms of each blur just before drawing it, so let it run through all and draw only the wanted slice.
    g._cubeMapGenerator.render = (t: any, lod: number, mat: any) => { const w = this.want; if (w && w.lod === lod) { this.box.material = mat; this.faces(t, w.face, lod, this.box) } }
    const all = [0, 1, 2, 3, 4, 5]; this.steps.push({ face: [0, 1, 2], lod: -1 }, { face: [3, 4, 5], lod: -1 }, { face: all, lod: 0 }); for (const f of all) this.steps.push({ face: [f], lod: 1 }); this.steps.push({ face: [0, 1, 2], lod: 2 }, { face: [3, 4, 5], lod: 2 }); for (let l = 3; l < this.map.texture.mipmaps.length; l++) this.steps.push({ face: [0, 1, 2], lod: l }, { face: [3, 4, 5], lod: l })
    this.node = (pmremTexture(this.map.texture) as any).mul(env.u.ambient).mul(this.gain).mul(smoothstep(8, 40, (positionWorld as any).y.sub(this.foot)).mul(this.tall).oneMinus())
  }
  private faces(t: any, list: number[], lod: number, what: any) {
    const r = this.r as any, was = r.getRenderTarget(), wf = r.getActiveCubeFace(), wm = r.getActiveMipmapLevel(), clear = r.autoClear; r.autoClear = true
    for (const f of list) { t.texture.mipmapsAutoUpdate = f === 5; r.setRenderTarget(t, f, lod); r.render(what, this.cam.children[f] as any) } t.texture.mipmapsAutoUpdate = true; r.setRenderTarget(was, wf, wm); r.autoClear = clear
  }
  private run(i: number) { const s = this.steps[i], t = this.map; if (s.lod < 0) this.faces(this.src, s.face, 0, this.scene); else { this.want = s; this.gen._applyPMREM(t); this.want = null } }
  get busy() { return this.at >= 0 }
  start() { if (this.at < 0) this.at = 0 }
  /** One slice, if a refresh is running. */
  step() { if (this.at < 0) return; this.run(this.at); if (++this.at >= this.steps.length) { this.at = -1; this.done++ } }
  /** The whole thing at once: at the start, or after a jump in time. */
  now() { for (let i = 0; i < this.steps.length; i++) this.run(i); this.at = -1; this.done++ }
}
