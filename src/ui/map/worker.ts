import { mapServer, type ToMap } from './painter'
const run = mapServer(), font = (n: string, f: string, d: FontFaceDescriptors) => new FontFace(n, `url(${f})`, d).load().then(x => { (self as any).fonts?.add(x) }, () => {})
let ready: Promise<unknown> | null = null, held: ToMap[] = []
// Fonts come first, so that no label is ever drawn in a stand-in face.
onmessage = (e: MessageEvent<ToMap | { t: 'fonts'; latin: string; telugu: string }>) => {
  const m = e.data
  if (m.t === 'fonts') { ready = Promise.all([font('Anek', m.latin, { weight: '400 700', stretch: '75% 125%' }), font('Anek Te', m.telugu, { weight: '400 700' })]).then(() => { ready = null; for (const h of held) run(h); held = [] }); return }
  if (ready) held.push(m); else run(m)
}
