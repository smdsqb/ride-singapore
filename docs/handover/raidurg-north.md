# Hand-over: raidurg-north (north and west of Raidurg station)

Finished 2026-12-25: every check of FINISH section 2 is clean, the list below is done unless named here. New since: offices.ts, trinity.ts, frame.ts, station.ts, camp.ts (blue sheds, +-6 m), solar.ts (roofs over the TCS car park, height guessed), lamps.ts, clear.mjs. Left out: tennis courts and planting of TCS, glass of pearl.ts stays its own teal instead of PANE. Not yet looked at in the browser.
World metres, x east, z south, y 0 = 560 m. Nobody has seen any of it in the game; only CPU stills. Views: docs/handover/raidurg-north.views.json.
## 1. State (src/landmarks/raidurg-north/)
- `site.ts` AT, RING (outlines, sides listed by index), helpers: mat, foot, niche, shed, tank, solar. `trinity`, `trinityLow`, `mouri` rings are there, unused.
- `tcs.ts` TCS Deccan Park complete: fins, front, ring roof, court (guess), gate house, road wall, rocks. `pearl.ts` Cyber Pearl I, II, car park. `hotel.ts` Lemon Tree Premier.
- `walls.ts` collision for these. `index.ts`: add new parts to DRAW. `ids.ts`: add an id only when far() covers it. Pattern for a building: a `Draw = (m, ctx, near)`; walls with `on(m, A, B, ...)`, `punched`, `stretch`, `decks` (mindspace/kit).
- Missing: everything in section 2, lamps.ts, marks.ts, data/dossier/clear/raidurg-north.json, close parts.
- Checks 11:30: types clean, claims all go, accuracy passes (far 1930, near 17398, longest piece 1.0 ms), overlaps: 2 coplanar kinds 5.8 m2, one roof piece with reversed normals; floors: 11 m2 up to 30 cm over the ground; walls test ran with 90 walls, result line not read: run it again.
## 2. Numbers for what is missing (y = roof; aerial pictures 19/21, +-3 m; colours by eye)
Mouri Tech / Unitan, w1066029459, RING.mouri, roof 50.5, ground 33.4 to 35.6 (street photos): S side (1): white panels, 7 m W edge, then blue-green glass (0x3f9aa0) over 3 upper storeys y 39 to 49, then 9 m white panel at the E end
 with MOURI TECH (y 46.5, h 1) over UNITAN (y 44, h 1.5), both dark blue 0x2a3580, lit blue. PAUSE LOUNGE BAR board on that roof corner. E side (2) from the S corner: 2 m white strip with UNITAN reading down, 3.5 m brown slats 0x5b4a44,
 then dark blue glass bays in white frames, free roof beam with 9 square holes. Ground floor: boards PAUSE (food, drinks, music), red GOTTIPATI MILITARY HOTEL, then KARACHI BAKERY, BURGER KING, AHARAM, HDFC BANK. Black tanks, 2 telecom masts.
HP pump canopy g-662_-339: ring in all.json, flat pale plate y 39.7 to 40.3 on 4 columns, zigzag pavers, 2 blue and white pumps, white sheet fence 2.4 m along z -352 from x -684 to -656; empty plot behind it, no building there now.
 Lattice power mast at about (-652,-356), 18 m. Keep clear of metro-stations: x > -601.
DivyaSree Trinity, RING.trinity, roof 87.2 (laser), ground 39 to 43.5, storey 4.05, 9 window rows from y 49.75, pink 0xd49a90, white 0xe6e8ea. S side (3... check index by eye): pink piers 5.4 m W, 3.4 m E, 4 window columns at 6.9, 12.3, 17.3, 22.6 m
 (2.9 x 1.5 m), dark blue sign 3 x 3 m top left, below y 50 pink with 4 slot bands and garage mouths. W side, metres from the N end: 0 to 17 pink with dark cross slots (uprights 7.5, 10.5; tall one 13.5, w 1.5), white 17 to 45.5 with a tall dark
 slot at 22 (w 1.6), windows at 37 and 42.5, pink pier 45.5 to 50. Second wing S side: 2 window columns, then pink with 2 tall slots. E and N unseen: guess the same grid. The picture shows red letters on one pink end wall (task text; not read).
 RING.trinityLow roof 69: white; S half louvre bands (6 dark lines), W side blank with 2 window columns x 5, pink foot 3 m, solar panels, grey round tank house at the W corner.
Unfinished frame, no outline: SW (-863,-541.7) NW (-848.8,-618.6) W wing NE (-811.8,-615.7) E wing NW (-788.5,-607.9) NE (-755.2,-598.5) SE (-772.1,-515.9), notch open to N down to z about -585; not on any road.
 Podium closed with slab edges to y 59.5, open concrete floors above to y 82 (5 of 4.5 m), S side set back, 2 grey shafts on the W side, red steel deck on the W wing roof, bare concrete and column stubs E. State in December 2026 unknown.
PAGE: w1066029454 and 455 roof 58; dark glass S front, pink E strip. Row: w1066029457 dark green glass, red edge, y 58; 456 grey fins, white front with 4 tall windows, y 54; w356541019 y 53 blue roof; w356541051 dark glass in white frame, blue roof y 55.5.
w356541049 y 53 blue roof, red stripe S. w356540988 white slab, few windows, y 60. w356541045 y 54 white roof strips. v1d0e5875a4 dark blue glass, pale boxes, y 54. w1152313456 white, black windows, red roof shed, y 57. w1152313457 grey, round holes, solar, y 56.5.
w1066029453 LNB GROUP: dark petrol glass, green plant wall W, solar, y 54. vb1b9ab8ea2 green glass, white roof, y 61. w1066028218 blank white W wall, small pink sign, blue tanks, y 57.5. w356541021 TECHNO RESIDENCY white, 6 storeys, 6 x 5 columns, y 55.5.
v9a5e4d36e0 grey, 5 storeys of windows, glass E corner, roof frame, y 50. w1066029460 beige, restaurant roof garden with lamps, y 55.5. w1066029458 y 50, white stair block y 57.5 at (-721,-376). Dark glass row N of the lane: v6eedd118e0 y 56, v78889c3b5e 54, v7086eba9db 50, v0ab75fe638 46.5.
No outline: M1 x -801..-782, z -495..-473, y 56, grey; M2 x -762..-737, z -503..-473, y 58, ledges, roof frame (check the lane at x -736); M3 x -812..-796, z -455..-437, y 57; M4 x -812..-796, z -435..-416, y 58, white ledges.
g-670_-668: blue sheet roof 0x4a9fd4, y 44 to 45, slanting orange edge 0xc4582a, open below.
## 3. To do, most visible first
1. New `station.ts`: Mouri Tech / Unitan and the HP pump (index.ts line 9 DRAW, ids.ts line 2). 2. New `trinity.ts`. 3. New `frame.ts` (no id). 4. New `offices.ts`: one function (ring, foot, top, wall colour, glass, extras) for all small ones and the blue roof.
5. facts file parts, walls.ts, clear file (trees and props on the TCS gate, road wall and new walls), lamps.ts. 6. Glass to `PANE` (src/core/glass.ts): pearl.ts line 8, tcs.ts `fins`, hotel.ts `win`; crescent roof in tcs.ts `top` has a cap with reversed normals.
## 4. Traps
- Heights in all.json are too low for vb1b9ab8ea2 and too high for w1066029459, w356540988: use the y above. Buildings taken over lose their shop boards: draw the real names yourself.
- Real names as plain letters only. The accuracy tool wants `roofY`; iouGate is false, each part must fill 90 % of its outline.
