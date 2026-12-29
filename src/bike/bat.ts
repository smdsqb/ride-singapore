// The baseball bat: turned ash, a wound grip, a knob. Built here, no file. Its own space: the middle of the right hand is the origin, the barrel
// points along +y. Lengths of a common 33 inch bat: 0.84 m, barrel 66 mm across, handle 25 mm (dimensions as in the rules: at most 2.61 in across).
import { Color, LatheGeometry, Matrix4, Mesh, MeshStandardNodeMaterial, Quaternion, Vector2, Vector3 } from 'three/webgpu'
import { Fn, float, fract, mix, positionLocal, sin, smoothstep, step, vec3 } from 'three/tsl'
import { LAYER } from '../core/types'
import { BAT } from './onfoot'
/** the knob is this far behind the right hand; the left hand holds between */ const BACK = .19
const PROFILE: [number, number][] = [[0, 0], [.018, 0], [.0245, .004], [.0255, .010], [.022, .017], [.0145, .026], [.0125, .045], [.0125, .20], [.0135, .30], [.0165, .40], [.0225, .50], [.0290, .60], [.0325, .68], [.0332, .75], [.0325, .80], [.0285, .826], [.018, .838], [0, BAT]]
const UP = new Vector3(0, 1, 0), D = new Vector3(), Q = new Quaternion(), P = new Vector3(), ONE = new Vector3(1, 1, 1), M = new Matrix4()
export function batMesh() {
  const g = new LatheGeometry(PROFILE.map(([r, y]) => new Vector2(r, y)), 18); g.translate(0, -BACK, 0)
  const m = new MeshStandardNodeMaterial(); m.name = 'bat'; const p: any = positionLocal, y = p.y.add(BACK), grip = float(1).sub(step(.29, y)).mul(step(.024, y))
  // growth rings drawn out along the wood; the grip is a tape wound round it, 22 mm a turn
  const grain = sin(p.x.mul(420).add(sin(y.mul(9)).mul(1.6)).add(p.z.mul(170))).mul(.5).add(.5), wind = fract(y.div(.022).add(p.x.add(p.z).mul(9)))
  m.colorNode = Fn(() => mix(mix(vec3(.50, .31, .145), vec3(.36, .20, .085), grain.mul(.55)), vec3(.022, .022, .025).mul(smoothstep(0, .16, wind).mul(.7).add(.3)), grip))(); m.roughnessNode = mix(float(.38), float(.88), grip); m.metalness = 0; m.color = new Color(1, 1, 1)
  const mesh = new Mesh(g, m), cast = new Mesh(g, m); mesh.name = 'bat'; cast.name = 'bat-shadow'; mesh.layers.set(LAYER.MAIN); cast.layers.set(LAYER.SHADOW_NEAR); cast.castShadow = true; mesh.receiveShadow = true; for (const o of [mesh, cast]) { o.matrixAutoUpdate = false; o.frustumCulled = false }
  return { mesh, cast,
    /** Puts it at a point of `frame`, the barrel along (dx, dy, dz). */
    put(frame: Matrix4, x: number, y: number, z: number, dx: number, dy: number, dz: number) { Q.setFromUnitVectors(UP, D.set(dx, dy, dz).normalize()); M.compose(P.set(x, y, z), Q, ONE); mesh.matrix.multiplyMatrices(frame, M); cast.matrix.copy(mesh.matrix); mesh.matrixWorldNeedsUpdate = cast.matrixWorldNeedsUpdate = true },
    show(on: boolean) { mesh.visible = cast.visible = on } }
}
