// The solid surfaces. Order = layer number in the arrays (0 is "no texture"). Never renumber: other code stores these ids.
//   m       metres per tile          depth   height span of the alpha channel in metres (0.5 = mean level)
//   neutral meant to be tinted at run time: linear mean 0.5, so multiply by gain 2 and by the wanted colour
//   mono    stored as pure grey with linear mean 0.5; TEX_INFO.mul brings the natural colour back (ETC1S keeps 5 bits a
//           channel, so near-greys would turn blotchy pink and green, and dark ones would band)
//   flatH   alpha is a constant 0.5 (nobody blends these by height, and the channel would cost as much as the colour)
//   src     scans used; anything drawn in code says so in `made`
import { load, resize, blur, even, grade, norm01, normalOf, addNormal, noise, cells, img, clone, map1, lum, mean, clamp, lerp, smooth, hex, rng, closeTile, range } from './lib.mjs'
const N = 1024, GREY = [0.5, 0.5, 0.5]
/** The usual path: read a scan, even it out, grade it. */
async function scan(id, o = {}) {
  const n = o.n ?? N, q = { crop: o.crop }, get = async m => { let a = await load(id, m, o.crop ? 0 : n, n, q); if (a && o.close) a = closeTile(a, 0.2, o.close); return a && resize(a, n) }
  const col = grade(even(await get('color'), o.even ?? 0.8, o.sigma ?? 0.12), o)
  let h = norm01((await get('height')) ?? img(n, n, 1, 0.5)); if (o.flat) { const lo = blur(h, n * 0.15); h = norm01(map1(h, i => h.d[i] - lo.d[i] * o.flat)) }
  const nrm = (await get('normal')) ?? img(n, n, 2), r = (await get('rough')) ?? img(n, n, 1, 0.8), ao = (await get('ao')) ?? img(n, n, 1, 1)
  if (o.bump !== undefined) for (let i = 0; i < nrm.d.length; i++) nrm.d[i] *= o.bump
  if (o.rough) { const m = mean(r)[0]; for (let i = 0; i < r.d.length; i++) r.d[i] = clamp(o.rough[0] + (r.d[i] - m) * (o.rough[1] ?? 1), 0.05, 1) }
  return { col, h, nrm, rough: r, ao }
}
const each = (n, f) => { for (let i = 0; i < n; i++) f(i, i % N, (i / N) | 0) }
const mul = (col, i, k) => { col.d[i * 3] *= k; col.d[i * 3 + 1] *= k; col.d[i * 3 + 2] *= k }
const mixTo = (col, i, c, t) => { for (let q = 0; q < 3; q++) col.d[i * 3 + q] = lerp(col.d[i * 3 + q], c[q], t) }
/** Distance in tile units from the nearest line of a grid of nx by ny cells. */
const grid = (x, y, nx, ny) => { const u = (x + 0.5) / N * nx, v = (y + 0.5) / N * ny; return [Math.min(u - Math.floor(u), 1 - u + Math.floor(u)) / nx, Math.min(v - Math.floor(v), 1 - v + Math.floor(v)) / ny, Math.floor(u), Math.floor(v)] }

/** Rain streaks: columns of noise, dark under a ledge line and fading down the tile, wrapped so the tile still repeats. */
function streaks(seed, density, len) {
  const a = noise(N, N, 48, seed, 3, 0.6, 2), b = noise(N, N, 160, seed + 1, 2, 0.5, 5), c = noise(N, N, 6, seed + 2, 3, 0.5, 3)
  return map1(a, i => { const x = a.d[i] * 0.55 + b.d[i] * 0.45; return smooth(1 - density, 1 - density + len, x) * smooth(0.28, 0.62, c.d[i]) })
}
async function wallStain(id, amount, wrapSeed) { // CC0 leak scan (alpha, tiles along x); mirrored fade so it wraps along y too
  const al = await load(id, 'alpha', N, N), c = await load(id, 'color', N, N), off = noise(N, 1, 14, wrapSeed, 3, 0.6, 1), big = noise(N, 1, 3, wrapSeed + 1, 2, 0.5, 1), src = new Int32Array(N * N)
  const o = map1(al, i => { const x = i % N, y = ((i / N) | 0) / N, v = (y + off.d[x] * 1.3 + big.d[x]) % 1; src[i] = Math.floor(v * N) * N + x; return al.d[src[i]] * amount * smooth(0, 0.12, v) * smooth(1, 0.8, v) }); return { a: o, c: { ...c, d: Float32Array.from(c.d, (_, k) => c.d[src[(k / 3) | 0] * 3 + k % 3]) } }
}

export const SOLIDS = [
  { name: 'none', mono: true, flatH: true, flatAO: true, part: 'road', m: 2, depth: 0, neutral: true, src: [], made: 'flat', make: async () => ({ col: img(N, N, 3, 0.5), h: img(N, N, 1, 0.5), nrm: img(N, N, 2), rough: img(N, N, 1, 0.6667), ao: img(N, N, 1, 1) }) },
  // ---- road
  { name: 'asphalt_fresh', mono: true, flatAO: true, part: 'road', m: 2.1, depth: 0.006, src: ['ph:clean_asphalt'], make: () => scan('clean_asphalt', { target: '#3f3e3d', sat: 0.4, even: 0.9, contrast: 1.25, rough: [0.82] }) },
  { name: 'asphalt_worn', mono: true, flatAO: true, part: 'road', m: 4, depth: 0.006, src: ['ph:asphalt_04'], make: () => scan('asphalt_04', { target: '#6d6961', sat: 0.55, even: 0.97, sigma: 0.035, contrast: 1.1, rough: [0.86] }) },
  { name: 'asphalt_cracked', mono: true, part: 'road', m: 2.6, depth: 0.012, src: ['acg:Asphalt027C'], make: async () => { const s = await scan('Asphalt027C', { target: '#5f5b54', sat: 0.6, even: 0.95, sigma: 0.05, contrast: 1.2, rough: [0.9] }); // dust settles in the cracks
    const d = hex('#8a7b66'), lo = blur(s.h, 14), n = noise(N, N, 10, 3, 3); each(N * N, i => mixTo(s.col, i, d, smooth(0.02, 0.16, lo.d[i] - s.h.d[i]) * smooth(0.35, 0.7, n.d[i]) * 0.5)); return s } },
  { name: 'concrete_road', mono: true, flatAO: true, part: 'road', m: 3, depth: 0.004, src: ['ph:concrete_floor_worn_001'], make: () => scan('concrete_floor_worn_001', { target: '#96918a', sat: 0.5, even: 0.6, contrast: 1.2, rough: [0.8] }) },
  { name: 'paver_zigzag', part: 'road', m: 1.9, depth: 0.012, src: ['ph:concrete_pavers'], make: pavers },
  { name: 'footpath_tile', mono: true, part: 'road', m: 1.8, depth: 0.008, src: ['ph:square_concrete_pavers'], make: () => scan('square_concrete_pavers', { target: '#8b867c', sat: 0.45, even: 0.75, contrast: 0.5, rough: [0.85] }) },
  { name: 'tactile_yellow', part: 'road', m: 1.2, depth: 0.006, src: ['ph:brushed_concrete'], made: 'bars, studs and joints drawn in code', make: tactile },
  { name: 'kerb_granite', mono: true, part: 'road', m: 1, depth: 0.01, src: ['acg:Granite005A', 'ph:rock_surface'], made: 'joint and chisel marks drawn in code', make: kerb },
  { name: 'kerb_paint', mono: true, flatAO: true, part: 'road', m: 2, depth: 0.0004, neutral: true, mask: true, src: ['ph:painted_concrete'], made: 'paint cover taken from the scan colour', make: kerbPaint },
  // ---- ground
  { name: 'soil_red', part: 'ground', m: 2, depth: 0.03, src: ['ph:red_laterite_soil_stones'], make: () => scan('red_laterite_soil_stones', { target: '#8c5a40', sat: 0.8, even: 0.85, contrast: 1.15, rough: [0.94] }) },
  { name: 'dust_gravel', part: 'ground', m: 2.5, depth: 0.025, src: ['ph:gravelly_sand'], make: () => scan('gravelly_sand', { target: '#a08a6e', sat: 0.62, even: 0.85, contrast: 1.2, rough: [0.95] }) },
  { name: 'grass_dry', part: 'ground', m: 2, depth: 0.04, src: ['ph:withered_grass'], make: () => scan('withered_grass', { target: '#94875c', sat: 0.8, even: 0.9, sigma: 0.08, contrast: 1.05, rough: [0.95] }) },
  { name: 'lawn', part: 'ground', m: 1.4, depth: 0.03, src: ['acg:Grass004'], make: () => scan('Grass004', { target: '#5f7238', sat: 0.8, even: 0.9, contrast: 0.95, rough: [0.88] }) },
  { name: 'leaf_litter', part: 'ground', m: 2, depth: 0.03, src: ['ph:dry_decay_leaves'], make: () => scan('dry_decay_leaves', { target: '#7d6145', sat: 0.72, even: 0.9, contrast: 1.25, rough: [0.85] }) },
  { name: 'granite_rock', part: 'ground', m: 3, depth: 0.12, src: ['ph:rock_boulder_dry', 'acg:Granite005A'], make: boulder },
  { name: 'stone_rubble', part: 'ground', m: 2, depth: 0.05, src: ['ph:rock_wall_13'], make: async () => { const s = await scan('rock_wall_13', { target: '#8a8278', sat: 0.55, even: 0.8, contrast: 0.62, rough: [0.88] }); return s } },
  // ---- walls
  { name: 'plaster_clean', mono: true, flatH: true, flatAO: true, part: 'wall', m: 2, depth: 0.003, neutral: true, src: ['ph:plastered_wall'], make: () => scan('plastered_wall', { target: GREY, sat: 0.25, even: 0.95, contrast: 0.9, rough: [0.85], bump: 0.7 }) },
  { name: 'plaster_stained', mono: true, flatH: true, flatAO: true, part: 'wall', m: 3, depth: 0.004, neutral: true, src: ['ph:painted_plaster_wall', 'acg:Leaking004'], make: () => plaster('painted_plaster_wall', 'Leaking004', 0.34, 21) },
  { name: 'plaster_old', mono: true, flatH: true, flatAO: true, part: 'wall', m: 3, depth: 0.006, neutral: true, src: ['ph:white_plaster_02', 'acg:Leaking001'], make: () => plaster('white_plaster_02', 'Leaking001', 0.8, 47) },
  { name: 'concrete', mono: true, flatH: true, part: 'wall', m: 2.7, depth: 0.006, src: ['ph:concrete_wall_008'], make: async () => { const s = await scan('concrete_wall_008', { target: '#97928a', sat: 0.45, even: 0.7, contrast: 1.35, rough: [0.82] }); const k = streaks(9, 0.42, 0.35); each(N * N, i => mul(s.col, i, 1 - 0.22 * k.d[i])); return s } },
  { name: 'brick', part: 'wall', m: 1.4, depth: 0.012, src: ['ph:red_brick'], make: () => scan('red_brick', { target: '#98593f', sat: 0.8, even: 0.97, sigma: 0.035, contrast: 0.9, rough: [0.88] }) },
  { name: 'granite_clad', mono: true, flatH: true, flatAO: true, part: 'wall', m: 1.8, depth: 0.004, neutral: true, src: ['ph:granite_tile_03'], make: async () => { const s = await scan('granite_tile_03', { target: GREY, sat: 0.3, even: 0.9, contrast: 0.85, bump: 0.25 }); each(N * N, i => { s.rough.d[i] = clamp(0.2 + (s.h.d[i] < 0.3 ? 0.5 : 0) + (0.5 - Math.min(1, s.col.d[i * 3 + 1])) * 0.1, 0.12, 0.9) }); return s } },
  { name: 'acp_panel', mono: true, flatH: true, part: 'wall', m: 2.4, depth: 0.012, neutral: true, src: ['acg:Metal032'], made: 'panel joints, dust and rain marks drawn in code', make: acp },
  { name: 'ceramic_tile', mono: true, flatH: true, flatAO: true, part: 'wall', m: 1.6, depth: 0.002, neutral: true, src: ['acg:Tiles107'], make: async () => { const s = await scan('Tiles107', { sat: 0.5, even: 0.3, contrast: 1 }); const n = noise(N, N, 7, 4, 4), k = lum(s.col), m = 0.5 / mean(k)[0], joint = hex('#6f675c'); each(N * N, i => { const j = smooth(0.8, 0.55, k.d[i]); for (let q = 0; q < 3; q++) s.col.d[i * 3 + q] = lerp(s.col.d[i * 3 + q] * m * (0.94 + 0.12 * n.d[i]), joint[q] * 0.8, j * 0.8); s.rough.d[i] = lerp(0.16 + 0.12 * n.d[i], 0.8, j) }); s.col = grade(s.col, { target: GREY, hue: 0 }); return s } },
  // ---- metal, cloth, bark
  { name: 'corrugated', mono: true, flatH: true, part: 'misc', m: 2, depth: 0.018, metal: 0.6, neutral: true, src: ['ph:corrugated_iron_02', 'acg:CorrugatedSteel005'], make: async () => { const s = await scan('corrugated_iron_02', { target: GREY, sat: 0.4, even: 0.9, contrast: 0.9, rough: [0.5] }), g = await scan('CorrugatedSteel005', { target: GREY, sat: 0.5, even: 0.95, sigma: 0.06, contrast: 1.5 }); const k = streaks(14, 0.36, 0.3), rust = hex('#7a4a2c'); each(N * N, i => { for (let q = 0; q < 3; q++) s.col.d[i * 3 + q] *= 0.6 + 0.4 * g.col.d[i * 3 + q] / 0.5; mixTo(s.col, i, rust, k.d[i] * 0.4); s.rough.d[i] = clamp(s.rough.d[i] + k.d[i] * 0.3) }); s.col = grade(s.col, { target: GREY, hue: 0 }); return s } },
  { name: 'shutter', mono: true, flatH: true, part: 'misc', m: 2, depth: 0.016, metal: 0.4, neutral: true, src: ['ph:painted_metal_shutter'], make: () => scan('painted_metal_shutter', { target: GREY, sat: 0.35, even: 0.9, contrast: 1.1, rough: [0.5] }) },
  { name: 'rust', flatH: true, flatAO: true, part: 'misc', m: 2.4, depth: 0.004, metal: 0.25, src: ['ph:rusty_metal_04'], make: () => scan('rusty_metal_04', { target: '#6d4b39', sat: 0.85, even: 0.97, sigma: 0.05, contrast: 0.8, rough: [0.78] }) },
  { name: 'galvanised', mono: true, flatH: true, flatAO: true, part: 'misc', m: 1, depth: 0.001, metal: 1, neutral: true, src: ['acg:Metal038'], made: 'zinc spangle drawn in code', make: async () => { const s = await scan('Metal038', { target: GREY, sat: 0.3, even: 0.8, contrast: 1.2 }), c = cells(N, N, 46, 8), c2 = cells(N, N, 110, 9); each(N * N, i => { mul(s.col, i, 0.86 + 0.2 * c.id.d[i] + 0.08 * c2.id.d[i]); s.rough.d[i] = 0.36 + 0.18 * c.id.d[i] + (s.rough.d[i] - 0.5) * 0.4 }); s.col = grade(s.col, { target: GREY, hue: 0.5 }); return s } },
  { name: 'plywood', flatH: true, flatAO: true, part: 'misc', m: 1, depth: 0.002, src: ['ph:plywood'], make: () => scan('plywood', { target: '#a5845a', sat: 0.8, even: 0.8, contrast: 1.1, rough: [0.72] }) },
  { name: 'tarpaulin', mono: true, flatH: true, part: 'misc', m: 2, depth: 0.03, neutral: true, src: ['ph:rough_linen'], made: 'folds and creases drawn in code over the weave scan', make: tarp },
  { name: 'fabric', mono: true, flatH: true, flatAO: true, part: 'misc', m: 0.6, depth: 0.001, neutral: true, src: ['ph:rough_linen'], make: () => scan('rough_linen', { target: GREY, sat: 0.1, even: 1, contrast: 1.3, rough: [0.9] }) },
  { name: 'bark_neem', mono: true, flatH: true, part: 'misc', m: 1.6, depth: 0.03, src: ['ph:japanese_camphor_bark'], make: async () => { const s = await scan('japanese_camphor_bark', { target: '#74675a', sat: 0.5, even: 0.9, contrast: 1.5, rough: [0.93] }); each(N * N, i => mul(s.col, i, 0.62 + 0.76 * s.h.d[i])); s.col = grade(s.col, { target: '#74675a' }); return s } },
  { name: 'bark_peepal', mono: true, flatH: true, flatAO: true, part: 'misc', m: 1.8, depth: 0.012, src: ['ph:chinese_hackberry_bark'], make: () => scan('chinese_hackberry_bark', { target: '#968d7f', sat: 0.4, even: 0.95, sigma: 0.04, contrast: 0.6, rough: [0.86] }) },
  { name: 'bark_palm', mono: true, flatH: true, part: 'misc', m: 1.3, depth: 0.012, src: ['ph:palm_tree_bark'], make: () => scan('palm_tree_bark', { crop: [0.33, 0, 0.67, 1], close: 'x', target: '#9d9588', sat: 0.55, even: 0.85, contrast: 0.95, rough: [0.88] }) },
]

async function pavers() {
  const s = await scan('concrete_pavers', { target: '#8d877d', sat: 0.45, even: 0.85, contrast: 1.05, rough: [0.88] })
  // Blocks = connected high ground between joints. Each row gets one colour, as local layers do it: two grey rows, one red.
  const lo = blur(s.h, 26), m = new Uint8Array(N * N); each(N * N, i => { m[i] = s.h.d[i] > lo.d[i] - 0.03 && s.h.d[i] > 0.35 ? 1 : 0 })
  let er = m; for (let k = 0; k < 4; k++) { const o = new Uint8Array(N * N); each(N * N, (i, x, y) => { o[i] = er[i] && er[y * N + (x + 1) % N] && er[y * N + (x + N - 1) % N] && er[((y + 1) % N) * N + x] && er[((y + N - 1) % N) * N + x] ? 1 : 0 }); er = o }
  const id = new Int32Array(N * N).fill(-1), blocks = [], st = new Int32Array(N * N)
  each(N * N, (i0) => { if (!er[i0] || id[i0] >= 0) return; let p = 0, n = 0, sy = 0; const y0 = (i0 / N) | 0; st[p++] = i0; id[i0] = blocks.length; while (p) { const i = st[--p], x = i % N, y = (i / N) | 0; n++; let dy = y - y0; if (dy > N / 2) dy -= N; if (dy < -N / 2) dy += N; sy += dy; for (const j of [y * N + (x + 1) % N, y * N + (x + N - 1) % N, ((y + 1) % N) * N + x, ((y + N - 1) % N) * N + x]) if (er[j] && id[j] < 0) { id[j] = blocks.length; st[p++] = j } } blocks.push({ n, y: (((y0 + sy / n) % N) + N) % N }) })
  s.info = { blocks: blocks.filter(b => b.n > 800).length, rows: blocks.filter(b => b.n > 800).map(b => Math.round(b.y)).sort((a, b) => a - b).join(' ') }
  // grow the ids back over the joints
  let grow = id.map(v => v >= 0 && blocks[v].n > 800 ? v : -1); for (let k = 0; k < 150; k++) { const o = grow.slice(), soft = k < 110; each(N * N, (i, x, y) => { if (grow[i] >= 0 || (soft && s.h.d[i] < 0.42)) return; for (const j of [y * N + (x + 1) % N, y * N + (x + N - 1) % N, ((y + 1) % N) * N + x, ((y + N - 1) % N) * N + x]) if (grow[j] >= 0) { o[i] = grow[j]; return } }); grow = o }
  const ROWS = 12, red = img(N, N, 1), r = rng(5), tone = blocks.map(() => 0.88 + 0.24 * r()), isRed = blocks.map(b => Math.round((b.y - 45) / N * ROWS + ROWS) % 3 === 0)
  each(N * N, i => { const g = grow[i]; if (g >= 0) { mul(s.col, i, tone[g]); red.d[i] = isRed[g] ? 1 : 0 } })
  const rs = blur(red, 1), c = hex('#94543f'), base = mean(s.col), dust = noise(N, N, 5, 12, 4), dl = hex('#9a8b74')
  each(N * N, i => { const L = (s.col.d[i * 3] / base[0] + s.col.d[i * 3 + 1] / base[1] + s.col.d[i * 3 + 2] / base[2]) / 3, joint = smooth(0.1, 0.5, s.h.d[i]); for (let q = 0; q < 3; q++) s.col.d[i * 3 + q] = lerp(s.col.d[i * 3 + q], c[q] * L, rs.d[i] * joint * 0.92); mixTo(s.col, i, dl, 0.1 + 0.28 * smooth(0.45, 0.75, dust.d[i])) })
  return s
}
async function tactile() {
  const s = await scan('brushed_concrete', { target: '#c39a35', hue: 1, sat: 0.3, even: 0.97, sigma: 0.04, contrast: 0.9, rough: [0.8] }), h = img(N, N, 1), T = 256, g0 = hex('#8f8168'), grey = noise(N, N, 9, 31, 4)
  each(N * N, (i, x, y) => { const cx = (x / T) | 0, u = (x % T) / T, v = (y % T) / T, e = Math.min(u, v, 1 - u, 1 - v); let k
    if (cx % 2 === 0) { const w = Math.abs(((u * 4) % 1) - 0.5) * 0.075, d = Math.min(v, 1 - v); k = smooth(0.0175, 0.0125, w) * smooth(0.035, 0.06, d) } else { const a = ((u * 6) % 1) - 0.5, b = ((v * 6) % 1) - 0.5; k = smooth(0.34, 0.24, Math.hypot(a, b)) }
    h.d[i] = k * 0.8 - smooth(0.012, 0.004, e) * 0.5
    const wear = smooth(0.42, 0.75, grey.d[i]); mixTo(s.col, i, hex('#a08c62'), wear * 0.3 + k * 0.14); mul(s.col, i, 0.8 + 0.25 * k); mixTo(s.col, i, g0, smooth(0.012, 0.004, e) * 0.8); s.ao.d[i] *= 1 - 0.35 * smooth(0.012, 0.004, e) })
  const hs = blur(h, 1.2), n = normalOf(map1(hs, i => hs.d[i] * 0.005), 1.2); s.nrm = addNormal(n, s.nrm, 0.12); s.h = map1(hs, i => clamp(0.35 + hs.d[i] * 0.65)); return s
}
async function kerb() {
  const g = await scan('Granite005A', { target: '#8f8a83', sat: 0.45, even: 0.9, contrast: 0.95 }), r = await scan('rock_surface', { even: 0.9, target: '#8f8a83', sat: 0.3 }), pits = noise(N, N, 60, 6, 3), big = noise(N, N, 7, 8, 4), h = img(N, N, 1), dirt = hex('#7c6f5e')
  each(N * N, (i, x) => { const e = Math.min(x, N - 1 - x) / N, j = smooth(0.009, 0.004, e + (pits.d[i] - 0.5) * 0.004); h.d[i] = (pits.d[i] - 0.5) * 0.004 + (big.d[i] - 0.5) * 0.008 + r.h.d[i] * 0.004 - j * 0.012; const L = lum1(r.col, i) / 0.25; mul(g.col, i, clamp(0.55 + 0.45 * L, 0.5, 1.4) * (0.86 + 0.28 * pits.d[i])); mixTo(g.col, i, dirt, 0.15 + 0.35 * smooth(0.45, 0.7, big.d[i])); mixTo(g.col, i, hex('#3d362e'), j * 0.85) })
  const lo = range(h, 0.01, 0.99); return { col: grade(g.col, { target: '#8b857b' }), h: map1(h, i => clamp((h.d[i] - lo[0]) / (lo[1] - lo[0]))), nrm: normalOf(h, 1), rough: map1(h, i => 0.84 + 0.12 * (pits.d[i] - 0.5)), ao: map1(h, i => clamp(1 - 14 * Math.max(0, -h.d[i] - 0.003))) }
}
const lum1 = (c, i) => 0.2126 * c.d[i * 3] + 0.7152 * c.d[i * 3 + 1] + 0.0722 * c.d[i * 3 + 2]
async function kerbPaint() {
  const raw = await load('painted_concrete', 'color', N), s = await scan('painted_concrete', { rough: [0.72] }), n = noise(N, N, 40, 71, 4), wide = noise(N, N, 5, 72, 3), lo = blur(map1(raw, i => { const r = raw.d[i * 3], g = raw.d[i * 3 + 1]; return clamp((g - r) / (g + r + 1e-3) * 2.6) }), 1)
  const cov = map1(lo, i => smooth(0.3, 0.62, lo.d[i] + (n.d[i] - 0.5) * 0.35 - 0.16 * smooth(0.5, 0.75, wide.d[i]))), g = lum(raw), gl = blur(g, 60), col = img(N, N, 3)
  each(N * N, i => { const L = clamp(0.5 * (g.d[i] / Math.max(0.01, gl.d[i])) ** 0.45, 0.25, 0.8); for (let q = 0; q < 3; q++) col.d[i * 3 + q] = L * [1.02, 1, 0.96][q] }); s.col = grade(col, { target: GREY, hue: 0.5 }); s.h = cov; for (let i = 0; i < s.nrm.d.length; i++) s.nrm.d[i] *= 0.6; return s
}
async function boulder() {
  const s = await scan('rock_boulder_dry', { target: '#978b80', sat: 0.4, even: 0.95, sigma: 0.045, contrast: 0.75, rough: [0.9], bump: 0.8 }), g = await load('Granite005A', 'color', 512), sp = lum(g), m = mean(sp)[0], k = streaks(33, 0.45, 0.4), pink = hex('#a08072'), big = noise(N, N, 4, 15, 4), lichen = noise(N, N, 14, 16, 4)
  each(N * N, (i, x, y) => { const v = sp.d[(y % 512) * 512 + x % 512] / m; mul(s.col, i, 0.62 + 0.38 * v); mixTo(s.col, i, pink, 0.3 * smooth(0.4, 0.7, big.d[i])); mul(s.col, i, 1 - 0.34 * k.d[i]); mixTo(s.col, i, hex('#4a4640'), 0.35 * smooth(0.62, 0.74, lichen.d[i])) }); s.col = grade(s.col, { target: '#948a80' }); return s
}
async function plaster(id, leak, amount, seed) {
  const s = await scan(id, { target: GREY, sat: 0.35, even: 0.9, sigma: 0.05, contrast: id === 'painted_plaster_wall' ? 1.2 : 0.9, rough: [0.88], bump: 0.8 }), { a, c } = await wallStain(leak, amount, seed), k = streaks(seed, 0.34 + amount * 0.12, 0.35), big = noise(N, N, 3, seed, 4), dark = hex('#3a3a33')
  each(N * N, (i, x, y) => { const j = i, t = clamp(a.d[j] * (0.3 + 0.8 * big.d[i]), 0, 0.62); void x; void y; mixTo(s.col, i, [lerp(c.d[j * 3], dark[0], 0.5), lerp(c.d[j * 3 + 1], dark[1], 0.5), lerp(c.d[j * 3 + 2], dark[2], 0.5)], t * 0.75); mul(s.col, i, 1 - amount * 0.3 * k.d[i]); mixTo(s.col, i, hex('#8c7a62'), 0.12 * amount * smooth(0.5, 0.8, big.d[i])) })
  s.col = grade(s.col, { target: GREY, hue: 0.35 }); return s
}
async function acp() {
  const s = await scan('Metal032', { target: GREY, sat: 0.2, even: 1, contrast: 0.5 }), h = img(N, N, 1), d = noise(N, N, 4, 2, 4), st = streaks(77, 0.3, 0.4), dust = hex('#9a9184'), wave = noise(N, N, 3, 4, 2), rr = rng(3), tone = [1, 0.965]; void rr
  each(N * N, (i, x, y) => { const [gx, gy, cx] = grid(x, y, 2, 1), e = Math.min(gx, gy) * 2.4, j = smooth(0.008, 0.005, e); h.d[i] = -j * 0.01 + (wave.d[i] - 0.5) * 0.0012; mul(s.col, i, tone[cx]); mixTo(s.col, i, dust, 0.08 + 0.12 * smooth(0.4, 0.75, d.d[i])); mul(s.col, i, 1 - 0.12 * st.d[i]); mixTo(s.col, i, [0.03, 0.03, 0.03], j * 0.92); s.rough.d[i] = lerp(0.34 + 0.12 * d.d[i] + 0.1 * st.d[i], 0.9, j); s.ao.d[i] = 1 - 0.6 * j })
  s.nrm = normalOf(blur(h, 0.7), 2.4); s.h = map1(h, i => clamp(1 + h.d[i] * 80)); s.col = grade(s.col, { target: GREY, hue: 0.5 }); return s
}
async function tarp() {
  const w = await scan('rough_linen', { n: 512, target: GREY, sat: 0, even: 1 }), a = noise(N, N, 3, 41, 5, 0.55), b = noise(N, N, 5, 42, 4, 0.5), h = map1(a, i => { const r = 1 - Math.abs(a.d[i] * 2 - 1) * 2.2, q = 1 - Math.abs(b.d[i] * 2 - 1) * 2.4; return Math.max(0, r) ** 2 * 0.018 + Math.max(0, q) ** 2 * 0.01 }), col = img(N, N, 3), n2 = noise(N, N, 8, 44, 4)
  const fw = noise(N, N, 6, 45, 3); each(N * N, (i, x, y) => { const w0 = (fw.d[i] - 0.5) * 0.05, [gx, gy] = grid(x + w0 * N, y + w0 * N, 2, 2), sg = 0.25 + n2.d[i]; h.d[i] = h.d[i] * 0.9 + sg * 0.0045 * (smooth(0.03, 0.0, Math.abs(gx)) + smooth(0.03, 0.0, Math.abs(gy))) + 0.008 })
  const nw = img(N, N, 2); each(N * N, (i, x, y) => { const j = (y % 512) * 512 + x % 512, L = lum1(w.col, j) / 0.5; for (let q = 0; q < 3; q++) col.d[i * 3 + q] = 0.5 * (0.7 + 0.3 * L) * (0.95 + 0.1 * n2.d[i]) * (0.97 + 3 * h.d[i]); nw.d[i * 2] = w.nrm.d[j * 2]; nw.d[i * 2 + 1] = w.nrm.d[j * 2 + 1] })
  return { col: grade(col, { target: GREY }), h: norm01(h), nrm: addNormal(normalOf(h, 2), nw, 0.35), rough: map1(h, i => 0.5 + 0.15 * n2.d[i]), ao: map1(h, i => clamp(0.8 + 12 * h.d[i])) }
}
