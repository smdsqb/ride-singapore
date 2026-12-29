# Open work

State: 27 December 2026. Pick something, and say so in an issue so that two people do not do the same. What is guessed in the game is listed in [GUESSES.md](GUESSES.md).

## First of all: buildings that are not right yet

Accurate buildings are the [top priority](../CONTRIBUTING.md#the-top-priority-accurate-buildings). On 27 December 2026, 40 of the 49 modelled places passed `npm run accuracy`, which measures outline and height. The others:

- **Galaxy** does not match its outline (overlap 0.66, needed 0.90), and two bare frames of the building site are missing.
- **Petrol stations and Sarath City, north side** have no facts file, so the tool cannot check them.
- **Avance, Knowledge City surroundings, Sarath City east and south, Shilparamam, metro stations** pass on outline and height, but have more triangles than allowed.
- **Ordinary buildings:** the outlines are mapped, but colours, windows and balconies of most of the 16,783 are invented. If you know a street, tell us what really stands there, with your own photos.

## Most wanted

### 1. More of Hyderabad, until it is the whole city

This is what the project is open source for. Today the map is one rectangle of 4.5 by 4.9 km (latitude 17.416 to 17.460, longitude 78.362 to 78.404). Next could come the neighbours, Gachibowli, the Financial District, Kondapur or Jubilee Hills, or a second map somewhere else, such as Charminar or Tank Bund.

- **Say which area, and collect what belongs there:** the ten places nobody may leave out, your own photos, how the traffic behaves. This needs no code.
- **Model a place** in code, one folder each: [how to make one](../src/landmarks/README.md). A place inside today's map can go in at once.
- **Make the map able to grow.** The limits stand in `src/core/geo.ts` and `pipeline/geo.py`, and once more in `pipeline/buildings_fetch_overture.py`, `src/ui/build/mapdata.mjs` and `src/people/bake/places.mjs`. They should stand in one place, and the game should load only the part of the city that is near: today every building of the map is loaded at the start, which cannot work for a whole city. **This is the step that everything else waits for.**
- **Write down the bake from nothing,** so that others can make a new area too (see "Tools" below).

### 2. A faster game

- **Phones first.** On simulated mobile data (12 Mbit/s) the ride begins after 30 s or more. Every megabyte and every second less counts.
- **Frames:** the slowest one percent takes 15 to 16 ms on an M4 Mac at the start and on the bridge. The goal is under 12.
- **Loading on a computer:** the first visit takes 13 to 17 s until the ride begins. The goal is 8.
- **Memory:** 614 to 1,041 MB of JavaScript heap were measured. The goal is under 500.

Measure before and after: `npm run perf`. The time budget of each system is in [CONTRACTS.md](CONTRACTS.md).

### 3. More side quests and fun things to do

Today there are 28 jobs, 4 time trials, 12 hidden things and 27 awards. Each is a few lines of data, a good place for a first change:

- **a new job:** `src/game/jobs.ts`, with its places in `src/game/places.ts` and what people say in `src/game/lines.ts`
- **a new time trial:** `src/game/trials.ts`
- **a new hidden thing:** `src/game/secrets.ts`
- **a new kind of fun:** races against others, a chase, festivals, cricket in a side street, a chai crawl. Open an idea first, so that we can agree on how it plays.

`node --test "tests/game-*.test.ts"` checks that every place can be reached.

## Good first tasks

No deep knowledge of the code needed.

- **Read the Telugu, Hindi and Dakhni lines.** No native speaker has read them. They are in `src/game/`, `src/people/quarrel.ts`, `src/ui/moments.ts` and, on boards and signs, `src/props/art.ts`; background in `docs/research/street/chatter.md`.
- **Report wrong names, colours and shop fronts** on streets you know. Most colours of ordinary houses, the adverts, and shop names that nobody has mapped are invented.
- **Mark the speed breakers.** None is mapped here, so all of them are guessed. Adding them to OpenStreetMap helps everybody.
- **Try it on your phone or computer** and report the device, the browser and what happened. No real iPhone or gamepad has been tried by the developers.
- **Try it on Linux or Windows** and correct the README where it is wrong.

## Rights

- **Replace shapes that were read from Apple Maps and Google Street View** with photos taken by contributors ([LICENSING.md](../LICENSING.md), "Known doubts"). One place at a time: photograph it, count storeys and bays, correct `docs/research/landmarks/<id>.json` and the model, and change the source.
- **Model the parked sedan, the cab, the loader and the player's cycle in code,** as the auto-rickshaw, the goods three-wheeler and the city bus already are (`tools/assets-vehicles-three.mjs`, `tools/assets-vehicles-bus.mjs`). Their sources can no longer be checked ([LICENSING.md](../LICENSING.md), "Known doubts").
- **Photograph a goods three-wheeler** from the front, the side and the back. Ours was modelled without one, so its cab and tray are a guess.

## Tests that fail

- `tests/build-detail.test.ts`, "every 7th building of the real city": ordinary buildings average more than 900 triangles near by.
- `tests/landmark-plan.test.ts`, "riding at 14 and 25 m/s": 484,000 triangles at 17.434825, 78.383517; the limit is 480,000.

The automatic check leaves out these two by name (`.github/workflows/check.yml`). Whoever repairs one takes its name out there.

## Places

- Two building pits (Mindspace flyover, Sarath City) are level plots behind fences.
- Deloitte: the ground is too low, and the height of the second tower is unsure. The faces of Medicover are guessed.
- HSBC, Meenakshi Tech Park and Carelon are simple shapes. The long house of MG Residency is missing.
- Inorbit: the pit of the pond is not built. Aparna lacks its white window bands.
- The mouth of Dallas Centre Road falls 12 %. The depth of its cutting is calculated, not measured.
- Something solid still stands in a lane at Bhooja, the corner of the IKEA hall, Orion, Avance, the corner of the T-Hub site, Pakwan Grand on CR Rao Road, and the west gate of Cyber Gateway.
- More notes for some places: `docs/handover/`.

## Behaviour

- A vehicle that the sliding rider touches from the side stops dead (`squash()` in `src/traffic/sim.ts`).
- The light of a burning vehicle falls on the ground and the smoke, not on walls and cars.
- Drivers step out beside a door that stays shut.
- At the lowest quality, dark patches show on workers' safety vests.

## Tools

- **Baking from nothing is not written down.** The bake has only been run on one computer.
- Several tools assume macOS (`tools/*.sh` use zsh; screenshots start Chromium with Metal, see `tools/browser.mjs`).
