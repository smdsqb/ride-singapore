# trident: Trident hotel and Medicover oncology block (no code written yet, numbers only)
Written 25 December by the builder of shilpakala. World metres: x east, z south, y up (0 = 560 m). Nothing of it is modelled; no file in src/landmarks/trident/ comes from here.

## Outlines and ids (public/world/buildings/all.json, checked today)
- Trident `w416945180` (lm trident, h 44.6, y 34.96, OSM way/416945180): (-462.3,-1235.5) (-441.3,-1281.2) (-449.6,-1285) (-428.1,-1331.9) (-446.8,-1340.4) (-478.8,-1270.6) (-468,-1265.7) (-478.4,-1242.8). `v5475cf49bf` (h 28.6, at -443,-1248) is a raster fragment inside its south wing: take it into ids.ts too.
- Medicover oncology `w1091525774` (h 22.5, y 25.19): A(-524.3,-952.3) B(-502,-939) C(-483.6,-972.2) D(-506.1,-984.7). `g-482_-952` is the neighbour, not ours.
- Medicover main block `w626551304` (h 18.1, in the lanes): no picture found anywhere; advice: leave it generic, not in ids.ts.
- Not Trident: `w416945202` (-491,-1174, 38 m), an unfinished white and blue-glass slab pair south of it (tile wall and roof frame at the left edge of c_tr.png).
- Hotel and hospital are 350 m apart: export `each` (pattern: src/landmarks/metro-stations/index.ts) and a default that holds both.

## Trident frame: origin A = (-428.1,-1331.9), u along the east face to the south = (-0.4167,0.909), out = (0.909,0.4167)
Outline (u,out): (0,0) (51.6,0) (51.6,9.1) (101.9,9.1) (102,-8.6) (76.8,-8.7) (76.8,-20.5) (0.1,-20.5). With `on()`, x = -u and z = out.
Ground (game height grid): east side out 5: 32 to 35; under the building 35.5 to 36.5; west side 36 to 37.
Heights (camera solve on KartaView 3058882 frames 378, 385, 387; +-1 to 2 m; GPS had to be moved 15 to 33 m, so positions are not confirmed):
- Roof slab 79.6 (raster), flat grey steel roof frame with purlins 81.5 to 82.4, tile end walls up to the frame; tile wall of the south wing 80.7. North wing soffit y about 45, glass from 44.6, hanging over a dark slate block that goes down to the ground.
- Storeys: 12 guest floors (Business Traveller: rooms on floors 10 to 21; 323 rooms; map 12 levels). 3.2 m each: ledge pitch 9.6 m = 3 floors.
- Planted ledges (dark grey concrete band 1.9 m high, about 2 m out, grass and hanging plants on top), top/bottom y:
  north wing long ones, u 0 to 29.6: 72.6/70.7, 62.8/60.9, 53.7/51.9. Short ones, half a pitch lower, u about 14 to 50.5, rounded dark end: tops 67.5, 58, 48.5.
  south wing long ones, u 51.6 to 86.6, wrapping its north tile wall: 77.1/75.3, 67.5/65.7, 57.9/56.1, about 48.5. Short ones u 74.1 to 101, offset half a pitch.
- East glass: bright blue-grey for u 0 to 26.9 and 51.6 to 78.8, darker and set back for u 26.9 to 48.6 and beyond 78.8. Recess corner at u 48.6 in the photo (51.6 on the map).
- North end wall: two slabs of light grey level tiles, narrow upright blue glass slit between them (about 9.5 / 1.4 / 9.6 m), TRIDENT in dark red-brown capitals at the top of the EAST slab.
- Podium on the east: dark slate walls with four slit windows, two projecting light tile boxes with upright fins and glass; the north one about x -432..-416, z -1322..-1295, 10 m high (raster). Low grey stone boundary wall, clipped hedge, row of date palms, lawn, steps, maroon and white TRIDENT pylon.
- Roads in (u,out): west Internal Road 4.8 m wide at out -24.2 from u -5.6 to 105.5; south end (105.5,-24.1) to (104.2,7.5); north-east drive 3.6 m (-19.3,-12.7) (-25.2,-1.4) (-28.3,12) (-33.5,35.2). East drive about x -412. Check walls against public/world/roads.json.
- Open: the raster tower lies about (+9,-5) from the map outline (data/dossier/building_shift.json: unsure). West side seen on no picture.

## Medicover oncology, seen in KartaView 3058882 frames 411 to 413 (Sept 2020, scaffolding up, blue and white Medicover banner)
Road face D to A, 37.2 m, facing west-north-west; ground there 28 to 28.5, at the back 25.2 to 25.8; roof y 47.7 (raster).
Broad off-white panel piers from the ground to the roof (at least 4 bays seen, about 9.3 m each if 4 fill the face: guess), thin grey projecting roof slab, open attic storey with rails and slim posts behind the piers, black band under it, three storeys of clear grey-green gridded glass, second black band, shops on the ground floor. The right (south-west) end is one broad white pier. Green lettering of a tenant on the attic cannot be read. Final sign after 2020: not seen. Name on metro boards: MEDICOVER HOSPITALS, deep blue 0x2a3f9d on white.

## Pictures (looked at only, never copied)
Not kept: c_tr.png (Trident from the north-east), c385.png, c394.jpg (podium), tri2.jpg, onc3.jpg (oncology), m2.png and m3.png (plans), solve2.py (cameras). KartaView frames: sequence 3058882.
Sources: https://www.businesstraveller.com/tried-and-tested/hotel-check-trident-hyderabad/ ; Commons has no free photo of either.
