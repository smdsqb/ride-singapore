// Runs inside the page of tests/audio-render.mjs: the real sound engine on an OfflineAudioContext, with the real place map and simple traffic instead of the game.
import { Sound } from '../src/audio/index.ts'
import { Movers } from '../src/core/movers.ts'
import { Metro } from '../src/traffic/metro.ts'
interface Scene { x: number; z: number; y: number; hour: number; heading: number; vehicle: string; ride?: number; deck?: number; under?: number; wall?: number; flow: number; horns: number; rain?: number; /** the rider falls after this many seconds, gets up 5 s later and rides on 3 s after that */ fall?: number; /** a train of the real timetable stops at this station; the scene starts so many seconds before it stands */ metro?: { station: number; before: number; /** metres beside the line, and below the rails */ side: number; below: number } }
const get = (f: string) => fetch('/assets/audio/' + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer() })
// halfLength halfWidth height, share: two-wheelers 46 %, cars nearly 40 % (docs/research/street)
const KINDS: [string, number, number, number, number][] = [['scooter', 0.9, 0.35, 1.5, 0.24], ['bike', 1, 0.38, 1.5, 0.22], ['car', 2, 0.85, 1.5, 0.36], ['auto', 1.35, 0.68, 1.75, 0.12], ['bus', 5.6, 1.28, 3.2, 0.04], ['truck', 3.6, 1.15, 2.8, 0.02]]
;(window as any).render = async (c: Scene, seconds: number, warm = 4) => {
  let M: Metro | null = null, t0 = 0, roll = 0; const said: string[] = []
  if (c.metro) { const q = c.metro, d = (await (await fetch('/world/decks.json')).json()).find((d: any) => d.kind === 'metro'); M = new Metro(d.pts); t0 = 4000; for (;; t0 += 0.1) if (M.update(t0, c.hour).some(t => t.station === q.station && t.dir === -1 && t.left > 24.8)) break; t0 -= q.before + warm; const a = M.point(M.at[q.station], q.side); c.x = a.x; c.z = a.z; c.y = a.y - q.below }
  const table = (await (await fetch('/assets/audio/audio.json')).json()).sounds, map = await (await fetch('/assets/audio/places.json')).json(), grid = new Uint8Array(await new Response(new Blob([await get('places.bin.gz')]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  const D = Math.PI / 180, floor = c.metro ? c.y : c.deck ?? 0, h0 = c.heading * D, movers = new Movers(), hit = { y: 0, nx: 0, ny: 1, nz: 0, surface: 1, deck: -1 }
  const m = new Float32Array(16); m[0] = m[5] = m[15] = 1; m[8] = -Math.sin(h0); m[10] = Math.cos(h0)
  const player = { x: c.x, y: floor, z: c.z, heading: c.heading, speed: 0, lean: 0, vehicle: c.vehicle, mode: 'ride', vx: 0, vy: 0, vz: 0 }, camera = { position: { x: c.x, y: floor + 2, z: c.z }, matrixWorld: { elements: m } }
  const ctx: any = { quality: { level: 2 }, camera, player, movers, env: { hour: c.hour, rate: 60, rain: c.rain ?? 0, wet: c.rain ?? 0, wind: { x: 1.6, y: 0.7 } }, params: new URLSearchParams(),
    ground: { base: () => c.metro ? floor - (c.metro.below < 5 ? 12 : 0) : c.deck !== undefined ? floor - 18 : 0, surfaceAt: () => 1, at: (_x: number, _z: number, y: number) => { hit.y = c.under && y > c.under ? c.under : floor; hit.deck = c.deck !== undefined || c.under && y > c.under ? 3 : -1; return hit } },
    solids: { ray: (_x: number, _y: number, _z: number, dx: number, dz: number, far: number) => c.wall && Math.abs(dx * Math.cos(h0) + dz * Math.sin(h0)) > 0.6 ? Math.min(far, c.wall) : far } }
  const total = seconds + warm, ac = new OfflineAudioContext(2, total * 48000, 48000), S = new Sound(ctx, table, get); S.setMap(map, grid); if (M) { const pl = S.playAt.bind(S); S.playAt = (id: string, x: number, y: number, z: number, o?: any, k?: number) => { if (id.startsWith('metro')) said.push(`${(now - warm).toFixed(1)} s ${id} ${Math.hypot(x - camera.position.x, y - camera.position.y, z - camera.position.z).toFixed(0)} m`); pl(id, x, y, z, o, k) } } let now = 0; (S.bank as any).limit = 4e8
  for (const id of Object.keys(table)) S.bank.want(id); while (S.bank.all.some(s => s.state < 2 || s.state === 2 && !s.buf) && !S.bank.failed) await new Promise(r => setTimeout(r, 40)); S.start(ac)
  const cars: { k: string; q: number[]; x: number; z: number; h: number; v: number; id: number }[] = [], fx = Math.sin(h0), fz = -Math.cos(h0), rx = Math.cos(h0), rz = Math.sin(h0); let fell = 0, next = 1, spawn = 0, hoot = 0, ms = 0, n = 0, worst = 0, busy = 0; const names: Record<string, number> = {}
  const add = (at: number) => { let u = S.rnd(), k = KINDS[0]; for (const q of KINDS) { k = q; if ((u -= q[4]) < 0) break } const out = S.rnd() < 0.5, side = (out ? -1 : 1) * (2.5 + 3.2 * Math.floor(S.rnd() * 2)) + 2, s = out ? 1 : -1, v = 6 + 7 * S.rnd(); cars.push({ k: k[0], q: [k[1], k[2], k[3]], x: c.x + fx * s * at + rx * side, z: c.z + fz * s * at + rz * side, h: out ? h0 : h0 + Math.PI, v, id: next++ }) }
  for (let i = 0; i < c.flow / 5; i++) add(-90 + 180 * S.rnd())
  const dt = 1 / 60, frame = (t: number) => {
    now = t; if (M) { S.trains = M.update(t0 + t, c.hour); for (const q of S.trains) if (Math.hypot(q.x - c.x, q.z - c.z) < 330 && q.dir === -1) { if (!roll) roll = S.loopAt('metro_roll', q.x, q.y, q.z, { ref: 14, max: 330, gain: 0, prio: 2 }); S.move(roll, q.x, q.y, q.z); S.level(roll, 0.85 * Math.min(1.2, q.v / 12), 0.8 + 0.25 * q.v / 14); break } }
    if ((spawn -= dt * c.flow / 60) < 0) { spawn = -Math.log(1 - S.rnd() * 0.99); add(-95) }
    if (c.ride && player.mode === 'ride' && t > warm + 2) { player.speed = Math.min(c.ride, player.speed + 1.6 * dt); player.vx = fx * player.speed; player.vz = fz * player.speed; player.x += player.vx * dt; player.z += player.vz * dt; camera.position.x = player.x; camera.position.z = player.z }
    for (let i = cars.length - 1; i >= 0; i--) { const a = cars[i]; a.x += Math.sin(a.h) * a.v * dt; a.z -= Math.cos(a.h) * a.v * dt; if (Math.hypot(a.x - player.x, a.z - player.z) > 130) { cars.splice(i, 1); continue } movers.add(a.x, floor, a.z, a.h, a.q[0], a.q[1], a.q[2], Math.sin(a.h) * a.v, -Math.cos(a.h) * a.v, 0, 200, a.id) }
    if (c.fall) { const q = t - warm - c.fall; for (let i = 0; i < 6; i++) movers.add(player.x + 4 + i, floor, player.z + 3, 0, 0.25, 0.25, 1.7, 0, 0, 1, 70, 900 + i)
      if (q > 0 && fell === 0) { fell = 1; player.mode = 'crash'; player.speed = 0; S.horn('car', player.x + 9, 1, player.z); S.fell(player.x + 3, floor, player.z + 2, 6.5); S.playAt('crash', player.x, 0.4, player.z, { gain: 0.9, ref: 5, max: 130, prio: 3 }) }
      if (q > 5 && fell === 1) { fell = 2; player.mode = 'walk'; S.up(player.x + 3, floor, player.z + 2, false) } if (q > 8 && fell === 2) { fell = 3; player.mode = 'ride'; S.up(player.x, floor, player.z, true) } }
    movers.flip()
    if ((hoot -= dt * c.horns / 60) < 0) { hoot = 0.4 - Math.log(1 - S.rnd() * 0.99); const a = cars[Math.floor(S.rnd() * cars.length)]; if (a) { S.near2(a.x, a.z); S.horn(a.k, a.x, floor + 0.8, a.z, Math.sin(a.h) * a.v, -Math.cos(a.h) * a.v) } }
    const T = performance.now(); S.update(dt); const q = performance.now() - T; ms += q; n++; if (n > 90) worst = Math.max(worst, q); busy = Math.max(busy, S.stats().voices)
    if (n % 20 === 0) for (const v of S.desk.voices) if (v.owner >= 0 || v.shot) { const i = v.motor.a.sound >= 0 ? v.motor.a.sound : v.motor.b.sound; if (i >= 0) { const k = S.bank.all[i].id.replace(/_\d+$/, ''); names[k] = Math.max(names[k] ?? 0, Math.round(v.level.v * 100) / 100) } }
  }
  for (let t = 0; t < total - 0.02; t += dt) ac.suspend(t).then(() => { frame(t); ac.resume() })
  const T1 = performance.now(), b = await ac.startRendering(), took = performance.now() - T1, L = b.getChannelData(0), R = b.getChannelData(1), from = warm * 48000, len = L.length - from, o = new Float32Array(len * 2); for (let i = 0; i < len; i++) { o[2 * i] = L[from + i]; o[2 * i + 1] = R[from + i] }
  const u = new Uint8Array(o.buffer), parts: string[] = []; for (let i = 0; i < u.length; i += 24573) parts.push(btoa(String.fromCharCode(...u.subarray(i, i + 24573))))
  return { said, wav: parts.join(''), ms: ms / n, worst, busy, took, names, beds: [...S.amb.lv].map(v => Math.round(v * 100) / 100), hall: (S as any).room.hall, shots: S.shots, lost: S.lost, decodedAll: S.bank.mem / 1048576 }
}
