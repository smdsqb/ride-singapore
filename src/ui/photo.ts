// Photo mode: time stands still, the camera flies free near the rider, exposure and lens are yours, the picture is saved as PNG.
import type { Ctx } from '../core/types'
import { clamp } from '../core/geo'
import { h, svg } from './dom'
import { ICON } from './hud'
import type { Layer } from './keys'
const REACH = 90
export class Photo implements Layer {
  root: HTMLElement; on = false; private ctx: Ctx; private done: () => void; private down = new Set<string>(); private x = 0; private y = 0; private z = 0; private yaw = 0; private pitch = 0; private roll = 0; private fov = 60; private ev = 0; private was = { fov: 68, exp: 1 }; private wrote = -1; private base = 1; private bare = false; private note: HTMLElement; private lens: HTMLInputElement; private touch = { x: 0, y: 0 }
  constructor(ctx: Ctx, done: () => void) {
    this.ctx = ctx; this.done = done
    const s = (name: string, min: number, max: number, step: number, v: number, f: (v: number) => void) => { const i = h<HTMLInputElement>('input', { type: 'range', min, max, step, value: String(v), 'aria-label': name, oninput: () => { f(+i.value); i.style.setProperty('--at', (+i.value - min) / (max - min) * 100 + '%') } }); i.style.setProperty('--at', (v - min) / (max - min) * 100 + '%'); return [h('label', h('span', name), i), i] as const }
    const [light, li] = s('Light', -2, 2, .1, 0, v => { this.ev = v }), [lens, le] = s('Zoom', 14, 100, 1, 24, v => { this.fov = 2 * Math.atan(12 / v) * 180 / Math.PI }), [tilt, ti] = s('Tilt', -30, 30, 1, 0, v => { this.roll = v }); this.lens = le; this.note = h('p.note', { role: 'status' })
    this.reset = () => { for (const [i, v] of [[li, 0], [le, 24], [ti, 0]] as const) { i.value = String(v); i.dispatchEvent(new Event('input')) } }
    this.root = h('div.photo', { role: 'group', 'aria-label': 'Photo mode' }, this.note, h('div.strip', light, lens, tilt, h('button.main', { type: 'button', 'data-do': 'save', onclick: () => this.save() }, 'Save picture'), h('button.round', { type: 'button', 'aria-label': 'Leave photo mode', onclick: () => this.stop() }, svg(ICON.close))))
  }
  private reset: () => void
  start() {
    if (this.on) return; this.on = true; const c = this.ctx.camera, d = c.matrixWorld.elements; this.was.fov = c.fov; this.was.exp = this.base = this.ctx.renderer.toneMappingExposure; this.wrote = -1
    this.x = c.position.x; this.y = c.position.y; this.z = c.position.z; this.yaw = Math.atan2(-d[8], d[10]); this.pitch = Math.asin(clamp(-d[9], -1, 1)); this.reset(); this.root.classList.add('on'); this.say(matchMedia('(pointer: coarse)').matches ? 'Drag to look. Pinch to zoom.' : 'Drag to look, W A S D to move, Q and E for height. H hides this bar.')
  }
  stop() { if (!this.on) return; this.on = false; this.down.clear(); this.bare = false; this.root.classList.remove('on', 'bare'); const c = this.ctx.camera; c.fov = this.was.fov; c.up.set(0, 1, 0); c.updateProjectionMatrix(); this.ctx.renderer.toneMappingExposure = this.base; this.done() }
  key(code: string, e: KeyboardEvent) { if (code === 'Escape' || code === 'KeyO') { this.stop(); return true } if (code === 'KeyH') { this.bare = !this.bare; this.root.classList.toggle('bare', this.bare); return true } if (code === 'Enter' && (e.target as HTMLElement)?.tagName !== 'BUTTON') { this.save(); return true } if ((e.target as HTMLElement)?.tagName === 'INPUT' && /^Arrow/.test(code)) return false; if (/^Key[WASDQE]$|^Arrow|^Shift/.test(code)) { this.down.add(code); return true } return false }
  up(code: string) { this.down.delete(code) }
  stick(x: number, y: number) { this.touch.x = x; this.touch.y = y }
  zoomBy(k: number) { this.lens.value = String(clamp(+this.lens.value * k, 14, 100)); this.lens.dispatchEvent(new Event('input')) }
  private say(t: string) { this.note.textContent = t }
  /** After every other system has moved the camera. `dt` is real time: the world stands still. */
  update(dt: number) {
    if (!this.on) return; const i = this.ctx.input, k = this.down, c = this.ctx.camera, p = this.ctx.player, held = (...a: string[]) => a.some(q => k.has(q)) ? 1 : 0; this.yaw += i.lookX * .8; this.pitch = clamp(this.pitch - i.lookY * .8, -1.5, 1.5); i.lookX = i.lookY = 0
    const v = (held('ShiftLeft', 'ShiftRight') ? 14 : 3.5) * dt, f = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') - this.touch.y, s = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + this.touch.x, u = held('KeyE') - held('KeyQ'), sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), cp = Math.cos(this.pitch)
    this.x += (sy * cp * f + cy * s) * v; this.z += (-cy * cp * f + sy * s) * v; this.y += (Math.sin(this.pitch) * f + u) * v; const dx = this.x - p.x, dz = this.z - p.z, d = Math.hypot(dx, dz); if (d > REACH) { this.x = p.x + dx / d * REACH; this.z = p.z + dz / d * REACH }
    const g = this.ctx.ground.at(this.x, this.z, this.y).y; this.y = clamp(this.y, g + .25, p.y + 70); c.position.set(this.x, this.y, this.z); c.up.set(0, 1, 0); c.lookAt(this.x + sy * cp, this.y + Math.sin(this.pitch), this.z - cy * cp); c.rotateZ(-this.roll * Math.PI / 180); if (Math.abs(c.fov - this.fov) > .01) { c.fov = this.fov; c.updateProjectionMatrix() }
    const r = this.ctx.renderer; if (r.toneMappingExposure !== this.wrote) this.base = r.toneMappingExposure; this.wrote = r.toneMappingExposure = this.base * 2 ** this.ev
  }
  /** Draws one more frame at a higher resolution and saves it before the browser takes the canvas away. */
  async save() {
    const H = (window as any).__hyd, e = H?.engine, q = this.ctx.quality; if (!e) return; this.say('Saving'); const ratio = Math.min(3, Math.max(q.p.pixelRatio, 2560 / innerWidth))
    try { e.resize(ratio); e.render(this.ctx); const b: Blob | null = await new Promise(r => e.canvas.toBlob(r, 'image/png')); e.resize(q.p.pixelRatio * q.scale); if (!b) throw new Error('empty'); const a = h<HTMLAnchorElement>('a', { href: URL.createObjectURL(b), download: `hyderabad-ride-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.png` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); this.say(`Saved, ${Math.round(innerWidth * ratio)} by ${Math.round(innerHeight * ratio)} pixels`) } catch (x) { e.resize(q.p.pixelRatio * q.scale); console.warn('[ui photo]', x); this.say('This browser did not hand over the picture. Take a screenshot instead: H hides the bar.') }
  }
}
