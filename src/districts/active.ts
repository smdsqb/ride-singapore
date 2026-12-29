// One world: Singapore. The old second-district machinery is kept as dormant
// code paths that never activate.
export const isMiyapur = (_: string) => false
export function otherDistrict(_: string) { return './' }
export const MIYAPUR = false as const
export const worldRoot = ''
export const workerName = (name: string) => name
export function districtPath(p: string) { return p }
export const start = { lat: 1.2834, lon: 103.8593, heading: 205 }   // the waterfront by Marina Bay Sands, facing Gardens by the Bay
