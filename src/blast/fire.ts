// Flames, smoke, sparks and dust of burning vehicles, in one draw. A particle is written once when it is born; the vertex shader flies it. The colours are
// premultiplied: a flame adds light and hides little, smoke hides and adds nothing. Hidden while there is nothing to show.
import { BufferAttribute, CustomBlending, DataTexture, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, Mesh, MeshBasicNodeMaterial, OneFactor, OneMinusSrcAlphaFactor, RGBAFormat, RepeatWrapping, Sphere, UnsignedByteType, Vector3 } from 'three/webgpu'
import { Fn, attribute, cameraProjectionMatrix, cameraViewMatrix, cos, exp, float, fract, max, min, mix, renderGroup, select, sin, smoothstep, texture, uniform, uv, varying, vec2, vec3, vec4 } from 'three/tsl'
import { LAYER, type Ctx } from '../core/types'
export const P = { FLAME: 0, SMOKE: 1, BALL: 2, SPARK: 3, DUST: 4, FLASH: 5 } as const
const N = 340, v4 = vec4 as any, v3 = vec3 as any
/** Clouds that repeat every 128 points, two different ones: four octaves of smooth noise on a ring. */
function clouds() {
  const S = 128, out = new Uint8Array(S * S * 4); let h = 7; const rnd = () => (h = h * 48271 % 2147483647) / 2147483647
  for (let c = 0; c < 2; c++) { const sum = new Float32Array(S * S); let amp = 1
    for (let g = 4; g <= 32; g *= 2, amp *= .55) { const v = Float32Array.from({ length: g * g }, rnd); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / S * g, Y = y / S * g, i = X | 0, j = Y | 0, e = (t: number) => t * t * (3 - 2 * t), a = e(X - i), b = e(Y - j), at = (p: number, q: number) => v[(q % g) * g + p % g]; sum[y * S + x] += amp * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b) } }
    let lo = 1e9, hi = -1e9; for (const v of sum) { lo = Math.min(lo, v); hi = Math.max(hi, v) } for (let i = 0; i < sum.length; i++) out[i * 4 + c] = Math.round((sum[i] - lo) / (hi - lo) * 255) }
  const t = new DataTexture(out, S, S, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = t.magFilter = LinearFilter; t.name = 'blast-clouds'; t.needsUpdate = true; return t
}
export class Fire {
  readonly mesh: Mesh; private a = new Float32Array(N * 4); private b = new Float32Array(N * 4); private c = new Float32Array(N * 4); private n = 0; private A: InstancedBufferAttribute; private B: InstancedBufferAttribute; private C: InstancedBufferAttribute; private g = new InstancedBufferGeometry(); private time: any = (uniform(0) as any).setGroup(renderGroup); private ctx: Ctx; private news = false
  get alive() { return this.n }
  constructor(ctx: Ctx) {
    this.ctx = ctx; const g = this.g, at = (v: Float32Array) => { const q = new InstancedBufferAttribute(v, 4); q.setUsage(DynamicDrawUsage); return q }; g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3])
    this.A = at(this.a); this.B = at(this.b); this.C = at(this.c); g.setAttribute('born', this.A); g.setAttribute('fly', this.B); g.setAttribute('kind', this.C); g.boundingSphere = new Sphere(new Vector3(), 1e9); g.instanceCount = 0
    const E = ctx.env.u as any, tex = clouds(), m = new MeshBasicNodeMaterial(); m.name = 'blast-fire'; m.transparent = true; m.depthWrite = false; m.fog = false; m.blending = CustomBlending; m.blendSrc = OneFactor; m.blendDst = OneMinusSrcAlphaFactor
    const V: any = varying(vec4(0), 'v_fire'), W: any = varying(vec4(0), 'v_fire2')
    // born: x y z time. fly: velocity, life. kind: which, size at birth, size at the end, strength (plus 1: smoke with fire under it)
    ;(m as any).vertexNode = Fn(() => {
      const a: any = attribute('born', 'vec4'), f: any = attribute('fly', 'vec4'), k: any = attribute('kind', 'vec4'), which = k.x, spark = which.equal(P.SPARK), smoke = which.equal(P.SMOKE), flame = which.equal(P.FLAME), seed: any = fract(a.w.mul(43.7).add(a.x.mul(7.31)).add(f.z.mul(3.17))).toVar()
      const age: any = max(this.time.sub(a.w), 0).toVar(), t: any = age.div(f.w).toVar(), drag: any = select(smoke, 1.1, select(flame, 1.4, select(which.equal(P.DUST), 2.4, 3.2))), go = float(1).sub(exp(age.mul(drag).negate())).div(drag)
      const rise = select(smoke, 1.5, select(flame, 1.9, select(which.equal(P.BALL), 1.6, .12))), drift = vec3(E.wind.x, 0, E.wind.y).mul(min(age.mul(age).mul(.22), age.mul(.9))).mul(select(flame, .35, 1))
      const soft = a.xyz.add(f.xyz.mul(go)).add(vec3(0, age.mul(rise), 0)).add(drift), fall = (s: any) => a.xyz.add(f.xyz.mul(s)).add(vec3(0, s.mul(s).mul(-4.905), 0)), p: any = select(spark, fall(age), soft)
      const v: any = (cameraViewMatrix as any).mul(vec4(p, 1)).toVar(), size: any = mix(k.y, k.z, t.sqrt()).toVar(), turn = seed.mul(6.28).add(age.mul(seed.sub(.5)).mul(select(smoke, .5, 1.4))), q: any = (attribute('position', 'vec3') as any).xy
      // a spark is a streak along its own way
      const back: any = (cameraViewMatrix as any).mul(vec4(fall(age.sub(.045)), 1)), way = v.xy.sub(back.xy), l = max(way.length(), 1e-4), d = way.div(l), sp = d.mul(q.x.mul(l.mul(.5).add(k.y))).add(vec2(d.y.negate(), d.x).mul(q.y.mul(k.y)))
      const up = select(flame, 1, 0), r = vec2(q.x.mul(cos(turn)).sub(q.y.mul(sin(turn))), q.x.mul(sin(turn)).add(q.y.mul(cos(turn)))), disc = mix(r, vec2(q.x.mul(.72), q.y.mul(1.25)), up).mul(size); v.xy.addAssign(select(spark, sp, disc))
      // so near to the eye that it would fill the screen: fades
      const near = smoothstep(.5, 2.2, v.z.negate()); const under = k.w.greaterThan(1.001); V.assign(vec4(t, which, select(under, k.w.sub(1), k.w).mul(near), seed)); W.assign(vec4(turn, age, select(under, 1, 0), 0)); // clouds are thick: they are measured against the ground and the wreck a little nearer than they are, or the road would cut them off in a straight line
      const clip: any = (cameraProjectionMatrix as any).mul(v).toVar(), lead: any = (cameraProjectionMatrix as any).mul(vec4(v.xy, min(v.z.add(select(spark, 0, size.mul(.9))), -.3), 1)); clip.z.assign(lead.z.div(lead.w).mul(clip.w))
      return select(t.greaterThan(1), vec4(0, 0, -5, 1), clip)
    })()
    m.colorNode = Fn(() => {
      const c: any = (uv() as any).sub(.5).mul(2), r: any = c.length(), t = V.x, which = V.y, s = V.w, flame = which.lessThan(.5), smoke = which.greaterThan(.5).and(which.lessThan(1.5)), ball = which.greaterThan(1.5).and(which.lessThan(2.5)), spark = which.greaterThan(2.5).and(which.lessThan(3.5)), dust = which.greaterThan(3.5).and(which.lessThan(4.5))
      // two layers of clouds that slide against each other; flames climb
      const climb = vec2(0, W.y.mul(select(flame, -.55, -.07))), n1: any = (texture(tex, c.mul(.23).add(vec2(s, s.mul(7.7))).add(climb)) as any).x, n2: any = (texture(tex, c.mul(.52).add(vec2(s.mul(3.1), s)).add(climb.mul(1.7))) as any).y, n: any = n1.mul(.62).add(n2.mul(.38)).toVar()
      const body: any = float(1).sub(r).add(n.sub(.5).mul(1.25)).toVar(), thin = smoothstep(.05, .5, body.sub(t.mul(.42))), fade = smoothstep(0, .08, t).mul(smoothstep(1, .45, t))
      // light: from above for smoke, its own for fire
      const upY = c.x.mul(sin(W.x)).add(c.y.mul(cos(W.x))), lit = E.ground.mul(.62).add(vec3(.30, .27, .22).mul(E.night)), shade = upY.mul(.28).add(n.mul(.7)).add(.42), black = mix(float(.022), float(.095), smoothstep(.1, .9, t)), alb = select(dust, vec3(.46, .38, .29), vec3(black.mul(1.03), black, black.mul(.98)))
      const aS = thin.mul(fade).mul(V.z).toVar(), dark = alb.mul(lit).mul(shade).add(vec3(.95, .26, .04).mul(W.z).mul(smoothstep(1, .1, W.y)).mul(n.mul(n)).mul(float(.55).sub(upY.mul(.35))).mul(.36))
      // heat falls with age and towards the rim: white-yellow, orange, dull red, soot
      const heat: any = body.mul(select(ball, 1.35, 1.12)).sub(t.mul(select(ball, 1.0, .72))).add(.12).toVar(), hot = mix(mix(vec3(.30, .035, .006), vec3(1.55, .40, .045), smoothstep(.12, .48, heat)), vec3(2.9, 1.65, .55), smoothstep(.45, .95, heat)), aF = smoothstep(.02, .30, heat).mul(smoothstep(1, .7, t)).mul(V.z).toVar(), soot = select(ball, .78, .30)
      const flash = smoothstep(1, 0, r).pow(2).mul(smoothstep(1, 0, t)).mul(V.z), streak = smoothstep(1, .1, r).mul(smoothstep(1, .5, t))
      const fire = v4(hot.mul(aF), aF.mul(soot)), cloud = v4(dark.mul(aS), aS), glow = v4(vec3(3.2, 2.1, 1.1).mul(flash), 0), line = v4(v3(3, 1.2, .25).mul(streak), streak.mul(.5))
      return select(smoke.or(dust), cloud, select(flame.or(ball), fire, select(spark, line, glow)))
    })() as any
    this.mesh = new Mesh(g as any, m); this.mesh.name = 'blast-fire'; this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.castShadow = this.mesh.receiveShadow = false; this.mesh.layers.set(LAYER.MAIN); this.mesh.renderOrder = 7; this.mesh.visible = false; ctx.scene.add(this.mesh)
  }
  /** One particle. The oldest makes room when there are too many. */
  put(kind: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, from: number, to: number, power = 1) {
    if (this.n >= N) this.shift(1); const o = this.n++ * 4; this.a[o] = x; this.a[o + 1] = y; this.a[o + 2] = z; this.a[o + 3] = this.ctx.time - Math.random() * .016; this.b[o] = vx; this.b[o + 1] = vy; this.b[o + 2] = vz; this.b[o + 3] = life; this.c[o] = kind; this.c[o + 1] = from; this.c[o + 2] = to; this.c[o + 3] = power; this.news = true
  }
  private shift(n: number) { for (const v of [this.a, this.b, this.c]) v.copyWithin(0, n * 4, this.n * 4); this.n -= n }
  /** Those whose time is over go; the rest stay in the order of their birth, so that new flames cover old smoke. */
  update() {
    const t = this.ctx.time; this.time.value = t; if (this.news) { let k = 0; for (let i = 0; i < this.n; i++) { const o = i * 4, age = t - this.a[o + 3]; if (age > this.b[o + 3] || age < -1) continue; if (k !== i) for (const v of [this.a, this.b, this.c]) v.copyWithin(k * 4, o, o + 4); k++ } this.n = k; this.A.needsUpdate = this.B.needsUpdate = this.C.needsUpdate = true; this.news = false }
    let any = false; for (let i = 0; i < this.n && !any; i++) any = t - this.a[i * 4 + 3] <= this.b[i * 4 + 3]; if (!any) this.n = 0; this.g.instanceCount = this.n; this.mesh.visible = any
  }
}
