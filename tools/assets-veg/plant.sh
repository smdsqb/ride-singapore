#!/bin/sh
# Everything about plants that follows a new ground, in order. sh tools/assets-veg/plant.sh          (whole planting, after the ground was baked)
#                                                          sh tools/assets-veg/plant.sh --patch     (only the lists of landmarks changed)
cd "$(dirname "$0")/../.." || exit 1
L=.run/veg-plant; until mkdir "$L" 2>/dev/null; do sleep 3; kill -0 "$(cat "$L/pid" 2>/dev/null)" 2>/dev/null || rm -rf "$L"; done; echo $$ > "$L/pid"; trap 'rm -rf "$L"' EXIT; trap 'exit 1' INT TERM    # one planting at a time: each writes the same files
[ "$1" = --patch ] || node src/landmarks/mindspace/clear.mjs || exit 1            # its shrubs in raised beds are listed by their height above the baked ground
node tools/heavy.mjs bake -- node tools/assets-veg/paving.ts || exit 1          # floors that landmarks lay
[ "$1" = --patch ] || node tools/heavy.mjs bake -- data/.venv/bin/python pipeline/scatter_plants.py || exit 1
node tools/heavy.mjs bake -- data/.venv/bin/python pipeline/scatter_plants.py --patch || exit 1    # after a whole planting too: decks, lanes, footways, kerbs and hedges are checked here
node --test tests/veg-models.test.ts tests/veg-weeds.test.ts
