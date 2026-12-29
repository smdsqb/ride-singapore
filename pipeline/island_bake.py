"""Bake the whole island, near first.

Stages run in one pass: terrain, water and roads, the ground partition, lane
paint, the tables, the MRT on the map, buildings, planting, street furniture,
the map's places and the lifts. The ground mesh is then triangulated ring by
ring around Marina Bay, so the centre of the city is playable while the east
and the north are still building.

Usage: HYD_DISTRICT=island data/.venv/bin/python pipeline/island_bake.py [stage ...]
"""
import math
import os
import sys

os.environ.setdefault('HYD_DISTRICT', 'island')


def main():
    from geo import WORLD, TX0, TZ0, tiles
    from singapore import level, surfaces, buildings, scatter, places, mrt, lifts
    from singapore.terrain import sheet
    import bake_ground, ground_mesh, ground_paint
    os.makedirs(WORLD, exist_ok=True)
    stages = {
        'level': level.main, 'surfaces': surfaces.main, 'paint': ground_paint.main,
        'tables': bake_ground.tables, 'mrt': mrt.main, 'buildings': buildings.main,
        'plants': lambda: scatter.main(['plants']), 'props': lambda: scatter.main(['props']),
        'places': places.main, 'lifts': lifts.main, 'pack': places.pack,
    }

    def mesh():
        # rings around the start at Marina Bay, nearest first
        cx, cz = 1035.0, 4046.0    # Marina Bay Sands waterfront in island metres
        rings = [(2.6e3, 'core'), (6e3, 'first ring'), (10.5e3, 'second ring'), (16e3, 'third ring'), (24e3, 'fourth ring'), (40e3, 'the rest')]
        done = set()
        for r, name in rings:
            todo = [(i, j) for i, j in tiles() if (i, j) not in done and math.hypot((i + .5) * 256 - TX0 - cx, (j + .5) * 256 - TZ0 - cz) < r]
            if not todo: continue
            done.update(todo)
            print(f'Singapore / mesh · {name}: {len(todo)} tiles', flush=True)
            ground_mesh.main(todo)
        print('mesh complete', flush=True)

    stages['mesh'] = mesh
    order = sys.argv[1:] or ['level', 'surfaces', 'paint', 'tables', 'mrt', 'buildings', 'plants', 'props', 'places', 'lifts', 'mesh', 'pack']
    for name in order:
        print('Singapore /', name, flush=True)
        stages[name]()


if __name__ == '__main__':
    main()
