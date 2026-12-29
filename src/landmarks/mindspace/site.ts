import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import type { P } from './kit'
/**
 * Everything is written in world metres and world heights (y 0 = 560 m above sea); index.ts moves it to the origin.
 * Outlines from OpenStreetMap, corners N, W, S, E, so that each side runs left to right seen from outside. The number behind a ring is the side
 * that starts at that corner. New 1 and 8 and the Pearl Club are not in OpenStreetMap: see their notes.
 */
export const AT: [number, number] = [-330, -480]
export const G = (ctx: Ctx) => (x: number, z: number) => ctx.ground.base(x, z)
/** What feet and wheels stand on (footpaths lie 0.17 m over the height grid), for paving that is drawn over it. Paving lies 0.025 m above this. */
export const UNDERFOOT = (ctx: Ctx) => (x: number, z: number) => ctx.ground.at(x, z, ctx.ground.base(x, z) + 0.3).y + 0.025
export type Draw = (m: Mesher, ctx: Ctx, near: boolean) => void
/** Way 122449741. 0 1 2 3 the round W nose, 4 5 the SW front, 6 E end, 7 8 back. */
export const B6: readonly P[] = [[-461.4, -379.9], [-473.3, -364.9], [-472.7, -359.2], [-470.1, -349.3], [-462.4, -335.7], [-442.4, -321.1], [-398.7, -291.9], [-378.2, -324.5], [-415.1, -347.5]]
/** Portal of 6 in the frame of its SW front (corner 5 to 6): middle, half width, width of a pier. Measured in the owner's picture 18 along the 77 m front, +-1 m. */
export const PORTAL6 = { x: -1.9, half: 10, pier: 2.2 } as const
/** Way 68907576. 0 NW wall to the inner road, 1 SW wall opposite 8, 2 SE, 3.. the stepped N front on the road to the N gate. */
export const B9: readonly P[] = [[-248, -414.1], [-289.8, -342.7], [-196.2, -288.5], [-145.6, -374.8], [-152.9, -379.1], [-174.4, -390.7], [-179, -382.3], [-190.2, -388.3], [-201.1, -393.9], [-210.4, -398.9], [-229.1, -409.7], [-231.9, -404.8]]
/** New Building 8: SW wall (side 1) triangulated from two panoramas (dossier, +-1.5 m); estimated: 90 m deep at the S end, as in data/dossier/buildings.json; the E corner is drawn in by 6.2 m, because the service lane that OpenStreetMap maps there (4.8 m wide) must stay open. */
export const B8: readonly P[] = [[-277.6, -315.9], [-333, -245], [-260, -188], [-209.5, -262.7]]
/** New Building 1. estimated: the REIT picture and the ring road leave about 93 x 78 m. 0 W, 1 S, 2 E, 3 N. */
export const B1: readonly P[] = [[-218.5, -763], [-218.5, -685], [-126, -685], [-126, -763]]
/** Way 122449737. 0 W, 1 S, 2 3 E end to the N circle, 4 5 6 7 the stepped back. */
export const B4: readonly P[] = [[-443.7, -557.3], [-457.3, -495.1], [-357.7, -473.4], [-352.1, -476.5], [-354.9, -523.9], [-414.4, -534.1], [-411.1, -553.2], [-442.2, -558.5]]
/** Way 89898294. 0 NW, 1 SW, 2 SE to the inner road, 3 4 5 6 the N end with its porch. */
export const B5A: readonly P[] = [[-357.5, -438.4], [-395.4, -377.6], [-358.6, -354.9], [-321.1, -414.9], [-328.5, -419.5], [-326.9, -422.1], [-348.1, -435.2], [-349.3, -433.4]]
/** Way 89898297. 0 W, 1 S, 2 SW, 3 E, 4 N. */
export const B5B: readonly P[] = [[-463.9, -469.9], [-473.2, -418.7], [-450.5, -413.9], [-412, -389.8], [-398.9, -458.1]]
/** Way 122449732, the small steps of the back smoothed (under 1.2 m). */
export const B3A: readonly P[] = [[-379.9, -659.8], [-384.1, -639.9], [-380.3, -638.7], [-384.3, -612], [-364.3, -608.9], [-360.4, -613.1], [-357.4, -612.4], [-360, -601.1], [-357.3, -600.3], [-357.8, -596.8], [-336, -595.6], [-333.8, -605.3], [-325.8, -603.5], [-308.7, -625.3], [-295, -636.4], [-298.6, -643.1], [-340.3, -650.8], [-341.2, -646.2], [-345.8, -647.1], [-344.8, -652]]
/** Way 297095564. */
export const B3B: readonly P[] = [[-424.2, -669.1], [-433.2, -624], [-426.3, -623.4], [-432.5, -597.2], [-393.8, -590], [-384.1, -639.9], [-379.9, -659.8]]
/** Way 116078983. 2 W, 3 S front, 4 E. */
export const B2A: readonly P[] = [[-315.7, -757.8], [-315.9, -755.4], [-321.9, -755.6], [-323.1, -704.4], [-251.8, -703], [-249.7, -754.3], [-258.1, -754.7], [-258.1, -757]]
/** Way 116078985. */
export const B2B: readonly P[] = [[-418, -757.2], [-417.7, -754.7], [-423.1, -754.9], [-425.4, -702.6], [-354.5, -701.1], [-352.5, -753.8], [-356.7, -754.1], [-357, -756.4]]
/**
 * Portal of the main gate: x from the junction side to the campus side, z from N to S. Outline, top and length measured (+-1.5 m); clear height
 * (6 m +-1.5 in the dossier; 6.6 because the beam is about a third of the pier's height in the 2021 photo) and the middle and S feet estimated. guess: the N foot is my reading (the dossier's -352..-343 would leave 3 m of its 7 m opening); the feet stand clear of the baked lanes, centres z -344.1 and -330. Traffic comes in on the N side.
 */
export const GATE = { x0: -557, x1: -546, z0: -357, z1: -320, road: 31.1, top: 40.1, clear: 6.6, feet: [[-353, -349], [-340.2, -333.8], [-325.2, -321]] as const, heads: [[-357, -347.8], [-341.4, -332.6], [-326.8, -320]] as const }
/** Middle of the S circle. */
export const RING: P = [-391, -246]
/** Mindspace Social: the ten roofs that Overture traced stand in one row; its front runs from E to W, the gables look to 40 degrees. */
export const SOCIAL = { E: [-389.2, -213] as P, W: [-421.1, -239.9] as P }
export const mid = (r: readonly P[]): P => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1] } return [x / r.length, z / r.length] }
/** Pit of Building 18 as the ground is dug (its shape is a guess), and the floor of it. */
export const PIT: readonly P[] = [[-580, -302], [-580, -231], [-553, -231], [-531, -241], [-516, -272], [-524, -295], [-546, -303]]
export const PIT_Y = 22.5
