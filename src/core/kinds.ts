// Kinds of standing things in public/world/scatter. Numbers are part of the data format: append, never renumber.
// A line in scatter files is [kind, x, y, z, heading, scale, seed].

// ---- plants (1..99): owned by src/veg, placed by pipeline/scatter_plants.py into scatter/plants_<i>_<j>.json ----
export interface PlantKind { id: number; key: string; /** metres, at scale 1 */ h: number; /** trunk radius for collisions, 0 = ride through */ r: number; /** false: shrubs, hedges, pots */ tree: boolean }
export const PLANTS: readonly PlantKind[] = [
  { id: 1, key: 'neem', h: 8.4, r: 0.2, tree: true }, { id: 2, key: 'gulmohar', h: 7.2, r: 0.22, tree: true }, { id: 3, key: 'raintree', h: 11, r: 0.38, tree: true },
  { id: 4, key: 'peepal', h: 11, r: 0.36, tree: true }, { id: 5, key: 'banyan', h: 9.6, r: 0.5, tree: true }, { id: 6, key: 'copperpod', h: 9.4, r: 0.2, tree: true },
  { id: 7, key: 'ashoka', h: 9.2, r: 0.12, tree: true }, { id: 8, key: 'royalpalm', h: 11.5, r: 0.28, tree: true }, { id: 9, key: 'coconut', h: 11, r: 0.18, tree: true },
  { id: 10, key: 'frangipani', h: 3.6, r: 0.1, tree: true }, { id: 11, key: 'prosopis', h: 4.4, r: 0.14, tree: true }, { id: 12, key: 'areca', h: 3.4, r: 0.35, tree: false },
  { id: 13, key: 'bougpink', h: 1.7, r: 0, tree: false }, { id: 14, key: 'bougwhite', h: 1.6, r: 0, tree: false }, { id: 15, key: 'oleander', h: 2.4, r: 0, tree: false },
  { id: 16, key: 'ixora', h: 0.7, r: 0, tree: false }, { id: 17, key: 'duranta', h: 0.55, r: 0, tree: false }, { id: 18, key: 'lantana', h: 1.1, r: 0, tree: false },
  { id: 19, key: 'reeds', h: 2, r: 0, tree: false }, { id: 20, key: 'hyacinth', h: 0.3, r: 0, tree: false }, { id: 21, key: 'creeper', h: 2.7, r: 0, tree: false },
  { id: 22, key: 'potcroton', h: 0.95, r: 0.22, tree: false }, { id: 23, key: 'potareca', h: 1.7, r: 0.21, tree: false }, { id: 24, key: 'pongamia', h: 7.7, r: 0.2, tree: true },
  { id: 25, key: 'mantaly', h: 6.9, r: 0.11, tree: true }, { id: 26, key: 'alstonia', h: 8.5, r: 0.15, tree: true }, { id: 27, key: 'fig', h: 8.4, r: 0.3, tree: true },
  { id: 28, key: 'bismarck', h: 5.4, r: 0.22, tree: true }, { id: 29, key: 'conocarpus', h: 4.6, r: 0.16, tree: true }, { id: 30, key: 'tecoma', h: 2.9, r: 0, tree: false },
  { id: 31, key: 'hedge', h: 0.95, r: 0, tree: false }, { id: 32, key: 'castor', h: 2, r: 0, tree: false }, { id: 33, key: 'goldcone', h: 2, r: 0, tree: false }, { id: 34, key: 'foxtail', h: 6.6, r: 0.12, tree: true }, { id: 35, key: 'cypress', h: 3.6, r: 0, tree: false }, { id: 36, key: 'datepalm', h: 6.8, r: 0.18, tree: true },
]
export const PLANT = Object.fromEntries(PLANTS.map(p => [p.key, p.id])) as Record<string, number>

// ---- props (100..): owned by src/props, placed by pipeline/scatter_props.py packed into scatter/props.bin (src/props/pack.ts reads it). ----
// Id = 100 + place in this list: append at the end, never move. Shapes are in src/props/kinds, what they do in src/props/meta.ts.
// Headings: the front of a thing looks to heading + 180, so a sign carries the heading of the traffic that reads it, and a stall the
// heading from the road towards the stall. Extra columns after the seed: [.., width factor (0 = same as scale), picture or state].
// 'wire' is a hanging cable: [100, x, y, z, heading, length, seed, rise, cables in the bundle].
export const PROPS = ['wire',
  'lamp_twin', 'lamp_single', 'lamp_lane', 'lamp_mast', 'lamp_garden', 'signal_arm', 'signal_post', 'signal_blinker', 'cctv_pole', 'sign_sp30', 'sign_sp40', 'sign_sp50', 'sign_sp60', 'sign_nopark', 'sign_nostop',
  'sign_nouturn', 'sign_noentry', 'sign_noright', 'sign_keepleft', 'sign_noheavy', 'sign_horn', 'sign_hump', 'sign_pedwarn', 'sign_school', 'sign_merge', 'sign_signal', 'sign_giveway', 'sign_stop', 'sign_uturn',
  'sign_oneway', 'sign_pedx', 'sign_parking', 'sign_hospital', 'sign_bus', 'name_board', 'gantry_leg', 'gantry_beam', 'gantry_panel', 'dir_board', 'chevron', 'hazard_post', 'bus_pole', 'rail_median', 'rail_foot',
  'rail_lake', 'jersey', 'jersey_yb', 'jersey_chevron', 'water_barrier', 'barricade', 'barricade_slow', 'cone', 'spring_post', 'bollard', 'bollard_stone', 'police_booth', 'boom_post', 'boom_arm', 'boom_rest', 'cabin',
  'visitor_board', 'gate_board', 'wall_it', 'wall_brick', 'wall_site', 'wall_pier', 'gate_pier', 'pole_psc', 'pole_tube', 'transformer', 'transformer_dp', 'feeder_box', 'telecom_box', 'manhole', 'manhole_sq',
  'drain_grate', 'drain_slabs', 'sand_pile', 'gravel_pile', 'soil_pile', 'brick_pile', 'road_work', 'tea_stall', 'tiffin_cart', 'fruit_cart', 'coconut_cart', 'pan_shop', 'juice_stand', 'flower_stall', 'chaat_cart',
  'mirchi_cart', 'stall_shut', 'shutter', 'umbrella_stand', 'hoarding_uni', 'hoarding', 'pole_banner', 'flex_banner', 'poster_row', 'bus_shelter', 'bin_wet', 'bin_dry', 'bin_pair', 'garbage_heap', 'litter', 'leaf_litter',
  'bench', 'bench_stone', 'boulder_a', 'boulder_b', 'boulder_c', 'boulder_s', 'cycle_stand', 'bike_dock', 'atm', 'letter_box', 'shrine', 'rangoli_a', 'rangoli_b', 'rangoli_c', 'kite', 'laundry', 'bunting', 'stool',
  'chair', 'crate', 'bottle_crate', 'water_can', 'gas_cyl', 'carton', 'sack', 'tyre', 'basket', 'bucket', 'steel_plate', 'pan_small', 'glass_tea', 'jar', 'orange', 'apple', 'puri', 'coconut', 'rail_arch',
  'bus_shelter_long', 'wall_precast', 'wall_paint', 'totem', 'pylon', 'police_umbrella', 'bollard_bronze', 'bollard_wires', 'post_red', 'bin_brown', 'planter_bench', 'rail_picket', 'site_mixer', 'site_tanker',
  'lamp_bow2', 'lamp_bow1', 'coil_a', 'coil_b', 'coil_c', 'coil_d', 'tea_kiosk', 'bin_twin',
  'median_box', 'lane_arch', 'fastfood', 'idli_bike', 'banana_table', 'helmet_rack', 'auto_stand', 'police_kiosk', 'gate_mirror', 'plot_notice', 'nopark_board',
] as const
export type PropName = typeof PROPS[number]
export const PROP0 = 100
export const PROP = Object.fromEntries(PROPS.map((k, i) => [k, PROP0 + i])) as Record<PropName, number>
