/**
 * Which Knowledge City Road lies in the ground. false: the road of the bake of 24 December (campus carriageway to c 4). true: the measured wide one of the next
 * bake (campus carriageway to c 13, median 2.6 m; docs/research/ground.md). Everything on the front follows this one word: terraces, gates, median, hoarding,
 * walls, lamps, marks, plants. `node src/landmarks/knowledge-city-west/check-road.mjs` reads the baked ground and says which value fits; docs/handover/knowledge-city-west.md has the steps.
 */
const BAKED_WIDE = true
/** For looking only: ?kcr=wide or ?kcr=old in the address, KCW_ROAD=wide in node. */
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.KCW_ROAD, url = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('kcr'), ask = url ?? env
export const WIDE = ask === 'wide' ? true : ask === 'old' ? false : BAKED_WIDE
