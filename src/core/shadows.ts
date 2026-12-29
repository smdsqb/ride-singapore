import { DepthTexture, DirectionalLight, FloatType, GreaterEqualCompare, LessEqualCompare, LinearFilter, Matrix4, NodeUpdateType, Object3D, RendererUtils, ShadowBaseNode, Vector3, type OrthographicCamera } from 'three/webgpu'
import { Break, Fn, If, Loop, abs, clamp, dot, float, floor, fract, int, max, min, mix, normalWorldGeometry, positionWorld, renderGroup, sign, smoothstep, sqrt, texture, uniformArray, vec2, vec3, vec4 } from 'three/tsl'
import type { Env } from './env'
import { LAYER } from './types.ts'
/** Softening asks the middle map first (default since 25 December 2026); `?soft=lean` the same with 4 instead of 9 reads of the near map, `?soft=0` the way before. */ const SOFT = (typeof location !== 'undefined' ? new URLSearchParams(location.search).get('soft') : null) ?? 'new', NEW = SOFT === 'new' || SOFT === 'lean', /** metres between caster and ground where a shadow starts to soften and where it is fully soft */ NEAR = 5, FAR = 16
class Lw extends Object3D { target = new Object3D(); castShadow = true; shadow: any }
export interface CascadeSpec { r: number; map: number; every: number; move: number; layer: number; ahead: number }
interface Cascade extends CascadeSpec { light: Lw; at: Vector3; /** centre of the map as drawn, on its texel grid */ mid: Vector3; dir: Vector3; age: number; ready: boolean; renders: number; due: boolean }
const m = new Matrix4(), inv = new Matrix4(), p = new Vector3(), v = new Vector3(), up = new Vector3(0, 1, 0), O = new Vector3(), side = new Vector3(), turned = new Vector3(), TILT = 0.5
/**
 * Square shadow maps round the rider, all in one depth texture with a layer each. A layer is redrawn only when needed: the near
 * one every frame, the middle one every few frames, the far one after a good way or when the sun has turned. Each keeps the
 * matrix it was drawn with, so a cached layer stays right while others change.
 *
 * Time passes while riding, so the light turns a little in every frame. Two things keep the edges calm. Centres snap to texels counted from the last centre, not from
 * the origin of the world: a kilometre away from it, 0.004 degrees move the grid by half a texel of the near map in every frame. And the grids of the larger maps are turned about
 * the light by TILT: with "up" as their vertical every corner of a house lies along a column of texels, and its whole shadow edge flips 11 cm at once when it gets to the next column.
 * Not the near map: its texels are 2.5 cm, and the soft edge below would lose the shadows of thin cables.
 */
export class CityShadow extends (ShadowBaseNode as any) {
  cs: Cascade[] = []; eye = new Vector3(); heading = 0; frame = 0; env: Env | null = null; /** skipped layers, for measuring */ skip = new Set<number>(); soft: boolean; private rt: any = null; private depth!: DepthTexture; private mats: Matrix4[] = []; private size: number; private state: any; private node: any = null; private look = 0; private casters = 0; private trees = 0
  constructor(light: DirectionalLight, spec: CascadeSpec[], soft = true) {
    super(light); (this as any).updateBeforeType = NodeUpdateType.FRAME; this.soft = soft
    const use = spec.filter(s => s.map); this.size = Math.max(...use.map(s => s.map))
    for (const s of use) { this.cs.push({ ...s, light: new Lw(), at: new Vector3(1e9, 0, 0), mid: new Vector3(), dir: new Vector3(), age: 999, ready: false, renders: 0, due: false }); this.mats.push(new Matrix4()) }
  }
  private make(builder: any) {
    const r = builder.renderer, n = this.cs.length, d = this.depth = new (DepthTexture as any)(this.size, this.size, FloatType, undefined, undefined, undefined, LinearFilter, LinearFilter, undefined, undefined, Math.max(2, n)) /* two layers at least: WebGL2 takes an array of one for a plain texture and its shaders fail */; d.compareFunction = r.reversedDepthBuffer ? GreaterEqualCompare : LessEqualCompare; d.name = 'sun shadows'
    this.rt = builder.createRenderTarget(this.size, this.size, { count: 0, depth: Math.max(2, n), useArrayDepthTexture: true }); this.rt.depthTexture = d
    this.cs.forEach((c, i) => {
      const s = new DirectionalLight().shadow, cam = s.camera as OrthographicCamera; s.mapSize.set(this.size, this.size); cam.left = cam.bottom = -c.r; cam.right = cam.top = c.r; cam.near = 1; cam.far = 1500; cam.layers.disableAll(); cam.layers.enable(c.layer)
      ;(cam as any).coordinateSystem = r.coordinateSystem; (cam as any)._reversedDepth = r.reversedDepthBuffer; cam.updateProjectionMatrix(); c.light.shadow = s; c.light.name = 'cascade ' + i
    })
  }
  setup(builder: any) {
    if (!this.rt) this.make(builder)
    if (this.node) return this.node
    const n = this.cs.length, size = this.size, M = (uniformArray(this.mats as any, 'mat4') as any).setGroup(renderGroup), texel = this.cs.map(c => 2 * c.r / size), gl = !(builder.renderer.backend as any).isWebGPUBackend || !builder.renderer.reversedDepthBuffer
    const cmp = (q: any, layer: any, z: any): any => (texture(this.depth, q) as any).depth(layer).compare(z)
    // Tent filters built from hardware 2x2 reads (Ignacio Castaño): smooth steps, no noise, no banding. 3x3 texels in 4 reads, 5x5 in 9.
    const tent = (q: any, wide: boolean, layer: any, z: any): any => {
      const st = q.mul(size).toVar(), b = floor(st.add(0.5)).toVar(), s = st.add(0.5).sub(b).toVar(); b.assign(b.sub(0.5).div(size)); const at = (x: any, y: any) => cmp(b.add(vec2(x, y).div(size)), layer, z)
      if (!wide) { const a0 = (float(3) as any).sub(s.mul(2)).toVar(), a1 = s.mul(2).add(1).toVar(), o0 = (float(2) as any).sub(s).div(a0).sub(1).toVar(), o1 = s.div(a1).add(1).toVar(); return at(o0.x, o0.y).mul(a0.x.mul(a0.y)).add(at(o1.x, o0.y).mul(a1.x.mul(a0.y))).add(at(o0.x, o1.y).mul(a0.x.mul(a1.y))).add(at(o1.x, o1.y).mul(a1.x.mul(a1.y))).div(16) }
      const w: any[] = [(float(4) as any).sub(s.mul(3)).toVar(), float(7), s.mul(3).add(1).toVar()], o: any[] = [(float(3) as any).sub(s.mul(2)).div(w[0]).sub(2).toVar(), s.add(3).div(7).toVar(), s.div(w[2]).add(2).toVar()]; let sum: any = float(0)
      const X = (a: any) => a.x ?? a, Y = (a: any) => a.y ?? a, wx = [X(w[0]), float(7), X(w[2])], wy = [Y(w[0]), float(7), Y(w[2])]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) sum = sum.add(at((o[i] as any).x, (o[j] as any).y).mul(wx[i].mul(wy[j]))); return sum.div(144)
    }
    return this.node = Fn(() => {
      ;(this as any).setupShadowPosition(builder); const L = this.env!.u.lightDir as any, pos = positionWorld as any, N = normalWorldGeometry as any, nl = dot(N, L).toVar(), slope = sqrt(clamp(float(1).sub(nl.mul(nl)), 0, 1)), p8 = (v: any) => { const a = v.mul(v).toVar(), b = a.mul(a).toVar(); return b.mul(b) }
      const graze = !NEW ? null : p8(slope.mul(slope)).mul(1.5).mul(clamp(float(1).sub(N.y), 0, 1)) /* light that only grazes a wall or a rail: the filter is wider than the usual step off the surface, and thin bodies would shade themselves in saw teeth */, step = slope.mul(0.6).add(0.15), push = N.mul(sign(nl)).mul(graze ? step.add(graze) : step).toVar()
      const T = (uniformArray(texel, 'float') as any).setGroup(renderGroup), out = float(1).toVar('sun'), layer = int(-1).toVar(), c = vec3(0).toVar(), edge = float(0).toVar()
      const into = (i: any) => { const q = M.element(i).mul(vec4(pos.add(push.mul(T.element(i))), 1)); return vec3(q.x, q.y.oneMinus(), clamp(q.z, 0, 1)) }
      Loop({ start: int(0), end: int(n), type: 'int', condition: '<' }, ({ i }: any) => { const q = into(i).toVar(), e = max(abs(q.x.sub(0.5)), abs(q.y.sub(0.5))).mul(2).toVar(); If(e.lessThan(0.985), () => { layer.assign(i); c.assign(q); edge.assign(e); Break() }) })
      If(layer.greaterThanEqual(0), () => {
        If(layer.equal(0), () => {
          if (!this.soft || gl || n < 2) out.assign(tent(c.xy, true, layer, c.z))
          else if (!NEW) {
            // Shadows soften with the distance to what casts them: crisp at the feet of a pole, half a metre wide from a tenth floor.
            // The gap is read straight from the depth map; the wide version comes from the next, coarser layer.
            out.assign(tent(c.xy, true, layer, c.z))
            const dim = 1500 - 1, rd = (x: number, y: number) => (texture(this.depth) as any).load((c.xy.mul(size).add(vec2(x, y)) as any).toIVec2()).depth(int(0)).r, z = max(max(rd(-5, -3), rd(4, -5)), max(rd(5, 4), rd(-3, 5))), gap = z.sub(c.z).mul(dim), k = smoothstep(3, 26, gap).toVar()
            If(k.greaterThan(0.01), () => { const q = into(int(1)); out.assign(mix(out, tent(q.xy, true, int(1), q.z), k)) })
          } else {
            // Shadows soften with the distance to what casts them: crisp at the feet of a pole, half a metre wide from a tenth floor. The soft version comes from the next, coarser
            // map, and that one also tells which of the two counts: 16 of its texels in 4 reads, weighted as wide as the soft filter, give the share of the shade cast from further away
            // than NEAR to FAR metres. Asked first, so that deep in the shade of a tower only one filter runs.
            const q = into(int(1)).toVar(), st = q.xy.mul(size).sub(0.5).toVar(), i0 = floor(st).toVar(), f = st.sub(i0).toVar(), g1 = f.oneMinus().toVar(), all = float(0).toVar(), away = float(0).toVar()
            const raw = texture(this.depth) as any; raw.mergeable = false /* a binding of its own: raw depth and comparing reads need different samplers */; const block = (x: number, y: number, l: any, r: any, t: any, b: any) => { const g = raw.sample(i0.add(vec2(x, y)).div(size)).depth(int(1)).gather().sub(q.z).mul(1500 - 1).toVar(), w = vec4(l.mul(b), r.mul(b), r.mul(t), l.mul(t)).toVar() /* the order of textureGather: from below left against the clock */; all.addAssign(dot(clamp(g.mul(20), 0, 1) as any, w as any) as any); away.addAssign(dot(clamp(g.sub(NEAR).div(FAR - NEAR), 0, 1) as any, w as any) as any) }
            const one = float(1); block(0, 0, g1.x, one, g1.y, one); block(2, 0, one, f.x, g1.y, one); block(0, 2, g1.x, one, one, f.y); block(2, 2, one, f.x, one, f.y)
            const k = away.div(max(all, 0.001)).clamp(0, 1).toVar()
            If(k.lessThan(0.985), () => {
              out.assign(tent(c.xy, SOFT !== 'lean', layer, c.z))
              // Shade that only the near map knows (a leaf, the ragged edge of a far shadow), cast from further than NEAR: soft as well.
              If(all.lessThan(0.01).and(out.lessThan(0.999)), () => { const zn = c.z.add(NEAR / (1500 - 1)), at = (x: number, y: number) => cmp(c.xy.add(vec2(x, y).div(size)), layer, zn); k.assign(float(1).sub(min(at(0, 1.9), min(at(-1.7, -1), at(1.7, -1))))) })
            })
            If(k.greaterThan(0.01), () => { out.assign(mix(out, tent(q.xy, true, int(1), q.z), k)) })
          }
        }).Else(() => { out.assign(tent(c.xy, false, layer, c.z)) })
        const f = smoothstep(0.88, 0.985, edge).toVar()
        If(f.greaterThan(0), () => { const next = float(1).toVar(); If(layer.lessThan(n - 1), () => { const q = into(layer.add(1)); next.assign(tent(q.xy, false, layer.add(1), q.z)) }); out.assign(mix(out, next, f)) })
      })
      if (this.env?.clouds) out.mulAssign(this.env.clouds.shadow(pos)); return vec3(out)
    })()
  }
  updateBefore(frame: any) {
    if (frame.renderer._precompilationState !== null || !this.rt || this.frame === frame.frameId) return
    this.frame = frame.frameId; const L = (this as any).light as DirectionalLight, dir = p.copy(L.position).sub(L.target.position).normalize(), fx = Math.sin(this.heading), fz = -Math.cos(this.heading); side.crossVectors(dir, up).normalize()
    let budget = 1 // at most one of the larger maps a frame
    // What comes in after the far map was drawn (tiles, landmarks, the list of trees after a jump) would throw no shadow until the rider has gone `move` metres. So look
    // every 30 frames whether its casters are others than before; the trees change a little every 8 m of riding, and only an eighth more or fewer counts.
    if (++this.look >= 30) {
      this.look = 0; let ids = 0, trees = 0; for (const o of frame.scene.children) { const q = o.isGroup ? o.children[0] : o; if (!o.visible || !q?.layers.isEnabled(LAYER.SHADOW_FAR)) continue; ids += o.id; const n = q.geometry?.instanceCount; if (n > 0 && n < 1e9) trees += n }
      if (ids !== this.casters || Math.abs(trees - this.trees) > this.trees / 8) { this.casters = ids; this.trees = trees; for (const c of this.cs) if (c.layer === LAYER.SHADOW_FAR) c.due = true }
    }
    for (let i = 0; i < this.cs.length; i++) {
      const c = this.cs[i]; c.age++; if (this.skip.has(i) && c.ready) continue; const cx = this.eye.x + fx * c.ahead, cz = this.eye.z + fz * c.ahead, moved = Math.hypot(cx - c.at.x, cz - c.at.z), swung = c.dir.distanceToSquared(dir) > 9e-6, jump = !c.ready || moved > c.r * 0.8
      if (!jump && !(c.age >= c.every && (i < 2 || moved > c.move || swung || c.due))) continue; if (i > 0 && !jump && budget-- <= 0) continue
      const tilt = i ? TILT : 0; turned.copy(up).multiplyScalar(Math.cos(tilt)).addScaledVector(side, Math.sin(tilt) * Math.hypot(dir.x, dir.z)); m.lookAt(dir, O, turned); inv.copy(m).invert()
      c.age = 0; c.due = false; c.ready = true; c.renders++; c.at.set(cx, this.eye.y, cz); c.dir.copy(dir); const t = 2 * c.r / this.size; v.copy(c.at).sub(c.mid).applyMatrix4(inv); v.x = Math.round(v.x / t) * t; v.y = Math.round(v.y / t) * t; v.applyMatrix4(m).add(c.mid); c.mid.copy(v)
      const l = c.light; l.target.position.copy(v); l.position.copy(v).addScaledVector(dir, 800); l.updateMatrixWorld(true); l.target.updateMatrixWorld(true); this.draw(frame, i)
    }
  }
  private draw(frame: any, i: number) {
    const { renderer: r, scene } = frame, c = this.cs[i], s = c.light.shadow, fn = r.getRenderObjectFunction(), U = RendererUtils as any; this.state = U.resetRendererAndSceneState(r, scene, this.state)
    scene.overrideMaterial = (this as any).getShadowMaterial(); r.setRenderObjectFunction((this as any).getShadowRenderObjectFunction(r, s)); r.setClearColor(0, 0); r.setRenderTarget(this.rt, i); const auto = scene.matrixWorldAutoUpdate, name = scene.name; scene.matrixWorldAutoUpdate = false; scene.name = c.light.name
    s.camera.up.copy(turned); s.updateMatrices(c.light); this.mats[i].copy(s.matrix); r.render(scene, s.camera); scene.name = name; scene.matrixWorldAutoUpdate = auto; r.setRenderObjectFunction(fn); U.restoreRendererAndSceneState(r, scene, this.state)
  }
  /** How often each map was drawn, for proof that the cache works. */
  counts() { return this.cs.map(c => c.renders) }
}
void fract
export const shadowSpec = (maps: [number, number, number]): CascadeSpec[] => [
  { r: 26, map: maps[0], every: 1, move: 0, layer: LAYER.SHADOW_NEAR, ahead: 18 },
  { r: 110, map: maps[1], every: 3, move: 0, layer: LAYER.SHADOW_NEAR, ahead: 70 },
  { r: 560, map: maps[2], every: 20, move: 45, layer: LAYER.SHADOW_FAR, ahead: 260 },
]
