// Office glass of the district as the owner's pictures and open photos show it: [tint, mirror], for `m.glass(...PANE.petrol, lit, seed, {...})`.
// Where the numbers come from, and which building has which: docs/research/glass.md. `mirror` stays above 0.45 where rooms cannot be made out by day.
export const PANE = {
  /** dark petrol: Octave, JPMorgan, Orwell, Argus, Orbit */ petrol: [0x1b3c50, 0.5],
  /** dark green: Gowra Palladium, Nexity, Arete Hospitals */ darkGreen: [0x1c3733, 0.46],
  /** near black: both Sattva Knowledge Park towers, Commerzone (Qualcomm, HCL) */ nearBlack: [0x161d22, 0.5],
  /** blue-green window bands between light bands: Orwell and Argus ends, EPAM, iLabs, podium of Knowledge Park */ ribbon: [0x2c5a5e, 0.42],
  /** grey green: Twitza, Galaxy, ends of The Skyview */ greyGreen: [0x3a423e, 0.46],
} as const
