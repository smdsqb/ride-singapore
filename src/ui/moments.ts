// The eight moments of the day the rider can go to, and the sums with clock hours. No imports, so that the tests can load it alone.
export interface Moment { id: string; name: string; /** Telugu, '' where one word would not be exact */ te: string; hour: number }
/** Telugu words checked in Wiktionary; the word for noon also covers the afternoon, so that one has none. */
export const MOMENTS: readonly Moment[] = [
  { id: 'sunrise', name: 'Sunrise', te: 'సూర్యోదయం', hour: 6.2 }, { id: 'morning', name: 'Morning', te: 'ఉదయం', hour: 8.8 }, { id: 'noon', name: 'Noon', te: 'మధ్యాహ్నం', hour: 12 }, { id: 'afternoon', name: 'Afternoon', te: '', hour: 15.4 },
  { id: 'sunset', name: 'Sunset', te: 'సూర్యాస్తమయం', hour: 17.5 }, { id: 'evening', name: 'Evening', te: 'సాయంత్రం', hour: 18.6 }, { id: 'night', name: 'Night', te: 'రాత్రి', hour: 21 }, { id: 'late', name: 'Late night', te: 'అర్ధరాత్రి', hour: 2 },
]
/** Hours from one time to another, always forward: 23 to 2 is 3. */
export const ahead = (from: number, to: number) => (((to - from) % 24) + 24) % 24
/** The next moment after an hour. One that is less than twelve minutes away counts as already here. */
export const nextAfter = (hour: number): Moment => MOMENTS.reduce((a, b) => { const x = ahead(hour, a.hour), y = ahead(hour, b.hour); return (y > .2 ? y : y + 24) < (x > .2 ? x : x + 24) ? b : a })
/** Sunrise 6:14 and sunset 17:46 on the game's date, 30 October (PRESETS in src/core/env.ts), and eight minutes of twilight at each end,
 * in which the drawn sun sits on the horizon: at "Sunrise", 6:12, nobody should see a moon. */
export const RISE = 6 + 6 / 60, SET = 17 + 54 / 60
/** Sun or moon, and how far along its way from rising (0) to setting (1). The moon of that date rises as the sun sets. */
export const onArc = (hour: number) => { const h = ahead(0, hour), day = h >= RISE && h < SET; return { day, at: day ? (h - RISE) / (SET - RISE) : ahead(SET, h) / (24 - SET + RISE) } }
