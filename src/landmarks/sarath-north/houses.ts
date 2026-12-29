import type { P } from '../kc-around/frame'
/** Houses between the mall, the flyover and the lanes north of it. Outlines, ground and heights: public/world/buildings/all.json (OpenStreetMap; heights from laser and height raster), corners closer than 1.7 m joined.
 * Grey-blue paint of w356510632/634 and the general look (plaster, balconies, tanks): the owner's picture 40. guess: which house carries which other colour, storeys (height / 3.2 m), windows, balcony sides.
 * Boards: UClean from OpenStreetMap; every other name is invented. */
export interface House { id: string; g: 'S' | 'N'; p: P[]; y: number; h: number; n: number; col: number; trim: number; bal: number; /** side with balconies, shops and board */ face: P; shops: number; board: string }
export const HOUSES: House[] = [
  { id: 'w356510545', g: 'S', p: [[-1875.6, -2220.1], [-1874, -2230.7], [-1887.9, -2232.7], [-1889.5, -2222.1]], y: 32.37, h: 7.5, n: 2, col: 0xe3e2dc, trim: 0xc9c6bd, bal: 1, face: [1, 0], shops: 0, board: '' },
  { id: 'w416900598', g: 'S', p: [[-1861.2, -2207.2], [-1859.7, -2214.7], [-1871.6, -2217], [-1873.1, -2209.4]], y: 32, h: 10.8, n: 3, col: 0xd9d3c4, trim: 0x8f7f6a, bal: 1, face: [0.6, 0.8], shops: 3, board: 'KAVERAMMA TIFFINS' },
  { id: 'w416900720', g: 'S', p: [[-1871.5, -2220.8], [-1860.5, -2219.1], [-1859.4, -2226.1], [-1870.4, -2227.8]], y: 32.08, h: 7.5, n: 2, col: 0xb9b5ab, trim: 0x9a958a, bal: 0, face: [1, 0], shops: 0, board: '' },
  { id: 'w416900568', g: 'S', p: [[-1854, -2216.5], [-1850.7, -2228.9], [-1856.6, -2230.5], [-1859.9, -2218.1]], y: 31.89, h: 4.1, n: 1, col: 0xaaa69d, trim: 0x8d897f, bal: 0, face: [1, 0.2], shops: 2, board: 'VELUGU ELECTRICALS' },
  { id: 'w356510585', g: 'S', p: [[-1911.1, -2229.3], [-1903.5, -2228.1], [-1901.7, -2239.3], [-1909.4, -2240.5]], y: 32.94, h: 9.7, n: 3, col: 0xe6e3da, trim: 0xb8b2a4, bal: 1, face: [-1, 0], shops: 0, board: '' },
  { id: 'vb7a7b324b8', g: 'S', p: [[-1911.6, -2232.9], [-1909.6, -2242.4], [-1915, -2243.5], [-1917, -2234]], y: 33, h: 7.1, n: 2, col: 0xcfcabd, trim: 0xa39d90, bal: 0, face: [-1, 0], shops: 0, board: '' },
  { id: 'w416900638', g: 'S', p: [[-1902.1, -2231.8], [-1891.3, -2230.4], [-1890.1, -2240.2], [-1900.8, -2241.5]], y: 32.8, h: 6.6, n: 2, col: 0xd8c9a6, trim: 0xa88d5e, bal: 0, face: [0, -1], shops: 0, board: '' },
  { id: 'w356510617', g: 'S', p: [[-1900.1, -2251.3], [-1901.2, -2243.1], [-1889.6, -2241.6], [-1889.6, -2243.4], [-1889, -2249.9]], y: 32.7, h: 9.6, n: 3, col: 0xdedbd2, trim: 0x9c6a52, bal: 1, face: [1, 0], shops: 0, board: '' },
  { id: 'w356510632', g: 'S', p: [[-1887, -2235.7], [-1877.5, -2234.8], [-1875.9, -2252], [-1883.3, -2252.6], [-1884.5, -2251.3], [-1885.1, -2249.3], [-1885.7, -2243.7]], y: 32.48, h: 9.7, n: 3, col: 0x7f93a3, trim: 0xd9dcdc, bal: 0, face: [1, 0], shops: 0, board: '' },
  { id: 'w356510634', g: 'S', p: [[-1876.2, -2234.9], [-1868.4, -2234], [-1866.9, -2246.5], [-1874.7, -2247.5]], y: 32.3, h: 10.8, n: 3, col: 0x7f93a3, trim: 0xd9dcdc, bal: 0, face: [1, 0], shops: 0, board: '' },
  { id: 'w416900529', g: 'S', p: [[-1845.2, -2230], [-1842.6, -2240.6], [-1865.1, -2246], [-1867.7, -2235.4]], y: 31.8, h: 7.3, n: 2, col: 0xc4bfb3, trim: 0x9c978b, bal: 1, face: [1, 0], shops: 3, board: 'THIRUMALA RAO HARDWARE' },
  { id: 'w416900547', g: 'S', p: [[-1839.7, -2240.4], [-1837.4, -2251.1], [-1846.8, -2253], [-1849.1, -2242.4]], y: 31.56, h: 4.1, n: 1, col: 0xb5b0a5, trim: 0x8c877c, bal: 0, face: [1, 0], shops: 2, board: 'CHANDRIKA MOBILES' },
  { id: 'w356510652', g: 'S', p: [[-1856.9, -2244.8], [-1849.7, -2243.5], [-1847.8, -2253.9], [-1855, -2255.1]], y: 31.83, h: 12.5, n: 4, col: 0xe5dfd0, trim: 0xb0573f, bal: 1, face: [0, -1], shops: 0, board: '' },
  { id: 'w356252836', g: 'N', p: [[-1833.8, -2270.5], [-1830.6, -2285], [-1845.1, -2288.1], [-1848.2, -2273.6]], y: 31.78, h: 15.5, n: 5, col: 0xe8e6e0, trim: 0x7a8790, bal: 1, face: [1, 0], shops: 4, board: 'SAI NIHARIKA HOMES' },
  { id: 'w356252888', g: 'N', p: [[-1833.5, -2290.1], [-1832, -2300.1], [-1846.5, -2302.3], [-1848, -2292.3]], y: 31.79, h: 15.5, n: 5, col: 0xdcd2bb, trim: 0x8a5a44, bal: 1, face: [1, 0], shops: 4, board: 'UCLEAN' },
  { id: 'w356253018', g: 'N', p: [[-1868.4, -2285.9], [-1856.2, -2284.4], [-1854.3, -2299.5], [-1866.5, -2301]], y: 32.08, h: 10.9, n: 3, col: 0xd3d6d4, trim: 0x6e7d86, bal: 1, face: [0, 1], shops: 0, board: '' },
  { id: 'w356252737', g: 'N', p: [[-1873.9, -2269.4], [-1858.4, -2268.3], [-1857.4, -2282.1], [-1873, -2283.2]], y: 32.16, h: 15.5, n: 5, col: 0xe4e1d8, trim: 0xa1754f, bal: 1, face: [0, 1], shops: 0, board: '' },
  { id: 'w357959331', g: 'N', p: [[-1847.7, -2263.4], [-1838.3, -2261.2], [-1836.4, -2269], [-1845.8, -2271.2]], y: 31.69, h: 4.2, n: 1, col: 0xb7b2a7, trim: 0x8f897d, bal: 0, face: [0, 1], shops: 0, board: '' },
  { id: 'w356510648', g: 'N', p: [[-1875.7, -2270.6], [-1893.3, -2274.7], [-1896.4, -2261.3], [-1881.8, -2257.9], [-1878.3, -2259.3]], y: 32.44, h: 8.1, n: 2, col: 0xd6cfbf, trim: 0x94806a, bal: 1, face: [0, 1], shops: 0, board: '' },
  { id: 'w356510572', g: 'N', p: [[-1885, -2257], [-1897.2, -2260.1], [-1898.2, -2256], [-1887.9, -2253.4]], y: 32.58, h: 9.2, n: 3, col: 0xcdc9bf, trim: 0x8d877b, bal: 0, face: [0, 1], shops: 0, board: '' },
  { id: 'w416900576', g: 'N', p: [[-1861.9, -2267.2], [-1866.6, -2267.7], [-1867.2, -2260.4], [-1862.6, -2260]], y: 32.17, h: 12.6, n: 4, col: 0xe2dccb, trim: 0x97683f, bal: 0, face: [0, 1], shops: 0, board: '' },
  { id: 'v7d45a6287d', g: 'N', p: [[-1831.7, -2277.1], [-1826.2, -2276.3], [-1824.2, -2289], [-1829.7, -2289.8]], y: 31.44, h: 4.7, n: 1, col: 0xaeb3b2, trim: 0x7f8584, bal: 0, face: [1, 0], shops: 2, board: 'GOWTHAMI TYRES' },
  { id: 'v7da2e46232', g: 'N', p: [[-1829.3, -2291.7], [-1822, -2290.6], [-1820.3, -2300.6], [-1822.1, -2298.8], [-1828, -2299.8]], y: 31.33, h: 11.4, n: 3, col: 0xdfd8c8, trim: 0x5f7f8c, bal: 1, face: [1, 0], shops: 2, board: 'MADHURIMA BANGLES' },
]
