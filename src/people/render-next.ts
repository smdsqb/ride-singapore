// Draws the crowd. Bodies are instanced: one draw for each body shape and level of detail in view, skinned on the GPU with dual
// quaternions read from the animation texture, two clips blended per person. All people far off share one draw, and so do all shadows:
// there the triangles are cut into packets of the same size and the vertex shader fetches the mesh itself.
import { early } from '../core/early'
import { BufferAttribute, BufferGeometry, ClampToEdgeWrapping, DataTexture, DoubleSide, FloatType, HalfFloatType, InterleavedBuffer, InterleavedBufferAttribute, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicNodeMaterial, MeshStandardNodeMaterial, NearestFilter, NoColorSpace, RGBAFormat, RGIntegerFormat, RedIntegerFormat, SRGBColorSpace, Sphere, Texture, UnsignedByteType, UnsignedIntType, Vector3, Vector4 } from 'three/webgpu'
import { Fn, If, abs, attribute, cos, cross, dot, float, floor, fract, instanceIndex, int, ivec2, length, mix, positionLocal, positionViewDirection, screenCoordinate, select, sin, smoothstep, texture, textureLoad, transformNormalToView, faceDirection, uint, uniform, uv, varying, vec2, vec3, vec4, vertexIndex, abs as tabs, atan, fwidth, max as tmax, min as tmin, uniformArray } from 'three/tsl'
import { LAYER, type Ctx } from '../core/types'
import type { MeshInfo, PackData } from './pack'
import { GEAR_BOX } from './gear'
import { dull, fabricTile, FOLD, tilt } from './fabric'
import { HURT, wound } from './wounds'
import { columns, fold, TALL } from './fold'
import { WEAVES } from './looks'

export const ROWS = 384, COLS = 8, PKT = 64 // people rows, texels per person, triangles per packet
const IDS = 1024, PK = 4096
export interface Kind { mesh: MeshInfo; lod: number; draw: Mesh; base: { value: number }; n: number; list: Int16Array }
const N: any = null; void N
/** Everything on the GPU for one pack: textures, materials and the two ways of drawing. */
export class CrowdDraw {
  pack: PackData; /** per person: see fill() in index.ts */ data = new Float32Array(ROWS * COLS * 4); palette = new Uint8Array(ROWS * 16 * 4); ids = new Float32Array(IDS * 4); packets = new Float32Array(PK * 4)
  tData: DataTexture; tPal: DataTexture; tIds: DataTexture; tPk: DataTexture; tAnim: DataTexture; /** eight rows for limp bodies */ tDoll: DataTexture; readonly dolls = new Float32Array(64 * 8 * 4); dollDirty = false; tVert: DataTexture; tIdx: DataTexture; tColor: Texture
  kinds: Kind[] = []; far!: Mesh; cast!: Mesh; blobs!: Mesh; mat: MeshStandardNodeMaterial; matFar: MeshStandardNodeMaterial; /** with bruises and blood */ matHurt: MeshStandardNodeMaterial | null = null; nIds = 0; nPk = 0; palDirty = true; tris = 0; /** What differs between people, riders and animals is a number here, not another shader text: three keeps one GPU program for each text, and compiling one takes half a second. */ private u = { rows: uniform(1), /** texels across the table of poses */ wide: uniform(64), beast: uniform(0), four: uniform(0) }; private weaves = uniformArray(WEAVES.flatMap(w => [0, 4, 8].map(k => new Vector4(w[k], w[k + 1], w[k + 2], w[k + 3]))), 'vec4') as any; private lamp: ((p: any, n: any, night: any) => any) | null = null
  constructor(ctx: Ctx, pack: PackData, name: string, o: { /** four legs: other bones turn with the head */ beast?: boolean; tilt?: boolean; lamp?: ((p: any, n: any, night: any) => any) | null; /** use the big textures of another draw of the same pack */ share?: CrowdDraw; /** only the two shared draws, for riders */ pulled?: boolean; /** four bones a vertex in the shared draw too */ exact?: boolean; /** can be hurt */ wounds?: boolean } = {}) {
    this.pack = pack; this.u.rows.value = pack.rows; this.u.wide.value = 64 * columns(pack.rows); this.u.beast.value = o.beast ? 1 : 0; this.u.four.value = o.exact ? 1 : 0; this.lamp = o.lamp ?? null; const data = (a: any, w: number, h: number, f: any, t: any, filter: any = NearestFilter) => { const x = new DataTexture(a, w, h, f, t); x.minFilter = x.magFilter = filter; x.wrapS = x.wrapT = ClampToEdgeWrapping; x.generateMipmaps = false; x.colorSpace = NoColorSpace; x.needsUpdate = true; return x }
    this.tData = data(this.data, COLS, ROWS, RGBAFormat, FloatType); this.tPal = data(this.palette, 16, ROWS, RGBAFormat, UnsignedByteType); this.tIds = data(this.ids, 256, IDS / 256, RGBAFormat, FloatType); this.tPk = data(this.packets, 256, PK / 256, RGBAFormat, FloatType)
    const sh = o.share; if (sh) { this.tAnim = sh.tAnim; this.tDoll = sh.tDoll; this.tVert = sh.tVert; this.tIdx = sh.tIdx; this.tColor = sh.tColor } else {
    const poses = fold(pack.anim, pack.rows); this.tAnim = data(poses.data, poses.w, poses.h, RGBAFormat, HalfFloatType, LinearFilter); this.tDoll = data(this.dolls, 64, 8, RGBAFormat, FloatType)
    const nw = pack.verts.length / 6, vh = Math.ceil(nw * 3 / 1536), va = new Uint32Array(1536 * vh * 2); va.set(pack.verts); this.tVert = data(va, 1536, vh, RGIntegerFormat, UnsignedIntType)
    const ih = Math.ceil(pack.index.length / 2048), ia = new Uint32Array(2048 * ih); ia.set(pack.index); this.tIdx = data(ia, 2048, ih, RedIntegerFormat, UnsignedIntType) // three's WebGPU side knows no 16 bit one
    if (pack.color) { const t = this.tColor = new Texture(pack.color); t.flipY = false; t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true } else { const t = data(new Uint8Array([255, 255, 255, 255]), 1, 1, RGBAFormat, UnsignedByteType); this.tColor = t }
      early(ctx, this.tAnim, this.tVert, this.tIdx, this.tColor)
    }
    const nv = pack.verts.length / 6
    // --- one shared vertex and index buffer for the direct draws
    const ib = new InterleavedBuffer(pack.verts, 6), A = new InterleavedBufferAttribute(ib, 3, 0), B = new InterleavedBufferAttribute(ib, 3, 3), all = [...pack.meshes, ...pack.pieces], abs = new Uint32Array(pack.index.length); for (const m of all) for (const l of m.lods) for (let k = 0; k < l.ni; k++) abs[l.i0 + k] = pack.index[l.i0 + k] + l.v0
    const index = new BufferAttribute(abs, 1), zero = new BufferAttribute(new Float32Array(nv * 3), 3)
    this.mat = this.material(ctx, false); this.matFar = this.material(ctx, true); if (o.wounds && !(ctx.params.get('cut') ?? '').split(',').includes('wounds')) this.matHurt = this.material(ctx, false, true)
    if (!o.pulled) for (const m of all) m.lods.forEach((l, lod) => {
      const g = new BufferGeometry(); g.setAttribute('position', zero); g.setAttribute('va', A); g.setAttribute('vb', B); g.setIndex(index); g.setDrawRange(l.i0, l.ni); g.boundingSphere = new Sphere(new Vector3(), 1e9)
      const d = new Mesh(g, this.mat); d.name = `${name}-${m.id}-${lod}`; d.frustumCulled = false; d.matrixAutoUpdate = false; d.receiveShadow = true; d.visible = false; d.count = 0; d.userData.base = 0; ctx.scene.add(d); this.kinds.push({ mesh: m, lod, draw: d, base: { value: 0 }, n: 0, list: new Int16Array(ROWS) })
    })
    // never drawn: it is there so that the shader with wounds is made while the game loads and not at the first blow
    if (this.matHurt) { const k = this.kinds[0].draw, w = new Mesh(k.geometry, this.matHurt); w.name = `${name}-hurt`; w.frustumCulled = false; w.matrixAutoUpdate = false; w.receiveShadow = true; w.visible = false; w.count = 0; w.userData.base = 0; ctx.scene.add(w) }
    const pg = new BufferGeometry(); pg.setAttribute('position', new BufferAttribute(new Float32Array(PKT * 9), 3)); pg.boundingSphere = new Sphere(new Vector3(), 1e9)
    const pulled = (n: string) => { const d = new Mesh(pg, this.matFar); d.name = `${name}-${n}`; d.frustumCulled = false; d.matrixAutoUpdate = false; d.count = 0; d.visible = false; d.userData.base = 0; ctx.scene.add(d); return d }
    this.far = pulled('far'); this.far.receiveShadow = true; this.cast = pulled('shadow'); this.cast.castShadow = true; this.cast.layers.set(LAYER.SHADOW_NEAR)
    this.blobs = this.makeBlobs(ctx, name)
  }
  /** Position, normal and colours of one vertex of one person. */
  private skin(row: any, va: any, vb: any, exact: boolean) {
    const D = (k: number) => textureLoad(this.tData, ivec2(int(k), row)), d0: any = D(0).toVar(), d1: any = D(1).toVar(), d2: any = D(2).toVar(), d7: any = D(7).toVar(), bmin: any = D(5), bsize: any = D(6), rows: any = this.u.rows
    const u16 = (v: any, hi: boolean) => float(hi ? v.shiftRight(uint(16)) : v.bitAnd(uint(0xffff))).div(65535), u8 = (v: any, k: number) => float(v.shiftRight(uint(k * 8)).bitAnd(uint(255))), i8 = (v: any, k: number) => { const q = u8(v, k).toVar(); return q.sub(q.greaterThan(127.5).select(256, 0)).div(127) }
    const zoneRaw = u8(va.y, 2).toVar(), thing = zoneRaw.greaterThan(31.5)
    const p = vec3(u16(va.x, false), u16(va.x, true), u16(va.y, false)).mul(select(thing, vec3(...GEAR_BOX.size), bsize.xyz)).add(select(thing, vec3(...GEAR_BOX.min), bmin.xyz)).toVar(), rest = p.toVar(), n = vec3(i8(vb.x, 0), i8(vb.x, 1), i8(vb.x, 2)).toVar(), zone0 = zoneRaw.sub(select(thing, 32, 0)).toVar(), plumb = thing.and(zone0.mod(16).greaterThan(7.5)).toVar(), zoneIn = zone0.sub(select(plumb, 8, 0)).toVar(), plain = zoneIn.greaterThan(15.5), zone = zoneIn.sub(select(plain, 16, 0)).toVar(), ao = mix(select(zoneIn.lessThan(0.5), 0.45, 0.2), 1, u8(va.y, 3).div(255)), /* baked occlusion is 0 on the throat under a collar, which would be a black hole in the shade: light that bounces off skin and cloth is not in the bake */ tuv = vec2(u16(va.z, false), u16(va.z, true))
    const J = [0, 1, 2, 3].map(k => u8(vb.y, k).toVar()), W = [0, 1, 2, 3].map(k => u8(vb.z, k).div(255).toVar())
    // rows behind the last one of the pack are bodies that have gone limp (limp.ts): their bones come fresh every frame
    const clip = (r: any): any => { const col = floor(r.div(TALL)).toVar(), v = r.sub(col.mul(TALL)).add(0.5).div(TALL + 1).toVar(), a = vec4(0).toVar(), b = vec4(0).toVar(), blend = (get: (j: any, k: number) => any) => { const re = get(J[0], 0).toVar(); a.assign(re.mul(W[0])); b.assign(get(J[0], 1).mul(W[0]))
      for (let k = 1; k < 4; k++) If(exact || k < 2 ? W[k].greaterThan(0.004) : W[k].greaterThan(0.004).and((this.u.four as any).greaterThan(0.5)), () => { const q = get(J[k], 0).toVar(), s = W[k].mul(select(dot(q, re).lessThan(0), -1, 1)).toVar(); a.addAssign(q.mul(s)); b.addAssign(get(J[k], 1).mul(s)) }) }
      If(r.greaterThan(rows.sub(0.5)), () => { const y = int(r.sub(rows).add(0.5)).toVar(); blend((j, k) => textureLoad(this.tDoll, ivec2(int(j.mul(2).add(k + 0.5)), y))) }).Else(() => blend((j, k) => (texture(this.tAnim, vec2(col.mul(64).add(j.mul(2)).add(k + 0.5).div(this.u.wide), v)) as any).level(0)))
      const l = float(1).div(length(a)); return [a.mul(l).toVar(), b.mul(l).toVar()] }
    const [ar, ad] = clip(d1.x); const R = ar.toVar(), Q = ad.toVar()
    If(d1.z.lessThan(0.995), () => { const [br, bd] = clip(d1.y), s = select(dot(br, ar).lessThan(0), -1, 1), m = d1.z; R.assign(ar.mul(m).add(br.mul(s.mul(m.oneMinus())))); Q.assign(ad.mul(m).add(bd.mul(s.mul(m.oneMinus())))); const l = float(1).div(length(R)); R.mulAssign(l); Q.mulAssign(l) })
    const turn = (v: any): any => v.add(cross(R.xyz, cross(R.xyz, v).add(v.mul(R.w))).mul(2)), t = Q.xyz.mul(R.w).sub(R.xyz.mul(Q.w)).add(cross(R.xyz, Q.xyz)).mul(2)
    // a bag hangs straight down from the hand: only the point where it is held moves with the bone (gear.ts, plumb)
    const grip = vec3(J[1], J[2], J[3]).div(255).mul(vec3(...GEAR_BOX.size)).add(vec3(...GEAR_BOX.min)).toVar()
    p.assign(select(plumb, turn(grip).add(t).add(p.sub(grip)), turn(p).add(t))); n.assign(select(plumb, n, turn(n)))
    // the head (and half the neck) looks where the person looks
    const hw = J.reduce((s: any, j: any, k) => s.add(W[k].mul(j.equal(5).select(1, j.equal(4).select(0.45, j.greaterThan(5).and(j.lessThan(9)).and(plain.not()).and((this.u.beast as any).greaterThan(0.5)).select(1, 0))))), float(0)), ya = d2.x.mul(hw).toVar(), cy = cos(ya), sy = sin(ya), q = p.xz.sub(d2.zw)
    p.assign(vec3(q.x.mul(cy).sub(q.y.mul(sy)).add(d2.z), p.y, q.x.mul(sy).add(q.y.mul(cy)).add(d2.w))); n.assign(vec3(n.x.mul(cy).sub(n.z.mul(sy)), n.y, n.x.mul(sy).add(n.z.mul(cy))))
    p.mulAssign(d1.w)
    { // nose up by x, right wing down by y, about a point z metres above the ground
      const t4: any = D(4).toVar(), cp = cos(t4.x), sp = sin(t4.x), cr = cos(t4.y), sr = sin(t4.y), lean = (v: any): any => { const a = vec3(v.x.mul(cr).sub(v.y.mul(sr).negate()), v.y.mul(cr).sub(v.x.mul(sr)), v.z).toVar(); return vec3(a.x, a.y.mul(cp).sub(a.z.mul(sp)), a.y.mul(sp).add(a.z.mul(cp))) }
      const up = vec3(0, t4.z, 0); p.assign(lean(p.sub(up)).add(up)); n.assign(lean(n))
    }
    const ch = cos(d0.w), sh = sin(d0.w)
    const world = vec3(p.x.mul(ch).sub(p.z.mul(sh)), p.y, p.x.mul(sh).add(p.z.mul(ch))).add(d0.xyz), nw = vec3(n.x.mul(ch).sub(n.z.mul(sh)), n.y, n.x.mul(sh).add(n.z.mul(ch)))
    const pal = (k: number): any => textureLoad(this.tPal, ivec2(int(zone).mul(2).add(k), row)), main0: any = pal(0).toVar()
    // for woven patterns: the place in the rest pose and whether it is an arm; the rest is done for each pixel, so that sleeve and trunk meet in a clean seam
    const arm = J[0].greaterThan(6.5).and(J[0].lessThan(11.5)).or(J[0].greaterThan(13.5).and(J[0].lessThan(18.5))), cloth = vec4(rest, select(arm, 1, 0)), sleeve = vec3(bmin.w, bsize.w, select(thing.or(plain), 0, float(255).sub(main0.w.mul(255))))
    return { cloth, sleeve, ink: (textureLoad(this.tPal, ivec2(int(9), row)) as any).xyz, world, nw, tuv, ao, zone: zoneIn, fade: d2.y, seed: d7.y, wound: vec4(rest.x, rest.y.sub(d7.z), rest.z.sub(d7.w), select(thing, 0, d7.x)), main: main0.xyz.mul(select(thing, vec3(u8(va.z, 0), u8(va.z, 1), u8(va.z, 2)).div(255), vec3(1))), second: pal(1).xyz }
  }
  /** Woven patterns: cover() of looks.ts. Stripes are averaged over the pixel, so that nothing shimmers far away. */
  private cover(p: any, sl: any): any {
    const pick = select as any, sa = tabs(p.x).sub(sl.x), sb = p.y.sub(sl.y), arm = p.w.greaterThan(0.5), side = sa.mul(0.949).add(sb.mul(0.316)), along = sa.mul(0.316).sub(sb.mul(0.949)), front = p.z.negate().sub(0.02), t0 = along.sub(0.24), low = t0.mul(0.697).add(front.mul(0.716)), fore = t0.add(low).greaterThan(0)
    const cl = (vec2 as any)(tabs(atan(pick(arm, side, p.x), pick(arm, pick(fore, front.mul(0.697).sub(t0.mul(0.716)), front), p.z.negate()))).mul(pick(arm, 0.052, 0.155)), pick(arm, pick(fore, low.add(0.24), along).add(3.06), p.y)).toVar()
    const W = this.weaves, k = int((floor(sl.z.add(0.5)) as any).clamp(0, WEAVES.length - 1)).mul(3), a: any = W.element(k), b: any = W.element(k.add(1)), c: any = W.element(k.add(2)), f = vec2(fwidth(cl.x), fwidth(cl.y))
    const on = (x: any, p: any, w: any, d: any) => { const e = tmax(d.div(p), 1e-4), t = x.div(p), r = w.div(p), I = (q: any) => floor(q).mul(r).add(tmin(fract(q), r)); return I(t.add(e.mul(0.5))).sub(I(t.sub(e.mul(0.5)))).div(e) }
    const s = on(cl.x.sub(a.w), a.x, a.y, f.x), t = on(cl.y.sub(b.w), b.x, b.y, f.y), fine = on(cl.x, c.x, c.y, f.x).add(on(cl.y, c.x, c.y, f.y)).mul(c.z)
    return pick(sl.z.greaterThan(0.5), s.mul(a.z).add(t.mul(b.z)).add(s.mul(t).mul(c.w)).add(fine).clamp(0, 1), 0)
  }
  private material(ctx: Ctx, far: boolean, hurt = false) {
    const m = new MeshStandardNodeMaterial(); m.name = far ? 'people-far' : 'people'; const pos = varying(vec3(0), 'v_pos' + (far ? 'F' : '')), nor = varying(vec3(0, 1, 0), 'v_nor' + (far ? 'F' : '')), c0 = varying(vec4(0), 'v_c0' + (far ? 'F' : '')), c1 = varying(vec4(0), 'v_c1' + (far ? 'F' : '')), tu = varying(vec4(0), 'v_tu' + (far ? 'F' : '')), sd = tu.w, wo = varying(vec4(0), 'v_wo' + (far ? 'F' : '')), cl = varying(vec4(0), 'v_cl' + (far ? 'F' : '')), sl = varying(vec3(0), 'v_sl' + (far ? 'F' : '')), ink = varying(vec3(0), 'v_ink' + (far ? 'F' : ''))
    const base = uniform(0).onObjectUpdate(({ object }: any) => object.userData.base) as any, E = ctx.env.u
    m.positionNode = Fn(() => {
      let row: any, va: any, vb: any, dead: any = null
      if (!far) { const i = int(base).add(int(instanceIndex)); row = int((textureLoad(this.tIds, ivec2(i.bitAnd(int(255)), i.shiftRight(int(8)))) as any).x); va = attribute('va', 'uvec3'); vb = attribute('vb', 'uvec3') }
      else { // packet: person, first index, triangles, first vertex
        const i = int(base).add(int(instanceIndex)), k: any = textureLoad(this.tPk, ivec2(i.bitAnd(int(255)), i.shiftRight(int(8)))).toVar(), q = int(vertexIndex); row = int(k.x); dead = q.greaterThanEqual(int(k.z).mul(3))
        const at = int(k.y).add(select(dead, int(0), q)).toVar(), v = int((textureLoad(this.tIdx, ivec2(at.bitAnd(int(2047)), at.shiftRight(int(11)))) as any).x).add(int(k.w)).mul(3).toVar(), rec = (o: number): any => { const c = v.add(o); return (textureLoad(this.tVert, ivec2(c.mod(int(1536)), c.div(int(1536)))) as any).xy }, a = rec(0).toVar(), b = rec(1).toVar(), c = rec(2).toVar(); va = { x: a.x, y: a.y, z: b.x }; vb = { x: b.y, y: c.x, z: c.y } }
      const s = this.skin(row, va, vb, !far); nor.assign(s.nw); c0.assign(vec4(s.main, s.ao)); c1.assign(vec4(s.second, s.zone)); tu.assign(vec4(s.tuv, s.fade, s.seed)); wo.assign(s.wound); cl.assign(s.cloth); sl.assign(s.sleeve); ink.assign(s.ink); pos.assign(s.world)
      return dead ? select(dead, vec3(0, -1e4, 0), s.world) : s.world
    })()
    const raw = floor(c1.w.add(0.5)), plain = raw.greaterThan(15.5), zone = raw.sub(select(plain, 16, 0)), tex: any = this.pack.color ? mix(texture(this.tColor, tu.xy), vec4(1), select(plain, float(1), float(0))) : vec4(1), hair = zone.equal(4).and(plain.not()), own = select(hair, c0.xyz.mul(c0.xyz), mix(c1.xyz.mul(c1.xyz), c0.xyz.mul(c0.xyz), tex.a)), plainly = tex.rgb.mul(mix(own, ink.mul(ink), this.cover(cl, sl).mul(tex.a)))
    const out: any = nor.normalize().mul(faceDirection); m.side = DoubleSide; m.metalnessNode = float(0); m.aoNode = c0.w as any
    // Matt cloth with creases and grain, hair with a broad dull sheen, skin that is not one even colour. Far away (and with ?cut=fabric) the plain surface.
    const real = !far && !(ctx.params.get('cut') ?? '').split(',').includes('fabric'), skin = zone.lessThan(0.5).and(plain.not()), shoe = zone.greaterThan(4.5).and(zone.lessThan(6.5)), cloth = skin.or(hair).or(shoe).or(plain).not(), wet = (E.wet as any).mul(0.5), alb: any = hurt ? wound(plainly, wo, sd, skin, cloth).toVar() : plainly
    const grey = dot(alb, vec3(0.2126, 0.7152, 0.0722)), tl: any = real ? (texture(fabricTile(), tu.xy.mul(FOLD)) as any).toVar() : null, view: any = transformNormalToView(out)
    const edge: any = real ? (float(1) as any).sub(abs(dot(view.normalize(), positionViewDirection as any) as any)).clamp(0, 1).toVar() : null
    // Fibres that stand off the cloth catch light at its outline; in the creases it is darker. Skin: a little redder and paler by turns.
    const lit: any = real ? select(cloth, alb.mul(tl.z.sub(0.5).mul(0.35).add(1)).mul(edge.mul(edge).mul(edge).mul(0.35).add(0.97)), select(skin, alb.mul(mix(vec3(0.95, 0.88, 0.86), vec3(1.08, 1.13, 1.15), tl.w)), select(hair, alb.mul(tl.z.sub(0.5).mul(1.2).add(1)), alb))) : alb
    m.colorNode = vec4(lit, 1); m.normalNode = real ? Fn(() => { const n = view.normalize().toVar(); return tilt(n, tu.xy, tl.xy.sub(0.5).mul(2).mul(select(cloth, float(0.36), select(hair, float(0.5), select(skin, float(0.12), float(0)))))) })() : view
    m.roughnessNode = mix(select(skin, real ? tl.w.mul(0.22).add(0.5) : float(0.58), select(hair, float(0.8), select(shoe, float(0.55), select(zone.lessThan(0.5), float(0.58), float(0.92))))), float(0.42), wet)
    dull(m, mix(select(cloth, float(0.018), select(hair, mix(0.022, 0.03, smoothstep(0.02, 0.3, grey)), select(skin, float(0.028), float(0.04)))), float(0.04), wet), mix(select(cloth.or(hair), float(0.3), float(0.8)), float(1), wet))
    if (this.lamp) m.emissiveNode = alb.mul(this.lamp(pos, out, E.night)).mul(c0.w)
    const drawn = tu.z.greaterThan(0.995).or(fract(float(52.9829189).mul(fract(dot(floor(screenCoordinate.xy), vec2(0.06711056, 0.00583715))))).lessThan(tu.z)); m.maskNode = (this.pack.color ? drawn.and(hair.not().or(tex.a.greaterThan(0.45))) : drawn) as any
    return m
  }
  /** A soft dark patch under everyone: grounds them in shade, at night and beyond the shadow maps. */
  private makeBlobs(ctx: Ctx, name: string) {
    const m = new MeshBasicNodeMaterial(); m.name = 'people-blob'; m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; m.fog = false
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 0, 1, 1, 1, 1, 0]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.boundingSphere = new Sphere(new Vector3(), 1e9)
    const base = uniform(0).onObjectUpdate(({ object }: any) => object.userData.base) as any, a = varying(float(0), 'v_blob')
    m.positionNode = Fn(() => { const i = int(base).add(int(instanceIndex)), row = int((textureLoad(this.tIds, ivec2(i.bitAnd(int(255)), i.shiftRight(int(8)))) as any).x), d0: any = textureLoad(this.tData, ivec2(int(0), row)), d1: any = textureLoad(this.tData, ivec2(int(1), row)), d2: any = textureLoad(this.tData, ivec2(int(2), row)), d3: any = textureLoad(this.tData, ivec2(int(3), row)); a.assign(d2.y.mul(d3.x)); const p: any = positionLocal.mul(d3.y), c = cos(d0.w), s = sin(d0.w), z = p.z.mul(d3.z); return vec3(p.x.mul(c).sub(z.mul(s)), 0.025, p.x.mul(s).add(z.mul(c))).add(d0.xyz) })()
    const r = length(uv().sub(0.5)).mul(2); m.colorNode = vec4(0, 0, 0, smoothstep(1, 0.1, r).mul(a).mul(0.64)); const d = new Mesh(g, m); d.name = name + '-blobs'; d.frustumCulled = false; d.matrixAutoUpdate = false; d.renderOrder = 2; d.count = 0; d.visible = false; d.userData.base = 0; ctx.scene.add(d); return d
  }
  begin() { this.nIds = 0; this.nPk = 0; this.tris = 0; for (const k of this.kinds) k.n = 0; this.farStart = 0 }
  private farStart = 0
  kind(mesh: number, lod: number) { return this.first[mesh] + lod }
  /** index of the first kind of each mesh */ first: number[] = []
  start() { let k = 0; this.first = [...this.pack.meshes, ...this.pack.pieces].map(m => { const f = k; k += m.lods.length; return f }) }
  add(kind: number, row: number) { const k = this.kinds[kind]; if (k.n < ROWS) k.list[k.n++] = row }
  /** Adds one person to the shared far (or shadow) draw. */
  packet(mesh: MeshInfo, lod: number, row: number) { const l = mesh.lods[Math.min(lod, mesh.lods.length - 1)], P = this.packets; for (let t = 0; t < l.ni / 3 && this.nPk < PK; t += PKT) { const o = this.nPk++ * 4; P[o] = row; P[o + 1] = l.i0 + t * 3; P[o + 2] = Math.min(PKT, l.ni / 3 - t); P[o + 3] = l.v0 } }
  /** Call after all far packets and before the shadow packets. */
  endFar() { this.farStart = this.nPk; const f = this.far; f.count = this.nPk; f.visible = this.nPk > 0; f.userData.base = 0; this.tris += this.nPk * PKT }
  /** The wounds cost 4 to 5 ms a frame when every person's shader holds them (Apple M4, start of the ride, 25 December), hurt or not. So only a body shape in which somebody is hurt gets that shader. */
  private anyHurt(k: Kind) { if (!this.pack.meshes.includes(k.mesh)) return false /* a bag or a helmet */; for (let i = 0; i < k.n; i++) if (this.data[k.list[i] * COLS * 4 + 28] > HURT) return true; return false }
  end(blob: Int16Array, nBlob: number) {
    let o = 0; for (const k of this.kinds) { const d = k.draw; d.visible = k.n > 0; d.count = k.n; if (!k.n) continue; if (this.matHurt) d.material = this.anyHurt(k) ? this.matHurt : this.mat; d.userData.base = o; for (let i = 0; i < k.n && o < IDS; i++) this.ids[o++ * 4] = k.list[i]; this.tris += k.n * k.mesh.lods[k.lod].ni / 3 }
    const b = this.blobs; b.userData.base = o; let n = 0; for (; n < nBlob && o < IDS; n++) this.ids[o++ * 4] = blob[n]; b.count = n; b.visible = n > 0
    const c = this.cast; c.count = this.nPk - this.farStart; c.visible = c.count > 0; c.userData.base = this.farStart
    this.tData.needsUpdate = true; this.tIds.needsUpdate = true; if (this.nPk) this.tPk.needsUpdate = true; if (this.dollDirty) { this.dollDirty = false; this.tDoll.needsUpdate = true } if (this.palDirty) { this.palDirty = false; this.tPal.needsUpdate = true }
  }
  get draws() { let n = 0; for (const k of this.kinds) if (k.n) n++; return n + (this.far.visible ? 1 : 0) + (this.blobs.visible ? 1 : 0) }
}
