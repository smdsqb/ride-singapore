// Works out the air tables for every sun height beside the game, so that no frame has to wait for one. Sends them one by one, then null.
import { bake, order } from './atmo'
const me = self as unknown as { onmessage: (e: MessageEvent<number>) => void; postMessage(v: unknown, t?: Transferable[]): void }
me.onmessage = e => { for (const k of order(e.data)) for (const q of [0, 1]) { const b = bake(q, k), sky = b.sky.slice(); me.postMessage({ ...b, sky }, [sky.buffer]) } me.postMessage(null) }
