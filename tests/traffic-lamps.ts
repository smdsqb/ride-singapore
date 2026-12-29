// Which light does each signal post show, and which do the drivers obey who pass it? The post is judged by where it stands and faces, not by the numbers in its row.
//   node tests/traffic-lamps.ts [roads.json]
import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PROP0, PROPS } from '../src/core/kinds.ts'
import { Packed } from '../src/props/pack.ts'
import { bind, signalState } from '../src/traffic/api.ts'
import { Net } from '../src/traffic/net.ts'
import { SIGNALS } from '../src/traffic/places.ts'
import { Signals } from '../src/traffic/signals.ts'
import { TrafficSim } from '../src/traffic/sim.ts'
import { loadGraph, worldFile } from './traffic-soak.ts'

export const propsFile = new URL('../public/world/scatter/props.bin', import.meta.url), ready = !!worldFile && existsSync(propsFile)
export interface Judged { name: string; x: number; z: number; h: number; /** link of the stop line its drivers obey, -1 if they have none */ link: number; /** pictures of 40 in which lamp and stop line agree */ agree: number; none: boolean }
export function judge(roads: string | URL = worldFile!): Judged[] {
  const g = loadGraph(roads), net = new Net(g, SIGNALS), sig = new Signals(net), s = new TrafficSim(net, sig, 10, 1), b0 = readFileSync(propsFile), b = new Uint8Array(b0[0] === 0x1f ? gunzipSync(b0) : b0), P = new Packed(b.buffer as ArrayBuffer), out: Judged[] = []; s.world.hour = sig.hour = 18; bind(s)
  const p = { x: 0, y: 0, z: 0, tx: 0, tz: 0, lo: 0, hi: 0, slope: 0 }, lit = (l: number) => sig.ofLink[l] >= 0
  for (const key of (P as any).tiles.keys()) for (const r of (P as any).rows(key)) {
    const name = PROPS[r[0] - PROP0]; if (!name?.startsWith('signal')) continue; const x = r[1], z = r[3], h = r[4], hx = Math.sin(h * Math.PI / 180), hz = -Math.cos(h * Math.PI / 180); let link = -1, best = 45
    // A stop line of the same direction near by.
    for (const c of sig.list) for (const l of c.links) { net.at(l, net.len[l], 0, p); const d = Math.hypot(p.x - x, p.z - z); if (d < best && p.tx * hx + p.tz * hz > 0.94) { best = d; link = l } }
    // None: the road that passes the post, and the light its drivers come from.
    if (link < 0) { let road = -1; best = 10; for (let l = 0; l < net.nLinks; l++) { if (net.con[l] || net.flag[l] & 1) continue; for (let q = 0; q <= net.len[l]; q += 1) { net.at(l, q, 0, p); const d = Math.hypot(p.x - x, p.z - z); if (d < best && p.tx * hx + p.tz * hz > 0.85) { best = d; road = l } } } if (road >= 0) { if (lit(road)) link = road; else for (const c of sig.list) for (const l of c.links) if (net.chainInfo(l).to === net.chainInfo(road).from) link = l } }
    let agree = 0, none = false; for (let t = 0; t < 40; t++) { sig.time = 11 + t * 3.1; const a = signalState(r[7], r[8]); if (!a) none = true; else if (link >= 0 ? a.state === sig.state(link) && Math.abs(a.left - sig.left(link)) < 0.01 : a.state === 1 && a.left === 0) agree++ } out.push({ name, x, z, h, link, agree, none })
  }
  bind(null); return out
}
if (process.argv[1]?.endsWith('traffic-lamps.ts')) { const l = judge(process.argv[2]), bad = l.filter(q => q.agree < 40); console.log('posts', l.length, 'right', l.length - bad.length, 'of them blinking because nobody has to stop there', l.filter(q => q.link < 0 && q.agree === 40).length); for (const q of bad) console.log(`${q.name} ${q.x.toFixed(0)},${q.z.toFixed(0)} h ${q.h.toFixed(0)} agrees ${q.agree}/40 with link ${q.link}${q.none ? ', no light' : ''}`) }
