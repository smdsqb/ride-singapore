// Glow round very bright things (sun, lamps, wet highlights): shrink the picture four times over and spread it back.
// Starts at a quarter of the size, so it costs a fraction of three.js' BloomNode, and the wide start keeps it from flickering.
import { HalfFloatType, NoBlending, Node, NodeMaterial, NodeUpdateType, QuadMesh, RenderTarget, RendererUtils, Vector2, type TextureNode } from 'three/webgpu'
import { Fn, context, dot, float, max, min, passTexture, renderGroup, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl'
const LEVELS = 5, quad = new QuadMesh(undefined as any), size = new Vector2(); let state: any
export class Glow extends (Node as any) {
  static get type() { return 'Glow' }
  private input: any; private down: RenderTarget[] = []; private up: RenderTarget[] = []; private mats: { m: NodeMaterial; px: any; from: any; to: RenderTarget; src: RenderTarget | null }[] = []; private out: any; /** a weak machine in the ride: no passes, and whoever adds the glow adds nothing */ off = false; /** only light above this glows */ floor = uniform(1.0).setGroup(renderGroup)
  constructor(input: TextureNode) {
    super('vec4' as any); this.input = input; (this as any).updateBeforeType = NodeUpdateType.FRAME
    const t = (n: string) => { const r = new RenderTarget(1, 1, { depthBuffer: false, type: HalfFloatType }); r.texture.name = 'glow ' + n; r.texture.generateMipmaps = false; return r }
    for (let i = 0; i < LEVELS; i++) { this.down.push(t('down ' + i)); if (i < LEVELS - 1) this.up.push(t('up ' + i)) } this.out = (passTexture as any)(this, this.up[0].texture)
  }
  private add(name: string, to: RenderTarget, src: RenderTarget | null, ctx: any, f: (at: (x: number, y: number) => any) => any) {
    const px = uniform(new Vector2()), from: any = src ? texture(src.texture) : this.input, m = new NodeMaterial(); m.name = 'glow ' + name; m.blending = NoBlending; m.depthTest = m.depthWrite = false; m.contextNode = ctx
    m.fragmentNode = Fn(() => vec4(f((x, y) => from.sample((uv() as any).add(vec2(x, y).mul(px))).rgb), 1))(); this.mats.push({ m, px, from, to, src })
  }
  setup(builder: any) {
    if (this.mats.length) return this.out; const ctx = (context as any)(builder.getSharedContext()), light = (c: any) => dot(c, vec3(0.2126, 0.7152, 0.0722))
    this.add('in', this.down[0], null, ctx, at => {
      // Weighted so that one blinding pixel cannot flash over a whole block (Karis).
      const s = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].map(([x, y]) => { const c: any = (min as any)((max as any)(at(x, y), 0), 60).toVar(), l = light(c).toVar(), k = max(l.sub(this.floor), 0).div(max(l, 1e-4)), w = float(1).div(l.add(1)); return [c.mul(k).mul(w), w] }); return s.reduce((a: any, b: any) => a.add(b[0]), vec3(0)).div(s.reduce((a: any, b: any) => a.add(b[1]), float(0)))
    })
    for (let i = 1; i < LEVELS; i++) this.add('down ' + i, this.down[i], this.down[i - 1], ctx, at => at(0, 0).mul(4).add(at(-1, -1)).add(at(1, -1)).add(at(-1, 1)).add(at(1, 1)).div(8))
    const wide = (at: any) => at(-0.75, -0.75).add(at(0.75, -0.75)).add(at(-0.75, 0.75)).add(at(0.75, 0.75)).div(4)
    for (let i = LEVELS - 2; i >= 0; i--) { const own = texture(this.down[i].texture) as any, below = i === LEVELS - 2 ? this.down[i + 1] : this.up[i + 1]; this.add('up ' + i, this.up[i], below, ctx, at => own.sample(uv()).rgb.mul(0.5).add(wide(at).mul(0.86))) }
    return this.out
  }
  updateBefore(frame: any) {
    if (this.off) return; const r = frame.renderer, U = RendererUtils as any; state = U.resetRendererState(r, state); r.getDrawingBufferSize(size); let w = Math.max(1, size.x >> 2), h = Math.max(1, size.y >> 2)
    if (this.down[0].width !== w || this.down[0].height !== h) { let a = w, b = h; for (let i = 0; i < LEVELS; i++) { this.down[i].setSize(a, b); this.up[i]?.setSize(a, b); a = Math.max(1, a >> 1); b = Math.max(1, b >> 1) } }
    for (const p of this.mats) { const s = p.src ?? null; if (s) p.px.value.set(1 / s.width, 1 / s.height); else p.px.value.set(1 / size.x, 1 / size.y); r.setRenderTarget(p.to); quad.material = p.m; quad.name = p.m.name; quad.render(r) }
    U.restoreRendererState(r, state)
  }
  dispose() { for (const t of [...this.down, ...this.up]) t.dispose(); for (const p of this.mats) p.m.dispose(); super.dispose() }
}
