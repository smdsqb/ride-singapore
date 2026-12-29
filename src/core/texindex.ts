// Texture library: which layer is what, how large it is in the world, and a loader. Written by tools/assets-tex/index.mjs;
// change the recipes there, not this file. Sources and licences: credits/textures.json. How and why: docs/research/textures.md.
//
// Three pairs of texture arrays: SOLID (tiling surfaces), LEAF (cut-outs), DECAL (marks laid over a surface).
//   A  sRGB colour, alpha = height (solid) or cover (leaf, decal)      B  normal x, normal y, roughness, AO (linear, 0..1)
// uv: v grows upwards (v = 0 is the bottom edge of the picture; no flipY). Normals: +x along u, +y along v. n.xy = b.rg * 2 - 1.
//
// Colour rule for SOLID: colour = a.rgb * mul. Grey materials are stored as pure grey with a linear mean of 0.5 and get their
// hue from `mul`; to paint one in your own colour use a.rgb * 2 * colour. Brick, soil, grass and other coloured ones have mul 1.
// Layer 0 is plain: white times your colour, flat, so geometry without a texture can use the same material.
//
// Download, full set: solid 8.9 MB, leaf 2.0 MB, decal 1.4 MB. Phone set: solid 2.3 MB, leaf 0.7 MB, decal 0.4 MB.
// GPU memory, full set: solid 61.2 MB, leaf 19.2 MB, decal 15.4 MB (uncompressed it would be 383.1 MB). Phone set: 23.9 MB.
import type { CompressedArrayTexture, WebGPURenderer } from 'three/webgpu'

export interface Solid { id: number; name: string; /** metres per tile */ m: number; /** linear rgb factor for the natural colour */ mul: number[]; /** linear mean of the finished colour */ mean: number[]; rough: number; metal: number; /** height span of alpha in metres, 0 = alpha unused */ depth: number; /** cover: 1 = paint, 0 = worn away */ alpha: 'height' | 'cover' | 'none'; /** meant to be painted: mul is a plain 2 */ tint: boolean }
export interface Leaf { id: number; name: string; /** metres covered by the card, width and height; the stem enters at the middle of the bottom edge */ size: number[]; /** u0, v0, u1, v1 of the part that is not empty: cut the card to this to save overdraw */ box: number[]; mean: number[]; /** share of the card that is leaf */ cover: number; rough: number }
export interface Decal { id: number; name: string; /** metres */ size: number[]; on: 'road' | 'wall' | 'any'; /** axis along which it repeats */ wrap: 'x' | 'y' | 'xy' | null; mean: number[] }

export const TEX = { none: 0, asphalt_fresh: 1, asphalt_worn: 2, asphalt_cracked: 3, concrete_road: 4, paver_zigzag: 5, footpath_tile: 6, tactile_yellow: 7, kerb_granite: 8, kerb_paint: 9, soil_red: 10, dust_gravel: 11, grass_dry: 12, lawn: 13, leaf_litter: 14, granite_rock: 15, stone_rubble: 16, plaster_clean: 17, plaster_stained: 18, plaster_old: 19, concrete: 20, brick: 21, granite_clad: 22, acp_panel: 23, ceramic_tile: 24, corrugated: 25, shutter: 26, rust: 27, galvanised: 28, plywood: 29, tarpaulin: 30, fabric: 31, bark_neem: 32, bark_peepal: 33, bark_palm: 34 } as const
export const SOLIDS: readonly Solid[] = [
  { id: 0, name: 'none', m: 2, mul: [2,2,2], mean: [0.5,0.5,0.5], rough: 0.667, metal: 0, depth: 0, alpha: 'none', tint: true },
  { id: 1, name: 'asphalt_fresh', m: 2.1, mul: [0.0994,0.0964,0.0934], mean: [0.0497,0.0482,0.0467], rough: 0.82, metal: 0, depth: 0.006, alpha: 'height', tint: false },
  { id: 2, name: 'asphalt_worn', m: 4, mul: [0.3063,0.2829,0.2394], mean: [0.1529,0.1413,0.1195], rough: 0.86, metal: 0, depth: 0.006, alpha: 'height', tint: false },
  { id: 3, name: 'asphalt_cracked', m: 2.6, mul: [0.2449,0.2201,0.1828], mean: [0.1223,0.1099,0.0913], rough: 0.9, metal: 0, depth: 0.012, alpha: 'height', tint: false },
  { id: 4, name: 'concrete_road', m: 3, mul: [0.6101,0.5664,0.5084], mean: [0.305,0.2831,0.2542], rough: 0.8, metal: 0, depth: 0.004, alpha: 'height', tint: false },
  { id: 5, name: 'paver_zigzag', m: 1.9, mul: [1,1,1], mean: [0.282,0.2052,0.16], rough: 0.88, metal: 0, depth: 0.012, alpha: 'height', tint: false },
  { id: 6, name: 'footpath_tile', m: 1.8, mul: [0.5164,0.4768,0.4031], mean: [0.2582,0.2384,0.2016], rough: 0.85, metal: 0, depth: 0.008, alpha: 'height', tint: false },
  { id: 7, name: 'tactile_yellow', m: 1.2, mul: [1,1,1], mean: [0.4525,0.2758,0.0443], rough: 0.8, metal: 0, depth: 0.006, alpha: 'height', tint: false },
  { id: 8, name: 'kerb_granite', m: 1, mul: [0.5167,0.4694,0.3964], mean: [0.2582,0.2346,0.1981], rough: 0.84, metal: 0, depth: 0.01, alpha: 'height', tint: false },
  { id: 9, name: 'kerb_paint', m: 2, mul: [2,2,2], mean: [0.5012,0.4999,0.4974], rough: 0.72, metal: 0, depth: 0.0004, alpha: 'cover', tint: true },
  { id: 10, name: 'soil_red', m: 2, mul: [1,1,1], mean: [0.2623,0.1022,0.0513], rough: 0.939, metal: 0, depth: 0.03, alpha: 'height', tint: false },
  { id: 11, name: 'dust_gravel', m: 2.5, mul: [1,1,1], mean: [0.3515,0.2542,0.1559], rough: 0.95, metal: 0, depth: 0.025, alpha: 'height', tint: false },
  { id: 12, name: 'grass_dry', m: 2, mul: [1,1,1], mean: [0.2961,0.2423,0.107], rough: 0.947, metal: 0, depth: 0.04, alpha: 'height', tint: false },
  { id: 13, name: 'lawn', m: 1.4, mul: [1,1,1], mean: [0.1144,0.1683,0.0395], rough: 0.876, metal: 0, depth: 0.03, alpha: 'height', tint: false },
  { id: 14, name: 'leaf_litter', m: 2, mul: [1,1,1], mean: [0.2051,0.1195,0.0595], rough: 0.85, metal: 0, depth: 0.03, alpha: 'height', tint: false },
  { id: 15, name: 'granite_rock', m: 3, mul: [1,1,1], mean: [0.2961,0.2542,0.2159], rough: 0.897, metal: 0, depth: 0.12, alpha: 'height', tint: false },
  { id: 16, name: 'stone_rubble', m: 2, mul: [1,1,1], mean: [0.2542,0.2232,0.1878], rough: 0.88, metal: 0, depth: 0.05, alpha: 'height', tint: false },
  { id: 17, name: 'plaster_clean', m: 2, mul: [2,2,2], mean: [0.5,0.5,0.5], rough: 0.85, metal: 0, depth: 0, alpha: 'none', tint: true },
  { id: 18, name: 'plaster_stained', m: 3, mul: [2,2,2], mean: [0.5,0.5,0.4999], rough: 0.88, metal: 0, depth: 0, alpha: 'none', tint: true },
  { id: 19, name: 'plaster_old', m: 3, mul: [2,2,2], mean: [0.5001,0.5,0.4997], rough: 0.88, metal: 0, depth: 0, alpha: 'none', tint: true },
  { id: 20, name: 'concrete', m: 2.7, mul: [0.6173,0.5733,0.5069], mean: [0.3086,0.2867,0.2535], rough: 0.82, metal: 0, depth: 0, alpha: 'none', tint: false },
  { id: 21, name: 'brick', m: 1.4, mul: [1,1,1], mean: [0.314,0.0999,0.0497], rough: 0.88, metal: 0, depth: 0.012, alpha: 'height', tint: false },
  { id: 22, name: 'granite_clad', m: 1.8, mul: [2,2,2], mean: [0.5,0.5,0.5], rough: 0.205, metal: 0, depth: 0, alpha: 'none', tint: true },
  { id: 23, name: 'acp_panel', m: 2.4, mul: [2,2,2], mean: [0.5005,0.4999,0.4992], rough: 0.407, metal: 0, depth: 0, alpha: 'none', tint: true },
  { id: 24, name: 'ceramic_tile', m: 1.6, mul: [2,2,2], mean: [0.5005,0.4999,0.4992], rough: 0.24, metal: 0, depth: 0, alpha: 'none', tint: true },
  { id: 25, name: 'corrugated', m: 2, mul: [2,2,2], mean: [0.5001,0.5,0.4999], rough: 0.501, metal: 0.6, depth: 0, alpha: 'none', tint: true },
  { id: 26, name: 'shutter', m: 2, mul: [2,2,2], mean: [0.5,0.5,0.5], rough: 0.5, metal: 0.4, depth: 0, alpha: 'none', tint: true },
  { id: 27, name: 'rust', m: 2.4, mul: [1,1,1], mean: [0.1529,0.0704,0.0409], rough: 0.78, metal: 0.25, depth: 0, alpha: 'none', tint: false },
  { id: 28, name: 'galvanised', m: 1, mul: [2,2,2], mean: [0.5,0.5,0.5], rough: 0.396, metal: 1, depth: 0, alpha: 'none', tint: true },
  { id: 29, name: 'plywood', m: 1, mul: [1,1,1], mean: [0.3763,0.2307,0.1022], rough: 0.72, metal: 0, depth: 0, alpha: 'none', tint: false },
  { id: 30, name: 'tarpaulin', m: 2, mul: [2,2,2], mean: [0.5,0.5,0.5], rough: 0.578, metal: 0, depth: 0, alpha: 'none', tint: true },
  { id: 31, name: 'fabric', m: 0.6, mul: [2,2,2], mean: [0.5,0.5,0.5], rough: 0.894, metal: 0, depth: 0, alpha: 'none', tint: true },
  { id: 32, name: 'bark_neem', m: 1.6, mul: [0.3533,0.2744,0.2068], mean: [0.1746,0.1356,0.1022], rough: 0.93, metal: 0, depth: 0, alpha: 'none', tint: false },
  { id: 33, name: 'bark_peepal', m: 1.8, mul: [0.61,0.5327,0.4245], mean: [0.305,0.2664,0.2122], rough: 0.86, metal: 0, depth: 0, alpha: 'none', tint: false },
  { id: 34, name: 'bark_palm', m: 1.3, mul: [0.6774,0.6038,0.4946], mean: [0.3372,0.3005,0.2462], rough: 0.88, metal: 0, depth: 0, alpha: 'none', tint: false },
]
export const LEAF = { neem: 0, gulmohar: 1, raintree: 2, peepal: 3, ashoka: 4, palm: 5, bougain_pink: 6, bougain_white: 7, shrub: 8, grass_green: 9, grass_straw: 10 } as const
export const LEAVES: readonly Leaf[] = [
  { id: 0, name: 'neem', size: [0.82,0.82], box: [0.035,0,0.99,0.889], mean: [0.0899,0.157,0.0288], cover: 0.225, rough: 0.583 },
  { id: 1, name: 'gulmohar', size: [0.91,0.91], box: [0.018,0,0.99,0.66], mean: [0.1273,0.2304,0.0439], cover: 0.249, rough: 0.564 },
  { id: 2, name: 'raintree', size: [0.83,0.83], box: [0.023,0,0.992,0.658], mean: [0.0677,0.1223,0.0237], cover: 0.236, rough: 0.562 },
  { id: 3, name: 'peepal', size: [0.87,0.87], box: [0.057,0,0.99,0.668], mean: [0.1386,0.2467,0.0587], cover: 0.158, rough: 0.596 },
  { id: 4, name: 'ashoka', size: [0.64,0.64], box: [0.219,0,0.795,0.986], mean: [0.0658,0.1339,0.0239], cover: 0.219, rough: 0.559 },
  { id: 5, name: 'palm', size: [1.65,3.52], box: [0.104,0,0.902,0.988], mean: [0.0859,0.1487,0.0337], cover: 0.137, rough: 0.601 },
  { id: 6, name: 'bougain_pink', size: [0.5,0.5], box: [0.193,0,0.832,0.98], mean: [0.5137,0.0546,0.1733], cover: 0.33, rough: 0.564 },
  { id: 7, name: 'bougain_white', size: [0.5,0.5], box: [0.17,0,0.889,0.979], mean: [0.5951,0.5854,0.4901], cover: 0.325, rough: 0.564 },
  { id: 8, name: 'shrub', size: [0.71,0.71], box: [0.051,0,0.992,0.691], mean: [0.1164,0.2133,0.0343], cover: 0.279, rough: 0.573 },
  { id: 9, name: 'grass_green', size: [0.66,0.66], box: [0.172,0,0.99,0.535], mean: [0.137,0.2225,0.0377], cover: 0.111, rough: 0.595 },
  { id: 10, name: 'grass_straw', size: [0.8,0.8], box: [0.063,0,0.99,0.545], mean: [0.3171,0.2583,0.0859], cover: 0.131, rough: 0.592 },
]
export const DECAL = { crack_long: 0, crack_web: 1, oil_spot: 2, oil_lane: 3, patch_cut: 4, patch_rough: 5, trench: 6, manhole_round: 7, manhole_square: 8, drain_grate: 9, skid: 10, tyre_print: 11, wet_patch: 12, pothole: 13, edge_break: 14, dust_film: 15, paan: 16, leak_streaks: 17, leak_pipe: 18, grime_base: 19, poster_blank: 20, poster_ink: 21 } as const
export const DECALS: readonly Decal[] = [
  { id: 0, name: 'crack_long', size: [1,4], on: 'road', wrap: 'y', mean: [0.0584,0.0495,0.0365] },
  { id: 1, name: 'crack_web', size: [2,2], on: 'road', wrap: null, mean: [0.0288,0.0237,0.0172] },
  { id: 2, name: 'oil_spot', size: [1.2,1.2], on: 'road', wrap: null, mean: [0.0115,0.009,0.0065] },
  { id: 3, name: 'oil_lane', size: [0.8,3.2], on: 'road', wrap: 'y', mean: [0.0117,0.0091,0.0066] },
  { id: 4, name: 'patch_cut', size: [1.6,2.4], on: 'road', wrap: null, mean: [0.062,0.0554,0.0493] },
  { id: 5, name: 'patch_rough', size: [2,2], on: 'road', wrap: null, mean: [0.0987,0.0793,0.0658] },
  { id: 6, name: 'trench', size: [0.9,3.6], on: 'road', wrap: 'y', mean: [0.1337,0.1134,0.095] },
  { id: 7, name: 'manhole_round', size: [0.7,0.7], on: 'road', wrap: null, mean: [0.2162,0.1845,0.1465] },
  { id: 8, name: 'manhole_square', size: [0.75,0.75], on: 'road', wrap: null, mean: [0.2005,0.1702,0.1348] },
  { id: 9, name: 'drain_grate', size: [0.6,0.45], on: 'road', wrap: null, mean: [0.0597,0.0417,0.0297] },
  { id: 10, name: 'skid', size: [0.24,5], on: 'road', wrap: null, mean: [0.0105,0.0089,0.0069] },
  { id: 11, name: 'tyre_print', size: [0.3,1.2], on: 'road', wrap: 'y', mean: [0.2916,0.1902,0.1023] },
  { id: 12, name: 'wet_patch', size: [2,2], on: 'road', wrap: null, mean: [0.0155,0.0128,0.0095] },
  { id: 13, name: 'pothole', size: [1.1,1.1], on: 'road', wrap: null, mean: [0.1046,0.0823,0.0612] },
  { id: 14, name: 'edge_break', size: [2.4,0.6], on: 'road', wrap: null, mean: [0.147,0.1274,0.1046] },
  { id: 15, name: 'dust_film', size: [3,3], on: 'any', wrap: 'xy', mean: [0.4145,0.2958,0.176] },
  { id: 16, name: 'paan', size: [0.5,0.5], on: 'any', wrap: null, mean: [0.1324,0.0239,0.0109] },
  { id: 17, name: 'leak_streaks', size: [3,1.5], on: 'wall', wrap: 'x', mean: [0.044,0.0394,0.0282] },
  { id: 18, name: 'leak_pipe', size: [0.4,1.6], on: 'wall', wrap: null, mean: [0.0908,0.0792,0.0442] },
  { id: 19, name: 'grime_base', size: [3,0.75], on: 'wall', wrap: 'x', mean: [0.1766,0.0918,0.0511] },
  { id: 20, name: 'poster_blank', size: [0.6,0.9], on: 'wall', wrap: null, mean: [0.541,0.4975,0.3994] },
  { id: 21, name: 'poster_ink', size: [0.6,0.9], on: 'wall', wrap: null, mean: [0.4934,0.428,0.3027] },
]
/** One vec4 per solid layer for a uniform array: 1 / metres, then mul. */
export const solidTable = () => { const o = new Float32Array(SOLIDS.length * 4); SOLIDS.forEach((s, i) => o.set([1 / s.m, ...s.mul], i * 4)); return o }

export interface TexPart { name: string; layers: number[]; /** [quality][A, B] -> [path, bytes]; quality 0 = full, 1 = phone */ files: [string, number][][] }
export interface TexSet { count: number; sizeA: number; sizeB: number; parts: TexPart[] }
export const TEX_SETS: Record<'solid' | 'leaf' | 'decal', TexSet> = {
  solid: { count: 35, sizeA: 1024, sizeB: 512, parts: [
    {"name":"road","layers":[0,1,2,3,4,5,6,7,8,9],"files":[[["assets/tex/solid-road.a.ktx2",2526516],["assets/tex/solid-road.b.ktx2",493439]],[["assets/tex/solid-road.a.s.ktx2",651079],["assets/tex/solid-road.b.s.ktx2",121527]]]},
    {"name":"ground","layers":[10,11,12,13,14,15,16],"files":[[["assets/tex/solid-ground.a.ktx2",2074521],["assets/tex/solid-ground.b.ktx2",658531]],[["assets/tex/solid-ground.a.s.ktx2",516452],["assets/tex/solid-ground.b.s.ktx2",171040]]]},
    {"name":"wall","layers":[17,18,19,20,21,22,23,24],"files":[[["assets/tex/solid-wall.a.ktx2",1064317],["assets/tex/solid-wall.b.ktx2",278208]],[["assets/tex/solid-wall.a.s.ktx2",273007],["assets/tex/solid-wall.b.s.ktx2",70945]]]},
    {"name":"misc","layers":[25,26,27,28,29,30,31,32,33,34],"files":[[["assets/tex/solid-misc.a.ktx2",1343164],["assets/tex/solid-misc.b.ktx2",510308]],[["assets/tex/solid-misc.a.s.ktx2",334576],["assets/tex/solid-misc.b.s.ktx2",133019]]]},
  ] },
  leaf: { count: 11, sizeA: 1024, sizeB: 512, parts: [
    {"name":"trees","layers":[0,1,2,3,4,5],"files":[[["assets/tex/leaf-trees.a.ktx2",951388],["assets/tex/leaf-trees.b.ktx2",214453]],[["assets/tex/leaf-trees.a.s.ktx2",306203],["assets/tex/leaf-trees.b.s.ktx2",85396]]]},
    {"name":"plants","layers":[6,7,8,9,10],"files":[[["assets/tex/leaf-plants.a.ktx2",678424],["assets/tex/leaf-plants.b.ktx2",186589]],[["assets/tex/leaf-plants.a.s.ktx2",229179],["assets/tex/leaf-plants.b.s.ktx2",76722]]]},
  ] },
  decal: { count: 22, sizeA: 512, sizeB: 512, parts: [
    {"name":"all","layers":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21],"files":[[["assets/tex/decal-all.a.ktx2",925625],["assets/tex/decal-all.b.ktx2",485082]],[["assets/tex/decal-all.a.s.ktx2",289500],["assets/tex/decal-all.b.s.ktx2",155322]]]},
  ] },
}

/** Skies. All are turned so that the sun stands at +x (u = 0.5 of a three.js equirect map); turn them by the wanted sun bearing.
 *  sunDir points to the sun in that frame (y up). Colours are linear. The sun disc is cut out of both images: light it yourself. */
export interface Sky { name: string; /** 512x256, RGBE, for lighting; sun removed */ light: string; /** background, sRGB; linear colour = decoded * scale */ back: string; backPhone: string; scale: number; sunElevation: number; sunDir: number[]; sunColor: number[]; /** sun irradiance on a facing plane divided by sky irradiance on the ground */ sunToSky: number; /** mean sky radiance seen from flat ground, linear rgb */ ambient: number[]; horizon: number[]; zenith: number[]; bytes: number[] }
export const SKIES: readonly Sky[] = [
  {"name":"haze","light":"assets/sky/haze.hdr","back":"assets/sky/haze.avif","backPhone":"assets/sky/haze.s.avif","scale":4.386,"sunElevation":40.1,"sunDir":[0.764,0.645,0],"sunColor":[1,0.932,0.843],"sunToSky":9.49,"ambient":[0.784,1.021,1.429],"horizon":[1.716,1.804,1.89],"zenith":[0.515,0.696,1.032],"bytes":[149505,20200,5881]},
  {"name":"cloudy","light":"assets/sky/cloudy.hdr","back":"assets/sky/cloudy.avif","backPhone":"assets/sky/cloudy.s.avif","scale":6.583,"sunElevation":47.9,"sunDir":[0.671,0.742,0],"sunColor":[0.991,1,0.912],"sunToSky":3.29,"ambient":[0.845,0.998,1.48],"horizon":[1.075,1.134,1.309],"zenith":[1.585,1.665,1.997],"bytes":[202427,150450,53544]},
  {"name":"warm","light":"assets/sky/warm.hdr","back":"assets/sky/warm.avif","backPhone":"assets/sky/warm.s.avif","scale":11.679,"sunElevation":10.1,"sunDir":[0.985,0.175,0],"sunColor":[1,0.695,0.272],"sunToSky":3.99,"ambient":[0.766,1.04,1.296],"horizon":[2.98,2.647,2.033],"zenith":[0.323,0.494,0.696],"bytes":[155395,23975,6758]},
  {"name":"monsoon","light":"assets/sky/monsoon.hdr","back":"assets/sky/monsoon.avif","backPhone":"assets/sky/monsoon.s.avif","scale":2.155,"sunElevation":0,"sunDir":[0,1,0],"sunColor":[0,0,0],"sunToSky":0,"ambient":[1.007,0.998,1.002],"horizon":[0.528,0.5,0.471],"zenith":[1.262,1.254,1.262],"bytes":[201604,85378,29561]},
  {"name":"night","light":"assets/sky/night.hdr","back":"assets/sky/night.avif","backPhone":"assets/sky/night.s.avif","scale":21.196,"sunElevation":0,"sunDir":[0,1,0],"sunColor":[0,0,0],"sunToSky":0,"ambient":[1.03,0.976,1.154],"horizon":[8.749,6.64,4.807],"zenith":[0.476,0.533,0.78],"bytes":[197342,51055,18796]},
]

/** Loads one set into a pair of array textures. `open` resolves when the first part is in (layers still on their way show as
 *  that part's first layer, which is the plain one in SOLID); `ready` when all of them are. Call pump() once a frame: it hands the
 *  waiting layers to the GPU a few at a time, so streaming never costs more than `maxBytes` in one frame. */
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
