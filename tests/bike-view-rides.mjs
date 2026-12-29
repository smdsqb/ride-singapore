// Scripted rides over the places that hurt: node tests/bike-view-rides.mjs [ride,ride..] [vehicle]. A pilot follows the road graph through
// window.__hyd.drive; time advances with __hyd.step, so the result does not depend on how busy the machine is.
// Prints jumps of bike and camera, writes the rows to .run/bike/ride-<name>.json (plots: .run/bike/plot.py) and a few pictures to shots/bike.
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
if (!process.env.HYD_LOCKED) { const r = spawnSync('node', ['tools/heavy.mjs', 'gpu', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) }
/** edges by number (public/world/roads.json), first one entered at `from` metres; speed in km/h; seconds; moments of pictures */
const RIDES = {
  start: { at: [17.4357, 78.382439, 126], kmh: 40, secs: 12, shots: [6] },
  bridge: { edges: [5198, 6021, 7844, 7845], from: 60, kmh: 55, secs: 46, shots: [14, 30] },
  underpass: { edges: [7856, 7850, 7851, 7855], from: 4, kmh: 45, secs: 28, shots: [8, 16] },
  flyover: { edges: [6787, 4409, 5199], from: 2, kmh: 55, secs: 50, shots: [20] },
  kerb: { at: [17.4357, 78.382439, 126], kmh: 18, secs: 9, turn: [3, 1.1], shots: [4.6] },
  breaker: { edges: [5198], from: 20, kmh: 25, secs: 12, bump: 30, shots: [5] },
}
// EMPTY=1 leaves traffic and people out, so that only the roads are tested.
const names = (process.argv[2] ?? Object.keys(RIDES).join()).split(','), veh = process.argv[3] ?? 'bullet', { open, go } = await import('../tools/browser.mjs'), { b, p, log } = await open({ w: 1280, h: 756, dpr: 1 }); mkdirSync('.run/bike', { recursive: true })
try {
  await go(p, `hour=16.4&q=1&auto=0&ui=0&vehicle=${veh}&view=chase${process.env.EMPTY ? '&skip=traffic,people' : ''}`)
  for (const name of names) {
    const R = RIDES[name], t0 = Date.now(); let done = 0
    await p.evaluate(async ({ R, veh }) => {
      const H = window.__hyd, C = H.ctx, K = window.__bike, G = C.roads, P = C.player, path = []; H.drive(null); await K.vehicle(veh); K.view('chase'); K.bumps([])
      if (R.edges) { const q = { x: 0, y: 0, z: 0, heading: 0 }; R.edges.forEach((id, i) => { const e = G.edges[id]; for (let s = i ? 0 : R.from; s < e.len; s += 2) { G.point(id, s, -Math.min(e.w * .22, e.w / 2 - 1.2), q); path.push([q.x, q.y, q.z, q.heading]) } }) }
      if (R.bump) { const e = path[R.bump / 2 | 0]; K.bumps([[e[0], e[2], e[3] * 57.2958, 9, 3.7, .10]]) }
      const a = path[0]; await H.teleport(a ? { lat: 17.438 - a[2] / 110668, lon: 78.383 + a[0] / 106212, heading: a[3] * 57.2958, y: a[1] + .4 } : { lat: R.at[0], lon: R.at[1], heading: R.at[2] })
      const t0 = C.time, h0 = P.heading / 57.2958; let near = 0; const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), o = K.bike.out
      window.__pilot = { get throttle() { return Math.max(0, Math.min(1, .3 + (R.kmh / 3.6 - o.speed) * .6)) }, get brake() { return o.speed > R.kmh / 3.6 + 1.5 ? .35 : 0 },
        get steer() {
          const t = C.time - t0; if (R.turn && t > R.turn[0]) return t < R.turn[0] + R.turn[1] ? -.8 : 0
          let want = h0; if (path.length) { let b = 1e9; for (let i = Math.max(0, near - 5); i < Math.min(path.length, near + 25); i++) { const d = Math.hypot(path[i][0] - o.x, path[i][2] - o.z); if (d < b) { b = d; near = i } } const q = path[Math.min(path.length - 1, near + 3 + Math.round(o.speed * .45))]; want = Math.atan2(q[0] - o.x, -(q[2] - o.z)) }
          return Math.max(-1, Math.min(1, wrap(want - o.heading) * 2.2 - o.yawRate * .5))
        } }
      window.__path = path; H.drive(window.__pilot); K.log.rows.length = 0; K.log.on = true; window.__hits = []; if (!window.__ears) { window.__ears = true; C.bus.on('crash', e => window.__hits.push([+(C.time - window.__t0).toFixed(1), e.with, +e.force.toFixed(1), +e.x.toFixed(1), +e.z.toFixed(1)])) } window.__t0 = C.time
    }, { R, veh })
    for (const s of [...R.shots, R.secs]) { while (done < s) { const d = Math.min(1, s - done); await p.evaluate(d => window.__hyd.step(d), d); done += d } if (s !== R.secs) await p.screenshot({ path: `shots/bike/r-${name}-${veh}-${s}.png` }) }
    const r = await p.evaluate(() => {
      const H = window.__hyd, C = H.ctx, K = window.__bike, rows = K.log.rows.slice(); K.log.on = false; H.drive(null)
      // afterwards, frame by frame: is the camera under the ground, under the deck the bike is on, or behind a wall?
      let under = 0, wall = 0; for (const q of rows) { const g = C.ground.at(q[5], q[7], q[6] + .3); if (q[6] < g.y + .1) under++; const dx = q[5] - q[8], dz = q[7] - q[9], D = Math.hypot(dx, dz); if (D > .3 && C.solids.ray(q[8], q[3] + 1.2, q[9], dx / D, dz / D, D) < D - .02) wall++ }
      const path = window.__path; let off = 0; if (path.length) for (const q of rows) { let b = 1e9; for (const a of path) b = Math.min(b, Math.hypot(a[0] - q[8], a[2] - q[9])); off = Math.max(off, b) }
      return { hits: window.__hits, rows, under, wall, off, faults: K.bike.faults, errors: H.errors, end: K.bike.out.speed * 3.6 }
    })
    const W = { camHop: [0, 0], bikeHop: [0, 0], spin: [0, 0], roll: [0, 0] }, q = r.rows, put = (k, v, t) => { if (v > W[k][0]) W[k] = [v, t] }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a))
    for (let i = 3; i < q.length; i++) { const [A, B, D] = [q[i - 2], q[i - 1], q[i]], t = D[0] - q[0][0], d2 = (f) => f(D) - 2 * f(B) + f(A); if (Math.hypot(D[8] - B[8], D[9] - B[9]) > 1 || Math.hypot(B[8] - A[8], B[9] - A[9]) > 1 || Math.abs(D[0] - B[0] - 1 / 60) > .004 || Math.abs(B[0] - A[0] - 1 / 60) > .004) continue
      put('camHop', Math.hypot(d2(r => r[5] - r[8]), d2(r => r[6] - r[3]), d2(r => r[7] - r[9])) * 1000, t); put('bikeHop', Math.abs(d2(r => r[3])) * 1000, t); put('spin', Math.abs(wrap(D[10] - B[10]) - wrap(B[10] - A[10])) * 57.3, t); put('roll', Math.abs(D[2]) * 57.3, t) }
    const f = k => W[k][0].toFixed(k === 'spin' ? 2 : k === 'roll' ? 1 : 0) + ' at ' + W[k][1].toFixed(1) + ' s', hi = Math.max(...q.map(r => r[1])) * 3.6, crash = q.filter(r => r[15] === 1).length
    console.log(`${name} ${veh}: ${q.length} frames, top ${hi.toFixed(0)} km/h, end ${r.end.toFixed(0)}, height ${Math.min(...q.map(r => r[3])).toFixed(1)}..${Math.max(...q.map(r => r[3])).toFixed(1)}, lean max ${f('roll')}, off the line ${r.off.toFixed(1)} m\n   per frame: camera hop mm ${f('camHop')}, bike height kink mm ${f('bikeHop')}, camera turn kink deg ${f('spin')}; arm ${Math.min(...q.map(r => r[4])).toFixed(1)}..${Math.max(...q.map(r => r[4])).toFixed(1)}; camera under ground ${r.under}, behind a wall ${r.wall} frames; crashed ${crash}, faults ${r.faults}, errors ${JSON.stringify(r.errors).slice(0, 200)} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n   hits [s, with, m/s, x, z] ${JSON.stringify(r.hits)}`)
    writeFileSync(`.run/bike/ride-${name}-${veh}.json`, JSON.stringify(q))
  }
} catch (e) { console.log('FAILED', String(e).slice(0, 800)) } finally { await b.close() }
console.log([...new Set(log)].slice(0, 5).join('\n').slice(0, 700))
