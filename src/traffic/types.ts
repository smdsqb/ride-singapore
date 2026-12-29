// What drives in Hyderabad, and how each kind drives.
export interface VType {
  key: string; /** metres */ L: number; W: number; H: number; /** wheelbase and front overhang (front axle to bumper) */ wb: number; fo: number
  /** m/s2: pull away, comfortable braking, cornering */ a: number; b: number; lat: number
  /** seconds and metres kept to the one in front; side clearance */ T: number; s0: number; m: number
  /** top speed in this traffic, m/s */ v: number; /** how far sideways it can go per metre forward */ tan: number; /** fastest sideways drift, m/s */ vlat: number
  mass: number; two: boolean; big: boolean; car: boolean; horn: string; /** speed over a breaker, m/s */ hump: number
  /** file in public/assets/vehicles and its share among the models of this kind */ model: string; share: number
}
// How each kind behaves. Mean pull-away and braking: docs/research/street/traffic.md ("Sizes and movement"). The dossier's means (0.60
// two-wheelers, 0.48 cars, 0.44 autos, 0.25 heavy) are averages over a whole start in a queue; `a` is the free value that gives them.
type Way = Pick<VType, 'a' | 'b' | 'lat' | 'T' | 's0' | 'm' | 'v' | 'tan' | 'vlat' | 'horn' | 'hump'>
const w = (a: number, b: number, lat: number, T: number, s0: number, m: number, v: number, tan: number, vlat: number, horn: string, hump: number): Way => ({ a, b, lat, T, s0, m, v, tan, vlat, horn, hump })
const WAYS: Record<string, Way> = {
  //         a     b    lat  T    s0    m     v    tan   vlat horn    hump
  scooter: w(1.45, 2.2, 3.2, 0.65, 0.45, 0.17, 14.5, 0.75, 1.7, 'scooter', 3.6),
  bike:    w(1.6, 2.3, 3.6, 0.6, 0.45, 0.17, 17.0, 0.75, 1.8, 'bike', 4.0),
  auto:    w(0.85, 1.7, 2.4, 0.8, 0.6, 0.18, 12.5, 0.5, 1.1, 'auto', 2.6),
  hatch:   w(1.2, 2.1, 2.7, 0.95, 1.0, 0.24, 18, 0.42, 1.0, 'car', 2.6),
  sedan:   w(1.2, 2.1, 2.7, 0.95, 1.1, 0.24, 19, 0.4, 1.0, 'car', 2.3),
  suv:     w(1.25, 2.1, 2.4, 1.0, 1.1, 0.25, 19, 0.4, 1.0, 'car', 3.0),
  bus:     w(0.65, 1.3, 1.5, 1.2, 1.4, 0.32, 13, 0.2, 0.7, 'bus', 2.0),
  van:     w(0.75, 1.5, 1.7, 1.1, 1.3, 0.3, 14, 0.24, 0.7, 'bus', 2.0),
  lcv:     w(0.85, 1.7, 2.1, 0.95, 1.0, 0.24, 13, 0.4, 0.9, 'car', 2.3),
  truck:   w(0.5, 1.2, 1.5, 1.3, 1.5, 0.32, 12, 0.24, 0.6, 'truck', 1.8),
  cycle:   w(0.5, 1.6, 2.5, 0.8, 0.5, 0.2, 4.2, 0.7, 0.9, 'cycle', 3.0),
}
/** One entry a model in public/assets/vehicles: what you see is what the simulation drives. Lengths and axles from vehicles.json, width without mirrors. */
const t = (model: string, key: string, share: number, L: number, W: number, H: number, wb: number, front: number, mass: number): VType => ({ key, model, share, L, W, H, wb, fo: +(L / 2 + front).toFixed(3), mass, two: W < 1, big: L > 5.6, car: key === 'hatch' || key === 'sedan' || key === 'suv', ...WAYS[key] })
const LIST: VType[] = [
  // model          kind       share  L      W     H     wb     front axle  kg with load. Share: of its kind. guess where the dossier has no split.
  t('scooter',      'scooter', 1,     1.78,  0.70, 1.65, 1.249, -0.665, 180),
  t('bike_commuter', 'bike',   0.86,  1.965, 0.75, 1.65, 1.25,  -0.65,  215),
  t('bike_classic', 'bike',    0.03,  2.14,  0.80, 1.65, 1.434, -0.715, 265),
  
  t('hatch_modern', 'hatch',   0.8,   3.96,  1.76, 1.49, 2.49,  -1.13,  1050),
  t('hatch_micro',  'hatch',   0.2,   3.13,  1.60, 1.60, 2.271, -1.06,  850),
  t('sedan_city',   'sedan',   0.6,   4.42,  1.68, 1.49, 2.6,   -1.36,  1200),
  t('sedan_mid',    'sedan',   0.4,   4.41,  1.73, 1.46, 2.736, -1.44,  1300),
  t('suv_box',      'suv',     0.38,  4.32,  1.76, 1.53, 2.677, -1.38,  1450),
  t('suv_soft',     'suv',     0.32,  4.315, 1.80, 1.58, 2.537, -1.22,  1400),
  t('suv_ladder',   'suv',     0.12,  4.46,  1.80, 2.00, 2.808, -1.47,  2000),
  t('mpv',          'suv',     0.18,  4.38,  1.82, 1.78, 2.904, -1.46,  1700),
  t('bus_city',     'bus',     1,     12.15, 2.53, 3.0,  5.56,  -3.205, 14500),
  t('bus_staff',    'van',     1,     8.71,  2.50, 3.04, 4.6,   -3.03,  8500),
  t('mini_truck',   'lcv',     0.65,  4.05,  1.62, 1.84, 2.18,  -0.89,  1700),
  t('auto_cargo',   'lcv',     0.35,  3.15,  1.42, 1.60, 2.203, -1.34,  900),
  t('truck',        'truck',   0.6,   7.16,  2.45, 2.70, 3.86,  -2.06,  12000),
  t('tanker',       'truck',   0.4,   7.54,  2.45, 2.87, 4.27,  -2.45,  15000),
  t('bicycle',      'cycle',   1,     2.0,   0.60, 1.65, 1.274, -0.665, 85),
]
// One shape for all of them, made twice: the first round shows the engine that every number is a float, the second gives all the same layout.
// Code that meets a single layout stays compiled, and makes no garbage.
const even = (q: VType): VType => ({ key: q.key, L: q.L, W: q.W, H: q.H, wb: q.wb, fo: q.fo, a: q.a, b: q.b, lat: q.lat, T: q.T, s0: q.s0, m: q.m, v: q.v, tan: q.tan, vlat: q.vlat, mass: q.mass, two: q.two, big: q.big, car: q.car, horn: q.horn, hump: q.hump, model: q.model, share: q.share })
/** @see docs/research/traffic-sim.md */
export const TYPES: VType[] = LIST.map(even).map(even)
/** First type of each kind. */
export const K = Object.fromEntries(TYPES.map((q, i) => [q.key.toUpperCase(), i]).reverse()) as Record<'SCOOTER' | 'BIKE' | 'AUTO' | 'HATCH' | 'SEDAN' | 'SUV' | 'BUS' | 'VAN' | 'LCV' | 'TRUCK' | 'CYCLE', number>
/** Where a road lies, for the mix of traffic on it. */
export const AREA = { MAIN: 0, SIDE: 1, CAMPUS: 2, BRIDGE: 3 } as const
// Per cent: two-wheeler, auto, private car, cab, bus (city and company), light goods, lorry, bicycle. From docs/research/street/traffic.md,
// "Mix by vehicle type", an estimate between published counts near by. guess: the dawn row (milk vans, first buses).
// Singapore: no auto-rickshaws. Cars dominate the vehicle count; goods vehicles
// run at night. Two-wheeler, auto, private car, cab, bus, light goods, lorry, bicycle.
const PEAK = [16, 0, 61, 4, 3, 12, 2, 2], MID = [15, 0, 59, 4, 3, 15, 2.5, 1.5], EVE = [15, 0, 62, 4, 2.5, 12.5, 2, 2], NIGHT = [8, 0, 55, 5, 1, 20, 10, 1], DAWN = [8, 0, 45, 3, 5, 30, 8, 1]
const CAMPUS = [10, 0, 70, 8, 2, 9, 0.5, 0.5], SIDE = [14, 0, 66, 3, 1, 14, 1.5, 0.5], BRIDGE = [12, 0, 68, 5, 2, 11, 2, 0]
const DAY: [number, number[]][] = [[0, NIGHT], [4.6, NIGHT], [5.6, DAWN], [7, DAWN], [8, PEAK], [11, PEAK], [11.6, MID], [16.4, MID], [17, PEAK], [20, PEAK], [20.5, EVE], [22.6, EVE], [23.3, NIGHT], [24, NIGHT]]
const row = new Float32Array(8), KINDS: Record<string, number> = {}
/** Share of each kind at an hour, in the order of TYPES; returns the share of cabs among the cars. */
export function mixAt(hour: number, out: Float32Array, area = 0): number {
  const h = ((hour % 24) + 24) % 24; let k = 0; while (DAY[k + 1][0] <= h) k++; const [h0, A] = DAY[k], [h1, B] = DAY[k + 1], f = (h - h0) / (h1 - h0), W = area === AREA.SIDE ? SIDE : area === AREA.CAMPUS ? CAMPUS : area === AREA.BRIDGE ? BRIDGE : null, late = h < 5 || h > 22.8 ? 0.4 : 1
  for (let i = 0; i < 8; i++) { const v = A[i] * (1 - f) + B[i] * f; row[i] = W ? W[i] * late + v * (1 - late) : v }
  const [two, auto, car, cab, bus, light, lorry, cyc] = row, C = KINDS, cars = car + auto; C.scooter = two * 0.55; C.bike = two * 0.45; C.auto = 0; C.hatch = cars * 0.42 + cab * 0.25; C.sedan = cars * 0.25 + cab * 0.7; C.suv = cars * 0.33 + cab * 0.05; C.bus = bus * 0.75; C.van = bus * 0.25; C.lcv = light; C.truck = lorry; C.cycle = cyc
  for (let i = 0; i < TYPES.length; i++) out[i] = C[TYPES[i].key] * TYPES[i].share; return cab / (car + cab)
}
/** Volume by hour as a share of the 9 o'clock peak: docs/research/street/traffic.md. */
const BUSY = [0.22, 0.14, 0.08, 0.07, 0.06, 0.12, 0.28, 0.5, 0.82, 1, 0.98, 0.85, 0.68, 0.66, 0.64, 0.66, 0.78, 0.92, 1, 1, 0.85, 0.62, 0.48, 0.34]
export const busyAt = (hour: number) => { const h = ((hour % 24) + 24) % 24, i = Math.floor(h), f = h - i; return BUSY[i] * (1 - f) + BUSY[(i + 1) % 24] * f }
/** Big roads never go quiet: street noise there falls only about 2 dB at night (docs/research/street/sound.md), which fewer but faster vehicles still make. */
export const busyOn = (hour: number, rank: number) => Math.max(busyAt(hour), rank >= 5 ? 0.2 : rank === 4 ? 0.12 : 0)
/** How far the body tips on its springs, radians, nose down negative, at acceleration a (m/s2): a car dips its nose by about 1.3 degrees at half a g. Never more than 1.7 degrees, that is 6 cm at the bumper. */
export const dive = (a: number, big: boolean) => Math.max(-0.03, Math.min(0.022, a * (big ? 0.0028 : 0.0046)))
