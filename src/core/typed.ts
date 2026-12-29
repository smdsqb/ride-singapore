// Firefox translates shaders with naga, and that does not work out `smoothstep` or `mix` of bare numbers: `smoothstep( 0.5, 1.0, 1.0 )` ends in "Abstract types may only appear in constant expressions"
// and the whole shader is refused (36 functions tried in Firefox 162 on 28 December 2026, only these two; the same fault with atan2 was gfx-rs/wgpu 8179). three.js writes such a call whenever a factor happens to be a constant: the matt
// surfaces of core/around.ts have roughness 1, and so nothing that is lit was drawn there, only sky. With a type on the first number it is an ordinary call: same value, same picture in every browser.
import { MathNode, WebGPUCoordinateSystem } from 'three/webgpu'
/** three.js's names of the functions that need it */ const NEEDS = new Set(['smoothstep', 'mix'])
/** `call` is one call as three.js writes it, `f( a, b )`, perhaps inside `vec3<f32>( )`. Only numbers, sums of numbers and functions of numbers in it: then the first one gets its type. */
export function typed(call: string, name: string): string {
  const from = call.indexOf(name + '( ') + name.length + 2; if (from < name.length + 2) return call
  let first = 0, end = from; for (let deep = 0; end < call.length; end++) { const c = call[end]; if (c === '(') deep++; else if (c === ')' && !deep--) break; else if (c === ',' && !deep) first ||= end }
  const inside = call.slice(from, end); if (!first || /[a-z_]\w*(?![\w(])/i.test(inside.replace(/(\d)e(?=[-+\d])/gi, '$1'))) return call // a name that is not a function: it has a type of its own
  return `${call.slice(0, from)}f32( ${call.slice(from, first)} )${call.slice(first)}`
}
let done = false
/** Once, before the first shader is made. */
export function typedNumbers() {
  if (done) return; done = true; const P = (MathNode as any).prototype, make = P.generate
  P.generate = function (b: any, output: any) { const s = make.call(this, b, output); return NEEDS.has(this.method) && b.renderer.coordinateSystem === WebGPUCoordinateSystem && typeof s === 'string' ? typed(s, this.method) : s }
}
