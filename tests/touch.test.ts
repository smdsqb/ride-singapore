// Two thumbs on glass: what the bike is told.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CRUISE, DOWN, EASE, REACH, SLIP, STILL, Stick, UP, pedalOf, pedalsOf, steerOf } from '../src/ui/thumbs.ts'
const stop = { left: 210, right: 284, top: 720, bottom: 816 }, go = { left: 298, right: 372, top: 692, bottom: 816 }
test('steering: still thumb straight, full lean at the end, same both ways', () => {
  assert.equal(steerOf(0), 0); assert.equal(steerOf(STILL), 0); assert.equal(steerOf(REACH), 1); assert.equal(steerOf(-500), -1); let last = 0
  for (let d = STILL + 1; d <= REACH; d++) { const v = steerOf(d); assert.ok(v > last); assert.equal(steerOf(-d), -v); last = v } assert.ok(steerOf(REACH / 2) < 0.5, 'gentle in the middle')
})
test('pedals: more the higher the thumb, nothing once it has slid off', () => {
  assert.equal(pedalOf(go, { x: 335, y: 815 }), 0.35); assert.equal(pedalOf(go, { x: 335, y: 700 }), 1); assert.equal(pedalOf(go, { x: 335, y: go.top - SLIP - 1 }), 0); assert.equal(pedalOf(go, { x: go.right + SLIP + 1, y: 760 }), 0)
})
test('one thumb rolls from ride to brake, two hold both, none lets go of all', () => {
  assert.deepEqual(pedalsOf([{ x: 335, y: 700 }], stop, go), { brake: 0, throttle: 1 }); assert.deepEqual(pedalsOf([{ x: 285, y: 725 }], stop, go), { brake: 1, throttle: 0 })
  const both = pedalsOf([{ x: 240, y: 730 }, { x: 335, y: 815 }], stop, go); assert.ok(both.brake === 1 && both.throttle === 0.35); assert.deepEqual(pedalsOf([], stop, go), { brake: 0, throttle: 0 })
})
// One thumb anywhere
const o = { throttle: 0, brake: 0, steer: 0 }
test('one thumb: lying still rides, up is faster, down brakes, sideways steers', () => {
  const s = new Stick(); s.down(200, 500, 0); s.ride(o); assert.deepEqual(o, { throttle: CRUISE, brake: 0, steer: 0 })
  s.move(200, 500 - UP); s.ride(o); assert.equal(o.throttle, 1); assert.equal(o.brake, 0)
  s.move(200, 500 + EASE); s.ride(o); assert.equal(o.throttle, 0); assert.equal(o.brake, 0); s.move(200, 500 + DOWN); s.ride(o); assert.deepEqual(o, { throttle: 0, brake: 1, steer: 0 })
  s.move(200 - REACH, 500); s.ride(o); assert.equal(o.steer, -1); let last = 2; for (let y = 450; y < 560; y++) { const q = new Stick(); q.down(0, 500, 0); q.move(0, y); q.ride(o); const v = o.throttle - o.brake; assert.ok(v <= last && !(o.throttle && o.brake)); last = v }
})
test('one thumb: the ring trails a thumb that leaves it, so turning back answers at once', () => {
  const s = new Stick(); s.down(200, 500, 0); s.move(400, 500); s.ride(o); assert.equal(o.steer, 1); s.move(400 - REACH, 500); s.ride(o); assert.equal(o.steer, 0); s.move(400 - REACH, 200); s.move(400 - REACH, 200 + UP + EASE + 1); s.ride(o); assert.equal(o.throttle, 0); assert.ok(o.brake > 0)
})
test('one thumb: a tap is short and still, anything else is meant as riding', () => {
  const s = new Stick(); s.down(10, 10, 5); assert.ok(s.tap(5.1)); assert.ok(!s.tap(5.4)); assert.ok(!s.meant(5.05)); assert.ok(s.meant(5.2)); s.move(40, 10); assert.ok(!s.tap(5.1)); assert.ok(s.meant(5.05))
})
test('one thumb on foot: the way of the thumb, never more than a full push', () => {
  const s = new Stick(); s.down(0, 0, 0); s.walk(o); assert.deepEqual([o.throttle, o.brake, Math.abs(o.steer)], [0, 0, 0]); s.move(0, -UP); s.walk(o); assert.ok(o.throttle > .99 && !o.brake); s.move(0, UP * .9); s.walk(o); assert.ok(o.brake > .5 && !o.throttle)
  const q = new Stick(); q.down(0, 0, 0); q.move(40, -40); q.walk(o); assert.ok(Math.abs(Math.hypot(o.steer, o.throttle) - 1) < 1e-9)
})
