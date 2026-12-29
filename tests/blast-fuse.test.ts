// How long a vehicle stands the bat, and that it burns long enough to run away before the tank goes.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Fuses, REACH, STAGE, SWING, passOn, tough, wave } from '../src/blast/fuse.ts'
const blows = (key: string, two = false, big = false) => { const f = new Fuses(() => .5); let n = 0; while (n < 60 && (f.of(1)?.stage ?? 0) < STAGE.FIRE) { f.add(1, SWING, key, two, big); n++ } return n }
test('a car smokes, smokes black, burns and blows up, in that order', () => {
  const f = new Fuses(() => .5), seen: number[] = []; for (let i = 0; i < 10; i++) { f.add(1, SWING, 'sedan', false, false); const s = f.of(1)!.stage; if (seen.at(-1) !== s) seen.push(s) } assert.deepEqual(seen, [STAGE.FINE, STAGE.SMOKE, STAGE.DARK, STAGE.FIRE])
  let at = -1, n = 0; for (let t = 0; t < 12; t += 1 / 60) f.step(1 / 60, () => { at = t; n++ }); assert.equal(n, 1); assert.ok(at > 4.5 && at < 7, `${at} s to run`); assert.equal(f.of(1)!.stage, STAGE.GONE); f.add(1, 9, 'sedan', false, false); f.step(20, () => n++); assert.equal(n, 1, 'only once')
})
test('small ones go sooner than big ones', () => { const two = blows('scooter', true), auto = blows('auto'), car = blows('sedan'), truck = blows('truck', false, true); assert.ok(two < auto && auto < car && car < truck, `${two} ${auto} ${car} ${truck}`); assert.equal(two, 6); assert.equal(car, 10); assert.ok(truck <= 26) })
test('a bicycle never burns, and a bus with people in it only smokes', () => { assert.equal(tough('cycle', true, false), Infinity); const f = new Fuses(); assert.equal(f.add(1, 9, 'cycle', true, false), null); assert.equal(f.add(2, 99, 'bus', false, true)!.stage, STAGE.DARK); f.step(60, () => assert.fail()) })
test('a blast sets the next one alight, which goes sooner; far ones feel nothing', () => { assert.equal(wave(0), 1); assert.equal(wave(REACH), 0); for (let d = 0, w = 2; d < 12; d += .5) { assert.ok(wave(d) <= w); w = wave(d) } const f = new Fuses(() => 1), q = f.add(3, passOn(wave(1), 0), 'sedan', false, false, 1)!; assert.equal(q.stage, STAGE.FIRE); assert.ok(q.burn <= 4) })
test('a queue of cars does not go up from end to end', () => {
  // bumper to bumper, the middle of the next one's near end 3 m away; scooters squeezed in between at 2 m
  for (const [key, two, gap] of [['sedan', false, 3], ['scooter', true, 2]] as const) { const f = new Fuses(() => .5); let gone = 0; f.add(0, 9, key, two, false); for (let t = 0; t < 60; t += .1) f.step(.1, q => { gone++; for (let i = 0; i < 40; i++) if (i !== q.ref) f.add(i, passOn(wave(Math.abs(i - q.ref) * gap), q.link), key, two, false, q.link + 1) }); assert.ok(gone <= (two ? 7 : 4), `${key}: ${gone}`) }
})
