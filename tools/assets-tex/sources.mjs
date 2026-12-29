// Every scan the recipes use, in the form fetch.mjs takes. `node tools/assets-tex/fetch.mjs all` brings a clean checkout up to date.
import { SOLIDS } from './layers.mjs'
import { LEAVES } from './leaves.mjs'
import { DECALS } from './decals.mjs'
import { SKIES } from './sky.mjs'
export const SOURCES = [...new Set([...[...SOLIDS, ...LEAVES, ...DECALS].flatMap(l => l.src), ...SKIES.map(s => 'hdri:' + s.id + ':4k')])]
