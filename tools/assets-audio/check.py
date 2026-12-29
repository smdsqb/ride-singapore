"""Measures the encoded files as the game gets them: loop join, loudness against the class table, peaks, silence, repetition.
  data/.venv/bin/python tools/assets-audio/check.py [sheet.png] [name-prefix ...]     exit code 1 if anything is out of bounds
The sheet shows, per sound, the spectrogram; for loops two rounds, so the join lies in the middle (red line)."""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw
from scipy import signal
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import load, lufs, momentary, db, rms, seam
from cuts import CLASS
def rank(y, sr):
    """Compares 60 ms before and after a point: change of level and of 14 bands from 60 Hz up. Returns the share of 400 other places in the same loop
    that change at least as much as the join does (0.5 = quite ordinary; under 0.01 = the join stands out), and the level step at the join in dB."""
    m = y if y.ndim == 1 else y.mean(1); n = int(.06 * sr); L = len(m); w = np.hanning(n); f = np.fft.rfftfreq(n, 1 / sr); e = np.geomspace(60, sr * .45, 15); B = [(f >= a) & (f < b) if ((f >= a) & (f < b)).any() else np.abs(f - (a * b) ** .5) == np.abs(f - (a * b) ** .5).min() for a, b in zip(e, e[1:])]
    def change(i): a, b = m[np.arange(i - n, i) % L] * w, m[np.arange(i, i + n) % L] * w; A, Z = (np.abs(np.fft.rfft(q)) ** 2 for q in (a, b)); return np.sqrt(np.mean([(10 * np.log10((Z[k].sum() + 1e-9) / (A[k].sum() + 1e-9))) ** 2 for k in B]))
    here = change(0); rng = np.random.default_rng(3); o = np.array([change(int(i)) for i in rng.integers(0, L, 400)]); return float(np.mean(o >= here)), db(rms(m[:n])) - db(rms(m[-n:]))
def patches(y, sr):
    """How much the sound comes and goes in slow patches (150 ms) in any band that matters, sd in dB. A short loop above about 3 dB is recognised when it comes round."""
    m = np.tile(y if y.ndim == 1 else y.mean(1), 2); f, t, Z = signal.stft(m, sr, nperseg=1024, noverlap=768); P = np.abs(Z) ** 2; e = np.geomspace(100, sr * .45, 15); w = np.hanning(max(3, int(.3 * sr / 256) | 1)); w /= w.sum(); all_ = P.sum(0).mean(); r = 0
    for lo, hi in zip(e, e[1:]):
        k = (f >= lo) & (f < hi)
        if k.any() and P[k].sum(0).mean() > all_ * 10 ** -1.8: r = max(r, float(np.std(10 * np.log10(np.convolve(P[k].sum(0), w, 'valid') + 1e-14))))
    return r
D = 'public/assets/audio'; T = json.load(open(f'{D}/audio.json'))['sounds']; sheet = next((a for a in sys.argv[1:] if a.endswith('.png')), None); pre = [a for a in sys.argv[1:] if not a.endswith('.png')]; bad = []; joins = []; pat = []; by = {}; tiles = []; mem = 0
for n, s in T.items():
    if pre and not any(n.startswith(p) for p in pre): continue
    sr = s['sr']; x = load(f"{D}/{s['f']}", sr, s['ch']); m = x if x.ndim == 1 else x.mean(1); mem += x.size * 4; target = CLASS[s['c']][0]; msg = []
    if 'l' in s:
        a, b = (int(round(t * sr)) for t in s['l']); y = x[a:b]; q = seam(y, sr); L = lufs(y, sr) + s['g']; q['rank'], q['step'] = rank(y, sr); joins.append((q['rank'], n, q['click'], q['step'])); pat.append((patches(y, sr), n, len(y) / sr))
        if pat[-1][0] > 3 and len(y) / sr < 9 and s['c'] in ('engine', 'tyre', 'metro', 'machine'): msg.append(f'patchy ({pat[-1][0]:.1f} dB): the loop will be recognised')
        if q['rank'] < .01: msg.append(f"join stands out (rank {q['rank']:.3f})")
        # the join: click = largest 2nd difference near it against the 99.5th percentile; flux = spectral change across it against the median elsewhere
        if q['click'] > 2.5: msg.append(f"click {q['click']}")
        if q['flux'] > 1.6: msg.append(f"flux {q['flux']}")
        if len(y) > 4 * sr:      # does the loop repeat itself inside? strongest autocorrelation of the 50 ms level curve
            e = np.array([rms(m[i:i + sr // 20]) for i in range(a, b - sr // 20, sr // 20)]); e = np.log(e + 1e-6); e -= e.mean(); q['sd'] = round(float(e.std() * 8.686), 1)
    else: y = x; q = {}; L = momentary(y, sr) + s['g']
    pk = db(np.abs(x).max()); 
    if pk > -0.3: msg.append(f'peak {pk:.1f}')
    if abs(L - target) > 1.5: msg.append(f'loudness {L:.1f} for {target}')
    if len(m) and db(rms(m)) < -60: msg.append('silent')
    if 'l' not in s and abs(m[0]) > 0.02 + 0.1 * np.abs(m).max(): msg.append('hard start')
    by.setdefault(s['c'], []).append((L, pk, s['kb'], x.size * 4, q)); 
    if msg: bad.append((n, msg))
    if sheet:
        z = m if 'l' not in s else np.concatenate([m[a:b], m[a:b]]) if b - a < 6 * sr else np.concatenate([m[b - 2 * sr:b], m[a:a + 2 * sr]]); nf = 1024; z = np.pad(z, (nf, nf)); S = 20 * np.log10(np.abs(signal.stft(z, sr, nperseg=nf, noverlap=nf - max(64, len(z) // 330))[2]) + 1e-6); f = np.fft.rfftfreq(nf, 1 / sr)
        W, H = 330, 110; rows = np.geomspace(50, sr * .48, H)[::-1]; S = S[np.clip(np.searchsorted(f, rows), 0, len(f) - 1)]; S = S[:, np.linspace(0, S.shape[1] - 1, W).astype(int)]; S = np.clip((S - S.max() + 70) / 70, 0, 1); im = Image.fromarray(np.stack([np.clip(S * 1.6, 0, 1), np.clip(S * 1.8 - .8, 0, 1), np.clip(np.sin(S * 3.14) * .8, 0, 1)], -1).__mul__(255).astype(np.uint8)); t = Image.new('RGB', (W + 6, H + 16)); t.paste(im, (0, 14)); d = ImageDraw.Draw(t); d.text((2, 1), f"{n}  {len(z)/sr:.1f}s", fill=(255, 255, 90)); 
        if 'l' in s: d.line([(W // 2, 14), (W // 2, 24)], fill=(255, 40, 40)); d.line([(W // 2, H + 4), (W // 2, H + 14)], fill=(255, 40, 40))
        tiles.append(t)
print(f"{'class':9} n   loudness min..max (target)   peak   KB   decoded MB   join click/flux worst")
for c, r in by.items(): q = [x[4] for x in r if x[4]]; print(f"{c:9} {len(r):<3} {min(x[0] for x in r):6.1f}..{max(x[0] for x in r):6.1f} ({CLASS[c][0]})   {max(x[1] for x in r):5.1f}  {sum(x[2] for x in r):6.0f}  {sum(x[3] for x in r)/1048576:5.1f}   {max((x['click'] for x in q), default='-')}/{max((x['flux'] for x in q), default='-')}")
print('joins, most noticeable first (share of other places changing as much | click | level step dB):', '  '.join(f'{n} {r:.2f}|{c}|{d:+.1f}' for r, n, c, d in sorted(joins)))
print('slow patches in the loop, sd dB:', '  '.join(f'{n} {r:.1f}' for r, n, _ in sorted(pat, reverse=True)))
print('all decoded at once', round(mem / 1048576, 1), 'MB;  files', round(sum(s['kb'] for s in T.values()) / 1024, 2), 'MB'); print('OUT OF BOUNDS' if bad else 'all within bounds', *bad, sep='\n  ')
if sheet:
    k = 5; W, H = tiles[0].size; o = Image.new('RGB', (W * k, H * ((len(tiles) + k - 1) // k)))
    for i, t in enumerate(tiles): o.paste(t, (i % k * W, i // k * H))
    o.save(sheet); print(sheet, o.size)
sys.exit(1 if bad else 0)
