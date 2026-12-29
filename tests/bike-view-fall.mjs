// A fall and getting up again as a strip of pictures: node tests/bike-view-fall.mjs [vehicle:side,..] [view] [lat,lon,heading]. side 1 = falls to the right.
// Writes shots/bike/fall-<vehicle>-<side>-<n>.png (what the player sees), prints times, places and the bus events. FALL=wait lets him lie until he gets up by himself.
import { spawnSync } from 'node:child_process'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'gpu', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
const list = (process.argv[2] ?? 'scooter:1,cycle:-1,bullet:-1').split(',').map(v => v.split(':')), view = process.argv[3] ?? 'chase', at = process.argv[4] ?? '17.4357,78.382439,126', { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open({ w: 1100, h: 700, dpr: 1 })
try {
  await go(p, `cap=60&hour=16.4&cloud=0.3&q=2&auto=0&ui=0&vehicle=cycle&view=${view}&ll=${at}${process.env.TRAFFIC ? '' : '&skip=traffic,people'}`)
  for (const [veh, side] of list) {
    await p.evaluate(async ({ veh, side, at }) => {
      const H = window.__hyd, K = window.__bike, C = H.ctx, [lat, lon, heading] = at.split(',').map(Number); H.freeze(false); if (!window.__said) { window.__said = []; for (const k of ['fall', 'up', 'crash']) C.bus.on(k, e => window.__said.push([+(C.time - window.__t0).toFixed(2), k, e.riding ?? e.lies ?? e.with])) } window.__t0 = C.time
      await K.vehicle(veh); await H.teleport({ lat, lon, heading }); H.drive({ throttle: .9, brake: 0, steer: 0 }); H.step(veh === 'cycle' ? 3 : 1.8); H.drive({ throttle: 0, brake: 0, steer: 0 }); window.__said.length = 0; window.__t0 = C.time; K.bike.ph = side * .35; K.bike.fall(3, 4); H.freeze(true)
    }, { veh, side: +side, at })
    let n = 0; const shot = async tag => { const s = await p.evaluate(() => { const H = window.__hyd, K = window.__bike, o = K.bike.out, P = H.ctx.player, m = K.man.rig, M = H.ctx.scene.getObjectByName('bike-rider').matrix.elements, h = 0; void h; const x = M[0] * m.P[0] + M[4] * m.P[1] + M[8] * m.P[2] + M[12], z = M[2] * m.P[0] + M[6] * m.P[1] + M[10] * m.P[2] + M[14], y = M[1] * m.P[0] + M[5] * m.P[1] + M[9] * m.P[2] + M[13]; return { t: +(H.ctx.time - window.__t0).toFixed(2), mode: P.mode, bike: [P.x, P.z].map(v => +v.toFixed(2)), hips: [x, +(y - P.y).toFixed(2), z].map(v => +v.toFixed(2)), mount: +K.man.mount.toFixed(2), errors: H.errors.length } }); await p.screenshot({ path: `shots/bike/fall-${veh}-${side}-${n++}.png` }); console.log(veh, side, tag, JSON.stringify(s)) }
    const step = s => p.evaluate(s => { const H = window.__hyd; H.freeze(false); H.step(s); H.freeze(true) }, s) // the game stands still while a picture is taken
    await step(.25); await shot('falling'); await step(.9); await shot('lies'); if (process.env.FALL === 'wait') { await step(7) } else { await step(.6); await p.evaluate(() => { const H = window.__hyd; H.freeze(false); H.drive({ throttle: 1, brake: 0, steer: 0 }); H.step(.02); H.drive({ throttle: 0, brake: 0, steer: 0 }); H.freeze(true) }) }
    for (let k = 0; k < +(process.env.N ?? 14); k++) { await step(.17); await shot('up ' + k) }
    console.log(veh, side, 'bus', JSON.stringify(await p.evaluate(() => window.__said)))
  }
  console.log('errors', JSON.stringify(await p.evaluate(() => window.__hyd.errors)).slice(0, 700))
} catch (e) { console.log('FAILED', String(e).slice(0, 900)) } finally { await b.close() }
console.log([...new Set(log)].slice(0, 6).join('\n').slice(0, 900))
