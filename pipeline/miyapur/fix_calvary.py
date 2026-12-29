"""Records of the Calvary Temple campus in the baked world: which plain buildings the model stands in for, and which never existed.

The model (src/districts/miyapur/landmarks/calvary) draws the whole campus as the pictures of December 2026 show it. A few small shapes of the open
footprint sets lie on lawns, gates, garden kiosks and open earth: those go. Can be run again at any time; a full bake reads the same lists from calvary.py.
"""
import hashlib, json, os, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ["HYD_DISTRICT"] = "miyapur"
from miyapur.calvary import GONE, DRAWN, HEIGHTS

WORLD = Path(__file__).resolve().parents[2]/'public/miyapur/world'
PATH = WORLD/'buildings/all.json'


def main():
    bs = json.loads(PATH.read_text())
    kept = [b for b in bs if b['id'] not in GONE]
    for b in kept:
        if b['id'] in DRAWN: b['lm'] = 'calvary'
        if b['id'] in HEIGHTS: b['h'], b['src'] = HEIGHTS[b['id']], 'dossier'
    PATH.write_text(json.dumps(kept, ensure_ascii=False, separators=(',', ':')))
    # The list of files carries the size and the digest of each one.
    data, listed = PATH.read_bytes(), WORLD/'manifest.json'
    files = json.loads(listed.read_text())
    files['files']['buildings/all.json'] = [len(data), hashlib.sha1(data).hexdigest()[:12]]
    listed.write_text(json.dumps(files, ensure_ascii=False, separators=(',', ':')))
    print(len(bs)-len(kept), 'records removed,', sum(b.get('lm') == 'calvary' for b in kept), 'carried by the model')


if __name__ == '__main__':
    main()
