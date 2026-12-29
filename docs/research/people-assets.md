# People and animals: asset format and how they are made

Status: format v1, in use by crowd and bike since 2026-12-24: eighteen people, 45 clips (44 on the men's skeleton, 45 on the women's), street dog, cow and the player's rider. Numbers marked (final) in
`people.json` win over this text. Reference reader and shader: `tools/assets-people/preview/` (used by `tools/preview-people.mjs`).

## Conventions
- Metres, y up, feet on y = 0, origin between the feet. Models **face -z** (heading 0 = north). Turn by `rotation.y = -heading`.
  So the right hand is at +x, the left hand at -x.
- Every bone's rest frame is aligned with the model axes (rest rotation = identity). The rest pose is a relaxed A-pose.
- Colours in textures are sRGB. All binaries are little-endian; files ending in `.gz` are unpacked by `ctx.assets.bin`.

## Files in `public/assets/people/`
| file | content |
|---|---|
| `people.json` | tables: bones, skeletons, meshes, pieces, palettes, clips |
| `people-mesh.bin.gz` | vertex records, then u16 indices |
| `people-anim.bin.gz` | dual-quaternion animation texture, RGBA16F |
| `people-color.webp` | atlas, RGB = albedo, A = tint mask |
| `animals.json`, `animals-mesh.bin.gz`, `animals-anim.bin.gz`, `animals-color.webp` | the same formats for animals |
| `rider.glb` | the player's rider: ordinary skinned glTF with clips |

## Vertex record: 24 bytes (upload as an `rg32uint` data texture, 3 texels a vertex, or as vertex attributes)
| byte | type | meaning |
|---|---|---|
| 0 | u16 x3 | position: `p = u / 65535 * box.size + box.min` (`box` of the mesh in the json) |
| 6 | u8 | zone (which tint pair of the palette) |
| 7 | u8 | baked ambient occlusion, 255 = open, never below 0.42 (107): the game multiplies all sky light with it |
| 8 | u16 x2 | uv in the atlas, 0..65535, origin at the top left (`flipY = false`) |
| 12 | i8 x3 + i8 | normal; the fourth byte is reserved (0) |
| 16 | u8 x4 | bone indices |
| 20 | u8 x4 | bone weights, sum 255 |

Indices are u16, relative to the first vertex of their mesh. A mesh LOD is `{ v0, nv, i0, ni }` in vertices and indices.

## `people.json` (and `animals.json`)
- `mesh` `{file, vertices, stride: 24, indices, indexOffset}`: the unpacked file holds the vertex records, then at `indexOffset` the u16 indices.
- `anim` `{file, width: 64, rows}`; `color` `{file, size}`; `bones` `{names, parents}`.
- `skeletons[]` `{name, row0, rows, height, rest: 32 x [x,y,z], clips[]}`, clip = `{name, row0, n, fps, dur, speed, loop, origin?, move?, crank?}`.
  **`n / fps` is the length, not `n / 30`**: slow clips are stored at 12 to 20 frames a second. Use `dur`.
  `origin: "seat"`: the model's origin is the point where the person touches the seat (put it at `rider.seat` of `vehicles.json`);
  all other clips stand on the ground. `move`: how far a one-shot carries the hips, in the model's frame (the clip itself moves
  them, so add `move` to the person's place when the next clip starts). `grip` `[x, y, z]` of `walk_lead` (both skeletons, left hand of a
  grown-up) and `walk_hand` (skeleton f, right hand of a child of eight): where the two hands meet, metres from the feet at size 1; it stays
  there through the whole clip. Put the child so that both points, each times its person's size, fall together. `fall` ends where `down` and `getup` have the hips: over the origin.
- `meshes[]` `{id, skel, tags, height, scale: [min, max], palettes, lods, box, bone: -1}`: whole bodies. `tags` hold `m` or `f` and
  what the person fits (office, student, vendor, guard, police, builder, sweeper, elder, rider ...). `wrapped`: cloth wound round both
  legs (dhoti, lungi, saree, abaya), must not sit astride. **Children** carry `boy` or `girl` instead of `m` / `f`, so that nobody who
  looks for a grown-up gets one, and `child`, `child8` or `child12`, `school` or `casual`. They are modelled at the size of skeleton
  `f`; `scale` brings them down to their real height (about 1.24 m at eight, 1.47 m at twelve). `height` is always the height at size 1.
- `pieces[]`: the same, but rigid things on one bone (`bone` >= 0): vertices are in the body's rest pose, so draw them with the same
  person row and clip.
- `palettes[]`: 16 colours 0xRRGGBB (sRGB): zone 0 main, zone 0 second, zone 1 main ... Uniforms depend on them (police, guards).

Animals: the coat is zone 1 (main and second colour of the painted pattern), horns and eyes are zone 7. Use the `palettes` of the mesh.
Each animal has its own skeleton; `skeletons[].bones` names its bones, unused rows up to 32 are identity.

## Tint
A palette row is 16 colours: for each of 8 zones a main and a second colour. `albedo = atlas.rgb * mix(second, main, atlas.a)`
(multiply in linear light). Zones: 0 skin, 1 upper garment, 2 lower garment, 3 drape or accessory (dupatta, pallu, cap), 4 hair,
5 shoes, 6 bag or prop, 7 fixed (always white). Atlas cloth is near white, so any colour works.
Skin is baked neutral: the palette colour *is* the skin colour, and lips, brows, beards and scalp are painted relative to it.
**Hair (zone 4) is the exception: there `a` is coverage.** Discard `a < 0.5` and use the main colour alone.

## Animation texture
Width = 2 x 32 bones = 64 texels, RGBA half float. Height = all frames of all clips of all skeletons. For bone `b`, texel `2b` is the
real quaternion (x, y, z, w) and texel `2b+1` the dual part, of the transform *rest pose -> posed* in model space.
Row of a clip = `skeleton.row0 + clip.row0 + frame`. A loop of N frames is stored in N + 1 rows, the last equal to the first, and
neighbouring rows never flip sign: sample at `x = (texel + 0.5) / 64`, `y = (row + phase * N + 0.5) / height` with a linear filter and
the hardware blends the frames. Frames a second: `fps` of the clip. Clips are in place; `speed` (m/s at scale 1) is the ground speed at which the feet
do not slide, so play at `phase += dt * v / (speed * scale) / duration`.

Skinning: blend the four dual quaternions (flip any whose real part has a negative dot product with the first), normalise by the length
of the real part, transform. No candy-wrapped wrists, no thinning.

## Bones (32)
`0 hips 1 spine1 2 spine2 3 chest 4 neck 5 head | 6 claviL 7 uparmL 8 uptwistL 9 foreL 10 fortwistL 11 handL 12 fingL | 13..19 the same, R |
20 thighL 21 shinL 22 footL 23 toeL | 24..27 the same, R | 28 skirtF 29 skirtB 30 skirtL 31 skirtR`
Skirt bones hang from the hips and are driven by the legs when the clips are baked, so saree, kurta and veshti hems follow the stride.

## `rider.glb` (made by `tools/assets-people/rider.py`)
glTF 2 with WebP textures (`EXT_texture_webp`) and small number formats (`KHR_mesh_quantization`; three's GLTFLoader reads both), one skin with the 32 bones above (rest rotations identity, faces -z, 1.72 m, feet on y = 0).
Nodes: `body`, `helmet` (open, with chin strap), `helmet_full` (closed, chin bar and eye port), `visor` (own glass material, fits `helmet_full`),
`backpack`; hide what is not worn. The game (`src/bike/person.ts`) shows the full one on the motorbike, the open one on the scooter, none on the bicycle. Attribute `_LOOSE` on `body`
(three.js: `geometry.attributes._loose`), 0 = tight on the skin, 1 = free hem. `extras` of the bone nodes `handL` and `handR`:
`grip` = centre of the closed fist from the hand joint, in model axes at rest; `gripAxis` = the way the bar runs through the fist, from the little finger to the forefinger; `gripRadius` in metres.
Clips: idle, walk, ride_cycle, ride_scooter, ride_bike, ride_classic, wave (`ride_*` have their origin at the seat contact).

## Baking and publishing
`zsh tools/assets-people/bake-all.sh` bakes all 22 bodies (two at a time, 15 to 30 s each on an idle machine), packs them into `build/pack`, copies the pack to `public/assets/people`, runs the people and bike
tests and puts the old files back if a test fails or the folder exceeds 7 MB. With names it bakes only those: `... bake-all.sh kurti abaya`. `DRY=1` prints the commands. Log: `data/raw/people/build/bake.log`.
Changes of colours in `looks(...)` need no bake, only `node tools/heavy.mjs cpu -- data/raw/people/venv/bin/python tools/assets-people/pack.py people`. The packer lifts the skin colours of bodies whose painted skin is darker than the rest (`face_gain`).
The game colours most people itself (`src/people/looks.ts`, `dress()`); palettes made here show on uniforms and on about one person in five.

## Known faults
- Seated: the salwar shows as a strip through the side slit above the knee, the dhoti has a square edge at the knees. In a stride the tip of a shoe can touch the hem of the abaya.
- The scarf's corners stand off a little at the tips of the shoulders.
- The riders' fingers sink slightly into the motorbike's thicker grip (made for 32 mm).
- `run` of the women's skeleton slides 9 mm a frame; the women's `jog` stood about 5 cm too high and is corrected at load by `src/people/extra.ts`.
- No level below the far one (no impostor), `pieces` is empty (`src/people/gear.ts` makes bags, phones and cups), no birds in this format. Two skeletons only: 1.72 m and 1.57 m, spread by `scale`; children use the smaller one.
- Proportions, skin tones and dress are made from general knowledge and the street dossiers, not measured. guess: no survey of builds, skin or clothes was used.

## Working files (between the makers and the packer, git-ignored, in `data/raw/people/build/`)
`mesh/<id>.npz`: for each LOD k (0 is the finest): `pos_k` f32 (n,3), `nrm_k` f32 (n,3), `uv_k` f32 (n,2) in 0..1 of the object's own texture,
origin top left, `joints_k` u8 (n,4), `weights_k` f32 (n,4), `zone_k` u8 (n), `ao_k` f32 (n), `tri_k` i32 (m,3) counter-clockwise from outside.
`tex/<id>.png`: RGBA, albedo and tint mask. `skel/<id>.json`: `{ bones: [...], parents: [...], rest: [[x,y,z]...] }` (joint positions, at most 32 bones).
`clips/<skel>/<clip>.npz`: `rot` f32 (frames, bones, 4) **local** quaternions xyzw (local = parent's global inverse x global; rest = identity),
`trans` f32 (frames, 3) position of bone 0, `fps` 30, `loop` 0/1, `speed` m/s. A loop does not repeat its first frame.
