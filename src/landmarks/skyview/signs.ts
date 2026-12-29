// Names on the stair cores. Skyview 20, south: read off air picture 20 (EASTMAN is a reading with doubt; under them hang a small red square and a red board whose
// words cannot be read: only the board is drawn). Skyview 10, north: S&P GLOBAL and EY on photographs of 2021 and picture 09; a third white name there cannot be read. guess: their heights.
import type { Mesher } from '../../core/mesh'
import { CORE, CORE_OUT, end } from './ends'
import { face, T10, T20 } from './frame'
import { sans, width } from './sans'
const MID = (CORE[0] + CORE[1]) / 2, Z = CORE_OUT + 0.24
export function signs(m: Mesher) {
  const word = (s: string, x: number, y: number, w: number, h: number, col: number) => { m.look({ col, rough: 0.4, glow: 1 }); sans(m, s, x, y - h / 2, Z, h, 0.12, 0.19, true, w / width(s, h, 1, 0.19)) }
  end(m, T20, 'S', () => { word('EASTMAN', MID, 93.9, 9.8, 1.05, 0xd8232a); word('QUALCOMM', MID, 89.4, 10.8, 1.6, 0xf3f3f1); m.look({ col: 0xd8232a, rough: 0.4, glow: 0.9 }); face(m, MID - 5.2, MID - 3.3, 84.4, 86.3, Z + 0.1); word('DBS TECH', MID + 1.1, 85.35, 8, 1.55, 0x26282b)
    m.look({ col: 0xf3f3f1, rough: 0.4, glow: 0.9 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), x = MID - 4.25, y = 85.35; m.quad([x + c * 0.12 - s * 0.12, y + s * 0.12 + c * 0.12, Z + 0.12], [x + c * 0.12 + s * 0.12, y + s * 0.12 - c * 0.12, Z + 0.12], [x + c * 0.78 + s * 0.03, y + s * 0.78 - c * 0.03, Z + 0.12], [x + c * 0.78 - s * 0.03, y + s * 0.78 + c * 0.03, Z + 0.12]) }
    m.look({ col: 0xc62a35, rough: 0.45, glow: 0.6 }); face(m, MID - 1, MID + 1, 81.3, 83.2, Z + 0.1); face(m, MID - 4.3, MID + 4.3, 76.2, 78.6, Z + 0.1); m.look({ col: 0xf1efe9, rough: 0.5, glow: 0.6 }); for (const y of [76.28, 78.42]) face(m, MID - 4.2, MID + 4.2, y, y + 0.1, Z + 0.12) })
  end(m, T10, 'N', (_b, _w, X) => { const x = X(MID); word('S&P GLOBAL', x, 93.6, 10.6, 1.35, 0xd8232a); word('EY', x + 0.6, 88.6, 3, 2, 0xf3f3f1); m.look({ col: 0xf2cf22, rough: 0.4, glow: 1 }).quad([x - 0.9, 90, Z + 0.1], [x + 2.1, 90.8, Z + 0.1], [x + 2.1, 91.1, Z + 0.1], [x - 0.9, 90, Z + 0.1]) })
}
