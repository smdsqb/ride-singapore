# Making a landmark
One folder per place: `src/landmarks/<id>/index.ts`, default export `Landmark` (see `index.ts` here). Read its dossier in
`docs/research/landmarks/<id>.md` first. Split long models into more files in the same folder.

**Accuracy comes first.** Place, outline, height, floors, bays, colours and signs must be those of the real building: facts with sources
before the first line of code, `npm run accuracy -- <id>` after it ([docs/ACCURACY.md](../../docs/ACCURACY.md)). What you do not know stays plain and is marked `guess:`.

- Build with `Mesher` (`src/core/mesh.ts`): `look()` picks colour, texture, roughness; `glass()` gives curtain wall with real rooms
  behind it (uv in bays and floors); then `box, wall, prism, cap, bar, lathe, sweep, quad`. Use `push/move/turn/pop`.
- `turn(h)` turns so that the model's own north (-z) points to compass heading h.
- `far()` at most 3k triangles; `near()` up to 45k (the cable bridge 90k); `close()` up to 25k. The whole landmark is 1 to 3 draws.
- Real depth: window reveals, mullions, slab edges, parapets, canopies, louvres, rooftop plant, signs, gates, kerbs, planters.
  Repeat by loops. Never leave a big blank wall; never use one flat box for a facade a rider passes.
- Lettering: draw letters as geometry with `src/build/letters.ts` (plain sans capitals), no logos.
- The ground slopes. `y` is the ground height at `at`; ask `ctx.ground.base(x, z)` for others and run plinths down below ground.
- Check yourself: `npm run shot -- --list shots/<id>.json` with 6 or more views at rider height, one from afar and one at hour 19.6;
  use `--extra "lm=<id>"` to build quicker. LOOK at them next to the reference photos in `data/raw/photos/<id>/`.

## Marks: where people and vehicles belong (`marks.ts`, optional)
A landmark may bring `src/landmarks/<id>/marks.ts`. Crowd and traffic find it by themselves; nothing is drawn from it and nothing
needs registering. It is plain data: no three.js, no imports except `import type { Mark, Marks } from '../../people/marks'`.
Examples: `inorbit/marks.ts`, `cable-bridge/marks.ts`.

```ts
export const PEOPLE: Marks = { queue: [{ x: 386, z: 485.5, h: 340, n: 14, note: 'security at the doors' }] }
export const VEHICLES: Marks = { autos: [{ x: 337, z: 525.8, h: 95, n: 6, note: 'row at the kerb' }] }
```

- `x, z` world metres: the **middle** of the group. Two exceptions: for a `queue` its head, next to the door; for a `gate` the opening.
- `h` degrees, 0 north, 90 east: where they look or drive. `n` places at a busy hour, 1 to 60; the hour decides how many are taken.
- Only if the usual is wrong: `row` (direction in which the places line up), `gap` (metres between places), `hours` (`[8, 21]`),
  `y` (floor height in world metres, for a platform, plinth, terrace or deck: whoever stands there is there from the start and stays, nobody walks up or down). `note` says what it is and which photo shows it.
- `PEOPLE` kinds: `queue` (over 8 people make three lanes), `view` (at a rail, `h` looks out over it), `sit` (on a bench or kerb; it must be in your
  `solids` too, places with nothing solid under them are left out), `wait` (a loose
  group; the words cab, auto, exit, drop or pick in the note make them look out for a ride), `work` (guards and staff),
  `exit` (a door or the foot of stairs one can see: people step out just there, at a station only after a train has stopped; `n` busy = 10).
- `VEHICLES` kinds: `autos`, `cabs`, `officeCabs`, `cars`, `twoWheelers`, `delivery`, `trucks`, `buses`, `drop` (stops briefly), `gate` (way in or out).
- An unknown kind or a broken mark is left out with one warning in the console. People inside a wall or on the carriageway are left out.
- The crowd holds up to 200 people in all: marks share that number with the pavements, they do not add to it. About 60 per landmark is plenty.

## Coming in piece by piece (`parts`, `closeParts`), so that no frame stops
A landmark's near and close models are built one piece a frame. In `index.ts`:
`import type { Landmark, Part } from '..'`, then `near: PIECES[0], parts: PIECES.slice(1)` and, if there is one, `close: CLOSE[0], closeParts: CLOSE.slice(1)`.
PIECES is a list of functions `(m, ctx, y)`. `near` must be only the first piece, otherwise everything is built twice. The order stays as it was. All pieces share one Mesher, so each
piece sets and restores its own frame and sets its `look()` before it draws. Best under 2 ms a piece. `far()` and solids stay as they are. Check: the model must be the same mesh as before the split.

## Which places stand in detail (`plan.ts`, `massing.ts`; `?lmplan=0` is the way back, `?lmplan=470` another limit in thousands)
One place is built at a time, what the rider sees best first, and all places together keep to a limit of triangles (400k at quality 2, massings included). Where many stand together, as round
Knowledge City, those further away stay a massing although they are within `reach`, so `far()` is seen from nearer than before. Two rules stand above the limit: everything within 150 m is there in detail, so that
nothing turns from massing to detail or back in the picture nearer than that; and the place one stands at (20 m) is complete. Metres count from the squares of 16 m that `far()` covers, not from the
circle `r`: let `far()` cover all that is large (a wing it leaves out would come late), and nothing where nothing stands. `closeReach` still counts from `r`.
The massings of all places are joined into one mesh per material. A massing with a material of its own (the cable bridge) stays by itself and costs its own draws.
A place with fewer triangles leaves more room for its neighbours. `node --test tests/landmark-plan.test.ts` rides every street; `tests/landmark-massing.test.ts` checks the joined massings.
