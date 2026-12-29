// North and west of Raidurg station, HITEC City: TCS Deccan Park, Cyber Pearl, Lemon Tree Premier, DivyaSree Trinity, the unfinished frame, the offices opposite the station.
// Facts: docs/research/landmarks/raidurg-north.md and .json. Each building draws itself; everything is written in world metres.
import type { Landmark, Part } from '../index'
import { AT, type Draw } from './site'
import { tcs } from './tcs'
import { pearl } from './pearl'
import { hotel } from './hotel'
import { station } from './station'
import { trinity } from './trinity'
import { frame } from './frame'
import { offices } from './offices'
import { campDraw } from './camp'
import { solarDraw } from './solar'
import { courtDraw } from './courts'
import { solids } from './walls'
const part = (name: string, f: Draw, near: boolean): Part => (m, ctx, y) => { m.push().move(-AT[0], -y, -AT[1]); try { f(m, ctx, near) } catch (e) { console.error(`[raidurg-north ${name}]`, e) } m.pop() }
export const DRAW: readonly (readonly [string, Draw])[] = [...tcs, ...pearl, ...hotel, ...station, ...trinity, ...frame, ...offices, ...campDraw, ...solarDraw]
const PARTS: Part[] = DRAW.map(([n, f]) => part(n, f, true)), FAR: Part[] = DRAW.map(([n, f]) => part(n, f, false))
/** The courts and grounds of TCS lie deep in the plot: close detail, near() is full. */
const CLOSE: Part[] = courtDraw.map(([n, f]) => part(n, f, true))
const place: Landmark = { id: 'raidurg-north', name: 'North of Raidurg station', at: AT, r: 335, closeReach: 60, far: (m, ctx, y) => { for (const f of FAR) f(m, ctx, y) }, near: PARTS[0], parts: PARTS.slice(1), close: CLOSE[0], closeParts: CLOSE.slice(1), solids }
export default place
