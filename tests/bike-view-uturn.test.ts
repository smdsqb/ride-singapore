// Turning round at the border of the map on a 6 m road: the invisible stop may not hold anybody who steers away from it.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Bike, DT, IDS, Solids, clear, world } from './bike-lib.ts'
import { holdBack } from '../src/bike/edge.ts'
import { BOUNDS } from '../src/core/geo.ts'
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
for (const id of IDS) for (const walls of [false, true]) test(`${id} turns round at the border on a 6 m road ${walls ? 'between walls, S allowed as a player would' : 'with kerbs'}`, t => {
  const r = { y: 0, nx: 0, ny: 1, nz: 0, surface: 1, deck: -1 }, g = { at(_x: number, z: number) { r.y = Math.abs(z) > 3 ? .15 : 0; return r } }, S = new Solids(); if (walls) for (const q of [-3.25, 3.25]) S.addWall(BOUNDS.x1 - 200, q, BOUNDS.x1 + 20, q, -2, 3)
  const w = world({ ground: g, solids: S }), b = new Bike(id), I = b.input, o = b.out; b.reset(w, BOUNDS.x1 - 120, -1.5, Math.PI / 2, 1e9, 8)
  for (let s = 0; s < 40 && !(BOUNDS.x1 - o.x < 14 && Math.abs(o.speed) < .3); s += DT) { clear(b); I.throttle = 1; holdBack(I, o.x, o.z, o.vx, o.vz, o.heading); b.step(DT, w) }
  const h0 = o.heading, at = BOUNDS.x1 - o.x; let T = 0, near = 1e9, back = 0, wait = 0, times = 0
  while (T < 20 && Math.abs(wrap(o.heading - h0)) < 2.8) {
    clear(b); if (back > 0) back -= DT; else if (T > .5 && Math.abs(o.speed) < .25) { if ((wait += DT) > .25) { back = 1.3; wait = 0; times++ } } else wait = 0
    if (back > 0) { I.brake = 1; I.steer = -1 } else { I.throttle = .7; I.steer = 1 } holdBack(I, o.x, o.z, o.vx, o.vz, o.heading); b.step(DT, w); T += DT; near = Math.min(near, BOUNDS.x1 - o.x); assert.equal(o.mode, 0, 'stays on the wheels')
  }
  t.diagnostic(`stops ${at.toFixed(1)} m short, round in ${T.toFixed(1)} s, S pressed ${times} times, never closer than ${near.toFixed(1)} m`); assert.ok(T < 8, `takes ${T.toFixed(1)} s`); assert.ok(near > 5)
})
