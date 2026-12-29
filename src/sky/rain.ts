// Rain near the rider: falling streaks, little crowns where drops land, dust motes when it is dry and sunny.
// Everything moves in the vertex shader; the CPU only looks up a few heights a frame so nothing falls through a flyover.
import { AdditiveBlending, BufferAttribute, DataTexture, FloatType, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, MeshBasicNodeMaterial, NearestFilter, RedFormat, RepeatWrapping } from 'three/webgpu'
import { attribute, cameraPosition, cross, exp, float, floor, fract, max, mix, normalize, positionWorld, sin, smoothstep, step, texture, time, uniform, uv, varying, vec2, vec3 } from 'three/tsl'
import type { Ctx } from '../core/types'
const R = 32, CELL = 2 // the height patch: 32 x 32 cells of 2 m that wraps round as the rider moves
export class Rain {
  count = 0; private roof = new Float32Array(R * R).fill(-1e4); private key = new Int32Array(R * R).fill(-1e9); private tex: DataTexture; private streaks: Mesh; private crowns: Mesh; private at = 0; private amount = uniform(0); private max: number; private maxC: number
  constructor(ctx: Ctx) {
    const lv = ctx.quality.level, n = this.max = [900, 2200, 4200, 7000][lv], k = this.maxC = [120, 350, 700, 1100][lv], u = ctx.env.u
    const t = this.tex = new DataTexture(this.roof, R, R, RedFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; t.wrapS = t.wrapT = RepeatWrapping; t.needsUpdate = true
    const quad = (count: number) => { const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new Float32Array(count * 4); let q = 7; for (let i = 0; i < s.length; i++) s[i] = (q = q * 16807 % 2147483647) / 2147483647; g.setAttribute('seed', new InstancedBufferAttribute(s, 4)); g.instanceCount = 0; return g }
    const seed = attribute<'vec4'>('seed', 'vec4') as any, roof = (xz: any) => (texture(t, floor(xz.div(CELL)).add(0.5).div(R)) as any).level(0).r, light = (u.hazeColor as any).mul(0.55).add((u.skyColor as any).mul(0.35)).add(vec3(0.10, 0.085, 0.065).mul(u.night)).add(vec3(0.5, 0.6, 0.9).mul(u.flash))
    { // Streaks fill a box round the camera and wrap in it, so they stay put in the world while the rider moves through them.
      const B = vec3(26, 16, 26), wind = vec3((u.wind as any).x.mul(1.1), -8.6, (u.wind as any).y.mul(1.1)), speed = seed.w.mul(0.25).add(0.88), c = cameraPosition as any
      const p = fract(seed.xyz.add(wind.mul(speed).mul(time).sub(c).div(B))).mul(B).add(c).sub(vec3(13, 7, 13)), dir = normalize(wind), side = normalize(cross(p.sub(c), dir)), d = p.sub(c).length(), w = max(d.mul(0.00075), 0.0011), xy = attribute<'vec3'>('position', 'vec3') as any
      const m = new MeshBasicNodeMaterial(); m.name = 'rain'; m.transparent = true; m.depthWrite = false; m.fog = false; m.positionNode = p.add(side.mul(xy.x.mul(w))).add(dir.mul(xy.y.mul(seed.w.mul(0.22).add(0.30)))).add(step(p.y, roof(p.xz)).mul(-1e4))
      m.colorNode = light; const q = uv() as any; m.opacityNode = varying(smoothstep(0.5, 2, d).mul(smoothstep(14, 7, d)).mul(0.34).mul(this.amount.mul(0.5).add(0.5))).mul(smoothstep(0, 0.35, q.y)).mul(smoothstep(1, 0.75, q.y)).mul(q.x.mul(2).sub(1).abs().oneMinus()); this.streaks = new Mesh(quad(n), m)
    }
    { // Crowns: each lives a quarter of a second at a new spot, on whatever surface is on top there.
      const life = time.mul(3.6).add(seed.w.mul(17)), turn = floor(life), f = fract(life), h = (a: any, b: number) => fract(sin(a.mul(127.1).add(turn.mul(b))).mul(43758.5453)), B = 22, c = cameraPosition as any, xz = fract(vec2(h(seed.x, 11.7), h(seed.y, 7.3)).sub(c.xz.div(B))).mul(B).add(c.xz).sub(B / 2), y = roof(xz), p = vec3(xz.x, y.add(0.012), xz.y), d = p.sub(c).length(), xy = attribute<'vec3'>('position', 'vec3') as any, right = normalize(cross(p.sub(c), vec3(0, 1, 0))), s = f.mul(0.045).add(0.018).mul(seed.z.mul(0.7).add(0.65))
      const m = new MeshBasicNodeMaterial(); m.name = 'rain crowns'; m.transparent = true; m.depthWrite = false; m.fog = false; m.positionNode = p.add(right.mul(xy.x.mul(s))).add(vec3(0, 1, 0).mul(xy.y.mul(s).mul(f.oneMinus().mul(1.2).add(0.35))))
      m.colorNode = light.mul(1.25); const q = uv() as any, x = q.x.mul(2).sub(1), cup = exp(q.y.sub(x.mul(x).mul(0.75).add(0.12)).mul(7).pow(2).negate()); m.opacityNode = cup.mul(varying(f.oneMinus().mul(smoothstep(13, 5, d)).mul(0.6))); this.crowns = new Mesh(quad(k), m)
    }
    for (const m of [this.streaks, this.crowns]) { m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 2000; m.name = (m.material as any).name; ctx.scene.add(m) }
    void AdditiveBlending; void positionWorld; void mix; void float
  }
  update(_dt: number, ctx: Ctx) {
    const on = ctx.env.rain, live = on > 0.01; this.amount.value = on; this.streaks.visible = this.crowns.visible = live; if (!live) { this.count = 0; return }
    ;(this.streaks.geometry as InstancedBufferGeometry).instanceCount = this.count = Math.round(this.max * Math.min(1, 0.15 + on * 0.85)); (this.crowns.geometry as InstancedBufferGeometry).instanceCount = Math.round(this.maxC * on)
    // Refresh the roof heights: cells that changed owner first, a few each frame.
    const c = ctx.camera.position, i0 = Math.floor(c.x / CELL) - R / 2, j0 = Math.floor(c.z / CELL) - R / 2; let n = 0, dirty = false
    for (let k = 0; k < R * R && n < (ctx.frame < 5 ? 1e9 : 48); k++) { const a = this.at = (this.at + 1) % (R * R), i = i0 + a % R, j = j0 + (a / R | 0), id = (i & 4095) * 4096 + (j & 4095), o = (((j % R) + R) % R) * R + ((i % R) + R) % R; if (this.key[o] === id) continue; this.key[o] = id; this.roof[o] = ctx.ground.at((i + 0.5) * CELL, (j + 0.5) * CELL, 1e9).y; n++; dirty = true }
    if (dirty) this.tex.needsUpdate = true
  }
}
