import test from 'node:test'
import assert from 'node:assert/strict'
import { landmarkLamps, type Lot } from '../src/props/landmark-lamps.ts'
const L = (x: number, more = {}) => ({ x, y: 5, z: 2, h: 5, p: 0.5, rgb: [1, 1, 1] as const, ...more }), g = {} as any
test('a landmark whose lamp file fails loses only its own lamps', async () => {
  const got: Lot[] = [], said: string[] = []
  await landmarkLamps({
    '../landmarks/a/lamps.ts': async () => ({ lamps: () => [L(1), L(9, { at: 0.5 })] }),
    '../landmarks/broken-load/lamps.ts': async () => { throw new Error('404') },
    '../landmarks/broken-call/lamps.ts': async () => ({ lamps: () => { throw new Error('no ground') } }),
    '../landmarks/nothing/lamps.ts': async () => ({}),
    '../landmarks/nan/lamps.ts': async () => ({ lamps: () => [L(NaN)] }),
    '../landmarks/cable-bridge/lamps.ts': async () => ({ bridgeLamps: () => [L(3, { h: 0.85, p: 0.3 })] }),
    '../landmarks/z/lamps.ts': async () => ({ skywalkLamps: () => [L(4)] }),
  }, g, l => got.push(l), (...a) => said.push(a.join(' ')))
  assert.deepEqual(got.map(l => l.name), ['a', 'cable-bridge', 'z']); assert.equal(said.length, 4); for (const n of ['broken-load', 'broken-call', 'nothing', 'nan']) assert.ok(said.some(s => s.includes(n)), n)
  const a = got[0]; assert.deepEqual([a.x0, a.x1, a.z0, a.z1], [1, 9, 2, 2]); assert.equal(a.lamps[1].at, 0.5); assert.ok(a.lamps[0].at! >= 0 && a.lamps[0].at! < 1); assert.equal(got[1].lamps[0].h, 3.2)
})
test('street light makes pools: a quarter half way between two lamps, no plateau under them, runs of dark lamps', async () => {
  const { darkRun, GRID, lampMap, paintLamps, TWIN } = await import('../src/props/lightgrid.ts'), one = (x: number, z: number, p = 0.95) => ({ x, z, y: 0, h: 9.4, p, rgb: [1, 0.95, 0.86] as const, along: Math.PI / 2, long: 1.35 })
  const read = (x: number, z: number) => { const b = lampMap.box.value as any, i = Math.floor((x - b.x) / GRID.step), j = Math.floor((z - b.y) / GRID.step); return (lampMap.px[(j * GRID.n + i) * 4] / 255) ** 2 * b.w / 1.6 }
  paintLamps([-56, -28, 0, 28, 56].map(x => one(x, 0)), 0, 0); const under = read(0, 0), half = read(14, 0); assert.ok(under > 0.85 && under < 1.1, `under ${under}`); assert.ok(half / under > 0.18 && half / under < 0.34, `half way ${half / under}`)
  // twin heads on the median and a row on either kerb: still below the limit of a cell
  paintLamps([-28, 0, 28].flatMap(x => [one(x, 0, 0.95 * TWIN), one(x + 6, 11), one(x + 6, -11)]), 0, 0); assert.ok(lampMap.px.every((v: number, i: number) => i % 4 === 3 || v < 255), 'a cell at its limit')
  let off = 0; for (let i = 0; i < 4000; i++) off += +darkRun('lamp_single', (i % 80) * 60 - 2400, Math.floor(i / 80) * 60 - 1500); assert.ok(off > 720 && off < 1280, `dark ${off} of 4000`); assert.equal(darkRun('lamp_single', -59, 254), false); assert.equal(darkRun('tea_stall', 900, 900), false)
})
