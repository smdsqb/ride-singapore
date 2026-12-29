"""Bake only the Singapore district locally. Sources: docs listed in data/singapore.md."""
import os
import sys
os.environ['HYD_DISTRICT'] = 'singapore'

def main():
    from geo import WORLD
    from singapore import level, surfaces
    import bake_ground, ground_mesh, ground_paint
    os.makedirs(WORLD, exist_ok=True)
    stages = {'level': level.main, 'surfaces': surfaces.main, 'paint': ground_paint.main,
              'tables': bake_ground.tables, 'mesh': ground_mesh.main}
    for name in sys.argv[1:] or stages:
        print('Singapore /', name, flush=True)
        stages[name]()

if __name__ == '__main__':
    main()
