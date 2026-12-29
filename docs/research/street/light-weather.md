# Light and weather

Marks: [n] = source below. **C** = computed (NOAA solar equations, 17.44 N 78.38 E, IST = UTC+5.30, checked for plausibility only).
**P** = sampled from a photo in `data/raw/photos/street/` (camera colours: exposure and white balance shift them). **E** = estimate. **G** = guess.

## Sun path (C)
| Date | Civil dawn | Sunrise, azimuth | Golden until | Solar noon, altitude | Golden from | Sunset, azimuth | Civil dusk | Nautical dusk |
|---|---|---|---|---|---|---|---|---|
| 1 Oct | 05.45 | 06.06, 93 | 06.35 | 12.06, 69.3 | 17.36 | 18.05, 267 | 18.27 | 18.52 |
| 15 Oct | 05.47 | 06.09, 99 | 06.38 | 12.02, 64.0 | 17.25 | 17.54, 261 | 18.16 | 18.41 |
| 8 Nov | 05.55 | 06.17, 107 | 06.48 | 12.00, 56.0 | 17.12 | 17.42, 253 | 18.04 | 18.30 |
| 1 Dec | 06.07 | 06.30, 113 | 07.01 | 12.05, 50.8 | 17.09 | 17.40, 247 | 18.03 | 18.30 |
| 24 Dec | 06.19 | 06.43, 114 | 07.15 | 12.16, 49.1 | 17.16 | 17.48, 246 | 18.12 | 18.39 |
Golden = sun lower than about 6 degrees. Dusk is short: 22 to 24 minutes from sunset to lamps-needed dark.

Altitude / azimuth in degrees, azimuth clockwise from north (C):
| Hour | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 15 Oct alt | 11.0 | 24.8 | 38.0 | 50.2 | 59.8 | 64.0 | 60.4 | 51.0 | 39.0 | 25.8 | 12.0 | -2.1 |
| 15 Oct az | 103 | 108 | 116 | 128 | 148 | 179 | 210 | 231 | 243 | 251 | 257 | 262 |
| 15 Dec alt | 3.8 | 16.4 | 28.0 | 38.2 | 45.7 | 49.2 | 47.6 | 41.4 | 32.1 | 20.9 | 8.7 | -4.3 |
| 15 Dec az | 116 | 122 | 129 | 141 | 156 | 176 | 197 | 214 | 227 | 236 | 242 | 247 |

What follows from it:
- The sun is always south of the zenith in this season. South faces get sun all day, **north faces never do** after late September.
- A 7 m tall viaduct soffit throws its noon shadow 3.4 m north on 15 Oct and 6 m north on 15 Dec.
- The cable bridge deck over the lake bears 76 / 256 degrees (OSM ways 852586032 and 852586035). Sunset azimuth passes 256 about 30 October:
  **riding west over the bridge at sunset, the sun sits straight ahead at the end of the road**, 5 degrees to the right in mid October, 10 to the left in late December.
  Riding east at 7 h you ride into the rising sun, 20 to 40 degrees to your right.

## Sun and sky colours
| When | Sun colour temperature (E) | Sky high | Sky at horizon | Reference |
|---|---|---|---|---|
| Clear morning, 8.18, 21 Dec | 4500 K | #8abfe7 | paler, #c5dcea (E) | kv_1208519917, P |
| Clear midday, Nov | 5500 K | #94b9f1 to #a8cdf9 | #aed2fe | wc_Mindspace_Madhapur_road__28923_, wc_Hitec_City__Hyderabad__53165_, P |
| Clear day, Jan | 5400 K | #b4d5ff to #bdcce5 | #d5dfe8 | kv_1417464073, P |
| Late sun, 17.05, 9 Dec | 3000 K | #bbe3fe | #c0c9c7 | kv_1202985205, P |
| Haze day, Oct | 5200 K, soft shadows | #f5f4f0 | same, near white | kv_2483760009, P |
| Rain sky | no sun | #dddddd | same | kv_517330781, P |
| Night, low cloud lit by the city | n/a | #434449 | #434047, up to #645f65 near towers | wc_Night_in_Hyderabad__India__81726_, P |
| Night, thin cloud | n/a | #09090c | #1c2230 | wc_Night_in_Hyderabad__India__47639_ and kv_1721049625, P |

Phone cameras brighten and saturate skies. Match hue, not brightness.

### Sunset over the lake, sampled
From `wc_Sunset_at_Durgam_Cheruvu.jpg` (taken from bridge height, looking west over the water, hills on the right; P):
| Part of the picture | Colour |
|---|---|
| High sky, away from the sun / above the sun | #717990 / #cab49e |
| Middle sky, away / centre / near the sun | #817d7e / #c4a994 / #d2ab87 |
| Horizon, away / centre / under the sun | #616061 / #9b7f70 / #997b67 |
| Sun disc, about 3 degrees up | #ffdf82, small, sharp, no glare: **dim enough to look at** |
| Water far / near / under the sun | #524d46 / #3f3b32 / #6b5746 |
| Hills | #2b2c30, almost flat silhouettes |
The horizon is **darker and greyer than the sky above it**: a haze band 5 to 8 degrees high. The whole scene is muted peach and slate, not a bright orange postcard.

Other stages (E):
| Stage | Sun altitude | Near the sun | Opposite sky | On white walls |
|---|---|---|---|---|
| Golden | 10 to 5 | #ffe0ad | #b9cfe2 | #ffd9a8 |
| Afterglow | 0 to -4 | #c98a72 | #6f7890 | #a89aa6 |
| Blue hour | -4 to -9 | #5b5a78 | #2f3d5e | lamps win |

## Haze and visibility
| Fact | Value | Source |
|---|---|---|
| AQI at the University of Hyderabad station, Oct / Dec | 93 / 141 | [1] |
| Relative humidity 17.30, Oct / Nov / Dec | 59 / 49 / 44 % | [1] |
| Midday visual range, clear Nov day | 10 to 15 km | E |
| Dawn range, Dec | 2 to 4 km, thicker over the lake | E |
| Hazy October day | 4 to 6 km | E |
| Haze tint: midday / low sun / night | #dfe3e4 / #e3c9ab / #3a3b42 | E, near the P rows above |

Starting values for exponential fog (extinction = 3.9 / range): midday 0.0003 per m, hazy day 0.0008, December dawn 0.0013.
At 0.0003 a tower 1 km away keeps 74 % of its contrast. On most days a tower at 1 km must look clearly paler than one at 100 m.
Dawn mist on the lake: 1 to 3 m deep, December to January, gone by about 7.30 h (E).

## Climate numbers [1]
| Month | Max °C | Min °C | Rain mm | Rainy days | Sun hours in the month |
|---|---|---|---|---|---|
| October | 30.4 | 20.0 | 113.9 | 5.6 | 226 |
| November | 28.8 | 16.4 | 19.1 | 1.3 | 243 |
| December | 27.8 | 13.1 | 5.0 | 0.3 | 251 |
Default weather for "late post-monsoon": dry, light haze, small fair-weather cumulus on about half of October days, almost none in December (E).
Wind: light, 1 to 3 m/s, mostly from the north-east and east from late October (E). Gusts to 12 m/s in front of a storm (E).

## Night lights
| Light | Colour temperature | Colour to use | Source |
|---|---|---|---|
| Street LED, most | 5000 to 6500 K | #e9f0ff | only published local figure is a 5500 to 6500 K LED tender for BHEL's Hyderabad works [2]; no city specification was found |
| Street LED at Knowledge City | reads 4000 to 5000 K | #fff0d8 | P: white zebra under these lamps is #caac8e while site floodlights on the same wall read #a6afaf (wc_Night_in_Hyderabad__India__81726_) |
| Old sodium lamp, a few left | 2000 to 2200 K | #ffb060 | E |
| Construction floodlight | 6500 K | #e4eeff, some green netting glow | P, same photo |
| Office floors | 4000 to 5000 K | #f3f1e6 | P: neutral white bands, one floor in three or four warmer (#e8d2a0, E) |
| Metro pier advert box | 6500 K | #eef4ff | kv_1721049625 |
| Tea stall bulb | 6500 K LED or 2700 K | #f1f6ff or #ffcf94 | E |
| Shop fronts, string lights | mixed, warm strings | #ffc880 | kv_1721049625 |
| Company names on towers | red-orange, blue | #ff5a30, #3a6bff | P, wc_Night_in_Hyderabad__India__47639_. Invent the names |

**Many street lamps are dark.** The old LED contract ended on 30 April 2025, over 70 % of fixtures are past their life, and relief was expected only by January [3][4].
Suggested: 20 to 30 % of lamps off, 3 to 5 % flickering, in runs of 3 to 8 lamps on one circuit rather than at random (E).
Lamp pools: about 20 to 25 m wide from a 9 m pole, with darker gaps between (E). Road under lamps #4f4c44, concrete #524738, painted wall #6a6157 (P).

## Rain
| Kind | When | Look | Rate | Mark |
|---|---|---|---|---|
| Thunder shower | June to mid October, 15 to 20 h | sky to slate grey from one side in 10 minutes, gust and dust first, big drops, sheets, 20 to 60 min | 30 to 70 mm/h | E |
| Steady monsoon rain | July to September | flat white-grey sky (#dddddd, P), hours long, range 1 to 2 km | 2 to 10 mm/h | E |
| Cyclone remnant | October to early December | grey for 1 to 2 days, fine rain, cool | 1 to 5 mm/h | E |
So a storm fits October (5.6 rainy days), and is rare in December (0.3) [1].

Order of events in a shower (E): gust lifts dust and plastic bags; people look up; first drops leave dark coins 1 to 2 cm wide on asphalt; two-wheelers pull in under
flyovers and the metro within 2 minutes; road fully wet in 3 to 5 minutes; kerb water in 10; lamps and headlights on; traffic at half speed.

### Wet road and water
| Item | Value | Source |
|---|---|---|
| Dry asphalt in sun | #bcb8b3 (Nov noon), #aab0a1 | P wc_Hitec_City__Hyderabad__53165_, kv |
| Dry asphalt, low warm sun | #b2a092 | P wc_Bicycle_lane |
| Wet concrete road | #939893 | P kv_2623729279 |
| Flood water | #948d80, brown and opaque | P kv_517330781 |
| Water depth on the left lanes in that photo | 0.10 to 0.20 m | estimate from photo |
| Wet asphalt albedo | about half of dry, roughness 0.15 to 0.3, standing water 0.05 | E |
| Where water stands | left edge by the kerb, first 1 to 2 m; behind speed breakers; under viaduct drain pipes; around manholes; pothole patches | photos, E |
| Drying after rain in sun | film gone in 20 to 40 min, puddles 2 to 6 h, silt stains for days | E |
| After drying | red-brown silt line along the kerb (#93765f, lit #d7b394) | P wc_Bicycle_lane |
The viaduct and flyovers keep dry strips below them, with a hard wet edge, and drip for up to an hour (E).

Night rain: long vertical reflections of every lamp and signal, broken by tyre tracks. Painted stripes are more matt than the asphalt
between them. Best reference: `wc_Night_in_Hyderabad__India__81726_.jpg` and `wc_Night_in_Hyderabad__India__29950_.jpg` (17.4391, 78.3764).

## Dust
Soil shoulders are red-brown (lit #d7b394, shaded #473c32, P). Leaves near kerbs carry a grey-beige film until the first rain, strongest up to 1.5 m (E).
Dust hangs behind tippers and at building sites, and glows when the sun is behind it.

## Gaps
- No measured haze extinction, no local spectra for street lamps, no city colour-temperature specification.
- Only one local sunset photo was sampled. Afterglow and blue hour are estimates.
- Lamps out: the share is a guess built on news reports, not a count.

## Sources
1. Wikipedia, Hyderabad climate table (India Meteorological Department data) and its air quality rows. https://en.wikipedia.org/wiki/Hyderabad
2. BHEL Hyderabad, LED street light specification 70 to 72 W. https://tenders.bhel.com/sites/default/files/led-specifications-70-72w-street-light-1565251453.pdf
3. Telangana Today, LED maintenance contract. https://telanganatoday.com/ghmc-clears-led-maintenance-contract
4. Siasat, streetlights: new agency but relief only by January. https://www.siasat.com/hyderabad-streetlights-new-agency-but-relief-only-by-january-3589877/
