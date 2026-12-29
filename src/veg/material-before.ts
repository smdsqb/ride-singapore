// Shading of plants: one light model for leaves and bark, one for far pictures, one for grass. All vertices come from a texture,
// so near trees, middle trees, far trees, shrubs and hedges of every species are one draw.
import { DataArrayTexture, DataTexture, DoubleSide, LightingModel, LinearFilter, LinearMipmapLinearFilter, MeshBasicNodeMaterial, MeshStandardNodeMaterial, NearestFilter, NoColorSpace, RGBAFormat, RGBAIntegerFormat, SRGBColorSpace, UnsignedByteType, UnsignedIntType, FloatType, type Texture } from 'three/webgpu'
import { BRDF_Lambert, Discard, Fn, If, abs, attribute, clamp, cos, dFdx, dFdy, diffuseColor, dot, float, floor, fract, fwidth, int, ivec2, length, log2, max, min, mix, normalView, normalize, positionViewDirection, positionWorld, pow, screenCoordinate, select, sin, smoothstep, step, sqrt, texture, textureLoad, transformNormalToView, uint, uniform, varying, vec2, vec3, vec4 } from 'three/tsl'
import type { Env } from '../core/env'
import { lampLight } from '../props/lightgrid'
import { BOX, LIFT } from './expand'
import type { VegData } from './load.worker'
type N = any
/** Sun with a soft edge, sun shining through thin leaves towards the eye, sky light dimmed inside the crown, a little sheen. */
class LeafLight extends (LightingModel as any) {
  ao: N; thin: N; gloss: N; self: N
  constructor(ao: N, thin: N, gloss: N, self: N) { super(); this.ao = ao; this.thin = thin; this.gloss = gloss; this.self = self }
  direct({ lightDirection, lightColor, reflectedLight }: N) {
    const nl = dot(normalView, lightDirection), soft = this.thin.mul(0.28), front = nl.add(soft).div(soft.add(1)).clamp(), through = this.thin.mul(nl.negate().mul(0.35).add(0.38).clamp().mul(0.42).add(pow(dot(positionViewDirection, lightDirection).negate().clamp(), float(5)).mul(0.75)))
    const sun = lightColor.mul(this.self), base = (BRDF_Lambert as N)({ diffuseColor: diffuseColor.rgb })
    reflectedLight.directDiffuse.addAssign(sun.mul(front).mul(base).add(sun.mul(through).mul(base).mul(vec3(1.25, 1.18, 0.55))))
    const h = normalize(lightDirection.add(positionViewDirection)); reflectedLight.directSpecular.addAssign(sun.mul(pow(dot(normalView, h).clamp(), float(22))).mul(front).mul(this.gloss))
  }
  indirect(b: N) { const { irradiance, reflectedLight } = b.context; reflectedLight.indirectDiffuse.addAssign(irradiance.mul(this.ao).mul((BRDF_Lambert as N)({ diffuseColor: diffuseColor.rgb }))) }
}
class PlantMaterial extends MeshStandardNodeMaterial { model!: () => LeafLight; setupLightingModel() { return this.model() as any } }
/** Small tile of leaf clusters, bright on dark: gives far pictures (128 px a frame) crisp leaves again; its mip levels run to an even grey, so it fades by itself. */
const flecks = () => {
  const N = 128, a = new Uint8Array(N * N * 4), f = new Float32Array(N * N).fill(0.5); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647
  for (let k = 0; k < 520; k++) { const x = r() * N, y = r() * N, L = 3 + r() * 6, W = L * 0.5, t = r() * 6.283, c = Math.cos(t), q = Math.sin(t), v = r(); for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const u = (i * c + j * q) / L, w = (j * c - i * q) / W; if (u * u + w * w < 1) f[((y | 0) + j + N) % N * N + ((x | 0) + i + N) % N] = v * (1 - 0.35 * (u * u + w * w)) } }
  let m = 0; for (const v of f) m += v / f.length; for (let i = 0; i < f.length; i++) a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = Math.max(0, Math.min(255, (f[i] - m + 0.5) * 255)); const t = new DataTexture(a, N, N, RGBAFormat); t.wrapS = t.wrapT = 1000 as any; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t
}
const array = (d: Uint8Array, w: number, h: number, n: number, srgb: boolean, repeat = false) => { const t = new DataArrayTexture(d as any, w, h, n); t.format = RGBAFormat; t.type = UnsignedByteType; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = srgb ? 4 : 1; if (repeat) t.wrapS = t.wrapT = 1000 as any; t.needsUpdate = true; return t as unknown as Texture }
/** Noise that hides the hand-over between two levels of detail; both use the same pattern, one the rest of the other. */
const ign = () => fract(fract(dot((floor as N)(screenCoordinate.xy), vec2(0.06711056, 0.00583715))).mul(52.9829189)) as N
const rnd = (v: N) => fract(sin(v.mul(91.345)).mul(4375.85)) as N
export interface VegMats { leaves: PlantMaterial; leavesShadow: MeshBasicNodeMaterial; far: PlantMaterial; farShadow: MeshBasicNodeMaterial; grass: PlantMaterial; plantTex: DataTexture; u: { push: N; near: N; fade: N; lampOn: N }; dispose(): void }
export function vegMaterials(d: VegData, env: Env, plantData: Float32Array, plantW: number, msaa: boolean, keep = false): VegMats {
  const e = env.u as N, M = d.meta; const col = array(d.col, M.size, M.size, M.layers.length, true, true), dat = array(d.dat, M.size / 2, M.size / 2, M.layers.length, false, true), ic = array(d.impCol, M.imp.w, M.imp.h, M.imp.n, true), id = array(d.impDat, M.imp.w / 2, M.imp.h / 2, M.imp.n, false)
  const vt = new DataTexture(d.verts as any, d.texW, d.texH, RGBAIntegerFormat, UnsignedIntType); vt.minFilter = vt.magFilter = NearestFilter; vt.generateMipmaps = false; vt.needsUpdate = true
  const pt = new DataTexture(plantData as any, plantW, plantData.length / 4 / plantW, RGBAFormat, FloatType); pt.minFilter = pt.magFilter = NearestFilter; pt.generateMipmaps = false; pt.needsUpdate = true
  // About 135 MB of pictures and tables: once the GPU has a texture (three calls onUpdate after copy and mip levels) its source goes. Nobody writes to them again;
  // after a lost device they would have to be loaded anew, which the game does not do for any system.
  if (!keep) { for (const t of [col, dat, ic, id, vt, pt] as any[]) t.onUpdate = () => { t.image.data = null; t.onUpdate = null }; d.col = d.dat = d.impCol = d.impDat = new Uint8Array(0); d.verts = new Uint32Array(0) }
  const u = { push: uniform(1), near: uniform(1), fade: uniform(1), lampOn: uniform(1) }, time = e.time as N, wind = (e.wind as N).mul((e.rain as N).mul(0.9).add(1)) as N
  /** Movement of a point: whole plant, branch, leaf. h: height above the foot (m), k: branch share, f: leaf share, ph: 0..1 of the branch, id: 0..1 of the plant. */
  const blow = (foot: N, h: N, k: N, f: N, ph: N, idn: N, p: N) => {
    const W = length(wind), dir = wind.div(max(W, 0.001)), gust = sin(dot(foot.xz, dir).mul(-0.07).add(time.mul(0.9))).mul(0.35).add(sin(dot(foot.xz, vec2(0.031, -0.043)).add(time.mul(0.37))).mul(0.25)).add(0.75) as N, a = W.mul(gust)
    const s1 = sin(time.mul(1.25).add(idn.mul(43))), lean = a.mul(h.mul(h)).mul(0.00055).mul(s1.mul(0.45).add(1)) as N
    const s2 = sin(time.mul(2.1).add(ph.mul(39)).add(idn.mul(17))) as N, s3 = sin(time.mul(3.3).add(ph.mul(71))) as N, br = a.mul(k).mul(0.028) as N
    const s4 = sin(time.mul(7.5).add(ph.mul(113)).add(dot(p, vec3(3.1, 2.3, 2.7)))) as N, fl = a.mul(f).mul(0.0105) as N
    return vec3(dir.x.mul(lean.add(br.mul(s2.add(0.35)))).add(s4.mul(fl)), br.mul(s3).mul(0.8).add(s4.mul(fl).mul(0.7)), dir.y.mul(lean.add(br.mul(s2.add(0.35)))).sub(s4.mul(fl).mul(0.8))) as N
  }
  const byte = (v: N, s: number) => float(v.shiftRight(uint(s)).bitAnd(uint(255))).div(255) as N, lo16 = (v: N) => float(v.bitAnd(uint(65535))) as N, hi16 = (v: N) => float(v.shiftRight(uint(16))) as N
  const turn = (v: N, a: N) => { const c = cos(a), s = sin(a); return vec3(v.x.mul(c).sub(v.z.mul(s)), v.y, v.x.mul(s).add(v.z.mul(c))) as N }
  /** Vertex pulling: iA = foot xyz and scale, iB = first vertex, yaw, distances (from + to * 1024), number of the plant 0..1. */
  const pull = () => {
    const iA = attribute<'vec4'>('iA', 'vec4') as N, iB = attribute<'vec4'>('iB', 'vec4') as N, vi = int(iB.x.add((attribute<'vec3'>('position', 'vec3') as N).x).add(0.5)) as N, t = (textureLoad(vt as any, ivec2(vi.bitAnd(int(1023)), vi.shiftRight(int(10)))) as N).toVar() as N
    const p = vec3(lo16(t.x).mul(BOX / 65535).sub(BOX / 2), hi16(t.x).mul(BOX / 65535).sub(LIFT), lo16(t.y).mul(BOX / 65535).sub(BOX / 2)).mul(iA.w) as N, w = turn(p, iB.y).toVar() as N
    const thin = step(1.5, iB.w) as N, own = iB.w.sub(thin.mul(2)) as N // two more than the plant's own number: half bare, see `thin` in the landmark files
    const layer = float(t.y.shiftRight(uint(16)).bitAnd(uint(255))) as N, mv = blow(iA.xyz, max(p.y, 0), byte(t.w, 16), byte(t.w, 8), byte(t.w, 0), own, p) as N
    const ox = byte(t.z, 16).mul(2).sub(1) as N, oz = byte(t.z, 24).mul(2).sub(1) as N, oy = float(1).sub(abs(ox)).sub(abs(oz)) as N, fold = clamp(oy.negate(), 0, 1) as N, n = turn(normalize(vec3(ox.sub(fold.mul(select(ox.greaterThanEqual(0), float(1), float(-1)))), oy, oz.sub(fold.mul(select(oz.greaterThanEqual(0), float(1), float(-1)))))), iB.y) as N
    const bark = step(M.bark0 - 0.5, layer) as N, uv = vec2(byte(t.z, 0), byte(t.z, 8).oneMinus()).mul(mix(float(1), float(4), bark)) as N
    // A half bare tree loses 55 % of its sprays, chosen by their own phase and tint: the same twigs are bare in every level and in the shade.
    const bare = thin.mul(bark.oneMinus()).mul(step(0.45, rnd(byte(t.w, 0).mul(13.7).add(byte(t.w, 24).mul(7.3))))) as N, world = mix(iA.xyz.add(w).add(mv), iA.xyz, bare) as N
    const far = floor(iB.z.div(1024)) as N, near = iB.z.sub(far.mul(1024)) as N, dist = length(iA.xyz.sub(e.eye)) as N, fIn = select(near.greaterThan(0.5), smoothstep(near, near.mul(1.08), dist), float(1)) as N, fOut = smoothstep(far.mul(1.07), far.mul(1.15), dist) as N
    return { world, n, uv, layer, bark, ao: byte(t.y, 24), tint: byte(t.w, 24), fIn, fOut, h: p.y, idn: own }
  }
  /** Cut-out that keeps its area in the distance and turns into MSAA coverage at the edge. */
  const cut = (a: N, uv: N, size: number) => { const q = uv.mul(size), dx = dFdx(q) as N, dy = dFdy(q) as N, lod = max((log2 as N)((max as N)(dot(dx, dx), dot(dy, dy)).max(1e-6)).mul(0.5), 0) as N, k = a.mul(lod.mul(0.22).add(1)) as N; return msaa ? k.sub(0.45).div((max as N)((fwidth as N)(k), 0.05)).add(0.5).clamp() as N : step(0.45, k) as N }
  const tintOf = (t: N, own: N, bark: N) => { const k = t.sub(0.5).mul(2) as N, l = k.mul(0.24).add(1).mul(own.sub(0.5).mul(0.24).add(1)) as N, warm = rnd(own.add(0.37)).sub(0.5) as N; return mix(vec3(l.mul(k.mul(0.1).add(1)).mul(warm.mul(0.26).add(1)), l, l.mul(k.mul(-0.12).add(1)).mul(warm.mul(-0.2).add(1))), vec3(own.sub(0.5).mul(0.25).add(1)), bark) as N }
  /** Night light as src/ground/material.ts has it, so that a hedge and the road beside it match: about a third of the shared lamp map (leaves are lit from above and seen from the side) (read per vertex, fading above the
   *  lamp heads at about 9 m) and the glow of the city, half as strong in the crowns. */
  const lampAt = (p: N, h: N) => lampLight(p, vec3(0, 1, 0), e.night).mul(smoothstep(13, 4, h).mul(0.32).add(0.04)).add((vec3(0.115, 0.1, 0.086) as N).mul(e.night).mul(smoothstep(12, 1, h).mul(0.4).add(0.4))).mul(u.lampOn) as N
  /** The Bismarck palm's silver leaf (0.21 of the light, others 0.13) looks frosted under white lamps: there it takes the hue of the darkest shade measured in photos, #6f8264, and the brightness of its neighbours. By day it stays silver. */
  const silver = M.plants.flatMap((p, i) => p.key === 'bismarck' ? [i] : []), bisLeaf = M.layers.indexOf('bisfrond'), dull = (is: N) => mix(vec3(1), vec3(0.47, 0.6, 0.45), is) as N
  const isLayer = (l: N, a: number, b: number) => step(a - 0.5, l).mul(step(l, b + 0.5)) as N
  const wetDark = (c: N) => c.mul((e.wet as N).mul(-0.22).add(1)) as N
  // ---- models ----
  const g = pull(), leaves = new PlantMaterial(), v2 = varying(vec4(g.uv, g.layer, g.ao), 'vgA') as N, v3 = varying(vec4(g.tint, g.fIn, g.fOut, g.bark), 'vgB') as N, vn = varying(vec4(g.n, g.idn), 'vgN') as N, li = int(v2.z.add(0.5)) as N
  const S = (texture(col, v2.xy) as N).depth(li).toVar('leafS') as N, D = (texture(dat, v2.xy) as N).depth(li).toVar('leafD') as N
  leaves.name = 'plants'; leaves.side = DoubleSide; leaves.positionNode = g.world; leaves.alphaToCoverage = msaa
  leaves.colorNode = Fn(() => { const n = ign(); Discard(n.greaterThan(v3.y).or(n.lessThan(v3.z))); const a = mix(cut(S.a, v2.xy, M.size), float(1), v3.w).toVar(); Discard(a.lessThan(0.06)); return vec4(wetDark(S.rgb.mul(tintOf(v3.x, vn.w, v3.w))), a) })()
  const rough = D.xy.mul(2).sub(1) as N; leaves.normalNode = normalize(transformNormalToView(vn.xyz).add(vec3(rough.mul(0.6), 0))) as N
  leaves.emissiveNode = S.rgb.mul(varying(lampAt(g.world, g.h).mul(dull(isLayer(g.layer, bisLeaf, bisLeaf))), 'vgL')).mul(v2.w.mul(0.7).add(0.3)); leaves.roughness = 1; leaves.metalness = 0
  leaves.model = () => new LeafLight(v2.w.mul(D.z.mul(0.6).add(0.4)), D.w.mul(v3.w.oneMinus()), v3.w.oneMinus().mul((e.wet as N).mul(0.35).add(0.05)), v2.w.mul(0.55).add(0.45))
  const gs = pull(), leavesShadow = new MeshBasicNodeMaterial(); leavesShadow.name = 'plants-shadow'; leavesShadow.side = DoubleSide; leavesShadow.positionNode = gs.world; const sv = varying(vec4(gs.uv, gs.layer, gs.bark), 'vgS') as N; leavesShadow.maskNode = (texture(col, sv.xy) as N).depth(int(sv.z.add(0.5))).a.add(sv.w).greaterThan(0.4) as N
  // ---- far pictures ----
  const AZ = 8, picture = (dirTo: N, shadow: boolean) => {
    const i = int(attribute<'float'>('iP', 'float') as N) as N, tx = i.mul(int(2)) as N, W = int(plantW) as N, at = (k: N) => textureLoad(pt as any, ivec2(k.mod(W), k.div(W))) as N, A = at(tx).toVar() as N, B = at(tx.add(int(1))).toVar() as N, box = at(int(B.x.add(0.5)).add(int(plantHead(d)))).toVar() as N
    const foot = A.xyz, mid = vec3(foot.x, foot.y.add(box.y.add(box.z).mul(0.5).mul(A.w)), foot.z) as N, to = (shadow ? dirTo : (e.eye as N).sub(mid)) as N, dist = length(to) as N, hor = max(length(to.xz), 0.001) as N, f = to.xz.div(hor) as N, elev = to.y.div(max(dist, 0.001)) as N
    const thin = step(1.5, B.z) as N, own = B.z.sub(thin.mul(2)) as N, high = step(own.mul(0.22).add(0.24), elev) as N, el = mix(float(M.imp.els[0]), float(M.imp.els[1]), high) as N, se = sin(el) as N, ce = cos(el) as N
    const c = (attribute<'vec3'>('position', 'vec3') as N).xy as N, sy = box.z.sub(box.y).mul(0.5).mul(ce).add(box.x.mul(se)) as N, right = vec3(f.y, 0, f.x.negate()) as N, up = vec3(f.x.negate().mul(se), ce, f.y.negate().mul(se)) as N
    const end = box.w.mul(A.w).mul(330) as N, start = B.w as N, shrink = smoothstep(end, end.mul(0.8), dist) as N, on = shadow ? step(1, box.w.mul(A.w)) : shrink.mul(step(start.mul(0.98), dist)) as N
    const sway = shadow ? vec3(0) : blow(foot, c.y.mul(0.5).add(0.5).mul(box.z).mul(A.w), float(0.35), float(0), own, own, foot) as N
    const pos = mid.add(right.mul(c.x.mul(box.x).mul(A.w).mul(on))).add(up.mul(c.y.mul(sy).mul(A.w).mul(on))).add(sway.mul(on)) as N
    const az = fract(f.x.atan(f.y).sub(B.y.negate()).div(Math.PI * 2)).mul(AZ) as N, a0 = floor(az) as N, k0 = fract(az) as N, near1 = step(0.5, k0) as N, k = smoothstep(0.36, 0.5, min(k0, k0.oneMinus())).mul(0.5) as N, uvx = c.x.mul(0.5).add(0.5) as N, row = high.mul(0.5).add(c.y.mul(-0.5).add(0.5).mul(0.5)) as N
    const uvA = vec2(a0.add(near1).mod(AZ).add(uvx).div(AZ), row) as N, uvB = vec2(a0.add(near1.oneMinus()).mod(AZ).add(uvx).div(AZ), row) as N, /* A: nearest view; B: its neighbour, seen only in the narrow band where one gives way to the other */ h = c.y.mul(0.5).add(0.5).mul(box.z).mul(A.w) as N
    return { pos, uvA, uvB, k, layer: B.x, own, fIn: shadow ? float(1) : smoothstep(start, start.mul(1.08), dist), right, up, met: (vec3 as N)(vec2(c.x.mul(box.x), c.y.mul(sy)).mul(A.w).add(own.mul(7)), thin.mul(smoothstep(-0.4, -0.1, c.y))), f3: vec3(f.x.mul(ce), se, f.y.mul(ce)), h }
  }
  const q = picture(null, false), far = new PlantMaterial(), w1 = varying(vec4(q.uvA, q.uvB), 'viA') as N, w2 = varying(vec4(q.k, q.layer, q.own, q.fIn), 'viB') as N, R1 = varying(q.right, 'viR') as N, U1 = varying(q.up, 'viU') as N, F1 = varying(q.f3, 'viF') as N, il = int(w2.y.add(0.5)) as N
  const ca = (texture(ic, w1.xy) as N).depth(il).toVar('impA') as N, dX = dFdx(w1.xy) as N, dY = dFdy(w1.xy) as N, other = (t: N, own: N) => Fn(() => { const v = vec4(own).toVar(); If(w2.x.greaterThan(0.004), () => { v.assign((texture(t, w1.zw) as N).depth(il).grad(dX, dY)) }); return v })(),
    cb = other(ic, ca).toVar('impB') as N, da = (texture(id, w1.xy) as N).depth(il).toVar('impC') as N, db = other(id, da).toVar('impD') as N
  const wa = ca.a.mul(w2.x.oneMinus()).add(1e-4) as N, wb = cb.a.mul(w2.x) as N, mixA = (a: N, b: N) => a.mul(wa).add(b.mul(wb)).div(wa.add(wb)) as N, Df = mixA(da, db).toVar('impM') as N
  far.name = 'plants-far'; far.positionNode = q.pos; far.side = DoubleSide; far.alphaToCoverage = msaa; const fleck = flecks(), met = varying(q.met, 'viM') as N, tick = ((texture(fleck, met.xy.mul(0.42)) as N).r.sub(0.5) as N).toVar('impT') as N, farRgb = mixA(ca, cb).rgb.mul(tintOf(float(0.5), w2.z, float(0))).mul(tick.mul(1.1).add(1)) as N
  far.colorNode = Fn(() => { Discard(ign().greaterThan(w2.w)); const a0 = mix(ca.a, cb.a, w2.x) as N, a = cut(a0.add(tick.mul(a0.mul(a0.oneMinus()).mul(4)).mul(0.9)).sub(met.z.mul((clamp as N)(float(0.5).sub(tick.mul(6)), 0, 1))), w1.xy.mul(vec2(1, M.imp.h / M.imp.w)), M.imp.w).toVar(); Discard(a.lessThan(0.06)); return vec4(wetDark(farRgb), a) })()
  far.normalNode = transformNormalToView(normalize((() => { const n = Df.xy.mul(2).sub(1) as N, z = sqrt(max(float(0.05), float(1).sub(dot(n, n)))) as N; return R1.mul(n.x).add(U1.mul(n.y)).add(F1.mul(z)) as N })())) as N
  far.emissiveNode = farRgb.mul(varying(lampAt(q.pos, q.h).mul(dull(isLayer(q.layer, silver[0] ?? -9, silver[silver.length - 1] ?? -9))), 'viL')).mul(Df.z); far.roughness = 1; far.metalness = 0; far.model = () => new LeafLight(Df.z, Df.w, (e.wet as N).mul(0.1), Df.z.mul(0.6).add(0.4))
  const qs = picture(e.lightDir, true), farShadow = new MeshBasicNodeMaterial(); farShadow.name = 'plants-far-shadow'; farShadow.side = DoubleSide; farShadow.positionNode = qs.pos; const x1 = varying(vec3(qs.uvA, qs.layer), 'viS') as N; farShadow.maskNode = (texture(ic, x1.xy) as N).depth(int(x1.z.add(0.5))).a.greaterThan(0.4) as N
  // ---- grass: tufts of three crossed cards round the camera ----
  const grass = new PlantMaterial(), gA = attribute<'vec4'>('iA', 'vec4') as N, gB = attribute<'vec4'>('iB', 'vec4') as N, gp = attribute<'vec3'>('position', 'vec3') as N, gc = attribute<'vec2'>('uv', 'vec2') as N
  const gd = length(gA.xyz.sub(e.eye)) as N, grow = smoothstep(gB.w, gB.w.mul(0.72), gd) as N, gl = turn(gp.mul(vec3(gB.y, gB.y.mul(gB.z), gB.y)), gA.w) as N, tip = gc.y as N
  const away = gA.xyz.sub(e.eye) as N, near = smoothstep(1.5, 0.35, length(away.xz)).mul(u.push) as N, bend = vec3(away.x, 0, away.z).div(max(length(away.xz), 0.05)).mul(near.mul(0.22)).sub(vec3(0, near.mul(0.1), 0)) as N
  const gm = blow(gA.xyz, float(0), tip.mul(1.5), tip.mul(1.2), rnd(gA.x.add(gA.z)), rnd(gA.z), gp) as N, gw = gA.xyz.add(gl.mul(grow)).add(gm.add(bend).mul(tip).mul(gB.y.mul(1.6).min(1))) as N
  const y1 = varying(vec4(gc.x, gc.y.oneMinus(), floor(gB.x), fract(gB.x)), 'vtA') as N, y2 = varying(vec4(turn(vec3(gp.x, 0.55, gp.z).normalize(), gA.w), mix(float(0.45), float(1), tip)), 'vtB') as N, gi = int(y1.z.add(0.5)) as N, gs1 = (texture(col, y1.xy) as N).depth(gi).toVar('grS') as N, gd1 = (texture(dat, y1.xy) as N).depth(gi).toVar('grD') as N
  grass.name = 'grass'; grass.side = DoubleSide; grass.alphaToCoverage = msaa; grass.positionNode = gw; const gRgb = gs1.rgb.mul(tintOf(y1.w, y1.w, float(0))) as N
  grass.colorNode = Fn(() => { const a = cut(gs1.a, y1.xy, M.size).toVar(); Discard(a.lessThan(0.06)); return vec4(wetDark(gRgb), a) })(); grass.normalNode = transformNormalToView(normalize(y2.xyz)) as N; grass.roughness = 1; grass.metalness = 0; grass.emissiveNode = gRgb.mul(varying(lampAt(gA.xyz, float(0)), 'vtL')).mul(y2.w); grass.model = () => new LeafLight(y2.w, gd1.w, (e.wet as N).mul(0.25), y2.w)
  return { leaves, leavesShadow, far, farShadow, grass, plantTex: pt, u, dispose() { for (const t of [col, dat, ic, id, vt, pt, fleck]) t.dispose() } }
}
/** Texels of the plant table before the boxes of the models: two per plant, padded. Set by the system before the shaders are built. */
export const HEAD = { at: 0 }
const plantHead = (_: VegData) => HEAD.at
