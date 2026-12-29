import { MeshoptDecoder } from 'meshoptimizer'
import { cook } from './near.ts'
const me = self as any
me.onmessage = async (e: MessageEvent) => { const { shape, bytes } = e.data; try { await MeshoptDecoder.ready; const r = cook(bytes, MeshoptDecoder); me.postMessage({ shape, near: r }, [r.verts.buffer, r.index.buffer]) } catch (err) { me.postMessage({ shape, error: String(err) }) } }
