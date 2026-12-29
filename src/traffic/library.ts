// Every shape traffic draws, in one set of buffers: vehicle files, seated people, metro cars. Pure apart from fetching.
import { join, KIND, packGeo, pick, readGlb, split, type Geo } from './glb.ts'
import { person, POSES } from './riders.ts'
import { slim, sumOf, unpack16, type Thin } from './thin.ts'
import { TYPES } from './types.ts'

export interface Lod { v0: number; i0: number; ni: number; /** glass triangles follow the solid ones */ g0: number; ng: number }
export interface Lamp { x: number; y: number; z: number; w: number; h: number; /** leaning of a number plate, radians */ tilt?: number }
export interface Shape {
  id: string; lods: Lod[]; /** the middle level with its triangles in order of weight, and how many packets of them are needed at which size (thin.ts) */ thin?: { lod: Lod; need: number[] }; /** a finer one for the last few metres, if the file has it */ close?: Lod; /** shape of the person at its wheel; then the windows of `close` can be seen through */ driver?: number; /** file with the finest level and the driver, fetched during the ride (near.ts) */ nearFile?: string; paints: string[]; wheels: { x: number; y: number; z: number; r: number; steer: boolean }[]; /** leaves of the front door: hinge and angle when open, about +y */ doors?: { at: number; x: number; y: number; z: number; open: number }[]; seats: { x: number; y: number; z: number; driver: boolean }[]; /** a delivery box fits here: its shape, and where the middle of its bottom is */ box?: { shape: number; x: number; y: number; z: number }
  head: Lamp[]; tail: Lamp[]; ind: Lamp[]; plates: { front: Lamp | null; rear: Lamp | null; yellow: boolean }; L: number; W: number; H: number; two: boolean
}
export interface Library { /** vertices and triangle corners to keep free for finest levels that come later */ roomV: number; roomI: number; shapes: Shape[]; byId: Map<string, number>; verts: Uint32Array; index: Uint16Array; /** same triangles for direct drawing: indices into the whole vertex buffer */ direct: Uint32Array; nv: number; missing: string[]; /** wheel centres and radius: WHEELS texels a shape, radius negative if it steers; for a door leaf its hinge and angle */ wheel: Float32Array }
/** Places for wheels, then the two leaves of a bus's front door (parts 9 and 10). */
export const WHEELS = 10, DOOR = 8
const lamp = (l: any): Lamp => ({ x: l.x, y: l.y, z: l.z, w: Math.max(0.05, Math.min(0.5, l.w || 0.12)), h: Math.max(0.04, Math.min(0.3, l.h || 0.1)) })
/**
 * Where a pair of lamps really is: the largest patch of that kind on each side of the model. The one point a side in vehicles.json is the mean of all
 * patches, so with reflectors in the bumper it lies between the two, below the lamp. Null if the model has no such patch.
 */
export function lampOf(g: Geo, kind: number, side: number, back: boolean): Lamp | null {
  const T: number[][] = [], p = g.pos; for (let k = 0; k < g.idx.length; k += 3) {
    const a = g.idx[k] * 3, b = g.idx[k + 1] * 3, c = g.idx[k + 2] * 3; if (g.look[g.idx[k] * 4 + 1] !== kind) continue; const x = (p[a] + p[b] + p[c]) / 3, y = (p[a + 1] + p[b + 1] + p[c + 1]) / 3, z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3; if (x * side < 0.2 || z > 0 !== back) continue
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], A = Math.abs(ux * vy - uy * vx) / 2 // as seen from behind
    if (A > 0) T.push([y, x, z, A, Math.min(p[a + 1], p[b + 1], p[c + 1]), Math.max(p[a + 1], p[b + 1], p[c + 1]), Math.min(p[a], p[b], p[c]), Math.max(p[a], p[b], p[c])])
  } T.sort((q, r) => q[4] - r[4]); const L: [number, Lamp][] = []
  for (let i = 0; i < T.length;) { let top = T[i][5], A = 0, x = 0, y = 0, z = 0, x0 = 1e9, x1 = -1e9; const y0 = T[i][4]; for (; i < T.length && T[i][4] < top + 0.05; i++) { const q = T[i]; top = Math.max(top, q[5]); A += q[3]; y += q[0] * q[3]; x += q[1] * q[3]; z += q[2] * q[3]; x0 = Math.min(x0, q[6]); x1 = Math.max(x1, q[7]) } if (A > 0.0015) L.push([A, lamp({ x: x / A, y: y / A, z: z / A + (back ? 0.04 : -0.04), w: x1 - x0, h: top - y0 })]) }
  // In front the fog lamps in the bumper may be larger: there the upper one counts, if it is not just a sliver.
  const most = Math.max(0, ...L.map(q => q[0])); return (back ? L.find(q => q[0] === most) : L.reverse().find(q => q[0] > most * 0.25))?.[1] ?? null
}
/** A plain box car for a file that is not there: honest and drivable, never a hole in the traffic. */
function stand(L: number, W: number, H: number): Geo[] {
  const box = (x: number, y0: number, y1: number, z0: number, z1: number, kind: number, col: number, taper = 0): Geo => { const pos: number[] = [], nrm: number[] = [], idx: number[] = []; for (const [n, q] of [[[0, 0, -1], [[-x, y0, z0], [-x + taper, y1, z0 + taper], [x - taper, y1, z0 + taper], [x, y0, z0]]], [[0, 0, 1], [[x, y0, z1], [x - taper, y1, z1 - taper], [-x + taper, y1, z1 - taper], [-x, y0, z1]]], [[-1, 0, 0], [[-x, y0, z1], [-x + taper, y1, z1 - taper], [-x + taper, y1, z0 + taper], [-x, y0, z0]]], [[1, 0, 0], [[x, y0, z0], [x - taper, y1, z0 + taper], [x - taper, y1, z1 - taper], [x, y0, z1]]], [[0, 1, 0], [[-x + taper, y1, z0 + taper], [-x + taper, y1, z1 - taper], [x - taper, y1, z1 - taper], [x - taper, y1, z0 + taper]]]] as [number[], number[][]][]) { const v = pos.length / 3; for (const p of q) { pos.push(...p); nrm.push(...n.map(a => a * 127)) } idx.push(v, v + 1, v + 2, v, v + 2, v + 3) } const m = pos.length / 3; return { pos: Float32Array.from(pos), nrm: Int8Array.from(nrm), col: Uint8Array.from({ length: m * 4 }, () => col), look: Uint8Array.from({ length: m * 4 }, (_, k) => [0, kind, 90, 0][k & 3]), idx: Uint32Array.from(idx) } }
  const g = join([box(W / 2, H * 0.12, H * 0.55, -L / 2, L / 2, KIND.PAINT, 255), box(W / 2 * 0.92, H * 0.55, H, -L * 0.22, L * 0.42, KIND.GLASS, 40, W * 0.08)]); return [g, g, g]
}
export async function loadLibrary(get: { json(p: string): Promise<any>; bin(p: string): Promise<ArrayBuffer> }, decoder: any, extra: { id: string; lods: Geo[]; shape?: Partial<Shape> }[] = [], thin: Record<string, Thin> | null = null): Promise<Library> {
  await decoder.ready; const missing: string[] = []; let info: any[] = [], parts: any[] = []; try { const j = await get.json('assets/vehicles/vehicles.json'); info = j.vehicles; parts = j.parts ?? [] } catch { missing.push('vehicles.json') }
  const lib: Library = { roomV: 0, roomI: 0, shapes: [], byId: new Map(), verts: new Uint32Array(0), index: new Uint16Array(0), direct: new Uint32Array(0), nv: 0, missing, wheel: new Float32Array(0) }, geos: [Geo, Geo][][] = []
  const put = (s: Omit<Shape, 'lods'>, lods: Geo[]) => { // a fourth one is `close`
    lib.byId.set(s.id, lib.shapes.length); lib.shapes.push({ ...s, lods: [] }); geos.push(lods.map((g, k) => { const [glass, solid] = split(g, q => q === KIND.GLASS); return (k === 0 || k === 3) && glass.idx.length ? [solid, glass] : [g, pick(g, [])] })) }
  const files = await Promise.all(TYPES.map(async t => { const e = info.find(x => x.id === t.model); if (!e) return null; try { return { e, lods: readGlb(await get.bin('assets/vehicles/' + e.file), decoder, ['lod0', 'lod1', 'lod2', 'near', 'driver']) } } catch (err) { console.warn('[traffic]', t.model, err); return null } }))
  const loose = await Promise.all(parts.map(async p => { try { const lods = readGlb(await get.bin('assets/vehicles/' + p.file), decoder, ['lod0', 'lod1', 'lod2']); return lods.length === 3 ? { p, lods } : null } catch (err) { console.warn('[traffic]', p.id, err); return null } }))
  const drivers: [string, Geo][] = [], seats: string[] = [], thins: { k: number; g: Geo; need: number[] }[] = []
  TYPES.forEach((t, k) => {
    const f = files[k]; if (f && f.lods.length > 4) drivers.push([t.model, f.lods.pop()!]); if (!f || f.lods.length < 3) { missing.push(t.model); put({ id: t.model, paints: ['#dddddd'], wheels: [], seats: [], head: [{ x: t.W * 0.35, y: 0.7, z: -t.L / 2, w: 0.2, h: 0.12 }], tail: [{ x: t.W * 0.35, y: 0.8, z: t.L / 2, w: 0.2, h: 0.12 }], ind: [], plates: { front: null, rear: null, yellow: false }, L: t.L, W: t.W, H: t.H, two: t.two }, stand(t.L, t.W, t.H)); return }
    const { e } = f, /* a very heavy first level is only for the last metres */ L = f.lods.length === 3 && f.lods[0].idx.length / 3 > 14000 ? [f.lods[1], f.lods[1], f.lods[2], f.lods[0]] : f.lods, li = e.lights ?? {}, near = (z: number) => (q: any) => z < 0 ? q.z < -0.1 : q.z > 0.1
    const head = (li.head ?? []).filter(near(-1)).map(lamp), tail = (li.tail ?? []).filter(near(1)).map(lamp); if (!head.length) head.push(...(t.two ? [{ x: 0, y: 0.88, z: -t.L * 0.33, w: 0.16, h: 0.14 }] : [-1, 1].map(s => ({ x: s * t.W * 0.36, y: t.big ? 0.8 : 0.68, z: -t.L / 2 + 0.05, w: 0.26, h: 0.16 })))); if (!tail.length) tail.push(...(t.two ? [{ x: 0, y: 0.72, z: t.L * 0.42, w: 0.12, h: 0.07 }] : [-1, 1].map(s => ({ x: s * t.W * 0.38, y: 0.8, z: t.L / 2 - 0.03, w: 0.18, h: 0.12 }))))
    if (!t.two) for (const [l, kind, back] of [[head, KIND.HEAD, false], [tail, KIND.TAIL, true]] as const) { const a = lampOf(f.lods[0], kind, -1, back), b = lampOf(f.lods[0], kind, 1, back); if (a && b) l.splice(0, l.length, a, b) }
    put({ id: t.model, paints: e.paints ?? ['#ffffff'], wheels: (e.wheels ?? []).slice(0, DOOR).map((q: any) => ({ x: q.x, y: q.y, z: q.z, r: q.r, steer: !!q.steer })), doors: (e.doors ?? []).filter((q: any) => q.part === DOOR + 1 || q.part === DOOR + 2).map((q: any) => ({ at: q.part - 1, x: q.x, y: q.y, z: q.z, open: q.open })), seats: (e.seats ?? []).map((q: any) => ({ x: q.x, y: q.y, z: q.z, driver: q.role === 'driver' })), head, tail, ind: (li.ind ?? []).map(lamp), plates: { front: e.plate?.front ? lamp(e.plate.front) : null, rear: e.plate?.rear ? lamp(e.plate.rear) : null, yellow: e.plate?.colour === 'yellow' }, L: t.L, W: t.W, H: t.H, two: t.two }, L)
    const q = thin?.[t.model]; if (q) { if (q.sum === sumOf(f.lods[1], f.lods[2])) thins.push({ k: lib.shapes.length - 1, g: slim(f.lods[1], f.lods[2], unpack16(q.order)), need: q.need }); else console.warn('[traffic] thin.json is older than', t.model) }
    const sh = lib.shapes[lib.shapes.length - 1]; for (const k of ['front', 'rear'] as const) { const a = sh.plates[k], b = e.plate?.[k]; if (a && b) { a.w = b.w; a.h = b.h; a.tilt = b.tilt ?? 0 } }
    if (e.nearFile && L.length < 4) { sh.nearFile = 'assets/vehicles/' + e.nearFile; const n = (e.near ?? 20000) + (e.driver ? 2500 : 0); lib.roomV += Math.ceil(n * 1.15 / 1024 + 1) * 1024; lib.roomI += Math.ceil(n * 3 / 2048 + 1) * 2048; if (e.driver) seats.push(sh.id) }
  })
  const none = { paints: [], wheels: [], seats: [], head: [], tail: [], ind: [], plates: { front: null, rear: null, yellow: false }, L: 1, W: 0.5, H: 1, two: false }
  for (const [k, p] of Object.entries(POSES)) for (const f of k === 'aside' ? [true] : [false, true]) put({ id: 'p-' + k + (f ? '-f' : ''), ...none }, [0, 1, 2].map(l => person(p, l, f)))
  for (const [id, g] of drivers) { put({ id: id + '-driver', ...none }, [g, g, g]); lib.shapes[lib.byId.get(id)!].driver = lib.shapes.length - 1 }
  for (const id of seats) put({ id: id + '-driver', ...none }, []) // empty until the file is there
  for (const e of extra) put({ id: e.id, ...none, ...e.shape }, e.lods)
  for (const q of loose) if (q) { put({ id: q.p.id, ...none, paints: q.p.paints }, q.lods); for (const [id, a] of Object.entries<any>(q.p.on)) { const k = lib.byId.get(id); if (k !== undefined) lib.shapes[k].box = { shape: lib.shapes.length - 1, x: a.x, y: a.y, z: a.z } } }
  // --- one buffer for all
  let nv = 0, ni = 0; for (const s of geos) for (const [a, b] of s) { nv += (a.pos.length + b.pos.length) / 3; ni += a.idx.length + b.idx.length } for (const { g } of thins) { nv += g.pos.length / 3; ni += g.idx.length }
  lib.nv = nv; lib.verts = new Uint32Array(nv * 4); lib.index = new Uint16Array(ni); lib.direct = new Uint32Array(ni); let v = 0, i = 0
  geos.forEach((s, k) => s.forEach(([a, b], l) => {
    if (l > 0 && geos[k][l][0] === geos[k][l - 1][0]) { lib.shapes[k].lods.push(lib.shapes[k].lods[l - 1]); return }
    const v0 = v, i0 = i, na = a.pos.length / 3; packGeo(a, lib.verts, v); packGeo(b, lib.verts, v + na); for (const q of a.idx) { lib.index[i] = q; lib.direct[i++] = q + v0 } for (const q of b.idx) { lib.index[i] = q + na; lib.direct[i++] = q + na + v0 } v += na + b.pos.length / 3; if (v - v0 > 65535) console.warn('[traffic] too many vertices in', lib.shapes[k].id)
    lib.shapes[k].lods.push({ v0, i0, ni: a.idx.length, g0: i0 + a.idx.length, ng: b.idx.length })
  }))
  for (const { k, g, need } of thins) { packGeo(g, lib.verts, v); lib.shapes[k].thin = { lod: { v0: v, i0: i, ni: g.idx.length, g0: i + g.idx.length, ng: 0 }, need }; for (const q of g.idx) { lib.index[i] = q; lib.direct[i++] = q + v } v += g.pos.length / 3 }
  for (const s of lib.shapes) { if (s.lods.length > 3) s.close = s.lods.pop(); if (!s.lods.length) s.lods = [0, 1, 2].map(() => ({ v0: 0, i0: 0, ni: 0, g0: 0, ng: 0 })) }
  lib.wheel = new Float32Array(lib.shapes.length * WHEELS * 4); lib.shapes.forEach((s, k) => s.wheels.forEach((q, j) => lib.wheel.set([q.x, q.y, q.z, q.steer ? -q.r : q.r], (k * WHEELS + j) * 4))); lib.shapes.forEach((s, k) => s.doors?.forEach(q => lib.wheel.set([q.x, q.y, q.z, q.open], (k * WHEELS + q.at) * 4))); return lib
}
