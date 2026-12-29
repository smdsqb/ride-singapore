// Ground surfaces: ids shared by the ground meshes (`ground/`), the 0.25 m raster (`surf/`), physics and rendering.
// pipeline/geo.py parses this table, so keep one entry per line and never renumber.
//
//   raise       metres above bilinear(height.bin); the wheel stands on bilinear(height) + raise
//   grip        peak friction coefficient of a tyre, dry (multiply by `wetGrip` when wet)
//   rolling     rolling resistance coefficient (0.012 = good asphalt for a scooter)
//   rough       bump amplitude in metres (one sigma), `wavelength` its dominant length in metres
//
// Values are engineering estimates in the usual textbook range, not measurements of these streets.
export interface Surface { id: number; key: string; raise: number; grip: number; wetGrip: number; rolling: number; rough: number; wavelength: number }

export const SURFACES: readonly Surface[] = [
  { id: 0, key: 'none', raise: 0, grip: 0.8, wetGrip: 0.6, rolling: 0.014, rough: 0.002, wavelength: 2.0 },          // tile not loaded, or outside the baked area
  { id: 1, key: 'asphalt', raise: 0, grip: 0.85, wetGrip: 0.6, rolling: 0.012, rough: 0.002, wavelength: 3.0 },        // main roads
  { id: 2, key: 'asphalt_old', raise: 0, grip: 0.8, wetGrip: 0.55, rolling: 0.015, rough: 0.005, wavelength: 1.6 },    // colony lanes, patched
  { id: 3, key: 'concrete', raise: 0, grip: 0.8, wetGrip: 0.6, rolling: 0.013, rough: 0.003, wavelength: 4.0 },        // cement concrete lanes
  { id: 4, key: 'dirt', raise: 0, grip: 0.6, wetGrip: 0.38, rolling: 0.03, rough: 0.014, wavelength: 1.1 },            // unpaved tracks
  { id: 5, key: 'shoulder', raise: 0, grip: 0.62, wetGrip: 0.4, rolling: 0.025, rough: 0.009, wavelength: 1.0 },       // dusty strip beside a road without footpath
  { id: 6, key: 'footpath', raise: 0.17, grip: 0.75, wetGrip: 0.5, rolling: 0.018, rough: 0.004, wavelength: 0.6 },    // interlocking pavers
  { id: 7, key: 'kerb', raise: 0.17, grip: 0.75, wetGrip: 0.5, rolling: 0.016, rough: 0.002, wavelength: 1.0 },        // plain kerb stone along footpaths
  { id: 8, key: 'median', raise: 0.2, grip: 0.55, wetGrip: 0.35, rolling: 0.05, rough: 0.018, wavelength: 0.8 },       // planted median or island
  { id: 9, key: 'kerb_yb', raise: 0.2, grip: 0.72, wetGrip: 0.45, rolling: 0.016, rough: 0.002, wavelength: 1.0 },     // yellow and black painted kerb (medians)
  { id: 10, key: 'kerb_bw', raise: 0.17, grip: 0.72, wetGrip: 0.45, rolling: 0.016, rough: 0.002, wavelength: 1.0 },   // black and white painted kerb (footpaths of main roads)
  { id: 11, key: 'median_hard', raise: 0.2, grip: 0.75, wetGrip: 0.5, rolling: 0.016, rough: 0.003, wavelength: 1.0 }, // narrow paved median or traffic island
  { id: 12, key: 'path', raise: 0, grip: 0.75, wetGrip: 0.5, rolling: 0.018, rough: 0.004, wavelength: 0.6 },          // walking paths at ground level
  { id: 13, key: 'plaza', raise: 0, grip: 0.78, wetGrip: 0.5, rolling: 0.015, rough: 0.003, wavelength: 1.0 },         // paved compounds: offices, malls, stations
  { id: 14, key: 'plot', raise: 0, grip: 0.68, wetGrip: 0.45, rolling: 0.022, rough: 0.008, wavelength: 1.0 },         // house plots: cement, soil and weeds mixed
  { id: 15, key: 'soil', raise: 0, grip: 0.58, wetGrip: 0.35, rolling: 0.035, rough: 0.018, wavelength: 1.0 },         // bare red soil, building sites, open ground
  { id: 16, key: 'grass', raise: 0, grip: 0.55, wetGrip: 0.32, rolling: 0.05, rough: 0.014, wavelength: 0.9 },         // parks, lawns, pitches
  { id: 17, key: 'scrub', raise: 0, grip: 0.52, wetGrip: 0.32, rolling: 0.06, rough: 0.03, wavelength: 1.2 },          // scrub and forest floor
  { id: 18, key: 'rock', raise: 0, grip: 0.75, wetGrip: 0.5, rolling: 0.03, rough: 0.035, wavelength: 1.5 },           // granite outcrop
  { id: 19, key: 'water', raise: 0, grip: 0.2, wetGrip: 0.2, rolling: 0.4, rough: 0.0, wavelength: 1.0 },              // height.bin is the BED here; level in height.json / water.json
  { id: 20, key: 'ballast', raise: 0, grip: 0.5, wetGrip: 0.42, rolling: 0.08, rough: 0.03, wavelength: 0.3 },         // railway land
  { id: 21, key: 'hole', raise: 0, grip: 0.8, wetGrip: 0.6, rolling: 0.014, rough: 0.002, wavelength: 2.0 },         // no ground here: an open underpass trench or a solid ramp takes over (decks.json)
]

export const SURF = Object.fromEntries(SURFACES.map(s => [s.key, s.id])) as Record<string, number>

// Per-vertex `u` byte of ground/t_i_j.bin:
//   asphalt, asphalt_old, concrete, dirt   0 = left edge, 128 = centre line, 255 = right edge of the carriageway
//   kerb, kerb_yb, kerb_bw                 distance along the kerb, one unit = 0.25 m (paint stripes: 0.5 m each, period 4 units)
//   footpath, shoulder, path               distance from the road edge, one unit = 1/64 m
//   water                                  distance from the shore, one unit = 0.125 m
//   everything else                        distance from the nearest road edge, one unit = 0.125 m, 255 = far
//
// Colour ids used as `surface` in paint/t_i_j.bin (paint sits 6 mm above the road; `u` runs along the stroke, `wear` 0 = fresh .. 255 = gone).
export const PAINT = { white: 1, yellow: 2, black: 3, bump: 4 } as const   // bump = the asphalt body of a speed breaker, real height
