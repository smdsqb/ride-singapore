// The housing blocks' lifts. Walk to the door, press E, and the lift carries
// you to the roof garden; step into the doorway again and it carries you down.
import type { Ctx, System } from '../core/types'
import { toLat, toLon } from '../core/geo'
import { game, changed } from '../game/store'

interface Lift { x: number; z: number; y: number; roof: number; floors: number; name: string; lat: number; lon: number }

export default class implements System {
  name = 'lifts'
  private ctx!: Ctx
  private lifts: Lift[] = []
  private near: Lift | null = null
  private up = false
  private riding = 0

  async init(ctx: Ctx) {
    this.ctx = ctx
    this.lifts = await ctx.assets.json('world/lifts.json').catch(() => [])
    ctx.bus.on('place', () => { this.up = false })
  }

  update(dt: number) {
    const p = this.ctx.player
    if (this.riding > 0) { this.riding -= dt; return }
    if (p.mode !== 'walk') { this.drop(); return }
    let best: Lift | null = null, bd = 12
    for (const l of this.lifts) { const d = (l.x - p.x) ** 2 + (l.z - p.z) ** 2; if (d < bd) { bd = d; best = l } }
    if (best !== this.near) {
      this.near = best
      if (best && !game.prompt) {
        game.prompt = { key: 'E', icon: 'flag', title: this.up ? 'Take the lift down' : `Ride the lift up to the roof (${best.floors} floors)`,
          sub: this.up ? 'The door is here.' : best.name ? `${best.name}. The roof garden is open.` : 'The roof garden is open.', line: null }
        changed()
      } else if (!best && game.prompt?.key === 'E' && (game.prompt.title.startsWith('Ride the lift') || game.prompt.title === 'Take the lift down')) {
        game.prompt = null; changed()
      }
    }
    if (best && this.ctx.input.pressed('KeyE') && (this.ctx as any).teleport) {
      const l = best, go = this.up ? { lat: l.lat, lon: l.lon, heading: 0, y: l.y } : { lat: l.lat, lon: l.lon, heading: 0, y: l.roof }
      this.up = !this.up; this.riding = Math.max(2.4, (this.up ? l.roof - l.y : l.roof - l.y) / 3.2)   // the lift takes about three seconds a floor
      void (this.ctx as any).teleport(go).then(() => { this.ctx.bus.emit('toast', { text: this.up ? 'The roof. Mind the parapet.' : 'Back at the door.' }) })
    }
  }

  private drop() { if (this.near) { this.near = null; if (game.prompt?.key === 'E' && (game.prompt.title.startsWith('Ride the lift') || game.prompt.title === 'Take the lift down')) { game.prompt = null; changed() } } }

  stats() { return { lifts: this.lifts.length } }
}
