#!/usr/bin/env node
// Bakes the vehicle fleet.   node tools/heavy.mjs cpu -- node tools/assets-vehicles.mjs [id ...]
// --near: with the finest level of the cars.  --inside: with cabin and driver behind its windows.  --stage: into data/raw/vehicles/stage.  --publish ids: copy from there into the game.
// Sources: data/raw/vehicles/glb/<uid8>/model.glb (tools/assets-vehicles-fetch.py). Output: public/assets/vehicles/*.glb,
// vehicles.json and credits/vehicles.json. Specs live in tools/assets-vehicles-specs*.mjs.
import { writeFileSync, readFileSync, readdirSync, mkdirSync, existsSync, statSync, copyFileSync } from 'node:fs'
import * as L from './assets-vehicles-lib.mjs'
import { refine, finish, lining, cabin, driver, FRAME } from './assets-vehicles-near.mjs'
import NEAR from './assets-vehicles-near-cars.mjs'
const { M, C, V, xf, box, tris } = L, PLASTIC = { ...C.black, col: [.026, .026, .027], r: .62 } // unpainted bumpers and sills up close: dark grey, not black
const ROOT = new URL('..', import.meta.url).pathname, STAGE = process.argv.includes('--stage'), OUT = ROOT + (STAGE ? 'data/raw/vehicles/stage/' : 'public/assets/vehicles/'), FRAG = ROOT + (STAGE ? 'data/raw/vehicles/stage/json/' : 'data/raw/vehicles/out/') // --stage: bake beside the game, publish later
mkdirSync(OUT + 'near', { recursive: true }); if (STAGE) mkdirSync(OUT + 'one', { recursive: true }); mkdirSync(FRAG, { recursive: true })
const SPECS = {}
for (const f of readdirSync(ROOT + 'tools').filter(f => /^assets-vehicles-specs.*\.mjs$/.test(f)).sort()) Object.assign(SPECS, (await import('./' + f)).default)
const want = process.argv.slice(2).filter(a => !a.startsWith('--')), r3 = v => +v.toFixed(3)
// --publish: take finished bakes over from the stage instead of baking
if (process.argv.includes('--publish')) for (const id of want) { if (existsSync(ROOT + `data/raw/vehicles/stage/near/${id}.glb`)) copyFileSync(ROOT + `data/raw/vehicles/stage/near/${id}.glb`, OUT + `near/${id}.glb`); copyFileSync(ROOT + `data/raw/vehicles/stage/${id}.glb`, OUT + id + '.glb'); copyFileSync(ROOT + `data/raw/vehicles/stage/json/${id}.json`, FRAG + id + '.json') }
else for (const id of want.length ? want : Object.keys(SPECS)) {
  const s = SPECS[id]; if (!s) { console.error('no spec', id); process.exit(2) }
  const t0 = Date.now()
  try {
    const v = await s.build(L), frag = s.player ? await bakePlayer(id, s, v) : await bakeTraffic(id, s, v)
    writeFileSync(FRAG + id + '.json', JSON.stringify(frag, null, 1))
    console.log(`${id}  lods ${(frag.lods || [frag.tris]).join('/')}  ${(frag.bytes / 1024).toFixed(0)} KB  ${[frag.length, frag.width, frag.height].join(' x ')} m  ${((Date.now() - t0) / 1000).toFixed(1)}s`)
  } catch (e) { console.error(id, 'FAILED', e.stack.split('\n').slice(0, 4).join('\n')); process.exitCode = 1 }
}
async function bakeTraffic(id, s, v) {
  v.body = Object.assign(L.fixLamps(v.body), { keep: v.body.keep })
  const T = s.lods || [7500, 1500, 220], wh = v.wheels || [], W = [0, 1, 2].map(l => wh.length && v.wheelOpt ? L.wheels(wh, v.wheelOpt, l) : [])
  const flag = p => ({ ...p, c: { ...p.c, keep: true } }), keep = (v.keep || v.body.keep || []).map(flag), fine = (v.fine || []).map(flag), all = L.merge([...v.body, ...keep, ...fine, ...W[0]]), vs = L.views(all, { n: s.views || 110, res: s.res || 700 }), so = L.views(all, { n: 90, res: 600, opaque: true }), clean = L.cull(all, vs, { min: s.min || 2, orient: so })
  const isBody = m => ({ ...m, idx: Uint32Array.from((() => { const o = []; for (let t = 0; t < m.idx.length; t += 3) if (!m.wh[m.idx[t]] || !v.wheelOpt) o.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]); return o })()) })
  const noKeep = m => ({ ...m, idx: Uint32Array.from((() => { const o = []; for (let t = 0; t < m.idx.length; t += 3) if (!m.cls[m.cid[m.idx[t]]].keep) o.push(m.idx[t], m.idx[t + 1], m.idx[t + 2]); return o })()) })
  const body = L.snap(noKeep(isBody(clean)), s.snap0 || .0012), nodes = [], counts = [], lamp = v.lights || L.lamps(clean), diag = box([all]).size[2]
  // outside skin for the middle and far levels: windows become dark and solid, the cabin goes away
  const skin0 = noKeep(isBody(L.cull(all, so, { min: 3 }))), skin = { ...skin0, cls: skin0.cls.map(k => k.kind === 'glass' ? (k.col[0] === C.clear.col[0] ? C.head : C.window) : k) }
  const tol = s.snap || [.022, .06]
  for (let l = 0; l < 3; l++) {
    const own = (v.lodParts?.[l] || []).concat(l < 2 ? keep : [], l < 1 ? fine : []), tgt = Math.max(60, T[l] - tris(W[l]) - tris(own)); let ps
    if (l === 0) { let q = L.simplify(body, tgt, { err: .04, ...s.simp }); if (tris([{ idx: q.idx }]) > tgt * 1.12) q = L.simplify(q, tgt, { err: .05, permissive: true, cw: 1, ...s.simp }); ps = L.unmerge(q) }
    else if (v.exact <= l) ps = []
    else if (l === 2 && /hatch|sedan|suv|mpv|van/.test(s.kind) && !v.far) { ps = L.carShell(skin, lamp, s.shell); const e = box(ps), { fw, rw, hw } = ps; ps = ps.concat(L.lampQuads(lamp, e.min[2], e.max[2], fw, rw)); W[2] = W[2].map(p => { const c = box(p), dx = hw + .015 - Math.max(...c.max.slice(0, 1), -c.min[0]); return L.xform(p, M.t(c.c[0] > 0 ? dx : -dx, 0, 0)) }) }
    else { const src = L.snap(v.far?.[l] ? L.merge(v.far[l]) : skin, tol[l - 1]); ps = L.unmerge(L.simplify(src, tgt, { err: 1, permissive: true, nw: l === 1 ? .25 : .08, cw: .5, ...(l === 1 ? s.simp1 : s.simp2) })).map(p => L.renormal(p, l === 1 ? 38 : 30)) }
    ps = ps.concat(own)
    const m = L.smooth(L.merge([...ps, ...W[l]])); m.ao = L.occlusion(m, l ? so : vs, { eps: diag * (l ? .008 : .004), floor: s.aoFloor ?? .32 })
    nodes.push({ name: 'lod' + l, mesh: m }); counts.push(m.idx.length / 3)
  }
  // the finest level of the cars: an extra node beside lod0..2, so that a loader that does not know it passes over it
  let near = 0; if ((NEAR[id] || v.near) && process.argv.includes('--near')) {
    const nb = v.near ? { body: v.near(), own: true, extra: () => [] } : NEAR[id](v), belt = nb.cab?.belt ?? 9; if (!nb.own) nb.body = nb.body.flatMap(p => p.c === C.black || p.c === C.gloss ? L.classify(p, q => q[1] > belt - .04 ? FRAME : p.c === C.black ? PLASTIC : p.c) : [p]); const full = L.merge([...nb.body, ...keep, ...fine, ...L.wheels(wh, { ...v.wheelOpt, ...nb.wheel }, -1)]), seen = L.cull(full, L.views(full, { n: 120, res: 800, opaque: true, minY: -.2 }), { min: 1, hold: true }), rest = { ...seen, idx: Uint32Array.from((() => { const o = []; for (let t = 0; t < seen.idx.length; t += 3) if (seen.wh[seen.idx[t]] || seen.cls[seen.cid[seen.idx[t]]].keep) o.push(seen.idx[t], seen.idx[t + 1], seen.idx[t + 2]); return o })()) }
    // cabin and driver: only what can be seen through the windows of this shell; the driver is a node of its own, so that parked cars stay empty
    const shell = L.unmerge(seen), hide = p => ({ ...p, c: { ...p.c, in: true } }), man = nb.cab && process.argv.includes('--inside') ? driver(nb.cab) : [], room0 = man.length ? [...cabin(nb.cab), ...lining(shell, nb.cab)].map(hide) : [], peek = man.length ? L.merge([...shell, ...room0]) : null
    const inner = peek ? L.unmerge(L.cull(peek, L.views(peek, { n: 120, res: 800, minY: -.1 }), { min: 2 })).filter(p => p.c.in) : []
    let q = L.smooth(L.snap(noKeep(isBody(seen)), nb.snap || .0006)); const n0 = tris(q), room = (nb.budget || 18000) - Math.max(0, tris(inner) - 1500) - tris(rest) - tris(nb.extra(L.unmerge(q))); if (!nb.own && n0 > room * .9) q = L.smooth(L.simplify(q, room * (nb.share || .8), { err: .006, nw: .5, ...nb.simp })); const n1 = tris(q); if (!nb.own) q = L.smooth(refine(q, { budget: room, ...nb.refine })); const skin = nb.own || nb.plain ? L.unmerge(q) : finish(L.unmerge(q), nb), extra = nb.extra(skin)
    const m = L.smooth(L.merge([...skin, ...L.unmerge(rest), ...extra, ...inner])), eyes = L.views(m, { n: 110, res: 800, opaque: !inner.length }); m.ao = L.occlusion(m, eyes, { eps: diag * .004, floor: s.aoFloor ?? .32 }); console.log(`   ${id} near: wheels and plates ${tris(rest)}, extras ${tris(extra)}, body ${n0} > ${n1} > ${tris(q)}, cabin ${tris(inner)}, driver ${tris(man)}, vertices ${m.pos.length / 3}`)
    nodes.push({ name: 'near', mesh: L.shades(m) }); near = m.idx.length / 3
    if (man.length) { const d = L.smooth(L.merge(man)); d.ao = L.occlusion(d, eyes, { eps: diag * .004, floor: s.aoFloor ?? .32 }); nodes.push({ name: 'driver', mesh: d }) }
  }
  const b = box([all]), file = OUT + id + '.glb', whole = STAGE && nodes.length > 3 ? await L.write(OUT + 'one/' + id + '.glb', nodes, { paint: s.paint?.[0] || '#ffffff', meta: { id } }) : 0 /* all levels in one file, for pictures only */, fine2 = nodes.splice(3), bytes = await L.write(file, nodes, { paint: s.paint?.[0] || '#ffffff', meta: { id } }), nearBytes = fine2.length ? await L.write(OUT + 'near/' + id + '.glb', fine2, { paint: s.paint?.[0] || '#ffffff', meta: { id } }) : 0 // the finest level lies in a file of its own, fetched after the start
  const zs = wh.map(q => q.z), axle = [...new Set(zs.map(r3))].sort((a, c) => a - c)
  return { id, kind: s.kind, file: id + '.glb', length: r3(b.size[2]), width: r3(b.size[0]), height: r3(b.size[1]), wheelbase: axle.length > 1 ? r3(axle.at(-1) - axle[0]) : 0, wheels: wh.map(q => ({ x: r3(q.x), y: r3(q.y), z: r3(q.z), r: r3(q.r), ...(q.steer ? { steer: true } : {}) })), lods: counts, ...(near ? { near, nearFile: 'near/' + id + '.glb', nearBytes, ...(fine2.length > 1 ? { driver: true } : {}) } : {}), paintable: !!s.paint, paints: s.paint || [], seats: v.seats || [], ...(v.rider ? { rider: v.rider } : {}), plate: v.plate || null, ...(v.doors ? { doors: v.doors } : {}), lights: lamp, commercial: !!s.commercial, bytes, src: s.src, clean: clean.gone, ...(s.note ? { note: s.note } : {}) }
}
async function bakePlayer(id, s, v) {
  // v.nodes: [{ name, parts, t: pivot (world), parent?, max? }]
  const all = L.merge(v.nodes.flatMap(n => n.parts)), vs = L.views(all, { n: 120, res: 900 }), diag = V.len(box([all]).size), byName = {}, roots = [], done = []; let total = 0
  for (const n of v.nodes) { let m = L.merge(n.parts); m = L.cull(m, L.views(m, { n: 90, res: 800, minY: -1 }), { min: 1 }); m = L.simplify(m, n.max || 6000, { err: n.err || .02, nw: .4, ...n.simp }); if (m.idx.length / 3 > (n.max || 6000) * 1.1) m = L.simplify(m, n.max, { err: .03, nw: .4, cw: 1, permissive: true }); m.ao = L.occlusion(m, vs, { eps: diag * .003, floor: .4 })
    done.push(...L.unmerge({ ...m, pos: m.pos.slice() })); const p = m.pos; for (let i = 0; i < p.length; i += 3) { p[i] -= n.t[0]; p[i + 1] -= n.t[1]; p[i + 2] -= n.t[2] } total += m.idx.length / 3
    const par = n.parent ? v.nodes.find(q => q.name === n.parent).t : [0, 0, 0]; const node = byName[n.name] = { name: n.name, mesh: m, t: V.sub(n.t, par), children: [], extras: n.extras }; n.parent ? byName[n.parent].children.push(node) : roots.push(node) }
  const b = box([all]), bytes = await L.write(OUT + id + '.glb', roots, { paint: s.paint?.[0] || '#ffffff', meta: { id } }), wh = v.wheels
  return { id, kind: s.kind, file: id + '.glb', player: true, length: r3(b.size[2]), width: r3(b.size[0]), height: r3(b.size[1]), wheelbase: r3(Math.abs(wh[1].z - wh[0].z)), wheels: wh.map(q => ({ x: r3(q.x), y: r3(q.y), z: r3(q.z), r: r3(q.r) })), lods: [total], paintable: !!s.paint, paints: s.paint || [], seats: v.seats || [], plate: v.plate || null, lights: v.lights ? L.lamps(L.merge(done)) : null, nodes: v.nodes.map(n => ({ name: n.name, pivot: n.t.map(r3), parent: n.parent || null, ...(n.axis ? { axis: n.axis.map(r3) } : {}) })), rider: v.rider || null, ...(v.dial ? { dial: v.dial } : {}), bytes, src: s.src, ...(s.note ? { note: s.note } : {}) }
}
// ---- combined manifest and credits (always rebuilt from the fragments)
const fr = Object.keys(SPECS).filter(k => existsSync(FRAG + k + '.json') && existsSync(OUT + k + '.glb')).map(k => { const f = JSON.parse(readFileSync(FRAG + k + '.json')), uids = l => (l || []).map(u => u.uid).join(); return { ...f, src: f.src && uids(f.src) !== uids(SPECS[k].src) ? f.src : SPECS[k].src } }) // the sources of the file that lies there, even if the spec has moved on
const strip = ({ src, clean, ...o }) => o, parts = !STAGE && existsSync(FRAG + 'parts.list') ? JSON.parse(readFileSync(FRAG + 'parts.list')) : [] // things that ride on them: assets-vehicles-parts.mjs
writeFileSync(OUT + 'vehicles.json', JSON.stringify({ version: 1, frame: { forward: '-z', up: '+y', unit: 'm', origin: 'centre of the vehicle box, on the ground' }, vehicles: fr.map(strip), ...(parts.length ? { parts } : {}) }))
const LIC = { by: ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], cc0: ['CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'] }, credits = []
for (const f of fr) for (const u of f.src || []) { const p = `${ROOT}data/raw/vehicles/glb/${u.uid}/meta.json`, o = existsSync(p) ? JSON.parse(readFileSync(p)) : {}; credits.push({ file: `public/assets/vehicles/${f.file}`, ...(f.nearFile ? { also: `public/assets/vehicles/${f.nearFile}` } : {}), title: o.name, author: o.disp || o.user, authorUrl: `https://sketchfab.com/${o.user}`, source: o.url, via: 'https://huggingface.co/datasets/allenai/objaverse', licence: LIC[o.lic]?.[0], licenceUrl: LIC[o.lic]?.[1], changes: u.changes + (f.near ? ' A finer level for close views was built from it: rounded panels, shut lines, lamp lenses, wipers.' : '') }) }
for (const f of fr) if (!(f.src || []).length) credits.push({ file: `public/assets/vehicles/${f.file}`, ...(f.nearFile ? { also: `public/assets/vehicles/${f.nearFile}` } : {}), title: f.id, author: 'this project (modelled in code)', source: 'tools/assets-vehicles-specs*.mjs', licence: 'project', changes: '' })
for (const p of parts) credits.push({ file: `public/assets/vehicles/${p.file}`, title: p.id, author: 'this project (modelled in code)', source: 'tools/assets-vehicles-parts.mjs', licence: 'project', changes: '' })
if (!STAGE) writeFileSync(ROOT + 'credits/vehicles.json', JSON.stringify(credits, null, 1) + '\n')
console.log(fr.length, 'vehicles, traffic', (fr.filter(f => !f.player).reduce((a, f) => a + statSync(OUT + f.file).size, 0) / 1e6).toFixed(2), 'MB, finest levels', (fr.reduce((a, f) => a + (f.nearFile && existsSync(OUT + f.nearFile) ? statSync(OUT + f.nearFile).size : 0), 0) / 1e6).toFixed(2), 'MB, player', (fr.filter(f => f.player).reduce((a, f) => a + statSync(OUT + f.file).size, 0) / 1e6).toFixed(2), 'MB')
