// Sky, light and weather. The numbers come from core/env.ts (time of day) and atmo.ts (air); this file turns them into
// pictures: the dome, the clouds, ambient light, haze, rain, lightning.
import { BackSide, Mesh, MeshBasicNodeMaterial, SphereGeometry } from 'three/webgpu'
import { cameraPosition, normalize, positionWorld } from 'three/tsl'
import { PRESETS } from '../core/env'
import { clamp, ease, smooth } from '../core/geo'
import type { Ctx, System } from '../core/types'
import { Ambient } from './ambient'
import { put, tint, warm } from './atmo'
import { CITY, Clouds } from './clouds'
import { DAY, expose, film } from './tone'
import { Air, NIGHT } from './dome'
import { Rain } from './rain'
let dome: Mesh, air: Air, clouds: Clouds | null = null, amb: Ambient, rain: Rain | null = null, seen = -1, since = 0, cold = true, cover = 0, wetSky = 0, bolt = 9, next = 6, lastX = 0, lastZ = 0, jump = false, skipped = false, baker: Worker | null = null, was = { hour: -1, cloud: -1, rain: -1, mist: -1 }
const under = (ctx: Ctx, x: number, y: number, z: number) => +(ctx.ground.at(x, z, 1e9).y > y + 3.2)
const sys: System = {
  name: 'sky', first: true,
  async init(ctx) {
    const e = ctx.env, off = (ctx.params.get('cut') ?? '').split(','); const p = ctx.params.get('preset'); if (p && PRESETS[p]) { e.preset(p); if (ctx.params.has('hour')) e.hour = +ctx.params.get('hour')! }
    if (ctx.params.has('mist')) e.mist = +ctx.params.get('mist')!
    if (ctx.params.has('pale')) e.pale = +ctx.params.get('pale')!; if (ctx.params.get('dusk') === '1') e.dusk = 1 // trial
    if (ctx.params.has('film')) ctx.params.get('film')!.split(',').forEach((v, k) => { DAY[k] = +v })
    e.update(0, 0); air = new Air(e); air.upload()
    // The other sun heights are worked out beside the game; one of them costs 11 ms, which would be a dropped frame each. Without a worker `warm` does it, now and then.
    try { const w = baker = new Worker(new URL('./atmo.worker.ts', import.meta.url), { type: 'module' }); w.onmessage = ev => { if (ev.data) put(ev.data); else w.terminate() }; w.onerror = () => { baker = null }; w.postMessage(Math.asin(e.sunDir.y) * 57.2958) } catch { baker = null }
    if (!off.includes('clouds')) try { const b = await fetch(new URL('./noise.bin', import.meta.url)); if (!b.ok) throw new Error('noise.bin ' + b.status); clouds = new Clouds(e, new Uint8Array(await b.arrayBuffer()), ctx.quality.level) } catch (err) { console.error('[sky] no clouds', err) }
    const m = new MeshBasicNodeMaterial(); m.name = 'sky'; m.side = BackSide; m.depthWrite = false; m.fog = false; m.colorNode = air.dome(normalize((positionWorld as any).sub(cameraPosition)), clouds)
    dome = new Mesh(new SphereGeometry(6000, 48, 24), m); dome.name = 'sky'; dome.frustumCulled = false; dome.renderOrder = 1000; dome.matrixAutoUpdate = false; if (!off.includes('dome')) ctx.scene.add(dome)
    amb = new Ambient(ctx.renderer, e, air, clouds); ctx.scene.environmentNode = amb.node; if (!off.includes('fog')) ctx.scene.fogNode = air.fog(ctx.params.get('near') === '1') as any
    e.clouds = clouds; if (!off.includes('rain')) { rain = new Rain(ctx); }
    e.before.push(() => paint(ctx)); if (ctx.params.has('stage')) (await import('./stage')).stage(ctx)
  },
  update(dt, ctx) {
    const e = ctx.env, p = ctx.player, c = ctx.camera.position; dome.position.copy(c); dome.updateMatrix(); dome.updateMatrixWorld()
    // Open sky or a deck overhead: a few looks up, here and a little ahead, then a slow adjustment like an eye's.
    if (ctx.frame % 6 === 0) { amb.foot.value = ctx.ground.at(c.x, c.z, c.y + 1).y; const a = p.heading * Math.PI / 180, dx = Math.sin(a), dz = -Math.cos(a); cover = (under(ctx, c.x, c.y, c.z) * 2 + under(ctx, c.x + dx * 9, c.y, c.z + dz * 9) + under(ctx, c.x + dx * 20, c.y, c.z + dz * 20) * 0.6) / 3.6 }
    e.cover += (cover - e.cover) * ease(dt || 0.02, cover > e.cover ? 0.9 : 0.5)
    // Looking towards a low sun, close a little and slowly, like an eye.
    const w = ctx.camera.matrixWorld.elements, toSun = Math.max(0, -(w[8] * e.sunDir.x + w[9] * e.sunDir.y + w[10] * e.sunDir.z)), glare = toSun ** 3 * smooth(-0.06, 0.03, e.sunDir.y) * (0.35 + 0.65 * e.sunVis) * (1 - e.cover); e.glare += (glare - e.glare) * ease(dt || 0.02, glare > e.glare ? 1.4 : 2.2)
    if (clouds && ctx.frame % 3 === 0) { const v = clouds.light(c.x, c.z); e.sunVis += (v - e.sunVis) * ease((dt || 0.016) * 3, 0.6) }
    // Lightning in heavy rain: two or three flickers, thunder follows at the speed of sound.
    const storm = smooth(0.55, 0.95, e.rain) * smooth(0.6, 0.9, e.cloud); bolt += dt
    if (storm > 0.05 && dt > 0 && (next -= dt * storm) < 0) { next = 7 + 16 * Math.abs(Math.sin(ctx.time * 12.9898)); bolt = 0; const far = 900 + 5200 * Math.abs(Math.sin(ctx.time * 78.233)); setTimeout(() => ctx.bus.emit('sound', { id: 'thunder', gain: clamp(1400 / far, 0.15, 1) }), far / 0.343) }
    e.flash = bolt < 0.7 ? Math.max(0, Math.exp(-bolt * 14) + 0.8 * Math.exp(-Math.abs(bolt - 0.16) * 22) + 0.4 * Math.exp(-Math.abs(bolt - 0.33) * 16)) * storm : 0
    amb.gain.value = 1 + e.flash * (0.6 + 2.4 * e.night); amb.tall.value = 0.62 * e.night * e.pale
    wetSky += (Math.max(e.rain, wetSky * 0.96) - wetSky) * ease(dt, 4); const alt = Math.asin(e.sunDir.y) * 180 / Math.PI
    air.rainbow.value = smooth(0.08, 0.3, Math.max(e.rain, wetSky * 0.8)) * smooth(0.85, 0.6, e.cloud) * smooth(1, 5, alt) * smooth(42, 34, alt) * smooth(0.3, 0.8, e.sunVis); air.thin.value = 0.62 * smooth(0.02, 0.3, e.cloud) * smooth(0.95, 0.6, e.cloud) + 0.02; air.blue.value = smooth(4, 20, alt) * smooth(0.95, 0.6, e.cloud)
    const dh = Math.abs(e.hour - was.hour); jump = cold || (!e.skipping && !skipped && Math.min(dh, 24 - dh) > 0.04) || Math.abs(e.cloudNow - was.cloud) > 0.06 || Math.abs(e.rain - was.rain) > 0.1 || Math.abs(e.mist - was.mist) > 0.06; skipped = e.skipping; was.hour = e.hour; was.cloud = e.cloudNow; was.rain = e.rain; was.mist = e.mist
    const f = expose(alt, e.pale); film.gain.value = f.gain; film.contrast.value = f.contrast; film.colour.value = f.colour
    air.warm.value = tint(alt, e.pale, e.u.mist.value); const cx = CITY.x - c.x, cz = CITY.z - c.z, far = Math.hypot(cx, cz) || 1; air.city.value.set(cx / far, cz / far, NIGHT.city * e.night * smooth(200, 1100, far))
    rain?.update(dt, ctx)
    if (!baker && !cold && ctx.frame % 40 === 0) warm()
  },
  stats: () => ({ envMaps: amb?.done ?? 0, cloudPasses: clouds?.renders ?? 0, cloudSkies: clouds?.cycles ?? 0, strikes: +(bolt < 1), drops: rain?.count ?? 0 }),
}
/** Runs at the head of the frame's drawing, so its cost shows up in the GPU time. */
function paint(ctx: Ctx) {
  const e = ctx.env, c = ctx.camera.position, dt = Math.min(0.1, Math.max(0, ctx.time - since)); since = ctx.time
  if (e.version !== seen) { seen = e.version; air.upload() }
  const far = Math.hypot(c.x - lastX, c.z - lastZ) > 400, rush = jump || far; lastX = c.x; lastZ = c.z
  clouds?.step(ctx.renderer, dt, c.x, c.z, rush, clouds.stale() > 0.05 ? 1 : 6, ctx.frame)
  if (rush) { amb.now(); if (cold) { cold = false } mark(e); return }
  // High in the sky the light hardly changes with the sun's height; low down it does.
  const old = Math.abs(e.sunDir.y - had.sun) * (3 + 5 * smooth(0.3, 0.12, e.sunDir.y)) + Math.abs(e.cloudNow - had.cloud) * 4 + Math.abs(e.rain - had.rain) * 3 + Math.abs(e.mist - had.mist) * 4 + Math.abs(e.night - had.night) * 5
  if (!amb.busy && (old > 0.02 || e.skipping || ctx.time - had.at > 8)) { amb.start(); mark(e); had.at = ctx.time }
  amb.step(); if (e.skipping) amb.step()
}
const had = { sun: 9, cloud: 9, rain: 9, mist: 9, night: 9, at: 0 }, mark = (e: Ctx['env']) => { had.sun = e.sunDir.y; had.cloud = e.cloudNow; had.rain = e.rain; had.mist = e.mist; had.night = e.night }
export default sys
