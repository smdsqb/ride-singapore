// Lanes that end in a wall are left out by the traffic: every place of the list still lies on a road, and no link of the net runs over it.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SHUT, shutEdges } from '../src/traffic/shut.ts'
import { Net } from '../src/traffic/net.ts'
import { loadGraph, worldFile } from './traffic-soak.ts'
test('nothing drives where a wall stands on the lane', { skip: !worldFile || 'the wall solids are the first bake\'s landmark content' }, () => {
  const g = loadGraph(worldFile!), n = new Net(g), shut = shutEdges(g)
  for (const s of SHUT) assert.ok(shutEdges(g, [s]).size === 1, `${s[2]}: no road at ${s[0]},${s[1]} any more`)
  for (const e of shut) assert.ok(n.linkOf[e * 2] < 0 && n.linkOf[e * 2 + 1] < 0, `road ${e} is still driven`)
})
