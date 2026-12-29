"""The list of files with sizes and digests, after a hand-made change to the baked world. Run it last."""
import os, sys
os.environ['HYD_DISTRICT'] = 'miyapur'
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bake_ground
bake_ground.manifest()
