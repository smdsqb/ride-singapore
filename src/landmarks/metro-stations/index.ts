import type { Landmark } from '..'
import { ALL } from './all'
import { landmark, together } from './station'
/** The Blue Line stations of the play area, one kit with four outfits. Each loads for itself (`each`); the default holds all of them for tools/accuracy.mjs. */
export const each: Landmark[] = ALL.map(landmark)
export default together('metro-stations', 'Blue Line metro stations', ALL)
