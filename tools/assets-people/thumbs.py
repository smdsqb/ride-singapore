"""Contact sheet of images: thumbs.py out.png cols size files..."""
import sys
from PIL import Image, ImageDraw
out, cols, size, *fs = sys.argv[1:]; cols, size = int(cols), int(size)
s = Image.new('RGB', (cols * size, ((len(fs) + cols - 1) // cols) * (size + 14)), (120, 120, 120)); d = ImageDraw.Draw(s)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGBA'); im.thumbnail((size, size)); x, y = i % cols * size, i // cols * (size + 14)
    s.paste(im, (x, y + 14), im); d.text((x + 2, y + 1), f.split('/')[-2 if f.endswith('.thumb') else -1][:26], fill=(255, 255, 0))
s.save(out)
