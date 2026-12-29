// People, riders and animals share one shader that also knows checks and stripes (render-next.ts): two programs to compile instead of five.
// On WebGL2 the older one (render.ts) stays until the new one has been looked at there. ?cloth=0 and ?cloth=1 choose by hand.
import type { Ctx } from '../core/types'
import { CrowdDraw } from './render'
import { CrowdDraw as Next } from './render-next'
export const drawer = (ctx: Ctx) => { const q = ctx.params.get('cloth'), gpu = !!(ctx.renderer as unknown as { backend?: { isWebGPUBackend?: boolean } })?.backend?.isWebGPUBackend; return ((q === null ? gpu : q !== '0') ? Next : CrowdDraw) as unknown as typeof CrowdDraw }
