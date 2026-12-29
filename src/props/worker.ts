import { makeEverything, type Made } from './make'
const post = (m: any, t: Transferable[]) => (self as any).postMessage(m, t)
self.onmessage = async (e: MessageEvent) => { try { const r: Made = await makeEverything(e.data.base, e.data.half); post(r, [r.lib.data.buffer, r.grain.data.buffer, ...(r.atlas instanceof ImageBitmap ? [r.atlas] : [])] as Transferable[]) } catch (err) { post({ error: String((err as Error)?.stack ?? err) }, []) } }
