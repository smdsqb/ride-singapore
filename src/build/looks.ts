// Looks of single buildings, seen on pictures and written down as numbers and words: which building has which is in data/dossier/buildings.json (`look`, `col`), what a look is stands here.
// A look is one of the styles with other proportions and colours. It takes a row of the shader's table behind the styles and the board colours; the row number has 5 bits, so 11 looks at most: the table is full.
// Heights of storeys follow the measured height of the building, as everywhere (plan.ts). Colours by eye from the owner's aerial pictures; glass from src/core/glass.ts (PANE).
import { STYLE_IDS, STYLES, type Style, type StyleId } from './styles.ts'
type Colours = [wall: string, trim: string, glass: string, accent: string]
type Look = { of: StyleId; pal: Colours[] } & Partial<Omit<Style, 'id' | 'palettes'>>
const LOOK: Record<string, Look> = {
  /** the club of My Home Bhooja: white upright fins close together before near-black glass, a frame round the roof terrace */
  fins_white: { of: 'it_glass_dark', groundH: 5.2, floorH: 4.1, bay: 1.7, win: [1.6, 3.4, 0.1], fins: [1.7, 0.5], parapet: 2.8, pal: [['#dfe1de', '#eceeea', '#161d22', '#c9ccc9']] },
  /** 0 the house of Cafe Niloufer: dark glass between bronze ribs; 1 LNB: dark green glass, one stone side */
  dark_ribs: { of: 'it_glass_dark', groundH: 4.8, floorH: 4, bay: 2.4, fins: [4.8, 0.3], parapet: 2.2, pal: [['#2a3136', '#a07c58', '#161d22', '#b98a4a'], ['#77796e', '#2c3a36', '#1c3733', '#4d8a57']] },
  /** upright white (0) or dark grey (1) piers, glass nearly from floor to floor between them */
  piers: { of: 'office_small', pattern: 'punched', floorH: 3.6, bay: 3.2, glass: 0.6, win: [2.2, 2.7, 0.35], pal: [['#eceeee', '#d9dddd', '#1b3c50', '#9aa1a5'], ['#6f7375', '#c9ccce', '#1b2c36', '#4a90a8']] },
  /** white frame, dark bands of glass from side to side */
  bands: { of: 'office_small', pattern: 'ribbon', floorH: 3.1, bay: 3.1, glass: 0.6, win: [3, 1.8, 0.8], pal: [['#eef0ef', '#dfe2e2', '#1b2c36', '#8c9498']] },
  /** square windows in a plain wall, the same on all sides: 0 white, 1 dark grey, 2 white with apricot, 3 grey */
  squares: { of: 'it_acp_ribbon', pattern: 'punched', ground: 'wall', roof: 'terrace', groundH: 3.6, floorH: 3.4, bay: 3.1, glass: 0.3, win: [1.5, 1.5, 0.95], parapet: 1.1, metal: 0, rough: 0.85, dirt: 0.45, pal: [['#eceeee', '#dcdfdf', '#33434a', '#5b83a5'], ['#696d70', '#8f9496', '#1b2c36', '#4a90a8'], ['#ebe8e3', '#e6b283', '#33434a', '#c98a5a'], ['#8d8f8e', '#5f6263', '#2b3438', '#77797a']] },
  /** N Heights: sand-coloured stone with rows of small square holes */
  holes: { of: 'it_beige', pattern: 'punched', groundH: 4.6, floorH: 3.8, bay: 2.6, glass: 0.1, win: [0.8, 0.8, 1.6], pal: [['#cfc09a', '#bfae86', '#2b2c28', '#8d7a55']] },
  /** narrow upright slots: 0 Newmark House, white; 1 pale stone, brown slots, copper edge; 2 the TG Transco office, white with rust-red panels */
  slots: { of: 'it_beige', pattern: 'punched', ground: 'wall', groundH: 3.9, floorH: 3.7, bay: 3.6, glass: 0.25, win: [0.8, 2.6, 0.5], parapet: 1.3, pal: [['#eceef0', '#dfe2e4', '#23292d', '#9aa1a5'], ['#dfd9cc', '#b5713c', '#3a2c26', '#7a4a2e'], ['#eceae4', '#b08a55', '#74331f', '#6a86a0']] },
  /** a parking deck: open storeys behind pale parapets */
  deck: { of: 'it_beige', pattern: 'ribbon', ground: 'stilt', roof: 'terrace', groundH: 3.3, floorH: 3.2, bay: 7.8, glass: 0.05, win: [7.7, 1.7, 1.15], parapet: 1.1, glassRough: 0.95, lit: 0.15, top: { tank: 0, stair: 1, solar: 0, mast: 0 }, pal: [['#a9acba', '#c4c7d2', '#17191b', '#d79a2b']] },
  /** tall bays of glass between broad stone piers: 0 grey granite and blue-green glass, 1 pink-beige stone and dark green glass */
  stone_bays: { of: 'it_glass_blue', pattern: 'big', groundH: 4.4, floorH: 3.9, bay: 7.8, glass: 0.6, win: [5.8, 3.5, 0.2], pal: [['#b4b0a8', '#cbc8c1', '#2c5a5e', '#5e6266'], ['#b39c91', '#c9b8ae', '#1c3733', '#7d6a60']] },
  /** shop houses in the paints that the style itself does not have: 0 dark grey, 1 white, 2 grey, 3 ochre, 4 salmon, 5 maroon, 6 dusty blue, 7 orange-yellow */
  shop_paint: { of: 'mixed_shop', pal: [['#585b5e', '#dcdedd', '#33434a', '#c43530'], ['#eaeae7', '#8d9092', '#33434a', '#4a6f9c'], ['#94979a', '#dfe0de', '#33434a', '#b8483a'], ['#bd8a5e', '#ead9c0', '#33434a', '#7a4a2e'],
    ['#cc7564', '#efe6da', '#33434a', '#8a3a30'], ['#64383c', '#d9c4a8', '#2c3a40', '#b98a4a'], ['#8396b2', '#eceae4', '#33434a', '#3f5b86'], ['#dca75a', '#f1e8d6', '#33434a', '#a4502c']] },
  /** clad office and shop buildings: 0 dark grey, 1 grey, 2 beige stone, 3 brown, 4 nearly black, 5 white, 6 terracotta, 7 silver */
  clad: { of: 'office_small', pal: [['#585b5e', '#c9ccce', '#1b2c36', '#4a90a8'], ['#8b8e90', '#d9dbdb', '#1b3c50', '#c43530'], ['#b7a98f', '#dfd6c4', '#1b2c36', '#7a4a2e'], ['#745f54', '#c9b8a4', '#1b2c36', '#a4502c'],
    ['#3b3634', '#a89a8c', '#1b2c36', '#b98a4a'], ['#eaeae7', '#8d9092', '#1b3c50', '#4a6f9c'], ['#a5563f', '#dcc3ad', '#1b2c36', '#6a3326'], ['#c5c8c9', '#8d9092', '#1b3c50', '#5b83a5']] },
}
export const LOOK_IDS = Object.keys(LOOK), /** first row of the looks: the styles come before, then one row of board colours */ LOOK_ROW = STYLE_IDS.length + 1
if (LOOK_ROW + LOOK_IDS.length > 32) throw new Error('more looks than the 5 bits of the row number can hold')
/** Each look as a whole style. `id` stays that of the style it comes from, so that all rules of the kit go on working. */
export const LOOK_STYLES: Style[] = LOOK_IDS.map(k => { const { of, pal, ...more } = LOOK[k]; return { ...STYLES[of], ...more, palettes: pal.map(([wall, trim, glass, accent]) => ({ wall, trim, glass, accent })) } as Style })
/** The style a record is drawn with and its row in the table. An unknown look falls back to the style. */
export const lookOf = (r: { style: string; look?: string }): { st: Style; si: number } | null => { const i = r.look ? LOOK_IDS.indexOf(r.look) : -1; return i < 0 ? null : { st: LOOK_STYLES[i], si: LOOK_ROW + i } }
