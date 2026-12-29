#!/usr/bin/env node
// Writes src/core/texindex.ts and credits/textures.json from the layer lists, the build notes and the shipped files.
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, RAW, WORK } from './lib.mjs'
import { PACK, LISTS } from './encode.mjs'
const DIR = path.join(ROOT, 'public/assets/tex'), size = f => { try { return fs.statSync(path.join(DIR, f)).size } catch { return 0 } }, j = f => JSON.parse(fs.readFileSync(f, 'utf8'))
const r4 = v => +v.toFixed(4), S = JSON.stringify, sets = {}, used = new Map(), lines = {}, tot = {}
for (const set of ['solid', 'leaf', 'decal']) {
  let list; try { list = await LISTS[set]() } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; continue }
  const P = PACK[set], parts = [...new Set(list.map(l => l.part))]
  sets[set] = { count: list.length, sizeA: P.base, sizeB: P.base >> P.bAt, parts: parts.map(p => ({ name: p, layers: list.map((l, i) => l.part === p ? i : -1).filter(i => i >= 0), files: [['a', 'b'], ['a.s', 'b.s']].map(v => v.map(k => [`assets/tex/${set}-${p}.${k}.ktx2`, size(`${set}-${p}.${k}.ktx2`)])) })) }
  const gpu = (b, n) => { let t = 0; for (let w = b; w >= 1; w >>= 1) t += Math.max(1, w / 4) ** 2 * 16; return t * n }
  tot[set] = { full: sets[set].parts.reduce((a, p) => a + p.files[0][0][1] + p.files[0][1][1], 0), phone: sets[set].parts.reduce((a, p) => a + p.files[1][0][1] + p.files[1][1][1], 0), gpu: gpu(P.base, list.length) + gpu(P.base >> P.bAt, list.length), gpuPhone: gpu(P.base >> 1, list.length) + gpu(P.base >> P.bAt + 1, list.length), raw: (P.base ** 2 + (P.base >> P.bAt) ** 2) * 4 * 4 / 3 * list.length }
  lines[set] = list.map((l, i) => { const n = j(path.join(WORK, set, l.name + '.json')); for (const s of l.src) (used.get(s) ?? used.set(s, []).get(s)).push(l.name); const q = v => v.map(r4)
    if (set === 'solid') return `  { id: ${i}, name: '${l.name}', m: ${l.m}, mul: ${S(q(n.mul))}, mean: ${S(q(n.mean))}, rough: ${r4(n.rough)}, metal: ${l.metal ?? 0}, depth: ${l.flatH ? 0 : l.depth}, alpha: '${l.mask ? 'cover' : l.flatH ? 'none' : 'height'}', tint: ${!!l.neutral} },`
    const box = set === 'leaf' && (() => { const b = fs.readFileSync(path.join(WORK, set, l.name + '.A.1.raw')), w = 512, o = [1, 1, 0, 0]; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (b[(y * w + x) * 4 + 3] > 60) { o[0] = Math.min(o[0], x / w); o[1] = Math.min(o[1], y / w); o[2] = Math.max(o[2], (x + 1) / w); o[3] = Math.max(o[3], (y + 1) / w) } return o.map(v => +v.toFixed(3)) })()
    if (set === 'leaf') return `  { id: ${i}, name: '${l.name}', size: ${S(l.size.map(v => +(v / (n.fit ?? 1)).toFixed(2)))}, box: ${S(box)}, mean: ${S(q(n.mean))}, cover: ${n.hmean}, rough: ${r4(n.rough)} },`
    return `  { id: ${i}, name: '${l.name}', size: ${S(l.size)}, on: '${l.on}', wrap: ${l.wrap ? `'${l.wrap}'` : 'null'}, mean: ${S(q(n.mean))} },` })
}
const sky = fs.existsSync(path.join(ROOT, 'public/assets/sky/skies.json')) ? j(path.join(ROOT, 'public/assets/sky/skies.json')) : null
const names = (set, v) => `export const ${v} = { ${(lines[set] ?? []).map((l, i) => `${l.match(/name: '(\w+)'/)[1]}: ${i}`).join(', ')} } as const`
const mb = v => (v / 1e6).toFixed(1)
const out = `// Texture library: which layer is what, how large it is in the world, and a loader. Written by tools/assets-tex/index.mjs;
// change the recipes there, not this file. Sources and licences: credits/textures.json. How and why: docs/research/textures.md.
//
// Three pairs of texture arrays: SOLID (tiling surfaces), LEAF (cut-outs), DECAL (marks laid over a surface).
//   A  sRGB colour, alpha = height (solid) or cover (leaf, decal)      B  normal x, normal y, roughness, AO (linear, 0..1)
// uv: v grows upwards (v = 0 is the bottom edge of the picture; no flipY). Normals: +x along u, +y along v. n.xy = b.rg * 2 - 1.
//
// Colour rule for SOLID: colour = a.rgb * mul. Grey materials are stored as pure grey with a linear mean of 0.5 and get their
// hue from \`mul\`; to paint one in your own colour use a.rgb * 2 * colour. Brick, soil, grass and other coloured ones have mul 1.
// Layer 0 is plain: white times your colour, flat, so geometry without a texture can use the same material.
//
// Download, full set: ${Object.entries(tot).map(([k, t]) => `${k} ${mb(t.full)} MB`).join(', ')}. Phone set: ${Object.entries(tot).map(([k, t]) => `${k} ${mb(t.phone)} MB`).join(', ')}.
// GPU memory, full set: ${Object.entries(tot).map(([k, t]) => `${k} ${mb(t.gpu)} MB`).join(', ')} (uncompressed it would be ${mb(Object.values(tot).reduce((a, t) => a + t.raw, 0))} MB). Phone set: ${mb(Object.values(tot).reduce((a, t) => a + t.gpuPhone, 0))} MB.
import type { CompressedArrayTexture, WebGPURenderer } from 'three/webgpu'

export interface Solid { id: number; name: string; /** metres per tile */ m: number; /** linear rgb factor for the natural colour */ mul: number[]; /** linear mean of the finished colour */ mean: number[]; rough: number; metal: number; /** height span of alpha in metres, 0 = alpha unused */ depth: number; /** cover: 1 = paint, 0 = worn away */ alpha: 'height' | 'cover' | 'none'; /** meant to be painted: mul is a plain 2 */ tint: boolean }
export interface Leaf { id: number; name: string; /** metres covered by the card, width and height; the stem enters at the middle of the bottom edge */ size: number[]; /** u0, v0, u1, v1 of the part that is not empty: cut the card to this to save overdraw */ box: number[]; mean: number[]; /** share of the card that is leaf */ cover: number; rough: number }
export interface Decal { id: number; name: string; /** metres */ size: number[]; on: 'road' | 'wall' | 'any'; /** axis along which it repeats */ wrap: 'x' | 'y' | 'xy' | null; mean: number[] }

${names('solid', 'TEX')}
export const SOLIDS: readonly Solid[] = [
${(lines.solid ?? []).join('\n')}
]
${names('leaf', 'LEAF')}
export const LEAVES: readonly Leaf[] = [
${(lines.leaf ?? []).join('\n')}
]
${names('decal', 'DECAL')}
export const DECALS: readonly Decal[] = [
${(lines.decal ?? []).join('\n')}
]
/** One vec4 per solid layer for a uniform array: 1 / metres, then mul. */
export const solidTable = () => { const o = new Float32Array(SOLIDS.length * 4); SOLIDS.forEach((s, i) => o.set([1 / s.m, ...s.mul], i * 4)); return o }

export interface TexPart { name: string; layers: number[]; /** [quality][A, B] -> [path, bytes]; quality 0 = full, 1 = phone */ files: [string, number][][] }
export interface TexSet { count: number; sizeA: number; sizeB: number; parts: TexPart[] }
export const TEX_SETS: Record<'solid' | 'leaf' | 'decal', TexSet> = {
${['solid', 'leaf', 'decal'].map(s => `  ${s}: ${sets[s] ? `{ count: ${sets[s].count}, sizeA: ${sets[s].sizeA}, sizeB: ${sets[s].sizeB}, parts: [\n${sets[s].parts.map(p => '    ' + S(p) + ',').join('\n')}\n  ] }` : '{ count: 0, sizeA: 0, sizeB: 0, parts: [] }'},`).join('\n')}
}
${sky ? `
/** Skies. All are turned so that the sun stands at +x (u = 0.5 of a three.js equirect map); turn them by the wanted sun bearing.
 *  sunDir points to the sun in that frame (y up). Colours are linear. The sun disc is cut out of both images: light it yourself. */
export interface Sky { name: string; /** 512x256, RGBE, for lighting; sun removed */ light: string; /** background, sRGB; linear colour = decoded * scale */ back: string; backPhone: string; scale: number; sunElevation: number; sunDir: number[]; sunColor: number[]; /** sun irradiance on a facing plane divided by sky irradiance on the ground */ sunToSky: number; /** mean sky radiance seen from flat ground, linear rgb */ ambient: number[]; horizon: number[]; zenith: number[]; bytes: number[] }
export const SKIES: readonly Sky[] = [
${sky.map(({ id, by, note, ...s }) => '  ' + S(s) + ',').join('\n')}
]
` : ''}
/** Loads one set into a pair of array textures. \`open\` resolves when the first part is in (layers still on their way show as
 *  that part's first layer, which is the plain one in SOLID); \`ready\` when all of them are. Call pump() once a frame: it hands the
 *  waiting layers to the GPU a few at a time, so streaming never costs more than \`maxBytes\` in one frame. */
export class TexArrays {
  a!: CompressedArrayTexture; b!: CompressedArrayTexture; ready!: Promise<void>; private set: TexSet; private queue: number[] = []; private left = 0; private done = 0
  private constructor(set: TexSet) { this.set = set }
  static async open(renderer: WebGPURenderer, set: TexSet, url: (path: string) => string, phone = false, anisotropy = 8, /** unpackers side by side; each takes some 40 MB */ helpers = 3): Promise<TexArrays> {
    const [{ CompressedArrayTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter }, { KTX2Loader }] = await Promise.all([import('three/webgpu'), import('three/addons/loaders/KTX2Loader.js')])
    const L = new KTX2Loader().setTranscoderPath(url('assets/tex/basis/')).setWorkerLimit(helpers).detectSupport(renderer as any), T = new TexArrays(set), q = phone ? 1 : 0; T.left = set.parts.length
    const make = (src: any) => { // full-size array, every layer a copy of the first one
      const n = src.image.depth as number, mips = src.mipmaps.map((m: any) => { const s = m.data.byteLength / n, d = new Uint8Array(s * set.count); for (let i = 0; i < set.count; i++) d.set(m.data.subarray(0, s), i * s); return { data: d, width: m.width, height: m.height } })
      const t = new CompressedArrayTexture(mips, src.image.width, src.image.height, set.count, src.format, src.type); t.colorSpace = src.colorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = anisotropy; t.generateMipmaps = false; t.needsUpdate = true; return t
    }
    const put = (dst: any, src: any, layers: number[]) => { if (dst.format !== src.format) throw new Error('texture parts came out in different formats'); src.mipmaps.forEach((m: any, k: number) => { const s = m.data.byteLength / src.image.depth; layers.forEach((l, i) => dst.mipmaps[k].data.set(m.data.subarray(i * s, i * s + s), l * s)) }) }
    const part = async (p: TexPart) => { const [a, b] = await Promise.all(p.files[q].map(f => L.loadAsync(url(f[0])))) as any[]; if (!T.a) { T.a = make(a); T.b = make(b); put(T.a, a, p.layers); put(T.b, b, p.layers) } else { put(T.a, a, p.layers); put(T.b, b, p.layers); T.queue.push(...p.layers) } T.left--; a.dispose(); b.dispose() }
    await part(set.parts[0]); T.ready = Promise.all(set.parts.slice(1).map(part)).then(() => { L.dispose() }); T.ready.catch(() => {}); return T
  }
  /** Returns true once everything is on the GPU; the copies in main memory are then let go. */
  pump(maxBytes = 2e6): boolean {
    const size = (t: any) => t.mipmaps.reduce((s: number, m: any) => s + m.data.byteLength, 0) / this.set.count
    if (this.queue.length) { let room = maxBytes; const one = size(this.a) + size(this.b); do { const l = this.queue.shift()!; this.a.addLayerUpdate(l); this.b.addLayerUpdate(l); room -= one } while (this.queue.length && room >= one); this.a.needsUpdate = this.b.needsUpdate = true; this.done = 0; return false }
    if (this.left) return false
    if (this.done < 3) { this.done++; return false } // give the renderer time to have used the last ones
    if (this.done === 3) { this.done++; for (const t of [this.a, this.b] as any[]) for (const m of t.mipmaps) m.data = new Uint8Array(0) }
    return true
  }
}
`
fs.writeFileSync(path.join(ROOT, 'src/core/texindex.ts'), out)
// ---- credits
const LIC = { licence: 'CC0 1.0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' }, cred = []
for (const [s, layers] of [...used].sort()) { const [k, id] = s.split(':'), o = j(path.join(RAW, id, 'ok.json')); cred.push({ title: o.name, author: o.authors.join(', '), source: k === 'ph' ? `https://polyhaven.com/a/${id}` : `https://ambientcg.com/a/${id}`, ...LIC, changes: `Resampled, brightness evened, recoloured and packed into KTX2 arrays. Used in: ${[...new Set(layers)].join(', ')}`, files: ['public/assets/tex/*.ktx2'] }) }
for (const s of sky ?? []) { const o = j(path.join(RAW, 'hdri', s.id ?? s.src, 'ok_4k.json')); cred.push({ title: o.name + ' (HDRI)', author: o.authors.join(', '), source: `https://polyhaven.com/a/${o.id}`, ...LIC, changes: `Sun cut out, turned, ${s.note ?? 'graded'}, saved as RGBE and AVIF. Sky "${s.name}"`, files: [`public/${s.light}`, `public/${s.back}`, `public/${s.backPhone}`] }) }
cred.push({ title: 'Basis Universal transcoder', author: 'Binomial LLC', source: 'https://github.com/BinomialLLC/basis_universal', licence: 'Apache License 2.0', licenceUrl: 'https://www.apache.org/licenses/LICENSE-2.0', changes: 'None; the copy that ships with three.js', files: ['public/assets/tex/basis/basis_transcoder.js', 'public/assets/tex/basis/basis_transcoder.wasm'] })
fs.writeFileSync(path.join(ROOT, 'credits/textures.json'), '[\n' + cred.map(c => '  ' + S(c)).join(',\n') + '\n]\n')
// ---- tables in the dossier
const DOC = path.join(ROOT, 'docs/research/textures.md'), put = (t, tag, body) => t.replace(new RegExp(`<!-- ${tag} -->[\\s\\S]*<!-- /${tag} -->`), () => `<!-- ${tag} -->\n${body}\n<!-- /${tag} -->`), link = s => { const [k, id] = s.split(':'); return `[${id}](${k === 'ph' ? 'https://polyhaven.com/a/' : 'https://ambientcg.com/a/'}${id})` }
const rows = []; for (const set of Object.keys(sets)) { rows.push('', `### ${set}`, '', '| id | name | metres | source | in code |', '|---|---|---|---|---|'); for (const [i, l] of (await LISTS[set]()).entries()) rows.push(`| ${i} | ${l.name} | ${set === 'solid' ? l.m : lines[set][i].match(/size: \[([^\]]+)/)[1].replace(',', ' x ')} | ${l.src.map(link).join(', ') || '-'} | ${l.made ?? ''} |`) }
if (sky) { rows.push('', '### skies', '', '| name | source | sun height | sun colour (linear) | sun : sky | horizon | zenith | note |', '|---|---|---|---|---|---|---|---|'); for (const s of sky) rows.push(`| ${s.name} | [${s.id}](https://polyhaven.com/a/${s.id}) | ${s.sunToSky ? s.sunElevation + '\u00b0' : 'no sun'} | ${s.sunToSky ? s.sunColor.join(', ') : '-'} | ${s.sunToSky || '-'} | ${s.horizon.join(', ')} | ${s.zenith.join(', ')} | ${s.note} |`); rows.push('', 'Sun : sky is sunlight on a plane facing the sun over skylight on level ground. Horizon and zenith are radiance where the mean sky is 1.') }
const sz = ['Shipped sizes, and GPU memory with all mips (computed from the formats: ETC2 RGBA and BC7 both take 1 byte a texel):', '', '| set | download | phone set | GPU | phone GPU | GPU if WebP or AVIF |', '|---|---|---|---|---|---|', ...Object.entries(tot).map(([k, t]) => `| ${k} | ${mb(t.full)} MB | ${mb(t.phone)} MB | ${mb(t.gpu)} MB | ${mb(t.gpuPhone)} MB | ${mb(t.raw)} MB |`)]
if (sky) sz.push(`| skies, all ${sky.length} | ${mb(sky.reduce((a, s) => a + s.bytes[0] + s.bytes[1], 0))} MB | ${mb(sky.reduce((a, s) => a + s.bytes[0] + s.bytes[2], 0))} MB | 33.6 MB for one background | 8.4 MB | same |`)
if (fs.existsSync(DOC)) fs.writeFileSync(DOC, put(put(fs.readFileSync(DOC, 'utf8'), 'table', rows.join('\n').trim()), 'sizes', sz.join('\n')))
for (const [k, t] of Object.entries(tot)) console.log(k, `full ${mb(t.full)} MB, phone ${mb(t.phone)} MB, GPU ${mb(t.gpu)} MB, phone GPU ${mb(t.gpuPhone)} MB, uncompressed ${mb(t.raw)} MB`)
console.log(`${cred.length} credits`)
