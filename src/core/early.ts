// Phones and tablets: a texture goes to the graphics chip as soon as its maker has it, and its original in main memory can go. Otherwise all of them wait for the first picture and go up in one burst,
// which costs their size twice more for that moment. On computers nothing changes: there they go up when they are first drawn.
import type { Texture } from 'three/webgpu'
import type { Ctx } from './types'
export const early = (ctx: Ctx, ...list: (Texture | null | undefined)[]) => { if (ctx.quality.device) for (const t of list) if (t) (ctx.renderer as any).initTexture(t) }
