// Draws all traffic with two draws in the picture and one in the shadow maps. Triangles are cut into packets of the same size; the vertex
// shader fetches the mesh, the pose and the colours itself, so a hundred different vehicles cost the main thread as much as one.
import { BufferAttribute, BufferGeometry, CanvasTexture, ClampToEdgeWrapping, CustomBlending, DataTexture, DoubleSide, FloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicNodeMaterial, MeshStandardNodeMaterial, NearestFilter, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, RGBAFormat, RGBAIntegerFormat, RedIntegerFormat, Sphere, UnsignedByteType, UnsignedIntType, Vector2, Vector3 } from 'three/webgpu'
import { Fn, If, Loop, abs, atan, clamp, cameraPosition, cos, cross, dot, float, floor, fract, instanceIndex, int, ivec2, length, max, mix, normalize, positionWorld, pow, select, sin, smoothstep, texture, textureLoad, transformNormalToView, uint, uniform, varying, vec2, vec3, vec4, vertexIndex } from 'three/tsl'
import { LAYER, type Ctx } from '../core/types'
import { KIND, type Geo } from './glb'
import { DOOR, WHEELS, type Library, type Lod } from './library'
import { LIT } from './metro'
import { IW, VW, type Near } from './near'
import { PAL } from './pal'
import { BLOWS, HURT, STATE, TORN, type Harm } from './harm'
import { K } from './types'

/** A row is one body in this frame. Texels: 0 place and heading; 1 grade, lean, body pitch, body roll; 2 metres rolled, steer, shape, palette row x 2 + fade; 3 seat offset, size; 4 lights: tail, head, left, right (people: helmet, scarf, bag) */
export const COLS = 5, ROWS = 1024, PKT = 128, FXC = 4
const PK = 3072, FX = 1024
const tex = (a: any, w: number, h: number, f: any, t: any) => { const x = new DataTexture(a, w, h, f, t); x.minFilter = x.magFilter = NearestFilter; x.wrapS = x.wrapT = ClampToEdgeWrapping; x.generateMipmaps = false; x.colorSpace = NoColorSpace; x.needsUpdate = true; return x }
/** Zone of a number plate; its size at scale 1, metres. */
export const PLATE = 6, PLATES = { long: [0.46, 0.105], square: [0.2, 0.1] } as const
export const plateShapes = () => Object.entries(PLATES).flatMap(([id, [w, h]]) => [1, -1].map(s => { const n = 4, g: Geo = { pos: new Float32Array(n * 3), nrm: new Int8Array(n * 3), col: new Uint8Array(n * 4), look: new Uint8Array(n * 4), idx: Uint32Array.from([0, 1, 2, 0, 2, 3]) }; [[0, 1], [1, 1], [1, 0], [0, 0]].forEach(([u, v], i) => { g.pos.set([(u - 0.5) * w * s, (0.5 - v) * h, 0], i * 3); g.nrm.set([0, 0, 127 * s], i * 3); g.col.set([u * 255, v * 255, 0, 255], i * 4); g.look.set([0, PLATE, 120, 0], i * 4) }); return { id: `plate-${id}${s < 0 ? '-f' : ''}`, lods: [g, g, g] } }))
/** Quads that lie on the road or face the eye: contact shade, light pools, glows. */
export const FXK = { SHADE: 0, POOL: 1, GLOW: 2 } as const
export class TrafficDraw {
  lib: Library; row = new Float32Array(ROWS * COLS * 4); pal: Uint8Array; nRow = 0; packets = new Float32Array(PK * 4); fx = new Float32Array(FX * FXC * 4); /** the same in the order they are laid on the road */ private laid = new Float32Array(FX * FXC * 4); nPk = 0; nMain = 0; nFx = 0; tris = 0; palDirty = true; full = 0
  tRow: DataTexture; tPal: DataTexture; tPk: DataTexture; tFx: DataTexture; tVert: DataTexture; tIdx: DataTexture; tWheel: DataTexture; tGlyph: CanvasTexture; main: Mesh; cast: Mesh; quads: Mesh; /** windows of the nearest cars, seen through */ glass: Mesh; private panes: number[] = []; private nPane = 0; nGlass = 0; mat: MeshStandardNodeMaterial; /** who was hit where */ harm: Harm; tHarm: DataTexture; /** row of the damage table for the next body, 0 = whole */ hurt = 0
  constructor(ctx: Ctx, lib: Library, pals: number, lamp: ((p: any, n: any, night: any) => any) | null, harm: Harm) {
    this.harm = harm; this.tHarm = tex(harm.data, BLOWS * 2, HURT + STATE, RGBAFormat, FloatType); this.lib = lib; this.pal = new Uint8Array(pals * PAL * 4)
    this.tRow = tex(this.row, COLS, ROWS, RGBAFormat, FloatType); this.tPal = tex(this.pal, PAL, pals, RGBAFormat, UnsignedByteType); this.tPk = tex(this.packets, 256, PK / 256, RGBAFormat, FloatType); this.tFx = tex(this.laid, FXC * 64, FX / 64, RGBAFormat, FloatType); this.tWheel = tex(lib.wheel, WHEELS, lib.shapes.length, RGBAFormat, FloatType)
    this.rowV = Math.ceil(lib.nv / VW); this.rowI = Math.ceil(lib.index.length / IW); const vh = this.rowV + lib.roomV / VW, va = new Uint32Array(1024 * vh * 4); va.set(lib.verts); this.tVert = tex(va, 1024, vh, RGBAIntegerFormat, UnsignedIntType)
    const ih = this.rowI + lib.roomI / IW, ia = new Uint32Array(2048 * ih); ia.set(lib.index); this.tIdx = tex(ia, 2048, ih, RedIntegerFormat, UnsignedIntType) /* three's WebGPU side knows no 16 bit one */; this.tGlyph = glyphs()
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(PKT * 9), 3)); g.boundingSphere = new Sphere(new Vector3(), 1e9); this.mat = this.material(ctx, lamp)
    const put = (n: string, geo: BufferGeometry, m: any) => { const d = new Mesh(geo, m); d.name = 'traffic-' + n; d.frustumCulled = false; d.matrixAutoUpdate = false; d.count = 0; d.visible = false; d.userData.base = 0; ctx.scene.add(d); return d }
    this.main = put('all', g, this.mat); this.main.receiveShadow = true; this.cast = put('shadow', g, this.mat); this.cast.castShadow = true; this.cast.layers.set(LAYER.SHADOW_NEAR)
    this.glass = put('glass', g, this.material(ctx, lamp, true)); this.glass.renderOrder = 2
    const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(new Float32Array(18), 3)); q.boundingSphere = new Sphere(new Vector3(), 1e9); this.quads = put('light', q, this.quadMaterial(ctx)); this.quads.renderOrder = 3
  }
  private rowV: number; private rowI: number
  /** Puts the finest level of a shape behind the others, on the GPU only. False if there is no room. */
  addNear(renderer: any, sh: number, n: Near) {
    const s = this.lib.shapes[sh], hv = n.verts.length / 4 / VW, hi = n.index.length / IW, v0 = this.rowV * VW, i0 = this.rowI * IW; if (this.rowV + hv > this.tVert.image.height! || this.rowI + hi > this.tIdx.image.height!) return false
    const a = tex(n.verts, VW, hv, RGBAIntegerFormat, UnsignedIntType), b = tex(n.index, IW, hi, RedIntegerFormat, UnsignedIntType); renderer.copyTextureToTexture(a, this.tVert, null, new Vector2(0, this.rowV)); renderer.copyTextureToTexture(b, this.tIdx, null, new Vector2(0, this.rowI)); a.dispose(); b.dispose(); this.rowV += hv; this.rowI += hi
    if (n.driver) { const k = this.lib.byId.get(s.id + '-driver'); if (k !== undefined) { const d = { v0: v0 + n.driver.v0, i0: i0 + n.driver.i0, ni: n.driver.ni, g0: 0, ng: 0 }; this.lib.shapes[k].lods = [d, d, d]; s.driver = k } } s.close = { v0, i0, ni: n.ni, g0: i0 + n.ni, ng: n.ng }; return true
  }
  /** Moves a point and a normal from the vehicle's own space to the world. `body` = 1 for what sits on the springs. */
  private place(row: any, p: any, n: any, body: any) {
    const D = (k: number): any => textureLoad(this.tRow, ivec2(int(k), row)), d0 = D(0).toVar(), d1 = D(1).toVar(), d3 = D(3).toVar(); p.assign(p.mul(d3.w).add(d3.xyz))
    const turnX = (v: any, a: any) => { const c = cos(a), s = sin(a); return vec3(v.x, v.y.mul(c).sub(v.z.mul(s)), v.y.mul(s).add(v.z.mul(c))) }, turnZ = (v: any, a: any) => { const c = cos(a), s = sin(a); return vec3(v.x.mul(c).add(v.y.mul(s)), v.y.mul(c).sub(v.x.mul(s)), v.z) }, turnY = (v: any, a: any) => { const c = cos(a), s = sin(a); return vec3(v.x.mul(c).sub(v.z.mul(s)), v.y, v.x.mul(s).add(v.z.mul(c))) }
    const up = vec3(0, 0.35, 0), bp = d1.z.mul(body).toVar(), br = d1.w.mul(body).toVar(); p.assign(turnZ(turnX(p.sub(up), bp), br).add(up)); n.assign(turnZ(turnX(n, bp), br))
    p.assign(turnY(turnX(turnZ(p, d1.y), d1.x), d0.w).add(d0.xyz)); n.assign(turnY(turnX(turnZ(n, d1.y), d1.x), d0.w))
  }
  /** Pushes a point of the body in where it was hit. A number plate goes with the metal it is screwed to. */
  /** What is torn off, scraped, burnt (harm.ts): one texel a vehicle, behind the blows. */
  private state(row: any): any { return textureLoad(this.tHarm, ivec2(row.mod(int(BLOWS * 2)), row.div(int(BLOWS * 2)).add(int(HURT)))) }
  /** Mirrors and indicators of a two-wheeler that came off: what is left is the stump, all their corners in one place. guess: where a mirror's stem begins, read off the models */
  private stump(st: any, shape: any, p: any, kind: any) {
    const right = p.x.greaterThan(0), front = p.z.lessThan(0), bits = int(st.x), has = (r: number, l: number) => bits.bitAnd(select(right, int(r), int(l))).greaterThan(int(0)), classic = shape.equal(K.BIKE + 1), top = select(shape.equal(K.SCOOTER), 1.045, 1.075)
    If(kind.equal(KIND.TRIM).and(front).and(p.z.greaterThan(-0.7)).and(shape.equal(K.CYCLE).not()).and(select(classic, abs(p.x).greaterThan(0.37).and(p.y.greaterThan(0.9)), p.y.greaterThan(top).and(abs(p.x).greaterThan(0.12)))).and(has(TORN.MR, TORN.ML)), () => { If(classic, () => { p.x.assign(select(right, 0.37, -0.37)) }).Else(() => { p.assign(vec3(select(right, 0.2, -0.2), top, -0.37)) }) })
    If(kind.equal(KIND.IND).and(select(front, has(TORN.FR, TORN.FL), has(TORN.RR, TORN.RL))), () => { p.assign(vec3(select(right, 0.08, -0.08), p.y, p.z)) })
  }
  private dent(row: any, hr: any, p: any, kind: any, shape: any) {
    const st: any = this.state(int(hr)).toVar(), two = st.w.greaterThan(0.5); If(st.x.greaterThan(0.5), () => { this.stump(st, shape, p, kind) })
    // folds: thin sheet and tube do not go in as one smooth bowl
    const fold: any = vec3(sin(p.y.mul(31).add(p.z.mul(17))), sin(p.z.mul(29).add(p.x.mul(23))), sin(p.x.mul(27).add(p.y.mul(19)))).mul(select(two, 0.3, 0)).toVar()
    const d3: any = textureLoad(this.tRow, ivec2(int(3), row)).toVar(), at = p.mul(d3.w).add(d3.xyz).toVar(), glass = kind.equal(KIND.GLASS)
    Loop(BLOWS, ({ i }: any) => { const a: any = textureLoad(this.tHarm, ivec2(i.mul(int(2)), int(hr))).toVar(), b: any = textureLoad(this.tHarm, ivec2(i.mul(int(2)).add(int(1)), int(hr))).toVar(), d: any = at.sub(a.xyz).toVar(), way: any = b.xyz.div(max(length(b.xyz), 0.001)).toVar(), in_: any = dot(d, way).toVar(), lining = kind.equal(KIND.TRIM).and(in_.greaterThan(0.012)).and(two.not()) /* a two-wheeler has no lining, and most of it is trim */, q = length(d.sub(way.mul(in_))).div(max(a.w, 0.01).mul(select(lining, 1.5, 1))), k = float(1).sub(q.mul(q)).max(0), near = smoothstep(0.42, 0.24, in_).mul(smoothstep(-0.3, -0.12, in_)) /* what lies behind the sheet goes in with it, and a little further, or it would look out through the dent */; p.addAssign(b.xyz.add(fold.mul(length(b.xyz))).mul(k.mul(select(two, 1, k))).mul(near).mul(select(lining, 1.7, 1)).mul(select(a.w.greaterThan(0).and(glass.not().or(two).or(b.w.greaterThan(0.5))), 1, 0)).div(max(d3.w, 0.01))) })
  }
  /** What a hit does to the surface, pixel by pixel: x y z = how the normal tips (vehicle space), w = paint gone; second: x cracks, y hole, z lamp dead; third: what fire has made of it, w = all of it. */
  private wounds(hurt: any, loc: any, kind: any, nor: any): [any, any, any] {
    const glass = kind.greaterThan(KIND.GLASS - 0.5).and(kind.lessThan(KIND.GLASS + 0.5)), n1 = (p: any): any => fract((sin((dot as any)(floor(p), vec3(127.1, 311.7, 74.7))) as any).mul(43758.5453)), row = int(hurt.x.add(0.5)), A = (i: any): any => textureLoad(this.tHarm, ivec2(i.mul(int(2)), row)).toVar(), B = (i: any): any => textureLoad(this.tHarm, ivec2(i.mul(int(2)).add(int(1)), row)).toVar()
    const metal: any = Fn(() => {
      const out = vec4(0).toVar(); If(hurt.x.greaterThan(0.5).and(glass.not()), () => { Loop(BLOWS, ({ i }: any) => {
        const a = A(i), b = B(i); If(a.w.greaterThan(0).and(b.w.lessThan(0.5)), () => {
          const d: any = loc.sub(a.xyz).toVar(), q: any = length(d).div(a.w).toVar(), deep = length(b.xyz), way = b.xyz.div(max(deep, 0.001)).toVar(); If(q.lessThan(1.35), () => {
            // the bowl, and creases that run out of it: sheet metal folds, it does not flow
            const k = float(1).sub(q.mul(q)).max(0), ring = smoothstep(1.35, 0.5, q), c = d.mul(34).toVar(), fold: any = vec3(sin(c.y.add(sin(c.z.mul(0.7)).mul(1.8))), sin(c.z.mul(1.1).add(sin(c.x.mul(0.9)).mul(1.6))), sin(c.x.mul(1.2).add(sin(c.y.mul(0.8)).mul(1.7))))
            out.xyz.addAssign(d.div(a.w.mul(a.w)).mul(k.mul(deep).mul(-4)).add(fold.sub(way.mul(dot(fold, way))).mul(ring.mul(deep).mul(2.6))))
            const grit = n1(loc.mul(vec3(260, 90, 260))).mul(0.5).add(n1(loc.mul(vec3(60, 420, 60))).mul(0.5)); out.w.assign(max(out.w, smoothstep(0.62, 0.12, q.add(grit.sub(0.5).mul(0.55))))) }) }) })
        // the side it slid on: scratches lengthwise on whatever sticks out
        const st: any = this.state(row).toVar(); If(st.w.greaterThan(0.5), () => { Loop(BLOWS, ({ i }: any) => { const a = A(i); If(a.w.greaterThan(0), () => { const q: any = length(loc.sub(a.xyz)).div(a.w), chip = n1(loc.mul(vec3(45, 45, 45))).mul(0.55).add(n1(loc.mul(vec3(150, 60, 150))).mul(0.45)); out.w.assign(max(out.w, smoothstep(0.1, 0.2, float(1.15).sub(q).mul(0.75).sub(chip.mul(0.55))))) }) }) }); If(st.y.notEqual(0), () => { const reach = smoothstep(0.07, 0.24, loc.x.mul(st.y)), line = n1(vec3(1, loc.y.mul(210), loc.z.mul(3))).mul(0.6).add(n1(vec3(2, loc.y.mul(70), loc.z.mul(7))).mul(0.4)); out.w.assign(max(out.w, smoothstep(0.95, 0.55, line.add(float(1).sub(reach))))) }) }); return out
    })().toVar()
    const pane: any = Fn(() => {
      const out = vec3(0).toVar(); If(hurt.x.greaterThan(0.5), () => { Loop(BLOWS, ({ i }: any) => {
        const a = A(i), b = B(i); If(a.w.greaterThan(0), () => {
          const d: any = loc.sub(a.xyz).toVar(), r: any = length(d).toVar(); out.z.assign(max(out.z, smoothstep(0.75, 0.55, r.div(a.w)))); If(glass.and(b.w.greaterThan(0.5)).and(r.lessThan(1.2)), () => {
            // toughened glass: spokes from the blow, rings between them, and where it gave way a hole with a crumbled edge
            const side = normalize(vec3(b.z.negate(), 0.0001, b.x)), an = atan(d.y, dot(d, side)).mul(11 / 6.2832).add(sin(r.mul(31)).mul(0.10)).toVar(), cell = floor(an), wob = fract(sin(cell.mul(12.99)).mul(43758.5)), fall = smoothstep(a.w.mul(1.7), a.w.mul(0.35), r)
            const spoke = smoothstep(0.055, 0.0, abs(fract(an).sub(0.5)).mul(r.mul(2).add(0.15))), web = smoothstep(0.10, 0.02, abs(fract(r.mul(13).add(wob.mul(0.7))).sub(0.5))).mul(smoothstep(a.w, a.w.mul(0.3), r)), crumb = n1(d.mul(95)).mul(smoothstep(a.w.mul(0.62), a.w.mul(0.45), r))
            out.x.assign(max(out.x, clamp(max(spoke, web.mul(0.7)).mul(fall).add(crumb.mul(0.55)), 0, 1))); const edge = a.w.mul(0.62).mul(float(1).add(sin(an.mul(2.7)).mul(0.16)).add(wob.mul(0.22))); out.y.assign(max(out.y, select(b.w.greaterThan(1.5), smoothstep(edge.add(0.012), edge.sub(0.012), r), 0))) }) }) }); If(this.state(row).z.greaterThan(0.5), () => { out.assign(vec3(0, select(glass, 1, 0), 1)) }) }); return out
    })().toVar()
    // soot, scale the colour of rust where the paint burnt off, white ash on what looks up
    const burn: any = Fn(() => { const out = vec4(0).toVar(); If(hurt.x.greaterThan(0.5), () => { If(this.state(row).z.greaterThan(0.5), () => {
      const f = (x: any) => sin(x.x.add(sin(x.z.mul(0.8).add(1.3)).mul(1.7))).mul(sin(x.y.mul(1.2).add(sin(x.x.mul(0.7)).mul(1.9)))).mul(sin(x.z.add(sin(x.y.mul(0.9)).mul(1.6)))), big: any = f(loc.mul(4.7)).toVar(), fine: any = f(loc.mul(19).add(4)).toVar(), dots: any = n1(loc.mul(75)).sub(0.5).toVar(), rust = smoothstep(-0.1, 0.55, big.mul(0.7).add(fine.mul(0.5)).add(dots.mul(0.22))), ash = smoothstep(0.35, 0.95, nor.y).mul(smoothstep(-0.25, 0.5, f(loc.mul(8).add(9)).add(dots.mul(0.3))))
      out.assign(vec4(mix(mix(vec3(0.0125, 0.0105, 0.0095), vec3(0.052, 0.023, 0.012), rust.mul(0.85)), vec3(0.105, 0.098, 0.09), ash.mul(0.5)).mul(dots.mul(0.35).add(1)), 1)) }) }); return out })().toVar(); return [metal, pane, burn]
  }
  private material(ctx: Ctx, lamp: any, pane = false) {
    const m = new MeshStandardNodeMaterial(); m.name = pane ? 'traffic-glass' : 'traffic'; m.side = DoubleSide; if (pane) { m.transparent = true; m.depthWrite = false; m.forceSinglePass = true } const E = ctx.env.u, nor = varying(vec3(0, 1, 0), 'v_tn'), alb = varying(vec4(0), 'v_ta'), mat = varying(vec4(0), 'v_tm'), glow = varying(vec3(0), 'v_te'), loc = varying(vec3(0), 'v_tl'), who = varying(float(0), 'v_tw'), hurt = varying(vec3(0), 'v_th')
    // `base` moves the shadow draw past the packets of the picture.
    const base = (uniform(0) as any).onObjectUpdate(({ object }: any) => object.userData.base)
    m.positionNode = Fn(() => {
      const i = int(base).add(int(instanceIndex)), k: any = textureLoad(this.tPk, ivec2(i.bitAnd(int(255)), i.shiftRight(int(8)))).toVar(), q = int(vertexIndex), dead = q.greaterThanEqual(int(k.z).mul(3)).toVar(), row = int(k.x).toVar()
      const at = int(k.y).add(select(dead, int(0), q)).toVar(), v = int((textureLoad(this.tIdx, ivec2(at.bitAnd(int(2047)), at.shiftRight(int(11)))) as any).x).add(int(k.w)).toVar(), w: any = textureLoad(this.tVert, ivec2(v.bitAnd(int(1023)), v.shiftRight(int(10)))).toVar()
      const lo = (x: any) => float(x.bitAnd(uint(65535))), bits = (x: any, s: number, n: number) => float(x.shiftRight(uint(s)).bitAnd(uint(n))), ou = bits(w.z, 0, 4095).sub(2048).div(2047).toVar(), ov = bits(w.z, 12, 4095).sub(2048).div(2047).toVar(), oz = float(1).sub(abs(ou)).sub(abs(ov)).toVar(), ot = max(oz.negate(), 0).toVar()
      const p = vec3(lo(w.x), float(w.x.shiftRight(uint(16))), lo(w.y)).sub(32768).div(2048).toVar(), n = normalize(vec3(ou.sub(select(ou.lessThan(0), ot.negate(), ot)), ov.sub(select(ov.lessThan(0), ot.negate(), ot)), oz)).toVar(), wheel = int(bits(w.y, 16, 15)).toVar(), kind = bits(w.y, 20, 15).toVar(), ao = bits(w.z, 24, 255).div(255), c = vec3(bits(w.w, 0, 255), bits(w.w, 8, 255), bits(w.w, 16, 255)).div(255).toVar(); c.assign(c.mul(c)); loc.assign(p); 
      const d2: any = textureLoad(this.tRow, ivec2(int(2), row)).toVar(), pw = floor(d2.w.mul(0.5)).toVar(), hr = floor(pw.div(4096)).toVar(), pr = int(pw.sub(hr.mul(4096))).toVar(), fade = d2.w.sub(pw.mul(2)), d4: any = textureLoad(this.tRow, ivec2(int(4), row)).toVar(), body = float(1).toVar()
      If(wheel.greaterThan(int(0)), () => {
        const h: any = textureLoad(this.tWheel, ivec2(wheel.sub(int(1)), int(d2.z))).toVar(), r = abs(h.w), leaf = wheel.greaterThan(int(DOOR)), k = floor(d2.y.add(2).div(4)).toVar() /* the steering carries how far the bus's door is open: + 4 for every 64th */, a = select(leaf, float(0), d2.x.div(max(r, 0.05))).toVar(), ca = cos(a), sa = sin(a), o = p.sub(h.xyz).toVar(), st = select(leaf, h.w.mul(k).div(-64), select(h.w.lessThan(0), d2.y.sub(k.mul(4)), float(0))).toVar(), cs = cos(st), ss = sin(st)
        const roll = (x: any) => vec3(x.x, x.y.mul(ca).add(x.z.mul(sa)), x.z.mul(ca).sub(x.y.mul(sa))), steer = (x: any) => vec3(x.x.mul(cs).sub(x.z.mul(ss)), x.y, x.x.mul(ss).add(x.z.mul(cs))); p.assign(steer(roll(o)).add(h.xyz)); n.assign(steer(roll(n))); body.assign(select(leaf, 1, 0))
      })
      If(kind.equal(PLATE), () => { const ct = cos(d2.x), st = sin(d2.x), t = (v: any) => vec3(v.x, v.y.mul(ct).sub(v.z.mul(st)), v.y.mul(st).add(v.z.mul(ct))); p.assign(t(p)); n.assign(t(n)) }) // a plate leans as the manifest says
      const P = (x: number): any => textureLoad(this.tPal, ivec2(int(x), pr)), sq = (x: any) => x.mul(x), light = vec3(0).toVar(), rough = bits(w.y, 24, 15).div(15).toVar()
      If(kind.equal(KIND.PAINT), () => { const a = P(0).toVar(); c.assign(c.mul(sq(a.xyz))); rough.assign(select(a.w.greaterThan(0), a.w, rough)) }).ElseIf(kind.equal(KIND.TAIL), () => { light.assign(vec3(1, 0.035, 0.015).mul(d4.x)) }).ElseIf(kind.equal(KIND.HEAD), () => { light.assign(vec3(1, 0.93, 0.8).mul(d4.y).mul(select(p.z.lessThan(0), 1, 0))) }).ElseIf(kind.equal(KIND.IND), () => { light.assign(vec3(1, 0.4, 0.03).mul(select(p.x.lessThan(0), d4.z, d4.w))) })
        .ElseIf(kind.equal(LIT), () => { light.assign(vec3(0.95, 0.97, 1).mul(select(ao.lessThan(0.995), c.mul(ao).mul((E.night as any).mul(0.6).add(0.25)), vec3((E.night as any).mul(0.75).add(0.02))))) }).ElseIf(kind.equal(KIND.GLASS).and(d2.z.equal(K.BUS)), () => {
          // Tube light under the roof of a bus: bright at the top of the panes, below them seats and people stand dark in front of it. The driver keeps the front dark, and nobody lights the doors. guess: the levels
          const door = wheel.greaterThan(int(DOOR)).or(loc.x.lessThan(-1.1).and(loc.z.greaterThan(3.4)).and(loc.z.lessThan(4.5))); light.assign(vec3(0.84, 0.93, 1).mul(E.night as any).mul(select(n.z.lessThan(-0.6), 0.02, mix(0.018, 0.17, smoothstep(1.3, 2.45, loc.y)).mul(select(door, 0.4, 1)))))
        }) // lit cars of the metro, windows of buses
        .ElseIf(kind.greaterThanEqual(KIND.SHIRT), () => {
          c.mulAssign(sq(P(0).xyz.mul(select(kind.equal(KIND.SHIRT), 1, 0)).add(P(1).xyz.mul(select(kind.equal(KIND.LEGS), 1, 0))).add(P(2).xyz.mul(select(kind.equal(KIND.SKIN), 1, 0))).add(P(3).xyz.mul(select(kind.equal(KIND.HELMET), 1, 0))).add(P(4).xyz.mul(select(kind.equal(KIND.HAIR), 1, 0))).add(P(5).xyz.mul(select(kind.equal(KIND.SHOE), 1, 0))).add(P(6).xyz.mul(select(kind.equal(KIND.VISOR), 1, 0))).add(P(7).xyz.mul(select(kind.equal(KIND.SCARF), 1, 0)))))
          // One of helmet, scarf and hair is shown; a bag only if there is one.
          const hide = kind.equal(KIND.HELMET).and(d4.x.lessThan(0.5)).or(kind.equal(KIND.HAIR).and(d4.x.add(d4.y).greaterThan(0.5))).or(kind.equal(KIND.SCARF).and(d4.y.lessThan(0.5))).or(kind.equal(KIND.VISOR).and(d4.z.lessThan(0.5))); dead.assign(dead.or(hide))
        })
      // Dust climbs up from the wheels.
      const dust = float(P(1).w).mul(smoothstep(1.15, 0.15, p.y)).mul(select(kind.equal(KIND.GLASS).or(kind.greaterThanEqual(KIND.SHIRT)), 0, 1)); c.assign(mix(c, vec3(0.19, 0.145, 0.1), dust.mul(0.6)))
      alb.assign(vec4(c, ao)); /* The moon is two points wide in the map of the sky: smooth panes showed it as a white square. At night everything mirrors softly. */ mat.assign(vec4(max(mix(rough, 0.85, dust.mul(0.7)), (E.night as any).mul(0.4).min(0.2)), bits(w.y, 28, 15).div(15), kind, fade)); who.assign(float(pr)); glow.assign(light); { const h: any = (textureLoad(this.tRow, ivec2(int(0), row)) as any).w; hurt.assign(vec3(hr, sin(h), cos(h))) } If(hr.greaterThan(0.5).and(wheel.equal(int(0))), () => { this.dent(row, hr, p, kind, d2.z) }); If(hr.greaterThan(0.5), () => { const e: any = this.state(int(hr)).w.toVar(); If(e.greaterThan(0.5), () => { p.x.addAssign(p.z.mul(p.z).mul(e.sub(2)).mul(0.75)) }) }); this.place(row, p, n, body); nor.assign(n)
      dead.assign(dead.or(fade.lessThan(0.995).and(fract(float(q.div(int(3)).add(int(k.y).mul(int(7)))).mul(0.618034)).greaterThan(fade))))
      return select(dead, vec3(0, -1e4, 0), p)
    })()
    const kind = mat.z, [wm, wg, wb] = this.wounds(hurt, loc, kind, nor), N = nor.normalize().add(vec3(wm.x.mul(hurt.z).sub(wm.z.mul(hurt.y)), wm.y, wm.x.mul(hurt.y).add(wm.z.mul(hurt.z)))).normalize().toVar()
    m.normalNode = transformNormalToView(N); m.metalnessNode = mat.y.mul(float(1).sub(wb.w)); m.aoNode = alb.w as any
    const col: any = Fn(() => { const c = alb.rgb.toVar(); If(kind.greaterThan(PLATE - 0.5).and(kind.lessThan(PLATE + 0.5)), () => { c.assign(this.plate(int(who.add(0.5)), alb.xyz)) }).ElseIf(kind.greaterThan(0.5).and(kind.lessThan(1.5)), () => { c.assign(this.livery(int(who.add(0.5)), loc.y, c)) }); c.assign(mix(c, vec3(0.10, 0.10, 0.105), wm.w.mul(0.8))); c.assign(mix(mix(c, vec3(0.62, 0.68, 0.68), wg.x), vec3(0.006), wg.y)); c.assign(mix(c, wb.xyz, wb.w.mul(float(1).sub(wg.y)))); return c })().toVar()
    m.colorNode = vec4(col, 1); m.roughnessNode = mix(mix(mix(mat.x, 0.62, max(wm.w, max(wg.x, wg.y))), 0.96, wb.w), 0.12, (E.wet as any).mul(0.35).mul(smoothstep(0.2, 0.9, N.y))).max(0.04)
    const lit = glow.mul(float(1).sub(wg.z)); m.emissiveNode = lamp ? lit.add(col.mul(lamp(positionWorld, N, E.night)).mul(0.4)) : lit
    // guess: tinted car glass lets about half the light through; at a flat angle it only mirrors. Eight metres away it is as dark as that of the plainer model.
    if (pane) { const eye = cameraPosition.sub(positionWorld), far = length(eye); m.opacityNode = mix(max(mix(mix(float(0.45), 0.95, pow(float(1).sub(abs(dot(N, eye.div(far)))), 3)), 1, smoothstep(5, 8, far)), wg.x.mul(0.85)), 0, wg.y) }
    // No mask: a discard would switch off the hidden surface removal of Apple's GPUs. New vehicles dissolve in triangle by triangle, far away.
    return m
  }
  /** Buses wear a skirt and a band in other colours than the body. Heights are packed in the palette: skirt top, band bottom, band top (in 1/64 m). */
  private livery(row: any, y: any, body: any) {
    const h: any = textureLoad(this.tPal, ivec2(int(4), row)), a: any = textureLoad(this.tPal, ivec2(int(2), row)), b: any = textureLoad(this.tPal, ivec2(int(3), row)), Y = y.mul(64 / 255), on = h.w.greaterThan(0.5)
    return select(on, select(Y.lessThan(h.x), a.xyz.mul(a.xyz), select(Y.greaterThan(h.y).and(Y.lessThan(h.z)), b.xyz.mul(b.xyz), body)), body)
  }
  /** Number plate: the letters are looked up one by one in a small sheet of glyphs. Red and green of the vertex colour run 0..1 across and down the plate. */
  private plate(row: any, loc: any) {
    const P = (k: number): any => textureLoad(this.tPal, ivec2(int(k), row)), bg = P(0), ink = P(1), two = bg.w.greaterThan(0.5), rows = select(two, 2, 1), cols = select(two, 6, 12), u = loc.x.mul(1.06).sub(0.03).toVar(), v = loc.y.mul(1.16).sub(0.08).toVar(), cx = u.mul(cols).toVar(), cy = v.mul(rows).toVar(), k = int(floor(cx)).add(int(floor(cy)).mul(int(6))).toVar()
    const t: any = textureLoad(this.tPal, ivec2(k.div(int(4)).add(int(2)), row)), c = k.mod(int(4)), code = select(c.equal(int(0)), t.x, select(c.equal(int(1)), t.y, select(c.equal(int(2)), t.z, t.w))).mul(255).add(0.5).floor(), inside = u.greaterThan(0).and(u.lessThan(1)).and(v.greaterThan(0)).and(v.lessThan(1)).and(code.lessThan(63))
    const g = vec2(code.mod(16).add(fract(cx).mul(0.8).add(0.1)).div(16), floor(code.div(16)).add(fract(cy)).div(4)), s = (texture(this.tGlyph, g) as any).level(0).r; return mix(bg.xyz.mul(bg.xyz), ink.xyz.mul(ink.xyz), select(inside, s, 0).mul(0.95))
  }
  private quadMaterial(ctx: Ctx) {
    const m: any = new MeshBasicNodeMaterial(); m.name = 'traffic-light'; m.transparent = true; m.depthWrite = false; m.fog = false; m.side = DoubleSide; m.blending = CustomBlending; m.blendSrc = OneFactor; m.blendDst = OneMinusSrcAlphaFactor; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2
    const uvq: any = varying(vec2(0), 'v_qu'), col = varying(vec4(0), 'v_qc'), typ = varying(float(0), 'v_qt'), E = ctx.env.u
    m.positionNode = Fn(() => {
      const i = int(instanceIndex), at = (k: number): any => textureLoad(this.tFx, ivec2(i.bitAnd(int(63)).mul(int(FXC)).add(int(k)), i.shiftRight(int(6)))), a = at(0).toVar(), b = at(1).toVar(), c = at(2).toVar(), e = at(3).toVar(), q = int(vertexIndex), x = select(q.equal(int(1)).or(q.equal(int(2))).or(q.equal(int(4))), 1, -1), y = select(q.equal(int(2)).or(q.equal(int(4))).or(q.equal(int(5))), 1, -1), k: any = vec2(x as any, y as any); uvq.assign(vec2(k.x, mix(e.x, e.y, k.y.mul(0.5).add(0.5)))); col.assign(c); typ.assign(a.w)
      const lie: any = vec3(k.x.mul(b.x).mul(cos(b.z)).add(k.y.mul(b.y).mul(sin(b.z))), k.y.mul(b.y).mul(b.w).add(k.x.mul(b.x).mul(e.z)).add(0.035), k.x.mul(b.x).mul(sin(b.z)).sub(k.y.mul(b.y).mul(cos(b.z)))), to: any = normalize(a.xyz.sub(cameraPosition)), rt: any = normalize(cross(to, vec3(0, 1, 0))), up: any = cross(rt, to), face: any = rt.mul(k.x.mul(b.x)).add(up.mul(k.y.mul(b.x))).sub(to.mul(0.25))
      return a.xyz.add(select(a.w.greaterThan(1.5), face, lie))
    })()
    const r = length(uvq).toVar(), box = max(abs(uvq.x), abs(uvq.y)), shade = smoothstep(1, 0.62, mix(r, box, 0.65)).mul(col.w) /* photo: a tenth of the light under a car, about half at the bumper's rim */, spot = pow(max(float(1).sub(r), 0), 2.2)
    // A headlamp's pool: narrow at the car, wide and faint far out.
    const v = uvq.y.mul(0.5).add(0.5), wide = v.mul(0.75).add(0.25), pool = smoothstep(1, 0.1, abs(uvq.x).div(wide)).mul(smoothstep(0, 0.12, v)).mul(pow(float(1).sub(v), 1.35)); void E
    m.colorNode = col.xyz.mul(select(typ.lessThan(0.5), 0, select(typ.lessThan(1.5), pool, spot))); m.opacityNode = select(typ.lessThan(0.5), shade, 0); return m
  }
  // ---- filling, once a frame ------------------------------------------------------------------------------------------------------
  begin() { this.hurt = 0; if (this.harm.dirty) { this.harm.dirty = false; this.tHarm.needsUpdate = true } this.nPane = this.nGlass = this.nPk = this.nFx = this.nMain = this.tris = this.full = this.nRow = 0 }
  /**
   * The next body, filled in by the caller: x y z heading, grade lean pitch roll, turn of the wheels, steering, how much of it is there (0 to 1), -, then
   * where a rider or plate sits on it (x y z) and its size, and four lamp levels. Angles in radians. An array, because twenty floats as arguments are garbage.
   */
  readonly v = new Float32Array(20)
  /** Adds the body in `v`; returns its row, or -1 if there is no room. */
  put(shape: number, pal: number) { if (this.nRow >= ROWS) return -1; const r = this.nRow++, R = this.row, v = this.v, o = r * COLS * 4, f = v[10]; for (let k = 0; k < 20; k++) R[o + k] = v[k]; R[o + 10] = shape; R[o + 11] = (pal + this.hurt * 4096) * 2 + (f < 1 ? Math.max(0, f) : 1); return r }
  add(row: number, shape: number, lod: number) { this.lodded(row, this.lib.shapes[shape].lods[lod]) }
  /** The first `n` triangles of a level whose triangles are in order of weight. */
  first(row: number, l: Lod, n: number) { this.cut(row, l, l.i0, Math.min(n, l.ni / 3)) }
  lodded(row: number, l: Lod) { this.cut(row, l, l.i0, (l.ni + l.ng) / 3) }
  /** Like lodded, but its windows can be seen through: they are drawn after everything else. */
  glazed(row: number, l: Lod, id: number) { this.cut(row, l, l.i0, l.ni / 3); this.panes[this.nPane++] = row; this.panes[this.nPane++] = id }
  private cut(row: number, l: Lod, i0: number, n: number) { const P = this.packets; this.tris += n; for (let t = 0; t < n; t += PKT) { if (this.nPk >= PK) { this.full++; return } const o = this.nPk++ * 4; P[o] = row; P[o + 1] = i0 + t * 3; P[o + 2] = Math.min(PKT, n - t); P[o + 3] = l.v0 } }
  /** Everything added before this is seen, everything after it only throws a shadow. */
  shadows() { this.nMain = this.nPk; for (let k = 0; k < this.nPane; k += 2) { const l = this.lib.shapes[this.panes[k + 1]].close!; this.cut(this.panes[k], l, l.g0, l.ng / 3) } this.nGlass = this.nPk - this.nMain }
  /** The next light or shade, filled in by the caller: x y z, -, half width and length, heading, slope, r g b a, and for a strip the part of the picture's length it shows (from, to) and the fall across. */
  readonly w = new Float32Array(15)
  quad(kind: number) { const w = this.w; w[12] = -1; w[13] = 1; w[14] = 0; this.strip(kind) }
  strip(kind: number) { if (this.nFx >= FX) return; const F = this.fx, w = this.w, o = this.nFx++ * FXC * 4; for (let k = 0; k < 15; k++) F[o + k] = w[k]; F[o + 3] = kind }
  /** Pools of light first, then the shade under the vehicles, so that nobody's headlamps shine through beneath a car; glows last. */
  private lay() { const F = this.fx, G = this.laid, N = FXC * 4; let n = 0; for (let k = 0; k < 3; k++) { const kind = k === 0 ? FXK.POOL : k === 1 ? FXK.SHADE : FXK.GLOW; for (let q = 0; q < this.nFx; q++) { const o = q * N; if (F[o + 3] !== kind) continue; for (let c = 0; c < N; c++) G[n * N + c] = F[o + c]; n++ } } }
  end() { this.lay()
    const m = this.main, c = this.cast, q = this.quads; m.count = this.nMain; m.visible = m.count > 0; const g = this.glass; g.count = this.nGlass; g.visible = g.count > 0; g.userData.base = this.nMain; c.count = this.nPk - this.nMain - this.nGlass; c.visible = c.count > 0; c.userData.base = this.nMain + this.nGlass; q.count = this.nFx; q.visible = q.count > 0
    this.tRow.needsUpdate = true; if (this.nPk) this.tPk.needsUpdate = true; if (this.nFx) this.tFx.needsUpdate = true; if (this.palDirty) { this.palDirty = false; this.tPal.needsUpdate = true }
  }
}
/** 0-9, A-Z in a 16 by 4 sheet. The look of a high-security plate: plain, narrow, bold. */
export const CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
function glyphs() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 58px "Arial Narrow", "Roboto Condensed", "Liberation Sans Narrow", Arial, sans-serif'
  for (let i = 0; i < CHARS.length; i++) { g.save(); g.translate((i % 16) * 32 + 16, Math.floor(i / 16) * 64 + 34); const w = g.measureText(CHARS[i]).width; g.scale(Math.min(1, 27 / w), 1); g.fillText(CHARS[i], 0, 0); g.restore() }
  const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.flipY = false; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; return t
}
