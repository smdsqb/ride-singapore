"""Firing-rate track of an engine recording: time, Hz, strength, rpm if single four-stroke (Hz*120).  pitch.py id lo hi [win] [step]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
i, lo, hi = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); win = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0; step = float(sys.argv[5]) if len(sys.argv) > 5 else win
x = load(f'{SRC}/{i}.mp3' if not os.path.exists(i) else i, 24000); out = []
for k in range(int((len(x) / 24000 - win) / step) + 1):
    s = x[int(k * step * 24000):][:int(win * 24000)]; h, st = pitch(s, 24000, lo, hi); out.append(f'{k * step:.1f}:{h:.1f}({st:.2f}){db(rms(s)):.0f}')
print(i, ' '.join(out))
