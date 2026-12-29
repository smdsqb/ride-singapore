/** What the player wants, from keyboard, gamepad, touch or a test. Systems read `throttle`, `brake`, `steer`; UI adds actions. */
export class Input {
  throttle = 0; brake = 0; steer = 0; lookX = 0; lookY = 0; hop = false; /** analogue source active */ analogue = false
  /** set by tests: replaces the player's hands */ override: { throttle?: number; brake?: number; steer?: number } | null = null
  /** set by touch controls */ touch: { throttle: number; brake: number; steer: number } | null = null
  enabled = true; private down = new Set<string>(); private hits: string[] = []; dragging = false
  constructor(el: HTMLElement) {
    window.addEventListener('keydown', (e: KeyboardEvent) => { if (e.repeat || e.metaKey || e.ctrlKey || (e.target as HTMLElement)?.tagName === 'INPUT') return; this.down.add(e.code); this.hits.push(e.code); if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault() })
    window.addEventListener('keyup', (e: KeyboardEvent) => { this.down.delete(e.code) }); window.addEventListener('blur', () => this.down.clear())
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { this.dragging = true; el.setPointerCapture(e.pointerId) } }); el.addEventListener('pointerup', () => { this.dragging = false })
    // A finger on the picture itself, outside the controls, looks round like the mouse does. Safari gives no movementX for fingers.
    let id = -1, x = 0, y = 0; el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && id === -1) { id = e.pointerId; x = e.clientX; y = e.clientY } }); for (const k of ['pointerup', 'pointercancel'] as const) el.addEventListener(k, e => { if (e.pointerId === id) id = -1 })
    el.addEventListener('pointermove', e => { if (e.pointerId === id && this.enabled) { this.lookX += (e.clientX - x) * 0.006; this.lookY += (e.clientY - y) * 0.0045; x = e.clientX; y = e.clientY } })
    el.addEventListener('pointermove', e => { if (this.dragging) { this.lookX += e.movementX * 0.0032; this.lookY += e.movementY * 0.0026 } })
  }
  held(c: string) { return this.down.has(c) }
  /** Keys pressed since the last frame. */
  pressed(c: string) { return this.hits.includes(c) }
  poll() {
    const k = this.down, on = this.enabled
    let t = on && (k.has('KeyW') || k.has('ArrowUp')) ? 1 : 0, b = on && (k.has('KeyS') || k.has('ArrowDown')) ? 1 : 0, s = on ? (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) : 0; this.analogue = false
    const g = on ? navigator.getGamepads?.().find(p => p?.connected) : null
    if (g) { const ax = g.axes[0] ?? 0, rt = g.buttons[7]?.value ?? 0, lt = g.buttons[6]?.value ?? 0; if (Math.abs(ax) > 0.08 || rt > 0.03 || lt > 0.03) { this.analogue = true; s = Math.abs(ax) > 0.08 ? (Math.abs(ax) - 0.08) / 0.92 * Math.sign(ax) : 0; t = Math.max(t, rt); b = Math.max(b, lt) } const lx = g.axes[2] ?? 0, ly = g.axes[3] ?? 0; if (Math.abs(lx) > 0.12) this.lookX += lx * 0.04; if (Math.abs(ly) > 0.12) this.lookY += ly * 0.025 }
    if (this.touch && on) { this.analogue = true; t = Math.max(t, this.touch.throttle); b = Math.max(b, this.touch.brake); if (this.touch.steer) s = this.touch.steer }
    const o = this.override; if (o) { this.analogue = true; t = o.throttle ?? 0; b = o.brake ?? 0; s = o.steer ?? 0 }
    this.throttle = t; this.brake = b; this.steer = s; this.hop = on && k.has('Space')
  }
  endFrame() { this.hits.length = 0 }
}
