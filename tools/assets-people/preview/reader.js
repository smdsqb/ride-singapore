// Reference reader and shader for public/assets/people (people.json, animals.json). Format: docs/research/people-assets.md.
import * as T from 'three/webgpu'
import { Fn, attribute, cross, dot, float, length, mix, select, texture, textureLoad, ivec2, transformNormalToView, uniform, varying, vec2, vec3, vec4, int, uint } from 'three/tsl'

const gunzip = async r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
export async function load(base, name) {
  const get = async f => { const r = await fetch(base + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r }
  const js = await (await get(name + '.json')).json(), [mesh, anim, img] = await Promise.all([get(js.mesh.file).then(gunzip), get(js.anim.file).then(gunzip), get(js.color.file).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))])
  const verts = new Uint32Array(mesh, 0, js.mesh.vertices * 6), index = new Uint16Array(mesh, js.mesh.indexOffset, js.mesh.indices)
  const tAnim = new T.DataTexture(new Uint16Array(anim), 64, js.anim.rows, T.RGBAFormat, T.HalfFloatType); tAnim.minFilter = tAnim.magFilter = T.LinearFilter; tAnim.needsUpdate = true
  const tColor = new T.Texture(img); tColor.flipY = false; tColor.colorSpace = T.SRGBColorSpace; tColor.generateMipmaps = true; tColor.minFilter = T.LinearMipmapLinearFilter; tColor.anisotropy = 4; tColor.needsUpdate = true
  const ib = new T.InterleavedBuffer(verts, 6), va = new T.InterleavedBufferAttribute(ib, 3, 0), vb = new T.InterleavedBufferAttribute(ib, 3, 3)
  return { js, verts, index, tAnim, tColor, va, vb, all: [...js.meshes, ...js.pieces], bytes: mesh.byteLength + anim.byteLength }
}
const lin = h => new T.Color().setHex(h, T.SRGBColorSpace)
/** One person (or piece): returns a mesh and pose(clip name, phase 0..1). */
export function person(P, m, lod, palette) {
  const l = m.lods[Math.min(lod, m.lods.length - 1)], g = new T.BufferGeometry(), abs = new Uint32Array(l.ni); for (let k = 0; k < l.ni; k++) abs[k] = P.index[l.i0 + k] + l.v0
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P.js.mesh.vertices * 3), 3)); g.setAttribute('va', P.va); g.setAttribute('vb', P.vb); g.setIndex(new T.BufferAttribute(abs, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2)
  const row = uniform(0), bmin = uniform(new T.Vector3(...m.box.min)), bsize = uniform(new T.Vector3(...m.box.size)), pal = new T.DataTexture(new Float32Array(64), 16, 1, T.RGBAFormat, T.FloatType)
  for (let i = 0; i < 16; i++) { const c = lin(palette?.[i] ?? 0xffffff); pal.image.data.set([c.r, c.g, c.b, 1], i * 4) } pal.needsUpdate = true
  const mat = new T.MeshStandardNodeMaterial({ roughness: 0.8, metalness: 0 }), vN = varying(vec3(0), 'vN'), vC = varying(vec4(0), 'vC'), vD = varying(vec4(0), 'vD'), vU = varying(vec2(0), 'vU')
  mat.positionNode = Fn(() => {
    const a = attribute('va', 'uvec3'), b = attribute('vb', 'uvec3'), u16 = (v, hi) => float(hi ? v.shiftRight(uint(16)) : v.bitAnd(uint(0xffff))).div(65535), u8 = (v, k) => float(v.shiftRight(uint(k * 8)).bitAnd(uint(255))), i8 = (v, k) => { const q = u8(v, k); return q.sub(select(q.greaterThan(127.5), 256, 0)).div(127) }
    const p = vec3(u16(a.x, false), u16(a.x, true), u16(a.y, false)).mul(bsize).add(bmin), n = vec3(i8(b.x, 0), i8(b.x, 1), i8(b.x, 2)), v = row.add(0.5).div(P.js.anim.rows)
    const bone = (j, k) => texture(P.tAnim, vec2(j.mul(2).add(k + 0.5).div(64), v)).level(0), r0 = bone(u8(b.y, 0), 0).toVar(), R = vec4(0).toVar(), D = vec4(0).toVar()
    for (let k = 0; k < 4; k++) { const j = u8(b.y, k), q = bone(j, 0).toVar(), w = u8(b.z, k).div(255).mul(select(dot(q, r0).lessThan(0), -1, 1)).toVar(); R.addAssign(q.mul(w)); D.addAssign(bone(j, 1).mul(w)) }
    const s = float(1).div(length(R)).toVar(); R.mulAssign(s); D.mulAssign(s); const turn = x => x.add(cross(R.xyz, cross(R.xyz, x).add(x.mul(R.w))).mul(2))
    vN.assign(turn(n)); const z = int(u8(a.y, 2)); vC.assign(vec4(textureLoad(pal, ivec2(z.mul(2), 0)).xyz, u8(a.y, 3).div(255))); vD.assign(vec4(textureLoad(pal, ivec2(z.mul(2).add(1), 0)).xyz, float(z))); vU.assign(vec2(u16(a.z, false), u16(a.z, true)))
    return turn(p).add(D.xyz.mul(R.w).sub(R.xyz.mul(D.w)).add(cross(R.xyz, D.xyz)).mul(2))
  })()
  const t = texture(P.tColor, vU), hair = vD.w.greaterThan(3.5).and(vD.w.lessThan(4.5)); mat.colorNode = vec4(t.rgb.mul(select(hair, vC.xyz, mix(vD.xyz, vC.xyz, t.a))), 1); mat.maskNode = hair.not().or(t.a.greaterThan(0.5)); mat.aoNode = vC.w; mat.normalNode = transformNormalToView(vN.normalize())
  const mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true
  const sk = P.js.skeletons[m.skel]; mesh.userData.pose = (name, ph) => { const c = sk.clips.find(q => q.name === name) ?? sk.clips[0]; row.value = sk.row0 + c.row0 + (c.loop ? (ph % 1) * c.n : Math.min(ph, 1) * (c.n - 1)); return c }
  return mesh
}
