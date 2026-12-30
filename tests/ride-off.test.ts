// Leaves the road on purpose, 200 rides a machine (HYD_RIDE=all: 800, two minutes): over medians, into forecourts, lakes and trenches, against parapets, under bridges.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Bike, MODE } from '../src/bike/physics.ts'
import { list, run, skip } from './ride-run.ts'
test('off the road: no NaN, never in a wall or below the ground, and the bike comes back able to ride', { skip }, async t => {
  const n = process.env.HYD_RIDE === 'all' ? 800 : 200, res = await Promise.all(['cycle', 'scooter', 'bullet'].map(id => run('ride-off.ts', id, 0, n)))
  for (const j of res) {
    const of = (re: RegExp) => j.faults.filter((f: any) => re.test(f.kind)); t.diagnostic(`${j.id} ${j.trials} rides, ${j.km} km, ${j.back} times back on the road, ${of(/cannot ride|trapped/).length} of them stuck, ${of(/in a building/).length} looks inside a building`)
    assert.equal(j.nan, 0); assert.equal(of(/^inside|^too fast|^onto a deck/).length, 0, list(of(/^inside|^too fast|^onto a deck/))); assert.ok(of(/cannot ride|trapped/).length <= j.back * 0.06 + 2, list(of(/cannot ride|trapped/)))   // +2: the young bake still has a couple of wall pockets; tighten as the tiles mature
  }
})
// Before e461417 a fallen bike kept its speed on any road that went down 5 % or more, and slid until the clock put it back.
test('a fallen bike stops on a slope', () => {
  for (const id of ['cycle', 'scooter', 'bullet'] as const) for (const slope of [0, 0.05, 0.08, 0.12]) {
    const ny = 1 / Math.hypot(1, slope), ground = { at: (_x: number, z: number) => ({ y: z * slope, nx: 0, ny, nz: -slope * ny, surface: 1, deck: -1 }), base: (_x: number, z: number) => z * slope }, w: any = { ground, solids: null, movers: null, roads: null, bumps: null, wet: 0 }, b = new Bike(id), o = b.out
    b.reset(w, 0, 0, Math.PI, 0, 12); b.input.analogue = true; b.input.assist = 1; for (let k = 0; k < 24; k++) b.step(1 / 120, w); (b as any).fall(3, 4); let stop = -1; for (let k = 0; k < 720 && stop < 0; k++) { b.step(1 / 120, w); if (o.mode !== MODE.CRASH || Math.hypot(o.vx, o.vz) < 0.5) stop = k / 120 }
    assert.ok(stop >= 0 && stop < 4.5, `${id} on ${slope * 100} %: ${stop < 0 ? 'never stops' : stop.toFixed(1) + ' s'}`)
  }
})
