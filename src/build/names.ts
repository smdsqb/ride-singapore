// Which names go into the lettering atlas. Trades get room by how often they occur in the city's data, each at least one cell.
// Real names (OpenStreetMap) come with the data and are always drawn as mapped; the rest is invented. Names of houses and the notices are used on gates and walls.
import { SHOP_NAMES } from './shopnames.ts'
import { BIG, bigUv, cellsFor, pickCell, realFace, setReal, stripOf, type Face, type Name } from './signs.ts'
import { cellHash, tenants } from './plan.ts'
import type { BuildingRec, Trade } from './styles.ts'
/** The words of a name, for comparing: no case, no punctuation. */
export const words = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/['’.]/g, '').split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).sort()
/** True if two names say the same: equal words, or one of two words or more contained in the other. */
export const same = (a: readonly string[], b: readonly string[]) => { const [s, l] = a.length <= b.length ? [a, b] : [b, a]; return s.length > 0 && (s.length > 1 || l.length === 1) && s.every(w => l.includes(w)) }
export interface Lettering { big: Name[]; small: Name[]; real: Name[]; cells: Map<string, number[]>; at: Map<string, number>; /** real names without a cell */ over: number }
const key = (name: string, te?: string) => name + '\u0001' + (te ?? '')
/** Everything that is lettered in the city. The same in every worker, because all read the same data. `drawn`: is this building drawn here? */
export function lettering(recs: readonly BuildingRec[], drawn: (r: BuildingRec) => boolean = () => true): Lettering {
  const at = new Map<string, number>(), real: Name[] = [], add = (n?: string, te?: string) => { if (!n || at.has(key(n, te))) return; at.set(key(n, te), real.length); real.push({ en: n, te: te ?? '' }) }
  // Shops and buildings in large cells, then what stands only on tenant boards in small ones.
  const own = recs.filter(drawn); for (const r of own) for (const s of r.shop ?? []) add(s.name, s.te); for (const r of own) add(r.name); for (const r of own) for (const b of tenants(r)) if (b.up) add(b.name, b.te); const fronts = real.length; for (const r of own) for (const b of tenants(r)) add(b.name, b.te)
  // On boards that are all wide a longer name stands on one line and fills the board.
  const least = new Map<string, number>(); for (const r of own) { for (const s of r.shop ?? []) if (s.name) { const k = key(s.name, s.te), a = r.p[s.side], b = r.p[(s.side + 1) % r.p.length]; least.set(k, Math.min(least.get(k) ?? 99, a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) * (s.to - s.from) : 0)) } if (r.name) least.set(key(r.name), 0) }
  for (const [k, i] of at) if (i < fronts && !real[i].te) real[i].strip = stripOf(real[i].en, least.get(k) ?? 0) || undefined
  const W = real.map(n => words(n.en)), T = new Set(real.map(n => n.te).filter(Boolean)), clash = (n: Name) => { const w = words(n.en); return !!n.te && T.has(n.te) || W.some(q => same(w, q)) }
  const over = setReal(fronts, real.length - fronts), big = chooseNames(recs, clash), small = SMALL.map((n, i) => i < 48 && clash(n) ? { en: `Plot No. ${11 + i * 3}`, te: '' } : n)
  return { big, small, real, cells: cellsFor(big), at, over }
}
/** The cell of a real name, or null if there is none. */
export const realOf = (l: Lettering, name?: string, te?: string): Face | null => { const i = name ? l.at.get(key(name, te)) : undefined; return i === undefined ? null : realFace(i, l.real[i].strip) }
/** An invented name for a trade. Shops of one wall count on from each other, so neighbours never share one. */
export const inventedOf = (l: Lettering, trade: string, seed: number, i: number): Face => { const c = l.cells.get(trade), q = cellHash(seed & 0xffff, trade.length * 32 + trade.charCodeAt(0), 72); return { uv: bigUv(c ? c[((q >>> 9) + i) % c.length] : pickCell(l.cells, trade, q)), ch: 0 } }
export function chooseNames(recs: readonly BuildingRec[], clash: (n: Name) => boolean = () => false): Name[] {
  const n = new Map<string, number>([['hostel', 90], ['clinic', 40], ['tutor', 40], ['gym', 30], ['office', 60], ['dental', 20], ['salon', 20]]); for (const r of recs) for (const s of r.shop ?? []) n.set(s.trade, (n.get(s.trade) ?? 0) + 1)
  const by = new Map<string, Name[]>(); for (const s of SHOP_NAMES) { if (clash(s)) continue; const l = by.get(s.trade); if (l) l.push(s); else by.set(s.trade, [s]) }
  const take = new Map<string, number>(), have = [...by.keys()].filter(t => n.has(t)); for (const t of have) take.set(t, 1); let left = BIG - have.length
  while (left > 0) { let b = '', w = 0; for (const t of have) { const k = take.get(t)!; if (k >= by.get(t as Trade)!.length) continue; const v = Math.sqrt(n.get(t)!) / k; if (v > w) { w = v; b = t } } if (!b) break; take.set(b, take.get(b)! + 1); left-- }
  return have.flatMap(t => by.get(t)!.slice(0, take.get(t)!)).slice(0, BIG)
}
const N = (s: string) => s.split(';').map(t => { const [en, te = '', sub] = t.trim().split('|'); return { en, te, sub } })
/** 0..47 houses and blocks of flats; 48..79 notices. */
export const SMALL: Name[] = [...N(`Sri Nilayam|శ్రీ నిలయం; Lakshmi Nivas|లక్ష్మీ నివాస్; Sai Krupa|సాయి కృప; Matru Sree|మాతృశ్రీ; Anandam|ఆనందం; Venkata Sadan|వెంకట సదన్; Prasanthi|ప్రశాంతి; Surya Nilayam|సూర్య నిలయం; Padma Vilas|పద్మ విలాస్; Gokulam|గోకులం;
  Pushpa Nivas|పుష్ప నివాస్; Srinivasam|శ్రీనివాసం; Vaibhavam|వైభవం; Annapurna|అన్నపూర్ణ; Durga Bhavan|దుర్గా భవన్; Nandanam|నందనం; Sneha Kunj|స్నేహ కుంజ్; Amma|అమ్మ; Godavari|గోదావరి; Krishna Priya|కృష్ణ ప్రియ;
  Sri Sai Residency||Flats 101 - 504; Lotus Homes||Block A; Green Meadows||H. No. 2-41; Vasantha Enclave|వసంత ఎన్‌క్లేవ్; Balaji Heights|బాలాజీ హైట్స్; Rock View Apartments||Visitors sign the book; Neem Court|; Silver Oak Homes|; Tulasi Residency|తులసి రెసిడెన్సీ; Aditya Towers|ఆదిత్య టవర్స్;
  Ravi Teja Nilayam|రవితేజ నిలయం; Manasa|మానస; Swagatham|స్వాగతం; Plot No. 42||H. No. 1-98/7; Plot No. 118||H. No. 1-90/2; Plot No. 7||H. No. 2-56/33; Plot No. 63||H. No. 1-65/C; K. Rama Rao||Advocate; Dr. S. Vani||M.B.B.S.; P. Narasimha|పి. నరసింహ;
  M. A. Kareem|; Reddy's|; Sarojini|సరోజిని; Bhagya Nivas|భాగ్య నివాస్; Hill Side|; Chandana|చందన; Vedavathi|వేదవతి; Sunrise|`),
...N(`TO LET|అద్దెకు ఇవ్వబడును; NO PARKING|వాహనములు నిలుపరాదు; NO PARKING||IN FRONT OF THE GATE; BEWARE OF DOG|కుక్క ఉన్నది జాగ్రత్త; STICK NO BILLS|; FLAT FOR RENT||2 BHK  Family only; TO LET||Bachelors allowed; CCTV IN USE|; WATCHMAN WANTED|; VISITORS PARK OUTSIDE|;
  FLAT FOR SALE||East facing; NO PARKING|; TO LET||3 BHK  Bore + Manjeera; HOUSE FOR RENT|ఇల్లు అద్దెకు కలదు; IN|; OUT|; PARKING FOR RESIDENTS|; SPEED 10|; NO HORN|; ROOMS FOR RENT|గదులు అద్దెకు కలవు;
  TO LET|; WATER TANKER IN|; PLEASE CLOSE THE GATE|గేటు వేయండి; TWO WHEELERS ONLY|; KEEP CLEAN|; ALL VISITORS REPORT|; OFFICE SPACE||For rent; SHOP TO LET|; NO ENTRY|; FIRE EXIT|; METER ROOM|; DANGER||440 V`)]
