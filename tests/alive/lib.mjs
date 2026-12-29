// Watches the running game the way a player would, but with a clock that can be stopped: every check moves the game on by known amounts
// (`A.go`), reads what people, vehicles and animals did, and takes small pictures in between. Nothing here changes the game's own code.
//   node tests/alive/<check>.mjs [out folder]        (takes the gpu lock itself; ONLY=name,name runs some parts)
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import sharp from 'sharp'
export const lock = () => { if (!process.env.HYD_LOCKED && !process.env.HEAVY_KIND) { const r = spawnSync('node', ['tools/heavy.mjs', 'gpu', '--', 'node', ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, HYD_LOCKED: '1' } }); process.exit(r.status ?? 1) } }
/** Runs in the page. */
const inPage = async () => {
  const H = window.__hyd, C = H.ctx, D = Math.PI / 180
  const url = p => performance.getEntriesByType('resource').map(r => r.name).find(n => n.includes(p)) ?? p
  const P = await import(/* @vite-ignore */ url('/src/people/index.ts')), S = await import(url('/src/people/sim.ts')), T = await import(url('/src/traffic/api.ts')), U = await import(url('/src/audio/index.ts')).catch(() => ({}))
  const name = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [v, k])), ACT = name(S.ACT), ST = name(S.ST), CLIP = name(S.CLIP), SAY = name(S.SAY)
  const ROLE = ['office', 'student', 'worker', 'family', 'shopper', 'rider', 'jogger', 'elder', 'vendor', 'guard', 'sweeper', 'child', 'police', 'builder'], KIND = ['', 'dog', 'cow', 'pigeon', 'crow', 'myna', 'kite', 'egret'], DO = ['stand', 'walk', 'chase', 'sleep', 'sit', 'feed', 'fly', 'circle', 'land', 'bark']
  const A = window.A = {
    H, C, S, T, ev: [], P, cam: null, r2: x => Math.round(x * 100) / 100, get c() { return P.crowd }, get an() { return P.animals }, ACT, ST, CLIP, SAY, ROLE, KIND, DO,
    /** Moves the game on by s seconds and stops it again. */
    go(s) { H.freeze(false); H.step(s); H.freeze(true) },
    ll: (x, z) => ({ lat: 17.438 - z / 110668, lon: 78.383 + x / 106212 }),
    async to(x, z, heading, y) { await H.teleport({ ...this.ll(x, z), heading, y }); this.go(0.1) },
    async at(lat, lon, heading) { await H.teleport({ lat, lon, heading }); this.go(0.1) },
    since(n) { return this.ev.slice(n) },
    /** Everybody within r metres of a point (default: the player), nearest first. */
    who(r = 25, x = C.player.x, z = C.player.z) { const c = this.c, o = []; for (let i = 0; i < c.max; i++) if (c.st[i] && c.fade[i] > 0.5) { const d = Math.hypot(c.x[i] - x, c.z[i] - z); if (d < r) o.push({ i, d: this.r2(d), ...this.one(i) }) } return o.sort((a, b) => a.d - b.d) },
    one(i) { const c = this.c; return { st: ST[c.st[i]], act: c.st[i] === S.ST.AT ? ACT[c.act[i]] : '', role: ROLE[c.role[i]], clip: CLIP[c.ca[i]], x: this.r2(c.x[i]), y: this.r2(c.y[i]), z: this.r2(c.z[i]), v: this.r2(Math.hypot(c.vx[i], c.vz[i])), yaw: this.r2(c.yaw[i]), h: this.r2(c.h[i]), look: this.r2(c.lookFor[i]), serial: c.serial[i] } },
    cars(r = 40, x = C.player.x, z = C.player.z, kind = 0) { const M = C.movers, d = M.d, o = []; for (let i = 0; i < M.n; i++) { const q = i * M.stride; if (d[q + 9] !== kind) continue; const D = Math.hypot(d[q] - x, d[q + 2] - z); if (D < r) o.push({ id: d[q + 11], d: this.r2(D), x: this.r2(d[q]), y: this.r2(d[q + 1]), z: this.r2(d[q + 2]), h: this.r2(d[q + 3]), hl: this.r2(d[q + 4]), hw: this.r2(d[q + 5]), v: this.r2(Math.hypot(d[q + 7], d[q + 8])) }) } return o.sort((a, b) => a.d - b.d) },
    beasts(r = 60) { const a = this.an, o = []; if (!a) return o; for (let i = 0; i < a.kind.length; i++) if (a.kind[i] && a.fade[i] > 0.3) { const d = Math.hypot(a.x[i] - C.player.x, a.z[i] - C.player.z); if (d < r) o.push({ i, kind: KIND[a.kind[i]], do: DO[a.todo[i]], d: this.r2(d), x: this.r2(a.x[i]), y: this.r2(a.y[i]), z: this.r2(a.z[i]), yaw: this.r2(a.yaw[i]), look: this.r2(a.lookFor[i]), v: this.r2(a.v[i]), flock: a.flock[i] }) } return o.sort((a, b) => a.d - b.d) },
    /** Puts the camera at (x, y, z) looking at (tx, ty, tz); null gives it back to the bike. */
    look(x, y, z, tx, ty, tz, fov = 50) { this.cam = { x, y, z, tx, ty, tz, fov } }, free() { this.cam = null },
    /** From dist metres off the line player -> target, at eye height. */
    lookAt(t, dist = 4, side = 0, up = 1.6, fov = 45, ty = 1.2) { const p = C.player, dx = p.x - t.x, dz = p.z - t.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; this.look(t.x + ux * dist - uz * side, t.y + up, t.z + uz * dist + ux * side, t.x, t.y + ty, t.z, fov) },
    /** Free way of len metres ahead of x, z at heading a (degrees), half width w: no wall, post or step of more than 15 cm, as the bike's physics sees it. */
    clear(x, z, y, a, len, w = 0.5) { const fx = Math.sin(a * D), fz = -Math.cos(a * D), S = C.solids, d = S.data; let Y = C.ground.at(x, z, y + 0.4).y; if (Math.abs(Y - y) > 0.5) return false
      for (let t = 0; t <= len; t += 0.5) { const X = x + fx * t, Z = z + fz * t, g = C.ground.at(X, Z, Y + 0.4).y; if (Math.abs(g - Y) > 0.15) return false; Y = g; const q = S.query(X, Z, w + 1.2); for (let k = 0; k < q.n; k++) { const o = q.idx[k] * 10; if (d[o + 7] < Y + 0.12 || d[o + 6] > Y + 1.7) continue; const ex = d[o + 3] - d[o + 1], ez = d[o + 4] - d[o + 2], L = ex * ex + ez * ez, u = L > 1e-9 ? Math.max(0, Math.min(1, ((X - d[o + 1]) * ex + (Z - d[o + 2]) * ez) / L)) : 0; if (Math.hypot(X - d[o + 1] - ex * u, Z - d[o + 2] - ez * u) < w + d[o + 5] + 0.12) return false } } return true },
    surf: (x, z) => C.ground.surfaceAt(x, z),
    async key(code, s = 0.12) { dispatchEvent(new KeyboardEvent('keydown', { code, key: code })); this.go(s); dispatchEvent(new KeyboardEvent('keyup', { code, key: code })) },
    stats: () => H.stats(),
  }
  for (const k of ['horn', 'bell', 'crash', 'splash', 'chat', 'sound', 'signal', 'toast', 'weather', 'vehicle']) C.bus.on(k, e => { if (A.ev.length < 60000) A.ev.push({ t: A.r2(C.time), k, ...e }) })
  if (U.Sound) { const u = U.Sound.prototype.update; U.Sound.prototype.update = function (dt) { A.snd = this; return u.call(this, dt) } }
  // the bike writes its camera into ctx.camera early in the frame; ours goes in at the same place, so that people and cars are drawn for it
  const B = window.__bike; if (B) { const cam = B.cam, up = cam.update.bind(cam), eye = C.camera.clone(); cam.update = (...a) => { const c = up(...a), q = A.cam; if (!q) return c; eye.position.set(q.x, q.y, q.z); eye.lookAt(q.tx, q.ty, q.tz); return Object.assign(Object.create(Object.getPrototypeOf(c)), c, { x: q.x, y: q.y, z: q.z, qx: eye.quaternion.x, qy: eye.quaternion.y, qz: eye.quaternion.z, qw: eye.quaternion.w, fov: q.fov, inside: false, arm: 9 }) } }
  H.freeze(true); return { people: !!P.crowd, max: P.crowd?.max, bike: !!B, sound: !!U.Sound, failed: H.systems.filter(s => !s.ok).map(s => s.name + ': ' + s.error) }
}
export async function start(query, { w = 960, h = 540, out = 'shots/alive' } = {}) {
  const { open, go } = await import('../../tools/browser.mjs'), { b, p, log } = await open({ w, h }), t0 = Date.now(); mkdirSync(out, { recursive: true })
  const q = `ui=0&q=2&auto=0&cap=25&view=chase&seed=1&cloud=0.3&${query}`; await go(p, q, 60000); const info = await p.evaluate(inPage)
  const verdicts = [], secs = () => Math.round((Date.now() - t0) / 1000)
  const say = (line, ok, more) => { verdicts.push([line, ok, more]); console.log(`[${secs()}s] ${ok === true ? 'YES ' : ok === false ? 'NO  ' : 'INFO'} ${line}  ${JSON.stringify(more ?? '')}`) }
  /** One small picture (scaled to width W), kept for a strip. */
  const pic = async (label, W = 640, clip) => { await p.waitForTimeout(110); const buf = await p.screenshot({ type: 'jpeg', quality: 88, clip }); return { label, buf, W } }
  const strip = async (file, pics, cols = 3) => {
    if (!pics.length) return; const W = pics[0].W, m = await sharp(pics[0].buf).metadata(), Hh = Math.round(W * m.height / m.width), rows = Math.ceil(pics.length / cols), over = []
    for (let k = 0; k < pics.length; k++) { const l = pics[k].label.replace(/[<&>]/g, ' '); over.push({ input: await sharp(pics[k].buf).resize(W, Hh).composite([{ input: Buffer.from(`<svg width="${W}" height="20"><rect width="${Math.min(W, 10 + l.length * 7.4)}" height="20" fill="#000a"/><text x="4" y="14" font-family="Menlo" font-size="12" fill="#fff">${l}</text></svg>`), left: 0, top: 0 }]).toBuffer(), left: (k % cols) * (W + 4), top: Math.floor(k / cols) * (Hh + 4) }) }
    await sharp({ create: { width: cols * (W + 4), height: rows * (Hh + 4), channels: 3, background: '#222' } }).composite(over).jpeg({ quality: 82 }).toFile(`${out}/${file}.jpg`); console.log(`     strip ${out}/${file}.jpg`)
  }
  const done = async () => { const errs = await p.evaluate(() => ({ failed: window.__hyd.stats().failed, errors: window.__hyd.errors.slice(0, 5) })).catch(() => ({})); await b.close(); const seen = [...new Set(log)].filter(l => !l.includes('[ready]')); console.log(`--- ${secs()} s, errors ${JSON.stringify(errs)}`); if (seen.length) console.log(seen.slice(0, 12).join('\n')) }
  console.log('ready', secs(), 's', JSON.stringify(info)); return { p, say, pic, strip, done, secs, info, log }
}
/** Runs parts one after another; one that fails does not stop the rest, and nothing new starts after `limit` seconds. */
export async function run(s, parts, limit = 150) { const only = process.env.ONLY?.split(','); try { for (const [n, f] of parts) { if (only && !only.includes(n)) continue; if (s.secs() > limit) { console.log('SKIPPED for time:', n); continue } try { await f() } catch (e) { console.log('BROKE', n, String(e?.stack ?? e).slice(0, 700)) } } } finally { await s.done() } }
