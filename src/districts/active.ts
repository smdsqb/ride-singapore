// One world: Singapore. The old second-district machinery is kept as dormant
// code paths that never activate.
export const isMiyapur = (_: string) => false
export function otherDistrict(_: string) { return './' }
export const MIYAPUR = false as const
export const worldRoot = ''
export const workerName = (name: string) => name
export function districtPath(p: string) { return p }
export const start = { lat: 1.292189, lon: 103.857563, heading: 119 }   // Raffles Boulevard by Marina Square, riding with the traffic
