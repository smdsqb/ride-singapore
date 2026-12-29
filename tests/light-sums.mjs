#!/usr/bin/env node
// Does every material keep the light it adds up?   node tools/heavy.mjs gpu -- node tests/light-sums.mjs [extra query]
// three.js sets a light sum (directDiffuse and its like) to zero where it is first used. If that is inside an If(), it is set to zero a second time behind the branch and
// what was added is lost: until 2026-12-24 far office blocks and the landmarks' frames had no sun because of this. Here every material in the scene has its shader made and
// read: a sum that is zeroed after something was added is a fault. `sunlost=1` as extra query brings the old state of core/mats.ts back and must fail.
const { open, go } = await import('../tools/browser.mjs'), extra = process.argv[2] ? '&' + process.argv[2] : ''
const PLACES = ['17.43223,78.38666,150&hour=16.4', '17.4478,78.3780,45&hour=20'] // approach of the cable bridge by day; HITEC City by night, where other kinds of material are in sight
const { b, p } = await open(); let bad = 0, seen = new Set(), unread = []
try { for (const at of PLACES) {
  await go(p, `ll=${at}&view=free&ui=0&auto=0&q=2${extra}`); await p.waitForTimeout(1500)
  const r = await p.evaluate(async () => {
    const c = window.__hyd.ctx, one = new Map(), out = []
    c.scene.traverse(x => { if (x.isMesh) for (const m of [].concat(x.material ?? [])) if (m && !one.has(m.uuid)) one.set(m.uuid, [x, m]) })
    for (const [x, m] of one.values()) { const name = `${m.name || m.type} on ${x.name || 'nameless'}`; try {
      const src = (await c.renderer.debug.getShaderAsync(c.scene, c.camera, x)).fragmentShader.split('\n'), added = {}, lost = []
      src.forEach((l, n) => { let q = l.match(/^\s*(\w+) = \( \1 \+/); if (q) { added[q[1]] = n; return } q = l.match(/^\s*(\w+) = (?:vec3<f32>\( 0\.0, 0\.0, 0\.0 \)|vec3\( 0\.0, 0\.0, 0\.0 \));/); if (q && /diffuse$|specular$/i.test(q[1]) && added[q[1]] !== undefined) { lost.push(`${q[1]} added in line ${added[q[1]] + 1}, zero again in line ${n + 1}`); delete added[q[1]] } })
      out.push([name, lost])
    } catch (e) { out.push([name, null, String(e).slice(0, 120)]) } }
    return out })
  for (const [n, lost, e] of r) { if (lost === null) { unread.push(`${n}: ${e}`); continue } seen.add(n); for (const l of lost) { bad++; console.log('LOST', n, '-', l) } }
} } finally { await b.close() }
console.log(`${seen.size} materials read, ${bad} light sums lost, ${unread.length} without a shader`); for (const u of unread.slice(0, 8)) console.log('  not read:', u)
if (!seen.size) console.log('nothing was read: the test itself is broken'); process.exit(bad || !seen.size ? 1 : 0)
