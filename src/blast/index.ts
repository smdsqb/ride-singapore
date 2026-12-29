// Vehicles that have had enough: smoke, black smoke, fire, and then the tank goes. The shock wave throws people and the player over, dents what stands
// near and may set it alight too. The vehicle itself (hop, burnt shell) is src/traffic, bodies are src/people, the player is src/bike; this folder keeps
// the count, the fire, the scorched ground and the noise. ?blast=0 switches it off.
import type { Ctx, System } from '../core/types'
import { audio } from '../audio/api'
import { carsAround, smash, spotOf, wreckCar, type Place } from '../traffic/api'
import { Fire, P } from './fire'
import { Fuses, REACH, STAGE, SWING, passOn, wave, type Fuse } from './fuse'
import { Scorch } from './scorch'
/** how long the wreck burns and smokes on, s */ const FLAMES = 26, SMOKES = 70
interface Burn { f: Fuse; soot: number; hot: number; loop: number; patch: number; told: number; x: number; y: number; z: number }
let fuses: Fuses, fire: Fire | null = null, scorch: Scorch, burnt: Burn[] = [], ctx: Ctx, people: typeof import('../people/index') | null = null, blasts = 0
const r = (a = 1) => (Math.random() * 2 - 1) * a, off = () => { const a = Math.random() * 6.283; return [Math.cos(a), Math.sin(a)] }
/** Where it burns: under the bonnet, an auto and a two-wheeler in the middle or behind. */
const seat = (p: Place) => { const a = p.two ? .1 : p.key === 'auto' ? -p.hl * .55 : p.hl * .62; return [p.x + Math.sin(p.h) * a, p.y + p.hh * (p.two ? .5 : p.big ? .42 : .52), p.z - Math.cos(p.h) * a] as const }
function hurt(ref: number, points: number, link = 0) {
  const p = spotOf(ref); if (!p || p.burnt) return; const f = fuses.add(ref, points, p.key, p.two, p.big, link); if (f && !burnt.some(b => b.f === f)) burnt.push({ f, soot: 0, hot: 0, loop: 0, patch: -1, told: 0, x: p.x, y: p.y, z: p.z })
}
function go(f: Fuse) {
  const p = spotOf(f.ref), b = burnt.find(q => q.f === f); if (!p || !b || !fire) return; const { x, z } = p, y = p.y + p.hh * .45, k = p.two ? .62 : p.big ? 1.35 : 1, F = fire; blasts++; wreckCar(f.ref)
  // the ball of fire, thrown smoke, a ring of dust along the ground, burning bits
  F.put(P.FLASH, x, y + .5, z, 0, 0, 0, .16, 7 * k, 9 * k, 1)
  for (let i = 0; i < 14; i++) { const [c, s] = off(); F.put(P.DUST, x + c, p.y + .35, z + s, c * (9 + r(3)) * k, .5, s * (9 + r(3)) * k, 1.3 + Math.random(), .5, 2.2 * k, .3) }
  for (let i = 0; i < 20; i++) F.put(P.SMOKE, x + r(.8), y + r(.5), z + r(.8), r(5) * k, 3 + Math.random() * 5 * k, r(5) * k, 3.5 + Math.random() * 3.5, .9 * k, 3.6 * k, 1.92)
  for (let i = 0; i < 24; i++) { const [c, s] = off(), v = (3 + Math.random() * 7) * k; F.put(P.BALL, x + c * .4, y + r(.4), z + s * .4, c * v, 1 + Math.random() * 7 * k, s * v, .6 + Math.random() * .9, .9 * k, 2.9 * k) }
  for (let i = 0; i < 26; i++) { const [c, s] = off(), v = 4 + Math.random() * 9, up = 4 + Math.random() * 8; F.put(P.SPARK, x, y, z, c * v, up, s * v, Math.min(2.2, (up + Math.sqrt(up * up + 19.6 * p.hh)) / 9.81), .025 + Math.random() * .03, .03) }
  audio.playAt('blast', x, y, z, { gain: p.two ? 1.1 : 1.5, ref: 14, max: 700, prio: 3, rate: (p.two ? 1.15 : p.big ? .85 : 1) + r(.05) }); audio.duck(9, 1.8)
  if (b.patch < 0) b.patch = scorch.add(x, p.y, z)
  const c = people?.crowd; if (c) { for (let i = 0; i < c.max; i++) { if (!c.st[i]) continue; const dx = c.x[i] - x, dz = c.z[i] - z, d = Math.hypot(dx, dz) || .01, w = wave(d); if (w > .06 && Math.abs(c.y[i] - p.y) < 3) c.fling(i, { x: c.x[i] - dx / d * .2, y: c.y[i] + .8, z: c.z[i] - dz / d * .2, dx: dx / d * .86, dy: .5, dz: dz / d * .86, power: .7 + 2.4 * w }) } c.scare(x, z, 55) }
  // what stands near: dented from this side, thrown over if it has two wheels, and perhaps alight in a moment
  for (const ref of carsAround(x, z, REACH + 2)) {
    if (ref === f.ref) continue; const q = spotOf(ref); if (!q || Math.abs(q.y - p.y) > 3) continue; const s = Math.sin(q.h), o = Math.cos(q.h), X = x - q.x, Z = z - q.z, al = Math.max(-q.hl, Math.min(q.hl, X * s - Z * o)), la = Math.max(-q.hw, Math.min(q.hw, X * o + Z * s)), nx = q.x + s * al + o * la, nz = q.z - o * al + s * la, dx = nx - x, dz = nz - z, d = Math.hypot(dx, dz) || .01, w = wave(d); if (w < .03) continue
    const u = dx / d, v = dz / d; for (let i = 0; i < (w > .5 ? 3 : 1); i++) { const hit = smash(nx - u * .5 - v * r(.5), q.y + q.hh * (.3 + .3 * Math.random()), nz - v * .5 + u * r(.5), u, 0, v, 1.4, .5 + 1.6 * w); if (hit?.thrown?.length) people?.quarrels()?.unseat(hit.id, hit.thrown, { x: hit.x, y: hit.y, z: hit.z, dx: u * .86, dy: .5, dz: v * .86, power: .6 + 1.8 * w }) }
    hurt(ref, passOn(w, f.link), f.link + 1)
  }
  ctx.bus.emit('blast', { x, y: p.y, z, reach: REACH })
}
function burnOn(b: Burn, dt: number, k: number) {
  const f = b.f, p = spotOf(f.ref), F = fire!; if (p) { b.x = p.x; b.y = p.y; b.z = p.z } if (!p || f.stage === STAGE.GONE && f.t > SMOKES) { if (b.loop) audio.stop(b.loop); if (b.patch >= 0) scorch.set(b.patch, 1, 0); fuses.drop(f); return false } if (f.stage === STAGE.FINE) return true
  const [x, y, z] = seat(p), gone = f.stage === STAGE.GONE, m = p.two ? .6 : p.big ? 1.3 : 1, left = gone ? Math.max(0, 1 - f.t / FLAMES) : f.stage === STAGE.FIRE ? Math.min(1, .45 + f.t * .2) : 0, thin = gone ? Math.max(.25, 1 - f.t / SMOKES) : 1
  b.soot += dt * k * (f.stage === STAGE.SMOKE ? 5 : f.stage === STAGE.DARK ? 8 : 9 * thin); b.hot += dt * k * (left > 0 ? 9 + 24 * left : 0); const wide = gone ? p.hl * .55 : .3 * m, s = Math.sin(p.h), o = Math.cos(p.h)
  while (b.soot >= 1) { b.soot--; const a = r(wide), black = f.stage >= STAGE.DARK; F.put(P.SMOKE, (gone ? p.x : x) + s * a + r(.15), y + .1, (gone ? p.z : z) - o * a + r(.15), r(.3), .7 + Math.random() * .6, r(.3), (black ? 3.8 : 2.6) + Math.random() * 1.6, .22 * m, (black ? 1.9 : 1.2) * m, (black ? .8 : .38) * Math.sqrt(thin) + (left > .1 ? 1 : 0)) }
  while (b.hot >= 1) { b.hot--; const a = r(wide), c = r(gone ? p.hw * .7 : .3 * m); F.put(P.FLAME, (gone ? p.x : x) + s * a + o * c, y - (gone ? .3 : .1) + r(.1), (gone ? p.z : z) - o * a + s * c, r(.25), .5 + Math.random() * .8, r(.25), .5 + Math.random() * .5, (gone ? .42 + .3 * left : .3 + .22 * left) * m, .16 * m, 1); if (Math.random() < .12) F.put(P.SPARK, x, y, z, r(1.4), 1.5 + Math.random() * 2, r(1.4), .7, .009, .009) }
  if (left > 0) { const gain = .55 + .5 * left; if (!b.loop) b.loop = audio.loopAt('fire', x, y, z, { gain, ref: 5, max: 90, prio: 2 }); else { audio.move(b.loop, x, y, z, 0, 0); audio.level(b.loop, gain) } } else if (b.loop) { audio.stop(b.loop); b.loop = 0 }
  if (left > 0 && b.patch < 0) b.patch = scorch.add(p.x, p.y, p.z); if (b.patch >= 0) { const t = ctx.time; scorch.set(b.patch, gone ? Math.min(1, f.t * 6) : 0, left * (.72 + .16 * Math.sin(t * 17) + .12 * Math.sin(t * 29.3)) + (gone ? Math.max(0, 1 - f.t * 2.5) * 3 : 0)) }
  // whoever sits in it gets out and runs; whoever stands near keeps away
  if (f.stage === STAGE.FIRE) { b.told -= dt; if (b.told <= 0) { if (b.told > -9 && f.t < 1) people?.quarrels()?.bail(p.id); b.told = 1.4; people?.crowd?.scare(p.x, p.z, 11) } } return true
}
const sys: System = {
  name: 'blast', after: ['ground', 'traffic', 'people', 'bike'],
  init(c) {
    ctx = c; if (c.params.get('blast') === '0') return; fuses = new Fuses(); fire = new Fire(c); scorch = new Scorch(c); void import('../people/index').then(m => { people = m }).catch(() => {})
    c.bus.on('bat', e => { if (e.ref !== undefined) hurt(e.ref, SWING * (e.power ?? 1)) })
  },
  update(dt) {
    if (!fire) return; if (dt > 0) { fuses.step(dt, go); const k = ctx.quality.level === 0 ? .55 : 1, c = ctx.camera.position, near = burnt.filter(b => b.f.stage > STAGE.FINE).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z)); burnt = burnt.filter(b => { const i = near.indexOf(b); return burnOn(b, dt, k * (i < 0 ? 0 : i < 2 ? 1 : i < 5 ? .5 : .25)) }) } fire.update()
  },
  stats: (): Record<string, number> => ({ blasts, burning: burnt.filter(b => b.f.stage > STAGE.FINE).length, particles: fire?.alive ?? 0, draws: +!!fire?.mesh.visible + +!!scorch?.mesh.visible }),
}
export default sys
/** For trials: sets a vehicle alight, or lets it go at once. */
export const light = (ref: number, now = false) => { hurt(ref, 9); const f = fuses.of(ref); if (f && now) f.burn = 0 }
