// The film: AgX (Troy Sobotka's curve, as fitted in three.js) with a look on top: a touch more contrast and colour, the way
// a phone or a travel photo would be developed. Plain AgX is correct but flat.
import { Fn, clamp, dot, log2, mat3, max, mix, pow, uniform, vec3 } from 'three/tsl'
import { smooth } from '../core/geo.ts'
const TO2020: any = mat3(vec3(0.6274, 0.0691, 0.0164), vec3(0.3293, 0.9195, 0.0880), vec3(0.0433, 0.0113, 0.8956)), FROM2020: any = mat3(vec3(1.6605, -0.1246, -0.0182), vec3(-0.5876, 1.1329, -0.1006), vec3(-0.0728, -0.0083, 1.1187))
const IN: any = mat3(vec3(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859)), OUT: any = mat3(vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405))
export const film = { /** overall brightness */ gain: uniform(1.15), /** 1 = plain AgX */ contrast: uniform(1.24), colour: uniform(1.32), /** warm the bright end, cool the dark end */ split: uniform(0.02) }
/** By day: lightness, contrast, colour. */
export const DAY = [1.45, 1.4, 1.15]
const REST = { gain: film.gain.value as number, contrast: film.contrast.value as number, colour: film.colour.value as number, split: film.split.value as number }
/** By day the film is lighter with a harder shoulder, as phones develop it: fitted to sun, shade, paint and sky of 18 street photos (tools/colour.py). Dusk and night keep the softer one. `alt` is the sun's height in degrees. */
export function expose(alt: number, pale: number) {
  const s = pale * smooth(1, 9, alt); return { gain: REST.gain + (DAY[0]! - REST.gain) * s, contrast: REST.contrast + (DAY[1]! - REST.contrast) * s, colour: REST.colour + (DAY[2]! - REST.colour) * s, split: REST.split }
}
export const develop: any = Fn(([c, exposure]: any) => {
  const v = (max as any)(IN.mul(TO2020.mul(c.mul(exposure).mul(film.gain))), 1e-10).toVar(), x = (clamp as any)(log2(v).add(12.47393).div(16.5), 0, 1).toVar(), x2 = x.mul(x).toVar(), x4 = x2.mul(x2).toVar()
  const y = x4.mul(x2).mul(15.5).sub(x4.mul(x).mul(40.14)).add(x4.mul(31.96)).sub(x2.mul(x).mul(6.868)).add(x2.mul(0.4298)).add(x.mul(0.1191)).sub(0.00232).max(0).toVar()
  // Contrast turns round mid grey, so shade goes down as light goes up; at night both are eased.
  const u = (pow as any)(y, vec3(film.contrast)).toVar(), w = (pow as any)((max as any)(y.oneMinus(), 0), vec3(film.contrast)); y.assign(u.div(u.add(w))); const l = dot(y, vec3(0.2126, 0.7152, 0.0722)).toVar(); y.assign((mix as any)(vec3(l), y, film.colour)); y.addAssign(vec3(1, 0.2, -1).mul(film.split).mul(l.sub(0.35)))
  return (clamp as any)(FROM2020.mul((pow as any)((max as any)(OUT.mul(y), 0), vec3(2.2))), 0, 1)
})
