// Soft contact shading: how much of the sky each point sees within a metre or so, worked out from the depth of the picture itself.
// Three small passes at half size (depth, search, smoothing) and two reads in the film pass, six at edges. On where Preset.ao says so (quality 3); ?ao=0 switches it off, ?ao=1 on at any quality from 1.
// ?ao=2 is the cheaper form, meant for quality 1: it searches every second pixel, like the black squares of a chessboard, with half the steps far away, ends at 130 m, and the smoothing fills the gaps.
//
// It darkens only light that comes from all around. The scene pass writes, for opaque things, the share of light that comes STRAIGHT from the sun or
// from the thing itself into the alpha of the picture, which nobody used: 1 = leave alone, 0 = all of it is light from around. So a sunlit wall keeps
// its brightness and the same wall in shade does not. Sky, unlit things and leaves (their alpha is coverage) stay at 1, and whatever is blended on
// top (glass, smoke, the soft patches under feet) moves alpha back to 1 by itself. No second drawing of the city, no second colour target.
import { FloatType, HalfFloatType, LightsNode, LinearFilter, NearestFilter, NoBlending, Node, NodeMaterial, NodeUpdateType, QuadMesh, RedFormat, RenderTarget, RendererUtils, RGFormat, Vector2, Vector4, type PerspectiveCamera } from 'three/webgpu'
import * as TSL from 'three/tsl'
import type { Env } from './env'
import type { Quality } from './quality'
type N = any
// The typings of the shading language reject most vector maths, so the functions are taken untyped.
const { Fn, If, abs, acos, clamp, context, cos, cross, diffuseColor, dot, emissive, exp, float, floor, fract, int, ivec2, length, max, min, mix, normalize, passTexture, renderGroup, screenCoordinate, select, sign, sin, smoothstep, texture, uniform, vec2, vec3, vec4 } = TSL as N
const LUMA = [0.2126, 0.7152, 0.0722] as const, quad = new QuadMesh(undefined as any), size = new Vector2(); let state: any
/** 0..1 for other materials: 1 while this pass runs. Whoever paints his own dark foot on a wall can fade it out with this. */
export const aoOn: N = uniform(0).setGroup(renderGroup)
/** Lights as three.js has them; in the scene pass they also leave the share of direct light in the alpha of opaque things. */
class SplitLights extends (LightsNode as any) {
  setup(b: N) {
    const model = b.context.lightingModel; if (!b.context.aoSplit || !model || !b.isOpaque() || b.material.isMeshBasicNodeMaterial) return super.setup(b)
    const own = Object.hasOwn(model, 'finish'), was = model.finish
    model.finish = (x: N) => {
      was.call(model, x); const r = x.context.reflectedLight, luma = (c: N) => dot(c, vec3(...LUMA))
      // Mirror images count a little less: what a bonnet or a wet road reflects lies mostly beyond the reach of this pass.
      const round = luma(r.indirectDiffuse.add(r.indirectSpecular.mul(0.6))).toVar(), all = luma(r.directDiffuse.add(r.directSpecular).add(r.indirectDiffuse).add(r.indirectSpecular).add(emissive))
      diffuseColor.a.assign(float(1).sub(clamp(round.div(max(all, 1e-5)), 0, 1)))
    }
    try { return super.setup(b) } finally { if (own) model.finish = was; else delete model.finish }
  }
}
/**
 * Directions and steps of the search, and how far it may go in pixels of the half-size picture. Level 0 has none.
 * Against a converged picture of a kerb, a wall and a pier, one line of six steps errs half as much as two of three (0.035 against 0.072) for the same reads.
 * Four steps err 0.055. Cost of the whole pass at Mindspace, 2268 x 1339 on an M4, finished pictures: 0.71 ms with four steps, 0.86 with six (2026-12-24).
 */
const LEVELS: ({ dirs: number; steps: number; reach: number } | null)[] = [null, { dirs: 1, steps: 4, reach: 160 }, { dirs: 1, steps: 4, reach: 160 }, { dirs: 1, steps: 6, reach: 160 }]
/**
 * Metres at which it begins to fade and is gone, for the full and the cheaper form. In three street views of 24 December the pass changed facades by 6 to 9 levels of 255 up to 30 m, by 1 to 3 at 80 to 100 m
 * (deep window frames, a hotel front) and beyond that by no more than the traffic between two pictures did.
 */
const RANGE = [[120, 260], [80, 130]]
export class Ao extends (Node as any) {
  static get type() { return 'ContactShade' }
  /** metres looked at close by, and what is added per metre of distance: far away the same few pixels cover more */ near = uniform(2.2); grow = uniform(0.09)
  /** how steeply a little cover darkens, and the least that is left of the light from around in the deepest corner */ power = uniform(2.5); least = uniform(0.33); private on = uniform(1); private view = uniform(new Vector4()); private lens = uniform(new Vector2())
  private camera: PerspectiveCamera; private env: Env; private level: number; /** what the picture shows: 0 the game, 1 what is seen of the sky, 2 the share of light from around; only with ?ao=debug */ mode = uniform(0); private debug: boolean; private q: Quality; /** for measuring: a fixed level instead of the game's, and how many of the three passes run */ hold: number | null = null; only = 3; /** the cheaper form; may change while the game runs */ thrift = false; private auto: boolean; private range = uniform(new Vector2(...RANGE[0]))
  private pass: any; private depth: any; private rt: RenderTarget[] = []; private mats = new Map<string, NodeMaterial>(); private shared: any = null; private out: any; private r: any; passes = 0
  /** `how` is the value of ?ao: 1, 2 (the cheaper form), debug or debug2; without one the quality level decides */
  constructor(r: any, camera: PerspectiveCamera, env: Env, q: Quality, how = '') {
    super('vec4' as any); (this as any).updateBeforeType = NodeUpdateType.FRAME; this.r = r; this.camera = camera; this.env = env; this.q = q; this.level = q.level; this.debug = how.startsWith('debug'); this.auto = !how; this.thrift = how.endsWith('2') || this.auto && q.level < 2
    r.lighting.createNode = (lights: any[] = []) => new SplitLights().setLights(lights)
    const t = (name: string, format: any, type: any, filter: any) => { const x = new RenderTarget(1, 1, { depthBuffer: false, format, type, minFilter: filter, magFilter: filter, generateMipmaps: false }); x.texture.name = 'ao ' + name; return x }
    this.rt = [t('depth', RedFormat, FloatType, NearestFilter), t('search', RGFormat, HalfFloatType, LinearFilter), t('smooth', RGFormat, HalfFloatType, LinearFilter), t('checker', RGFormat, HalfFloatType, LinearFilter)]; this.out = passTexture(this, this.rt[2].texture)
  }
  /** The shader of one of the three passes, made at first use and kept, so that going to another quality and back costs nothing. */
  private mat(i: number): NodeMaterial {
    const L = LEVELS[this.level] ?? LEVELS[2]!, key = i === 0 ? 'depth' : (this.thrift ? 'checker ' : '') + (i === 1 ? `search ${L.dirs}x${L.steps}` : 'smooth'); let m = this.mats.get(key)
    if (!m) { m = new NodeMaterial(); m.name = 'ao ' + key; m.blending = NoBlending; m.depthTest = m.depthWrite = false; m.contextNode = this.shared; m.fragmentNode = i === 0 ? this.half() : i === 1 ? this.search(L, this.thrift) : this.thrift ? this.fill() : this.smooth(); this.mats.set(key, m) }
    return m
  }
  /** The picture `c` of `pass` with the light from around dimmed where little of it arrives. */
  over(pass: any, c: any): any {
    this.pass = pass; pass.contextNode = context({ aoSplit: true }); this.depth = pass.getTextureNode('depth')
    return Fn(() => {
      const share = c.a.oneMinus().clamp(0, 1).toVar(), p = ivec2(screenCoordinate.xy).toVar(), seen = float(1).toVar()
      // Sky, leaves and full sun are not even looked up, and open ground (exactly 1) stops after one cheap read: the multisampled depth is the dearest one here.
      If(share.mul(this.on).greaterThan(this.debug ? -1 : 0.01), () => {
        const at = vec2(p).add(0.5).mul(0.5).toVar(), one = this.out.sample(at.div(vec2(this.lens))).level(0).toVar()
        If(one.x.lessThan(0.996), () => {
          // That filtered read will do where the picture is flat enough; at edges the four nearest half-size pixels, each counted by how well its distance fits this one's.
          const iz = max(this.inverse(this.depth.load(p).r), 1 / 2500).toVar(), v = one.x.toVar()
          If(abs(one.y.div(iz).sub(1)).greaterThan(0.02), () => {
            const h = at.sub(0.5).toVar(), b = floor(h).toVar(), f = h.sub(b).toVar(), top = ivec2(this.lens).sub(1), sum = float(0).toVar(), wsum = float(0).toVar()
            for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = this.out.load(clamp(ivec2(b).add(ivec2(x, y)), ivec2(0), top)).toVar(), e = q.y.div(iz).sub(1), w = (x ? f.x : f.x.oneMinus()).mul(y ? f.y : f.y.oneMinus()).div(e.mul(e).add(2e-4)).toVar(); sum.addAssign(q.x.mul(w)); wsum.addAssign(w) }
            v.assign(sum.div(max(wsum, 1e-6)))
          })
          // Never to black: the deepest corner keeps `least`, and little cover darkens as it would without that floor.
          const room = float(1).sub(this.least), z = float(1).div(iz).toVar(); v.assign(this.least.add(room.mul(clamp(v, 0, 1).pow(this.power.div(room)))))
          seen.assign(mix(1, v, this.on.mul(smoothstep(this.range.x, this.range.y, z).oneMinus()).mul(exp(z.mul(this.env.u.haze).mul(-2)))))
        })
      })
      const done = c.rgb.mul(mix(1, seen, share)); return this.debug ? select(this.mode.lessThan(0.5), done, select(this.mode.lessThan(1.5), vec3(seen), vec3(share)).mul(0.5)) : done
    })()
  }
  /** One over the distance along the view, from the depth buffer. On any flat surface it changes evenly across the picture, which the other passes use. */
  private inverse(d: N): N { const near = this.view.z, far = this.view.w; return (this.r.reversedDepthBuffer ? d : float(1).sub(d)).mul(far.sub(near)).div(near.mul(far)).add(float(1).div(far)) }
  private half(): N {
    // The nearer of two pixels on the diagonal: they touch both rows and both columns, so wires stay whole instead of blinking, and on a flat surface it is always the same one.
    return Fn(() => { const p = ivec2(screenCoordinate.xy).mul(2).toVar(), top = ivec2(this.pass.getTextureNode('output').size(int(0))).sub(1), at = (x: number, y: number) => this.depth.load(min(p.add(ivec2(x, y)), top)).r, near = (a: N, b: N) => this.r.reversedDepthBuffer ? max(a, b) : min(a, b); return vec4(this.inverse(near(at(0, 0), at(1, 1))), 0, 0, 1) })()
  }
  /**
   * Horizon search (Jimenez and others 2016; weights after Intel's XeGTAO): along a few lines through the pixel, how high do the neighbours rise?
   * Lines and steps differ within a block of 4 x 4 pixels and the smoothing takes the mean over exactly such a block, so no noise is left to crawl.
   * The cheaper form draws into a picture of half the height whose columns are shifted by one pixel in turn: a chessboard, packed. Its block of 4 x 4 is 4 x 8 pixels:
   * upright blocks lose less than lying ones along kerbs that run away from the rider.
   */
  private search(L: { dirs: number; steps: number; reach: number }, thrift: boolean): N {
    const src: N = texture(this.rt[0].texture), v = this.view
    return Fn(() => {
      const cell = ivec2(screenCoordinate.xy).toVar(), p = (thrift ? min(ivec2(cell.x, cell.y.mul(2).add(cell.x.bitAnd(1))), ivec2(this.lens).sub(1)) : cell).toVar(), top = ivec2(this.lens).sub(1).toVar(), read = (q: N) => src.load(clamp(q, ivec2(0), top)).r, iz = read(p).toVar(), out = vec4(1, iz, 0, 1).toVar()
      // Leaves, glass and whatever else is to be left alone stay open: they are the dearest pixels, and a crown keeps its light. Its shade on the ground is the sun's.
      If(iz.greaterThan(thrift ? float(1).div(this.range.y) : 1 / 270).and(this.pass.getTextureNode('output').load(p.mul(2)).a.lessThan(0.97)), () => {
        const px = v.x, z = float(1).div(iz).toVar(), mid = vec2(this.lens).mul(0.5), ray = (q: N) => vec3(vec2(q).add(0.5).sub(mid).mul(px), 1), at = (q: N, i: N) => ray(q).div(i), P = at(p, iz).toVar(), V = normalize(P).negate().toVar()
        // The surface's direction from its neighbours, on each axis from the side whose next two pixels lie in one line with this one. (The side that
        // changes least is the wrong one beside road paint: seen this flat, its 4 mm cancel part of the road's own slope and the road seems to tilt.)
        // Where neither side goes on in a line there is no surface to judge: a blade of grass, a wire, a rail, and the ground in the gaps between blades. Those stay open.
        const torn = float(0).toVar(), beside = (x: number, y: number) => { const n = read(p.add(ivec2(x, y))).toVar(), m = read(p.add(ivec2(2 * x, 2 * y))).toVar(); return [n.sub(iz), abs(n.mul(2).sub(m).sub(iz)).toVar()] }
        const along = (x: number, y: number) => { const [a, ea] = beside(x, y), [b, eb] = beside(-x, -y); torn.assign(max(torn, min(ea, eb))); return select(ea.lessThan(eb), a, b.negate()) }
        const g = vec2(along(1, 0), along(0, 1)).div(px).toVar(), Nn = normalize(vec3(g, iz.sub(dot(g, ray(p).xy)))).negate().toVar()
        const R0 = this.near.add(z.mul(this.grow)), want = R0.mul(iz).div(px).toVar(), reach = min(want, L.reach).toVar(), R = R0.mul(reach).div(want).toVar()
        If(reach.greaterThan(1.5).and(torn.lessThan(iz.mul(0.012))), () => {
          // Sixteen turns in the order of a Bayer matrix, each with its own start along the line (golden ratio). On the chessboard the start follows the same matrix two columns and a row
          // further: in the numpy model of a street that crawls 18 % less when the picture moves.
          const order = (x: N, y: N) => { const m = x.bitXor(y).toVar(); return float(m.bitAnd(1).mul(8).add(y.bitAnd(1).mul(4)).add(m.bitAnd(2)).add(y.shiftRight(int(1)))) }, k = order(cell.x.bitAnd(3), cell.y.bitAnd(3)).toVar(), turn = k.div(16).toVar()
          const jump = (thrift ? order(cell.x.add(2).bitAnd(3), cell.y.add(1).bitAnd(3)).add(0.5).div(16) : fract(k.mul(0.618034))).toVar(), got = float(0).toVar(), open = float(0).toVar(), eye = P.mul(0.9995).toVar()
          // Far away half the steps will do. Each of the sixteen turns changes over at its own distance, 40 to 55 m, so no line travels along a wall.
          const few = L.steps >> 1, many = z.mul(k.mul(0.025).add(1)).lessThan(55), steps = (thrift ? select(many, L.steps, few) : float(L.steps)).toVar()
          for (let i = 0; i < L.dirs; i++) {
            const a = turn.add(i).mul(Math.PI / L.dirs).toVar(), d = vec2(cos(a), sin(a)).toVar(), D = vec3(d, 0), o = D.sub(V.mul(dot(D, V))).toVar(), axis = normalize(cross(o, V)).toVar(), pn = Nn.sub(axis.mul(dot(Nn, axis))).toVar(), len = max(length(pn), 1e-4).toVar(), cn = clamp(dot(pn, V).div(len), 0, 1).toVar(), n = sign(dot(o, pn)).mul(acos(cn)).toVar(), sn = sin(n).toVar()
            const hi = sn.negate().toVar(), lo = sn.toVar(), h0 = hi.toVar(), h1 = lo.toVar()
            const walk = (from: number, to: number) => { for (let j = from; j < to; j++) {
              const s = jump.add(j).div(steps).toVar(), off = ivec2(floor(d.mul(max(s.mul(s).mul(reach), 1.42)).add(0.5))).toVar()
              const side = (to: N, low: N, h: N) => {
                const q = clamp(to, ivec2(0), top).toVar(), k = src.load(q).r.toVar(), e = at(q, k).sub(eye).toVar(), l = max(length(e), 1e-4).toVar(), off = abs(q.sub(to)), inside = select(off.x.add(off.y).greaterThan(0), 0, 1)
                // What stands well in front (a wire, a pole, a passer-by) hides less than it seems to from here.
                // Steps under two centimetres (painted lines, joints between tiles) are no corners.
                const w = clamp(float(1).sub(length(vec3(e.xy, e.z.mul(1.6))).div(R)).mul(1.65), 0, 1).mul(clamp(dot(e, Nn).sub(z.mul(0.0015)).sub(0.012).mul(40), 0, 1)).mul(inside); h.assign(max(h, mix(low, dot(e, V).div(l), w)))
              }
              side(p.add(off), hi, h0); side(p.sub(off), lo, h1)
            } }
            if (thrift) { walk(0, few); If(many, () => walk(few, L.steps)) } else walk(0, L.steps)
            const a1 = acos(clamp(h1, -1, 1)).negate(), a0 = acos(clamp(h0, -1, 1)), arc = (h: N) => cn.add(h.mul(2).mul(sn)).sub(cos(h.mul(2).sub(n)))
            // Divided by what an open plane would give in these same directions, so flat ground is exactly 1 and free of pattern.
            got.addAssign(len.mul(arc(a0).add(arc(a1))).mul(0.25)); open.addAssign(len.mul(cn.add(n.mul(sn))))
          }
          out.x.assign(clamp(got.div(max(open, 1e-4)), 0, 1))
        })
      })
      return out
    })()
  }
  /**
   * Mean over 4 x 4 pixels of the same surface, read as four filtered blocks of 2 x 2. One over the distance is linear on a flat surface, so a block's mean
   * must be what this pixel's slope foretells for the block's middle; a block that is not (an edge runs through it) does not count.
   */
  private smooth(): N {
    const src: N = texture(this.rt[1].texture)
    return Fn(() => {
      const p = ivec2(screenCoordinate.xy).toVar(), top = ivec2(this.lens).sub(1).toVar(), read = (x: number, y: number) => src.load(clamp(p.add(ivec2(x, y)), ivec2(0), top)), c = read(0, 0).xy.toVar(), out = vec4(c, 0, 1).toVar()
      If(c.y.greaterThan(1 / 270), () => {
        const pick = (x: number, y: number) => { const a = read(x, y).y.sub(c.y).toVar(), b = c.y.sub(read(-x, -y).y).toVar(); return select(abs(a).lessThan(abs(b)), a, b) }, g = vec2(pick(1, 0), pick(0, 1)).toVar(), sum = c.x.mul(0.01).toVar(), n = float(0.01).toVar()
        for (const y of [-1, 1]) for (const x of [-1, 1]) { const q = src.sample(vec2(p).add(vec2(x, y)).div(vec2(this.lens))).level(0).toVar(), e = abs(q.y.sub(c.y).sub(g.x.mul(x - 0.5)).sub(g.y.mul(y - 0.5))).div(c.y), w = clamp(float(1.5).sub(e.mul(40)), 0, 1).toVar(); sum.addAssign(q.x.mul(w)); n.addAssign(w) }
        out.x.assign(sum.div(n))
      })
      return out
    })()
  }
  /**
   * The same mean for the chessboard: four filtered blocks of 2 x 2 searched pixels, 4 x 8 pixels in all, which hold each of the sixteen turns once. A pixel that was not searched
   * gets its value from here. Where fewer than two blocks fit (a far kerb is three pixels wide) two smaller ones round the pixel help, and where none does (a leg, a rail) the
   * pixel's own value counts or that of its four neighbours, all searched, that are as far away as itself; failing that it stays open.
   */
  private fill(): N {
    const deep: N = texture(this.rt[0].texture), src: N = texture(this.rt[3].texture)
    return Fn(() => {
      const p = ivec2(screenCoordinate.xy).toVar(), top = ivec2(this.lens).sub(1).toVar(), read = (x: number, y: number) => deep.load(clamp(p.add(ivec2(x, y)), ivec2(0), top)).r, iz = read(0, 0).toVar(), out = vec4(1, iz, 0, 1).toVar()
      If(iz.mul(this.range.y).greaterThan(1), () => {
        const full = ivec2(top.x.add(1), top.y.add(2).shiftRight(int(1))).toVar(), c = p.y.add(1).shiftRight(int(1)).toVar(), block = (x: number, y: number) => src.sample(vec2(ivec2(p.x.add(x), c.add(y))).div(vec2(full))).level(0).xy.toVar(), corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]], q = corners.map(([x, y]) => block(x, y))
        // Open ground is exactly 1 and needs nothing more.
        If(min(min(q[0].x, q[1].x), min(q[2].x, q[3].x)).lessThan(0.9995), () => {
          const pick = (x: number, y: number) => { const a = read(x, y).sub(iz).toVar(), b = iz.sub(read(-x, -y)).toVar(); return select(abs(a).lessThan(abs(b)), a, b) }, g = vec2(pick(1, 0), pick(0, 1)).toVar(), sum = float(0).toVar(), n = float(0).toVar(), mid = float(c.mul(2).sub(p.y)).sub(0.5).toVar()
          const like = (e: N) => clamp(float(1.5).sub(abs(e).div(iz).mul(40)), 0, 1), add = (q: N, x: number, y: number) => { const w = like(q.y.sub(iz).sub(g.x.mul(x - 0.5)).sub(g.y.mul(mid.add(2 * y)))).toVar(); sum.addAssign(q.x.mul(w)); n.addAssign(w) }
          corners.forEach(([x, y], i) => add(q[i], x, y))
          If(n.lessThan(1.5), () => {
            add(block(-1, 0), -1, 0); add(block(1, 0), 1, 0)
            If(n.lessThan(0.05), () => {
              const at = (x: number, y: number) => { const k = clamp(p.add(ivec2(x, y)), ivec2(0), top).toVar(); return src.load(ivec2(k.x, k.y.shiftRight(int(1)))).xy.toVar() }
              If(p.x.add(p.y).bitAnd(1).equal(int(0)), () => { sum.assign(at(0, 0).x); n.assign(1) }).Else(() => {
                sum.assign(0.05); n.assign(0.05); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = at(x, y), w = like(o.y.sub(iz)).toVar(); sum.addAssign(o.x.mul(w)); n.addAssign(w) }
              })
            })
          })
          out.x.assign(sum.div(n))
        })
      })
      return out
    })()
  }
  setup(b: any) { this.shared ??= context(b.getSharedContext()); return this.out }
  updateBefore(frame: any) {
    this.level = this.hold ?? this.q.level; if (this.auto) this.thrift = this.level < 2; const on = LEVELS[this.level] ? 1 : 0; this.on.value = on; aoOn.value = on; if (!on || !this.shared) return
    const r = frame.renderer, U = RendererUtils as any, c = this.camera; r.getDrawingBufferSize(size); const w = Math.max(1, Math.ceil(size.x / 2)), h = Math.max(1, Math.ceil(size.y / 2))
    this.lens.value.set(w, h); this.view.value.set(2 * Math.tan(c.fov * Math.PI / 360) / c.zoom / (size.y / 2), 0, c.near, c.far); this.range.value.fromArray(RANGE[this.thrift ? 1 : 0])
    state = U.resetRendererState(r, state); for (let i = 0; i < this.only; i++) { const pack = i === 1 && this.thrift, t = this.rt[pack ? 3 : i], th = pack ? (h + 1) >> 1 : h, m = this.mat(i); if (t.width !== w || t.height !== th) t.setSize(w, th); r.setRenderTarget(t); quad.material = m; quad.name = m.name; quad.render(r); this.passes++ }
    U.restoreRendererState(r, state)
  }
  dispose() { for (const t of this.rt) t.dispose(); for (const m of this.mats.values()) m.dispose(); super.dispose() }
}
