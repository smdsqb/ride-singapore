// Reads a player machine (public/assets/vehicles/player_*.glb, made by tools/assets-vehicles.mjs) into the shape kit: every node becomes
// a moving part, every vertex carries its colour, roughness and lamp. Number plate, dial figures and spoke blur are added here. No three.js scene objects.
import { ART, KIND, Kit, add, cross, unit, type P3 } from './kit.ts'
import { PART, PARTS, type Dial, type Model } from './cycle.ts'
export type Decode = { ready: Promise<void>; decodeGltfBuffer(t: Uint8Array, count: number, size: number, src: Uint8Array, mode: string, filter?: string): void }
const SIZE: Record<number, number> = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, NUM: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
const NODE: Record<string, number> = { body: PART.frame, steer: PART.steer, fork: PART.fork, wheel_f: PART.wheelF, wheel_r: PART.wheelR, swing: PART.swing, crank: PART.crank, pedal_l: PART.pedL, pedal_r: PART.pedR, stand: PART.stand, needle: PART.needle, mirror_l: PART.mirL, mirror_r: PART.mirR }
type V = { x: number; y: number; z: number }
export interface Entry { id: string; file: string; paints: string[]; wheels: (V & { r: number })[]; plate?: { rear: V & { w: number; h: number } } | null; lights?: { head: V[]; tail: V[] } | null; nodes: { name: string; pivot: number[]; axis?: number[] }[]; rider: { seat: V; gripL: V; gripR: V; pegL: V; pegR: V }; dial?: V & { r: number; axis: number[]; max: number; a0: number; a1: number } }
const p3 = (v: V): P3 => [v.x, v.y, v.z]
/** A round picture (the dial) or a square one, facing n, on part k.part. */
export function picture(k: Kit, c: P3, n: P3, w: number, h: number, art: readonly number[], round = false) {
  n = unit(n); const r = unit(cross([0, 1, 0], n)), f = cross(n, r), i0 = k.n, U = (x: number, y: number) => [(art[0] + art[2] * (.5 + x / 2)) / ART.w, (art[1] + art[3] * (.5 - y / 2)) / ART.h] as const, put = (x: number, y: number) => { const p = add(add(c, r, x * w / 2), f, y * h / 2), [u, v] = U(x, y); k.v(p[0], p[1], p[2], n[0], n[1], n[2], u, v) }
  if (!round) { put(-1, -1); put(1, -1); put(1, 1); put(-1, 1); k.tri(i0, i0 + 1, i0 + 2).tri(i0, i0 + 2, i0 + 3); return }
  put(0, 0); const N = 28; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; put(Math.cos(a), Math.sin(a)); if (i) k.tri(i0, i0 + i, i0 + i + 1) }
}
/** Same shapes for every machine: colour of the paint, which numbers belong to what. */
export function readMachine(bytes: ArrayBuffer, D: Decode, E: Entry, paint: string): Model {
  const dv = new DataView(bytes); if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a GLB'); const jl = dv.getUint32(12, true), g = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, jl))), bin = 20 + jl + 8
  const views = (g.bufferViews as any[]).map(v => { const e = v.extensions?.EXT_meshopt_compression; if (!e) return new Uint8Array(bytes, bin + (v.byteOffset ?? 0), v.byteLength); const out = new Uint8Array(e.count * e.byteStride); D.decodeGltfBuffer(out, e.count, e.byteStride, new Uint8Array(bytes, bin + (e.byteOffset ?? 0), e.byteLength), e.mode, e.filter); return out })
  const read = (i: number) => {
    const a = g.accessors[i], b = g.bufferViews[a.bufferView], v = views[a.bufferView], n = NUM[a.type], sz = SIZE[a.componentType], st = b.extensions?.EXT_meshopt_compression?.byteStride ?? b.byteStride ?? n * sz, q = new DataView(v.buffer, v.byteOffset, v.byteLength), out = new Float32Array(a.count * n), N = !!a.normalized
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { const o = (a.byteOffset ?? 0) + k * st + c * sz; let x = 0; switch (a.componentType) { case 5120: x = q.getInt8(o); if (N) x = Math.max(-1, x / 127); break; case 5121: x = q.getUint8(o); if (N) x /= 255; break; case 5122: x = q.getInt16(o, true); if (N) x = Math.max(-1, x / 32767); break; case 5123: x = q.getUint16(o, true); if (N) x /= 65535; break; case 5125: x = q.getUint32(o, true); break; default: x = q.getFloat32(o, true) } out[k * n + c] = x }
    return { a: out, n: a.count as number, c: n }
  }
  const kit = new Kit(), glass = new Kit(), pivot: P3[] = Array.from({ length: PARTS }, () => [0, 0, 0] as P3), hex = parseInt(paint.slice(1), 16); let axis: P3 = [0, .9, .44], plateN: P3 = [0, .4, .9], pw = 0; const plate = E.plate?.rear, pn = [0, 0, 0]
  for (const n of E.nodes) { const k = NODE[n.name]; if (k === undefined) continue; pivot[k] = n.pivot as unknown as P3; if (n.name === 'steer' && n.axis) axis = unit(n.axis as unknown as P3) }
  const mesh = (id: number, part: number, t: number[], s: number[]) => {
    const wheel = part === PART.wheelF ? E.wheels[0] : part === PART.wheelR ? E.wheels[1] : null
    for (const p of g.meshes[id].primitives) {
      const A = p.attributes, P = read(A.POSITION), N = read(A.NORMAL), C = read(A.COLOR_0), L = read(A._PART), U = A.TEXCOORD_0 !== undefined ? read(A.TEXCOORD_0) : null, I = read(p.indices), v0 = kit.n
      const at = (k: number): P3 => [P.a[k * 3] * s[0] + t[0], P.a[k * 3 + 1] * s[1] + t[1], P.a[k * 3 + 2] * s[2] + t[2]]
      // long thin triangles from hub to rim are spokes: they give way to a haze when the wheel turns fast
      const spoke = new Uint8Array(P.n); if (wheel) for (let i = 0; i < I.n; i += 3) { const r = [0, 1, 2].map(q => { const v = at(I.a[i + q]); return Math.hypot(v[1] - wheel.y, v[2] - wheel.z) }); if (Math.max(...r) - Math.min(...r) > wheel.r * .38 && Math.max(...r) < wheel.r * .93) for (let q = 0; q < 3; q++) spoke[I.a[i + q]] = 1 }
      for (let k = 0; k < P.n; k++) {
        const v = at(k), kind = Math.round(L.a[k * 4 + 1] * 255), ao = L.a[k * 4 + 3], q = 1 / Math.max(.2, ao), rough = U ? U.a[k * 2] : .6, metal = U ? Math.min(1, Math.max(0, (U.a[k * 2 + 1] * 4 - .5) / 3)) : 0; kit.on(part).ao = ao
        if (kind === 1) kit.mat(hex, .2, 0, KIND.paint); else if (kind === 3) kit.linear(.85, .86, .82, .08, 0, KIND.head); else if (kind === 4) kit.linear(.42, .012, .012, .18, 0, KIND.tail); else if (kind === 5) kit.linear(.75, .2, .01, .2, 0, v[0] < 0 ? KIND.left : KIND.right); else kit.linear(C.a[k * C.c] * q, C.a[k * C.c + 1] * q, C.a[k * C.c + 2] * q, rough, metal, part === PART.mirL || part === PART.mirR ? KIND.mirror : spoke[k] ? KIND.spoke : 0)
        kit.v(v[0], v[1], v[2], N.a[k * 3], N.a[k * 3 + 1], N.a[k * 3 + 2])
        if (plate && part === 0 && N.a[k * 3 + 2] > .55 && Math.abs(N.a[k * 3]) < .12 && Math.abs(v[0] - plate.x) < plate.w * .52 && Math.hypot(v[1] - plate.y, v[2] - plate.z) < plate.h * .56) { pn[1] += N.a[k * 3 + 1]; pn[2] += N.a[k * 3 + 2]; pw++ }
      }
      for (let i = 0; i < I.n; i += 3) kit.tri(v0 + I.a[i], v0 + I.a[i + 1], v0 + I.a[i + 2])
    }
  }
  const walk = (i: number, part: number, t: number[], s: number[]) => { const n = g.nodes[i], T = n.translation ?? [0, 0, 0], S = n.scale ?? [1, 1, 1], t2 = t.map((v, k) => v + T[k] * s[k]), s2 = s.map((v, k) => v * S[k]), q = NODE[n.name] ?? part; if (n.mesh !== undefined) mesh(n.mesh, q, t2, s2); for (const c of n.children ?? []) walk(c, q, t2, s2) }
  for (const r of g.scenes[g.scene ?? 0].nodes) walk(r, 0, [0, 0, 0], [1, 1, 1]); kit.ao = 1
  if (plate) { if (pw) plateN = unit([0, pn[1], pn[2]]); kit.on(PART.frame).mat(0xffffff, .35, 0, KIND.plate); picture(kit, add(p3(plate), plateN, .0045), plateN, plate.w * .97, plate.h * .95, ART.plate) }
  let dial: Dial | null = null; if (E.dial) { const d = E.dial, n = unit(d.axis as unknown as P3); dial = { c: p3(d), n, max: d.max, sweep: (d.a1 - d.a0) * Math.PI / 180 }; kit.on(PART.steer).mat(0xffffff, .3, 0, KIND.dial); picture(kit, add(dial.c, n, .0016), n, d.r * 1.98, d.r * 1.98, ART.dial, true) }
  for (const [part, w] of [[PART.wheelF, E.wheels[0]], [PART.wheelR, E.wheels[1]]] as const) { glass.on(part).mat(0xb4b8bc, .35, .5, KIND.blur); for (const q of [1, -1]) glass.lathe([q * .02, w.y, w.z], [q, 0, 0], [[w.r * .8, 0], [w.r * .26, .02]], 26) }
  const R = E.rider, head = E.lights?.head[0], tail = E.lights?.tail[0]
  // a lens inside the dial (the model has one there) would shine through its figures: fold it away behind them
  if (dial) { const { c, n } = dial, r = E.dial!.r * 1.1; for (let i = 0; i < kit.n; i++) if (kit.look[i * 4 + 2] === KIND.head) { const o = i * 3, q = [kit.pos[o] - c[0], kit.pos[o + 1] - c[1], kit.pos[o + 2] - c[2]], h = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (Math.abs(h) < .05 && Math.hypot(q[0] - n[0] * h, q[1] - n[1] * h, q[2] - n[2] * h) < r) for (let k = 0; k < 3; k++) kit.pos[o + k] = c[k] - n[k] * .01 } }
  return { kit, glass, pivot, axis, rF: E.wheels[0].r, rR: E.wheels[1].r, rider: { seat: p3(R.seat), gripL: p3(R.gripL), gripR: p3(R.gripR), pegL: p3(R.pegL), pegR: p3(R.pegR), bar: [1, -.06, .3] }, crank: null, dial, standUp: 1.35, head: head ? p3(head) : [0, .95, -.5], tail: tail ? p3(tail) : [0, .6, .95], arm: Math.max(.2, pivot[PART.wheelR][2] - pivot[PART.swing][2]), chain: 0 }
}
