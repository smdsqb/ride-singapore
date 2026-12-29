"""Contact sheet of spectrograms (0..12 kHz, mel-like axis), with level curve and a time ruler, so that cuts can be chosen by eye.
   data/.venv/bin/python tools/assets-audio/look.py out.png id[:start:length] ...   (ids in data/raw/audio/src, or a file path)"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from lib import load, SRC, lufs
from PIL import Image, ImageDraw
W, H, COLS = 760, 150, 2
def panel(a):
    p = a.split(':'); f = p[0] if os.path.exists(p[0]) else f'{SRC}/{p[0]}.mp3'; ss = float(p[1]) if len(p) > 1 else None; t = float(p[2]) if len(p) > 2 else None
    x = load(f, 24000, 1, ss, t); im = Image.new('RGB', (W, H + 34), 'black'); d = ImageDraw.Draw(im)
    if len(x) < 512: d.text((4, 4), p[0] + ' empty', fill='red'); return im
    n = 1024; hop = max(1, (len(x) - n) // W) if len(x) > n + W else 64; idx = np.linspace(0, max(0, len(x) - n), W).astype(int)
    s = np.abs(np.fft.rfft(np.stack([np.pad(x[i:i + n], (0, max(0, n - len(x[i:i + n])))) for i in idx]) * np.hanning(n), axis=1)) / 256
    fr = np.linspace(0, 12000, s.shape[1]); m = np.geomspace(60, 12000, H); b = np.array([np.interp(m, fr, r) for r in s]).T
    v = np.clip((20 * np.log10(b + 1e-6) + 80) / 70, 0, 1)[::-1]; c = np.stack([np.clip(v * 2.2 - 0.5, 0, 1), np.clip(v * 1.6 - 0.55, 0, 1) + v * 0.15, np.clip(0.9 - abs(v - 0.35) * 2.2, 0, 1)], -1)
    im.paste(Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), (0, 14))
    w = max(1, len(x) // W); e = np.sqrt(np.mean(x[:w * (len(x) // w)].reshape(-1, w) ** 2, 1)); e = 20 * np.log10(e + 1e-6); pts = [(i * W / len(e), 14 + H - np.clip((v + 60) / 60, 0, 1) * H) for i, v in enumerate(e)]; d.line(pts, fill=(255, 255, 255))
    T = len(x) / 24000; st = next(q for q in (0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 30, 60, 120) if T / q <= 16)
    for k in range(int(T / st) + 1): X = k * st / T * W; d.line([(X, 14 + H), (X, 18 + H)], fill='white'); d.text((X + 2, 16 + H), f'{(ss or 0) + k * st:g}', fill='white')
    for fq in (250, 1000, 4000): y = 14 + H * (1 - np.log(fq / 60) / np.log(200)); d.line([(0, y), (5, y)], fill='lime'); 
    d.text((4, 1), f"{a}  {T:.1f}s  {lufs(x, 24000):.0f} LUFS  {NAMES.get(p[0], '')}"[:120], fill='yellow'); return im
NAMES = {}
if os.path.exists('data/raw/audio/pages.json'): NAMES = {k: v['title'] for k, v in json.load(open('data/raw/audio/pages.json')).items()}
ps = [panel(a) for a in sys.argv[2:]]; R = -(-len(ps) // COLS); S = Image.new('RGB', (COLS * (W + 6), R * (H + 40)))
for i, p in enumerate(ps): S.paste(p, ((i % COLS) * (W + 6), (i // COLS) * (H + 40)))
S.save(sys.argv[1]); print(sys.argv[1], S.size)
