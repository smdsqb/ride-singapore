import { ROOMS } from '../../core/mesh'
import { face, inFrame, near, on, type Piece, T1 } from './frame'
/** Skywalk between the towers, 10 m wide, level with the top of the stone foot. Local metres of tower 1: from its glass at x = 22.5 to the glass of tower 2; seen in two aerial pictures, 10 m further south than on the map. */
export const SK = { x0: 21.5, x1: 68.2, z0: 81, z1: 91, y0: 44.4, y1: 48.4 } as const
export const bridge: Piece = m => inFrame(m, T1, () => {
  const { x0, x1, z0, z1, y0, y1 } = SK, w = x1 - x0, c = (x0 + x1) / 2, d = z1 - z0; m.look({ col: 0xe6e7e3, rough: 0.55, age: 0.3 }).box(c, y1 - 0.5, (z0 + z1) / 2, w, 0.6, d + 0.8, near() ? '' : 'ew').box(c, y0 - 0.7, (z0 + z1) / 2, w, 0.9, d + 0.3, 'ew')
  for (const s of [0, 1]) on(m, s ? [x0, z1] : [x1, z0], s ? [x1, z1] : [x0, z0], L => { m.glass(0x5f9fa0, 0.4, 0.9, 13, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }); face(m, 0, L, y0 + 0.2, y1 - 0.5, 0, 0, 0, L / 2, 0.98); if (near()) { m.look({ col: 0xcfd3d2, rough: 0.5, metal: 0.3 }); for (let i = 0; i <= 12; i++) m.box(0.2 + i * (L - 0.4) / 12, y0 + 0.2, 0.06, 0.16, y1 - y0 - 0.7, 0.12, 'nbt') } })
})
