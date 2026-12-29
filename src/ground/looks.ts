// What each surface is made of: two texture layers, how they mix, tints. Also the plain colours the far view uses.
// Pure data, shared by the material, the far-view bake and the tests.
import { SURF } from '../core/surfaces.ts'
import { SOLIDS, type Solid } from '../core/texindex.ts'
/** Texture layers by name. */
export const LAYER_OF: Record<string, Solid> = Object.fromEntries(SOLIDS.map(l => [l.name, l]))
export interface Look2 { a: string; tint?: [number, number, number]; bump?: number; rough?: number; /** second layer, share of ground it covers 0..1, softness of its edge */ b?: string; share?: number; soft?: number; tintB?: [number, number, number]; /** colour drift over tens of metres */ drift?: number }
const L: Record<string, Look2> = {
  none: { a: 'dust_gravel' }, hole: { a: 'dust_gravel' },
  // Tarmac by the photos, read against the grey card of tools/colour.py: 0.05 to 0.07 at IKEA (kv_4379673_437), near 0.1 on the flyover at Skyview if the towers shade it there as they do here (_392), 0.11 on Knowledge City Road in 2020 (kv3277305_0159); faintly blue but for the last.
  asphalt: { a: 'asphalt_worn', tint: [0.48, 0.53, 0.62], b: 'dust_gravel', share: 0.0, soft: 0.1, tintB: [0.86, 0.84, 0.8], drift: 0.2 },
  asphalt_old: { a: 'asphalt_worn', tint: [0.7, 0.71, 0.74], bump: 1.25, b: 'asphalt_cracked', share: 0.3, soft: 0.07, tintB: [0.72, 0.74, 0.76], drift: 0.32 },
  concrete: { a: 'concrete_road', tint: [0.92, 0.91, 0.88], b: 'dust_gravel', share: 0.06, soft: 0.12, drift: 0.2 },
  dirt: { a: 'dust_gravel', tint: [0.8, 0.74, 0.7], b: 'soil_red', share: 0.34, soft: 0.16, tintB: [0.95, 1.3, 1.4], drift: 0.3 },
  shoulder: { a: 'dust_gravel', tint: [0.7, 0.69, 0.7], b: 'soil_red', share: 0.24, soft: 0.14, tintB: [0.9, 1.25, 1.4], drift: 0.3 },
  footpath: { a: 'paver_zigzag', tint: [0.95, 0.93, 0.9], b: 'dust_gravel', share: 0.12, soft: 0.14, drift: 0.22 },
  kerb: { a: 'kerb_granite', b: 'dust_gravel', share: 0.0, soft: 0.1, drift: 0.12 },
  median: { a: 'soil_red', tint: [0.6, 0.86, 0.95], b: 'lawn', share: 0.6, soft: 0.12, drift: 0.2 },
  kerb_yb: { a: 'kerb_granite', drift: 0.08 }, kerb_bw: { a: 'kerb_granite', drift: 0.08 },
  median_hard: { a: 'concrete_road', tint: [0.86, 0.85, 0.82], b: 'dust_gravel', share: 0.2, soft: 0.14, drift: 0.2 },
  path: { a: 'footpath_tile', b: 'dust_gravel', share: 0.16, soft: 0.14, drift: 0.2 },
  plaza: { a: 'paver_zigzag', tint: [0.72, 0.92, 1.08], b: 'dust_gravel', share: 0.08, soft: 0.14, tintB: [0.74, 0.74, 0.76], drift: 0.2 } /* guess: forecourts get the common local paver, greyer than on footpaths */,
  plot: { a: 'concrete_road', tint: [0.86, 0.83, 0.78], b: 'dust_gravel', share: 0.55, soft: 0.1, drift: 0.34 },
  soil: { a: 'soil_red', tint: [0.86, 1.32, 1.5], b: 'grass_dry', share: 0.42, soft: 0.1, tintB: [0.62, 0.72, 0.7], drift: 0.34 },
  grass: { a: 'lawn', tint: [1.0, 1.0, 0.95], b: 'grass_dry', share: 0.3, soft: 0.16, drift: 0.3 },
  scrub: { a: 'grass_dry', tint: [0.5, 0.64, 0.52], b: 'soil_red', share: 0.3, soft: 0.1, tintB: [0.8, 1.25, 1.4], drift: 0.36 },
  rock: { a: 'granite_rock', b: 'grass_dry', share: 0.2, soft: 0.06, drift: 0.24 },
  water: { a: 'soil_red', tint: [0.4, 0.62, 0.62], b: 'dust_gravel', share: 0.3, soft: 0.2, drift: 0.2 },
  ballast: { a: 'stone_rubble', tint: [0.9, 0.88, 0.86], drift: 0.14 },
}
/** Asphalt of the cable bridge and its approaches, new in 2020, against that on the streets: 0.03 to 0.05, neutral. From dashcam photos of the cable bridge and its approaches (kv_3277305_100, _116, kv_3322917_176) against the grey card. */
export const DECK: [number, number, number] = [0.58, 0.6, 0.63]
/** Ids of deck structure, drawn by the same material. Not in the world files. */
export const ST = { CONCRETE: 22, CHEVRON: 23, STRIPES: 24, STEEL: 25, PANEL: 26, LIGHT: 27, SOFFIT: 28, BAND: 29, TRACK: 30, /** pipe rail painted black */ PIPE: 31 } as const
export const STRUCT_LOOK: Record<number, Look2> = {
  22: { a: 'concrete', tint: [1.12, 1.11, 1.08], drift: 0.12 }, 23: { a: 'kerb_granite', drift: 0.06 }, 24: { a: 'kerb_granite', drift: 0.06 }, 25: { a: 'galvanised', tint: [0.42, 0.42, 0.42], bump: 0.4 }, 26: { a: 'concrete', tint: [1.05, 1.03, 0.98], drift: 0.14 },
  27: { a: 'none', tint: [0.8, 0.8, 0.8], bump: 0 }, 28: { a: 'concrete', tint: [1.0, 0.99, 0.97], drift: 0.1 }, 29: { a: 'concrete', tint: [1.2, 1.19, 1.15], drift: 0.08 }, 30: { a: 'concrete', tint: [0.82, 0.8, 0.76], drift: 0.14 }, 31: { a: 'galvanised', tint: [0.045, 0.045, 0.047], bump: 0.4, rough: 1.1 },
}
/**
 * Trial `gx=aerial` (25 December 2026): colours judged by eye on the owner's aerial pictures (docs/research/apple-views.md), always as a ratio to the tarmac beside them, because those pictures set
 * their own exposure. Soil is orange-brown, not olive (02, 05, 07, 21); yards are grey concrete, not yellow (11, 19); pavers greyer (11, 13); bare hill ground brown between the bushes (03, 08).
 * Single values are good to about a third. Not seen in the game yet. The far overview keeps the old colours until it is baked again.
 */
export const AERIAL: Record<string, Partial<Look2>> = {
  soil: { tint: [1.1, 1.5, 1.75], share: 0.36 }, scrub: { tint: [0.55, 0.55, 0.55], share: 0.42, tintB: [0.95, 1.35, 1.5] }, median: { tint: [0.95, 1.25, 1.4], share: 0.45 },
  plot: { tint: [0.92, 0.95, 1.0], share: 0.3, tintB: [0.9, 0.98, 1.15] }, footpath: { tint: [0.95, 1.02, 1.08] }, grass: { tint: [0.85, 0.88, 0.8], share: 0.2 },
}
export function useAerial() { for (const k in AERIAL) Object.assign(looks[SURF[k]], AERIAL[k]) }
export const looks: Look2[] = (() => { const o: Look2[] = Array.from({ length: 32 }, () => L.none); for (const k in L) if (SURF[k] !== undefined) o[SURF[k]] = L[k]; for (const k in STRUCT_LOOK) o[+k] = STRUCT_LOOK[k]; return o })()
/** Average linear colour of a surface as the material draws it from afar. */
export function meanColour(id: number): [number, number, number] {
  const l = looks[id], a = LAYER_OF[l.a].mean, t = l.tint ?? [1, 1, 1], s = l.b ? l.share ?? 0 : 0, b = LAYER_OF[l.b ?? l.a].mean, tb = l.tintB ?? [1, 1, 1]
  return [0, 1, 2].map(i => a[i] * t[i] * (1 - s) + b[i] * tb[i] * s) as [number, number, number]
}
