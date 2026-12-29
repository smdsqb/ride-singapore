import type { Look } from '../../../../core/mesh.ts'
import { TEX } from '../../../../core/texindex.ts'
import { LOOK } from '../../../../landmarks/metro-stations/shape.ts'

// Colours by eye from the street photos of 2020 and the pictures from the air.
export const wall:Look={...LOOK.wall,col:0xb9b6ac,age:.6}
export const beam:Look={tex:TEX.plaster_clean,col:0xa8a59c,rough:.9,age:.55}
export const roofing:Look={tex:TEX.plaster_stained,col:0x86847e,rough:.95,age:.7}
export const sheet:Look={tex:TEX.corrugated,col:0x8b9193,rough:.6,metal:.28,age:.45}
export const lining:Look={tex:TEX.corrugated,col:0x59626a,rough:.75,metal:.05,age:.25}
export const steel:Look={col:0xa3aaad,rough:.5,metal:.25,age:.25}
export const post:Look={col:0x4c545b,rough:.55,metal:.3,age:.3}
export const navy:Look={col:0x173a6e,rough:.5,age:.15}
export const white:Look={col:0xf1f3f3,rough:.5,age:.1}
export const lamp:Look={col:0xfff6e2,glow:.95,age:0}
export const louvre:Look={tex:TEX.shutter,col:0x8c9294,rough:.6,metal:.4,age:.5}
export const red:Look={col:0xc7302b,rough:.5,age:.2}
