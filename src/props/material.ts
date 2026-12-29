// One material for all street furniture. Vertices are pulled from a library texture, so any mix of kinds is a single instanced draw.
import { BufferAttribute, BufferGeometry, ClampToEdgeWrapping, DataArrayTexture, DataTexture, DoubleSide, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, MeshStandardNodeMaterial, NearestFilter, NoColorSpace, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAIntegerFormat, FloatType, RGBAFormat, UnsignedByteType, UnsignedIntType, type Texture } from 'three/webgpu'
import { Fn, abs, attribute, cos, cross, dot, float, floor, fract, int, ivec2, mix, normalLocal, normalWorld, normalize, positionWorld, select, sin, smoothstep, step, texture, textureLoad, transformNormalToView, uintBitsToFloat, varyingProperty, vec2, vec3, vec4, vertexIndex } from 'three/tsl'
import type { Ctx } from '../core/types'
import { ART, BIG, SLOT, SMALL, type LibOut } from './kit'
import { dusk, lampLight } from './lightgrid'
const A: any = attribute, qrot = (q: any, v: any) => v.add(cross(q.xyz, cross(q.xyz, v).add(v.mul(q.w))).mul(2))
export interface PropGfx { solid: MeshStandardNodeMaterial; cut: MeshStandardNodeMaterial; lib: DataTexture; art: any; rects: DataTexture }
export function makeMaterials(ctx: Ctx, lib: LibOut, atlas: Texture, rects: Float32Array, gr: { data: Uint8Array; size: number; layers: number }): PropGfx {
  const gt = new DataArrayTexture(gr.data as any, gr.size, gr.size, gr.layers); gt.format = RGBAFormat; gt.type = UnsignedByteType; gt.wrapS = gt.wrapT = RepeatWrapping; gt.minFilter = LinearMipmapLinearFilter; gt.magFilter = LinearFilter; gt.generateMipmaps = true; gt.anisotropy = 4; gt.needsUpdate = true; gt.name = 'props grain'
  const lt = new DataTexture(lib.data as any, lib.width, lib.height, RGBAIntegerFormat, UnsignedIntType); lt.minFilter = lt.magFilter = NearestFilter; lt.generateMipmaps = false; lt.unpackAlignment = 1; lt.needsUpdate = true; lt.name = 'props library'
  const rt = new DataTexture(rects as any, rects.length / 4, 1, RGBAFormat, FloatType); rt.minFilter = rt.magFilter = NearestFilter; rt.wrapS = rt.wrapT = ClampToEdgeWrapping; rt.colorSpace = NoColorSpace; rt.needsUpdate = true
  const art = texture(atlas), grain = texture(gt as any), e = ctx.env.u
  const make = (cut: boolean) => {
    const m = new MeshStandardNodeMaterial(); m.name = cut ? 'props-cut' : 'props'
    const vCol: any = varyingProperty('vec4', 'pCol'), vLook: any = varyingProperty('vec4', 'pLook'), vUv: any = varyingProperty('vec3', 'pUv')
    m.positionNode = Fn(() => {
      const a = A('iA', 'vec4'), q = A('iQ', 'vec4'), c = A('iC', 'vec4')
      const tx = int(a.w).mul(SMALL * 4).add(int(vertexIndex)).mul(2).toVar(), W = lib.width
      const t0: any = (textureLoad(lt, ivec2(tx.mod(W), tx.div(W))) as any).toVar(), t1: any = (textureLoad(lt, ivec2(tx.mod(W).add(1), tx.div(W))) as any).toVar()
      const by = (v: any, s: number): any => (float as any)(v.shiftRight(s).bitAnd(255)), sg = (v: any) => select(v.greaterThan(127.5), v.sub(256), v).div(127)
      const p: any = (uintBitsToFloat as any)(t0.xyz), uv: any = (vec2 as any)((uintBitsToFloat as any)(t0.w), (uintBitsToFloat as any)(t1.x)).toVar()
      const n = vec3(sg(by(t1.y, 0)), sg(by(t1.y, 8)), sg(by(t1.y, 16))), slot = by(t1.y, 24).toVar()
      const col = vec4(by(t1.z, 0), by(t1.z, 8), by(t1.z, 16), by(t1.z, 24)).div(255).toVar(), look = vec4(by(t1.w, 0), by(t1.w, 8).div(255), by(t1.w, 16).div(255), by(t1.w, 24).div(255)).toVar()
      const rgb = (v: any) => vec3(floor(v.div(65536)), floor(v.div(256)).mod(256), v.mod(256)).div(255)
      const is = (n: number) => step(abs(slot.sub(n)), 0.5)
      // Colours are kept as square roots, so a plain product is a product of square roots too.
      col.rgb.assign(col.rgb.mul(mix(vec3(1), rgb(c.z), is(SLOT.TINT).add(is(SLOT.CLOTH_TINT)))).mul(mix(vec3(1), rgb(c.w), is(SLOT.TINT_B))))
      const r: any = (textureLoad as any)(rt, ivec2(int(c.w.max(0)), int(0))), pic = is(SLOT.ART).add(is(SLOT.ART_CLOTH)); uv.assign(mix(mix(uv.mul(c.xy), uv, step(ART - 0.5, look.x)), r.xy.add(uv.mul(r.zw)), pic))
      const lamp = step(SLOT.BIT - 0.5, slot), seg = step(31.5, slot), bit = mix(slot.sub(SLOT.BIT), slot.sub(27), seg), on = floor(c.w.div((float(2) as any).pow(bit)).add(0.001)).mod(2)
      col.rgb.assign(mix(col.rgb, mix(vec3(1, 0.3, 0.2), vec3(0.3, 1, 0.62), floor(c.w.div(4).add(0.001)).mod(2)), seg))
      col.rgb.assign(col.rgb.mul(mix(float(1), mix(mix(float(0.3), float(0.12), seg), float(1), on), lamp)))
      const cloth = step(SLOT.CLOTH - 0.5, slot).mul(step(slot, SLOT.ART_CLOTH + 0.5)).mul(is(SLOT.ART).oneMinus()), w = look.w.mul(cloth); look.w.assign(mix(look.w, float(1), cloth))
      const local = qrot(q, p.mul(vec3(c.x, c.y, c.y))), at = local.add(a.xyz).toVar()
      const ph = dot(a.xz, vec2(0.37, 0.71)).add(dot(p, vec3(1.9, 1.3, 2.3))), gust = sin(e.time.mul(1.7).add(ph)).mul(0.5).add(sin(e.time.mul(4.3).add(ph.mul(2.1))).mul(0.22)).add(0.45)
      const wd: any = e.wind; at.addAssign(vec3(wd.x, 0, wd.y).mul(gust).mul(w).mul(0.11)); at.y.addAssign(sin(e.time.mul(3.1).add(ph)).mul(w).mul(0.02))
      const nw = qrot(q, n); normalLocal.assign(nw)
      // Lamps, boards and bulbs come on one after the other at dusk; the same sum as moment() in lightgrid.ts.
      const due = floor(a.x).mul(0.7548777).add(floor(a.z).mul(0.5698403)), lit = step(due.sub(floor(due)).add(0.001), dusk as any).mul((e.night as any).mul(0.45).add(0.55)).mul(step(-0.5, c.w))
      vCol.assign(vec4(col.rgb, (mix as any)(col.a.mul(lit).mul(5), on.mul(3.2), lamp))); vLook.assign(look); vUv.assign(vec3(uv, mix(p.y.mul(c.y), float(9), cloth)))
      return at
    })()
    const layer = floor(vLook.x.add(0.5)), pic = step(ART - 0.5, layer), on = step(0.5, layer).mul(pic.oneMinus())
    const t: any = (grain.sample(vUv.xy) as any).depth(mix(layer, float(0), pic).toInt()).toVar(), pc: any = art.sample(vUv.xy).toVar()
    // Red-brown road dust gathers on the lowest half metre of everything that stands outside.
    const dust = smoothstep(0.55, 0, vUv.z).mul(0.34).mul(float(1).sub((e.wet as any).mul(0.5)))
    const base = vCol.rgb.mul(vCol.rgb).toVar(), front = mix(base.mul(mix(vec3(t.b.mul(2)), pc.rgb.div(cut ? pc.a.max(0.05) : 1), pic)), vec3(0.30, 0.2, 0.125), dust), albedo = mix(front, (pc.rgb as any).mul(0.16).add(vec3(0.6, 0.6, 0.575)), pic.mul(step(vCol.r, 0.02)).mul(step(0.98, vCol.g))).toVar() // the back of a printed sheet, see flex() in kinds/street.ts
    m.colorNode = vec4(albedo, cut ? mix(float(1), pc.a, pic) : float(1))
    const wetUp = (e.wet as any).mul(smoothstep(0.6, 0.95, normalWorld.y))
    m.roughnessNode = mix(mix(vLook.y, vLook.y.mul(t.a.mul(2)).clamp(0.05, 1), on), float(0.12), wetUp.mul(0.8)).max(dust.mul(1.6)); m.metalnessNode = vLook.z.mul(float(1).sub(dust.mul(1.5)))
    m.normalNode = Fn(() => { const N: any = normalWorld, up = select(abs(N.y).greaterThan(0.9), vec3(0, 0, 1), vec3(0, 1, 0)), T = normalize(cross(up, N)), B = cross(N, T), k = (t.xy as any).mul(2).sub(1).mul(on).mul(vLook.w), w = normalize(N.add(T.mul(k.x)).add(B.mul(k.y))); return transformNormalToView(w) })()
    // Bulbs are far brighter than white; a lit board is not: its white stays a little under daylight white, so that it can be read. Street light fades above the lamp heads.
    m.emissiveNode = albedo.mul(vCol.a).mul(mix(float(1), float(0.2), pic)).add(albedo.mul(lampLight(positionWorld, normalWorld, e.night)).mul(smoothstep(14, 6, vUv.z)))
    if (cut) { m.alphaTest = 0.35; m.side = DoubleSide }
    return m
  }
  return { solid: make(false), cut: make(true), lib: lt, art, rects: rt }
}
export const STRIDE = 12
/** One upload buffer for several draws: each draw reads its own columns of the same rows, so the whole set is a single write to the GPU. */
export class Shared {
  readonly arr: Float32Array; readonly buf: InstancedInterleavedBuffer; readonly stride: number; readonly max: number; readonly list: Batch[] = []; /** a buffer for each draw instead: a column is an offset, and every offset is a pipeline of its own */ readonly own: boolean
  constructor(cols: number, max: number, own = false) { this.own = own; this.stride = own ? STRIDE : cols * STRIDE; this.max = max; this.arr = new Float32Array(own ? 0 : max * this.stride); this.buf = new InstancedInterleavedBuffer(this.arr, this.stride, 1); this.buf.setUsage(DynamicDrawUsage) }
  clear() { for (const b of this.list) b.n = 0 }
  flush() {
    if (this.own) { for (const b of this.list) { b.ready(); if (b.n) { b.buf.clearUpdateRanges(); b.buf.addUpdateRange(0, b.n * STRIDE); b.buf.needsUpdate = true } } return }
    let n = 0; for (const b of this.list) { b.ready(); n = Math.max(n, b.n) } if (n) { this.buf.clearUpdateRanges(); this.buf.addUpdateRange(0, n * this.stride); this.buf.needsUpdate = true }
  }
}
/** An instanced draw whose instances are groups of quads, stored in one column of a shared buffer. Fill `arr` from `off` in steps of `stride`. */
export class Batch {
  readonly arr: Float32Array; readonly buf: InstancedInterleavedBuffer; readonly stride: number; readonly off: number; readonly max: number; readonly mesh: Mesh; private g = new InstancedBufferGeometry(); n = 0; over = 0
  constructor(mat: any, quads: number, sh: Shared, name: string) {
    this.stride = sh.stride; this.max = sh.max; this.off = sh.own ? 0 : sh.list.length * STRIDE; sh.list.push(this)
    if (sh.own) { this.arr = new Float32Array(sh.max * STRIDE); this.buf = new InstancedInterleavedBuffer(this.arr, STRIDE, 1); this.buf.setUsage(DynamicDrawUsage) } else { this.arr = sh.arr; this.buf = sh.buf }
    const b = this.buf, o = this.off
    const g = this.g, idx = new Uint16Array(quads * 6); for (let i = 0; i < quads; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6)
    g.setIndex(new BufferAttribute(idx, 1)); g.setAttribute('position', new BufferAttribute(new Float32Array(quads * 12), 3)); g.setAttribute('normal', new BufferAttribute(new Int8Array(quads * 16), 4, true))
    g.setAttribute('iA', new InterleavedBufferAttribute(b, 4, o)); g.setAttribute('iQ', new InterleavedBufferAttribute(b, 4, o + 4)); g.setAttribute('iC', new InterleavedBufferAttribute(b, 4, o + 8)); g.instanceCount = 0
    const m = this.mesh = new Mesh(g as unknown as BufferGeometry, mat); m.name = name; m.frustumCulled = false; m.matrixAutoUpdate = false; m.receiveShadow = true; m.visible = false
  }
  ready() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0 }
  get tris() { return this.n * (this.g.index!.count / 3) }
}
void BIG; void cos; void fract
