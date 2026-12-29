"""Cuts, cleans, loops, levels and encodes every sound of the game, and writes the manifest and the credits.
  node tools/heavy.mjs cpu -- data/.venv/bin/python tools/assets-audio/build.py [name-prefix ...]
Out: public/assets/audio/<name>.webm (Opus), public/assets/audio/audio.json, credits/audio.json. Work files (float WAV): data/raw/audio/cut/."""
import os, sys, json, re, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy import signal
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import SRC, load, save, lufs, momentary, rms, db, seam
from cuts import CLASS, CUTS
OUT, CUT, WORK = 'public/assets/audio', 'data/raw/audio/cut', 48000
MARGIN = 0.1                                  # copy of the loop kept before and after it, so codec delay never touches the join
for d in (CUT, OUT, 'credits'): os.makedirs(d, exist_ok=True)

def src(i, ss, t, ch=1): return load(f'{SRC}/{i}.mp3', WORK, ch, ss, t)
def highpass(x, f): return signal.sosfiltfilt(signal.butter(2, f, 'high', fs=WORK, output='sos'), x, axis=0) if f else x
def tilt(x, d):
    """Broad tilt around 1 kHz, d dB at both ends (negative: darker)."""
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / WORK); g = 10 ** (np.clip(np.log2(np.maximum(f, 20) / 1000) / 3, -1, 1) * d / 20); return np.fft.irfft(X * (g[:, None] if x.ndim > 1 else g), len(x), axis=0)
def gate(x, depth, noise):
    """Light spectral gate: bins near the noise profile go down by at most `depth` dB, smoothed in time and frequency."""
    if x.ndim > 1: return np.stack([gate(x[:, c], depth, noise) for c in range(x.shape[1])], 1)
    n, h = 2048, 512; X = signal.stft(x, WORK, nperseg=n, noverlap=n - h)[2]; P = np.abs(X)
    if noise is not None and len(noise) > n: N = np.mean(np.abs(signal.stft(noise, WORK, nperseg=n, noverlap=n - h)[2]), 1)
    else: N = np.percentile(P, 25, axis=1)
    snr = 20 * np.log10(P / (N[:, None] + 1e-9) + 1e-9); g = np.clip((snr - 4) / 8, 0, 1) * depth - depth
    g = signal.convolve2d(g, np.ones((3, 3)) / 9, mode='same', boundary='symm'); y = signal.istft(X * 10 ** (g / 20), WORK, nperseg=n, noverlap=n - h)[1]; return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
def fades(x, a, b):
    n, m = max(1, int(a * WORK)), max(1, int(b * WORK)); x = x.copy(); r, f = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n)), 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, m))
    x[:n] *= r[:, None] if x.ndim > 1 else r; x[-m:] *= f[:, None] if x.ndim > 1 else f; return x

def lowpass(x, f, ring):
    s = signal.butter(8, min(f, 20000), 'low', fs=WORK, output='sos'); k = 4800
    if ring: x = np.concatenate([x[-k:], x, x[:k]])
    y = signal.sosfiltfilt(s, x, axis=0); return y[k:-k] if ring else y
SNAP = ('step', 'hit', 'bell', 'ui', 'temple')
def onset(x):
    """Starts a blow 6 ms before its attack, so that sound and picture agree."""
    e = signal.sosfiltfilt(signal.butter(1, 150, 'low', fs=WORK, output='sos'), np.abs(x)); i = int(np.argmax(e > 0.22 * e.max())); return x[max(0, i - int(.006 * WORK)):]

def make_loop(x, fade):
    """Loop by crossfade. The end point is slid within 60 ms to where the tail best matches the head, and the fade gains are
    corrected for how alike the two are, so neither pitch nor level steps at the join."""
    m = x if x.ndim == 1 else x.mean(1); n = int(fade * WORK); s = int(0.06 * WORK); L0 = len(m) - n - s; head = m[:n]; tail = m[L0:L0 + n + s]
    c = signal.fftconvolve(tail, head[::-1], 'valid'); e = np.cumsum(np.concatenate([[0], tail ** 2])); e = np.sqrt((e[n:] - e[:-n]) * np.sum(head ** 2)) + 1e-12; k = int(np.argmax(c / e)); rho = float(max(0, (c / e)[k])); L = L0 + k
    t = np.linspace(0, np.pi / 2, n, endpoint=False); a, b = np.sin(t), np.cos(t); q = 1 / np.sqrt(a * a + b * b + 2 * rho * a * b); a, b = a * q, b * q
    if x.ndim > 1: a, b = a[:, None], b[:, None]
    y = x[:L].copy(); y[:n] = x[:n] * a + x[L:L + n] * b; return y, round(rho, 2)

def steady(x, hold, k):
    """Evens out what comes and goes slowly in each band of a ring (bright and dull patches of a few pulses), so that a short loop does not give itself
    away by the same pattern coming round. What is faster than `hold` seconds, the beat of the engine itself, stays. k: 1 = quite even, 0 = as it was."""
    L = len(x); n = 2048; h = 512; f, _, Z = signal.stft(np.tile(x, 3), WORK, nperseg=n, noverlap=n - h); T = Z.shape[1]; e = np.geomspace(90, 16000, 21); c = np.sqrt(e[1:] * e[:-1]); G = []
    w = np.hanning(max(3, int(round(2 * hold * WORK / h)) | 1)); w /= w.sum()
    for lo, hi in zip(e, e[1:]):
        b = (f >= lo) & (f < hi); P = (np.abs(Z[b if b.any() else [int(np.argmin(np.abs(f - (lo * hi) ** .5)))]]) ** 2).mean(0) + 1e-14; P = np.convolve(np.pad(P, len(w) // 2, mode='reflect'), w, 'valid'); G.append(np.clip((P.mean() / P) ** (k / 2), .3, 3.2))
    g = np.log(np.array(G)); at = np.interp(np.log(np.maximum(f, 40)), np.log(c), np.arange(len(c))); i = np.minimum(at.astype(int), len(c) - 2); r = (at - i)[:, None]; _, y = signal.istft(Z * np.exp(g[i] * (1 - r) + g[i + 1] * r), WORK, nperseg=n, noverlap=n - h); return y[L:2 * L]

def engine(segs, f, target, rng, secs=3.2):
    """Engine at a steady speed from real firing pulses: finds each pulse in the recording, cuts it out with a two-period window,
    and lays pulses on a ring at the wanted rate. The exhaust note stays, only the beat changes; a ring has no join."""
    grains, T = [], WORK / f; w = int(T / 2)
    for x in segs:
        env = signal.sosfiltfilt(signal.butter(2, [40, 900], 'band', fs=WORK, output='sos'), x); env = signal.sosfiltfilt(signal.butter(2, f * 1.6, 'low', fs=WORK, output='sos'), np.abs(env)); env /= env.max() + 1e-9
        marks = [int(np.argmax(env[int(T):int(2.2 * T)])) + int(T)]; ref = x[marks[0] - w:marks[0] + w].copy()
        while marks[-1] + 2.3 * T < len(x):
            p = marks[-1]; lo, hi = int(p + 0.82 * T), int(p + 1.2 * T); c = signal.correlate(x[lo - w:hi + w], ref, 'valid')[:hi - lo]; c = c / (np.abs(c).max() + 1e-9); i = np.arange(len(c)); q = lo + int(np.argmax(c + 0.25 * env[lo:lo + len(c)] - 0.5 * ((i + lo - p) / T - 1) ** 2)); marks.append(q)
            if len(marks) % 4 == 0: ref = 0.6 * ref + 0.4 * x[q - w:q + w]
        grains += [(x, p) for p in marks if p > 1.1 * T and p + 1.1 * T < len(x)]
    if len(grains) < 6: raise ValueError(f'only {len(grains)} pulses')
    lev = np.array([rms(x[p - w:p + w]) for x, p in grains]); keep = [g for g, l in zip(grains, lev) if 0.6 < l / np.median(lev) < 1.6]
    Tt = WORK / target; N = int(round(secs * target)); L = int(round(N * Tt)); out = np.zeros(L); half = int(T * np.clip(Tt / T * 1.02, 0.62, 1)); win = np.hanning(2 * half + 1); at = np.arange(N) * L / N + rng.normal(0, 0.011 * Tt, N); last = -1; idx = np.arange(2 * half + 1) - half
    for k in range(N):      # neighbouring pulses mostly follow one another, as in the recording; now and then the order jumps
        last = last + 1 if 0 <= last < len(keep) - 1 and rng.random() < 0.8 else int(rng.integers(len(keep))); x, p = keep[last]
        out[(int(at[k]) + idx) % L] += x[p + idx] * win * (1 + 0.05 * rng.normal())
    return out, len(keep)

def made(kind, cut, o, rng):
    if kind == 'wind':      # Air past the ears: noise whose level wanders slowly. Built on a ring, so it has no join.
        L = int(9 * WORK); f = np.fft.rfftfreq(L, 1 / WORK); a = np.fft.irfft(np.exp(2j * np.pi * rng.random(len(f))) / (np.maximum(f, 40) ** 0.75) * (f > 45) / np.sqrt(1 + (f / 2600) ** 2), L); t = np.arange(L) / L * 2 * np.pi
        gust = sum(rng.random() / k * np.cos(k * t + 6.28 * rng.random()) for k in range(2, 26)); return a / a.std() * np.exp(0.33 * gust / gust.std())
    if kind == 'koel':      # A koel says its "ko-el" again and again, higher and louder each time: the calls of one bird put in that order.
        x = src(cut[0][0], 0, 7.8); y = np.zeros(int(8.6 * WORK))
        for k, (s, d) in enumerate([(2.02, .95), (0.0, .75), (4.98, .8)] * 2):
            r = 0.94 + 0.022 * k; c = fades(x[int(s * WORK):int((s + d) * WORK)], .02, .12); c = signal.resample(c, int(len(c) / r)); p = int((0.05 + k * 1.32) * WORK); y[p:p + len(c)] += c * (0.35 + 0.13 * k)
        return y
    if kind == 'chime':     # Door chime of the Delhi Metro, notes and timing measured in Freesound 620293: 992 Hz dying away, then 800 Hz, every 1.45 s. guess: that Hyderabad's sounds alike.
        t = np.arange(int(4.5 * WORK)) / WORK; y = np.zeros(len(t))
        for k in range(3):
            for f, at, g in ((992, .0, 1), (800, .7, .8)): u = t - .02 - k * 1.45 - at; y += g * (u > 0) * np.minimum(np.maximum(u, 0) / .012, 1) * np.exp(-np.maximum(u, 0) * 2.6) * (np.sin(6.2832 * f * u) + .22 * np.sin(6.2832 * 2 * f * u) + .1 * np.sin(6.2832 * 3.01 * f * u)) * (1 - np.clip((u - .66) / .05, 0, 1) if f == 992 else 1)
        return y
    if kind == 'motor':     # Traction motors and gears of a metro train under load: a few tones that belong together, each a little unsteady, over soft gear noise. The player raises pitch with speed. On a ring.
        L = int(6 * WORK); f = np.fft.rfftfreq(L, 1 / WORK); y = np.zeros(L); noise = lambda c, w: np.fft.irfft(np.exp(2j * np.pi * rng.random(len(f))) * np.exp(-.5 * ((f - c) / w) ** 2), L)
        for c, w, g in ((310, 2, .8), (465, 2.5, .6), (620, 3, 1), (930, 4, .55), (1240, 5, .4), (1860, 8, .16), (700, 260, .5)): a = noise(c, w); y += g * a / a.std()
        return y
    if kind == 'crane':     # Hoist of a tower crane: it runs up, holds, runs down, and the brake falls in. Tones measured in Freesound 417633 (a tower crane on a site in 's-Hertogenbosch): 566, 850 and 1246 Hz with a steady 3807 Hz of its drive; gear noise and brake are made here.
        T = 11.5; t = np.arange(int(T * WORK)) / WORK; up = np.clip(t / 1.3, 0, 1); down = np.clip((9.6 - t) / 1.1, 0, 1); v = np.minimum(up * up * (3 - 2 * up), down * down * (3 - 2 * down)); on = np.clip(v / .25, 0, 1); ph = 2 * np.pi * np.cumsum(v * (1 + .004 * np.sin(2.1 * t))) / WORK; y = np.zeros(len(t))
        for f, g in ((283, .3), (566, 1), (850, .6), (1246, .3), (1698, .12)): y += g * np.sin(f * ph + 6.28 * rng.random()) * (1 + .12 * np.sin((5 + f / 300) * t))
        y += .07 * np.sin(2 * np.pi * 3807 * t); n = signal.sosfilt(signal.butter(2, [260, 1500], 'band', fs=WORK, output='sos'), rng.normal(size=len(t))); y = (y + .9 * n / n.std() * .5) * on * (.35 + .65 * v)
        k = int(9.62 * WORK); b = np.arange(len(t) - k) / WORK; c = signal.sosfilt(signal.butter(2, [120, 1400], 'band', fs=WORK, output='sos'), rng.normal(size=len(b)) * np.exp(-b * 26)); y[k:] += 1.3 * c / np.abs(c).max() * (1 + .0 * b); return y
    if kind == 'blast':     # A fuel tank going up: a crack, a body of noise that darkens as it dies, a falling thump underneath, then bits of sheet metal coming down (Freesound 17908, the same blow the game uses for metal).
        t = np.arange(int(4.2 * WORK)) / WORK; y = 1.5 * rng.normal(size=len(t)) * np.exp(-t * 70)
        for f, d, g in ((5200, 13, 1.0), (1500, 6, 1.5), (420, 2.7, 2.6), (120, 1.35, 5.5)): n = signal.sosfilt(signal.butter(2, f, 'low', fs=WORK, output='sos'), rng.normal(size=len(t))); y += g * n / n.std() * np.exp(-t * d) * np.minimum(t / (.002 + 6 / f / 6), 1) * .5
        ph = 2 * np.pi * np.cumsum(74 * np.exp(-t * 5) + 31) / WORK; y += 2.6 * np.sin(ph) * np.exp(-t * 2.4); y = np.tanh(y * .8); x = src(*cut[0])
        for k in range(o['bits']): r = .7 + .7 * rng.random(); c = signal.resample(x, int(len(x) / r)); p = int((.55 + 2.2 * rng.random() ** 1.3) * WORK); c = c[:len(y) - p]; y[p:p + len(c)] += c / (np.abs(x).max() + 1e-9) * (.08 + .13 * rng.random())
        return y
    if kind == 'fire':      # A car on fire: a soft roar that breathes, and cracks at random. On a ring: no join.
        L = int(8 * WORK); f = np.fft.rfftfreq(L, 1 / WORK); th = np.arange(L) / L * 2 * np.pi; w = sum(rng.random() / k ** .5 * np.cos(k * th + 6.28 * rng.random()) for k in range(3, 60)); a = np.fft.irfft(np.exp(2j * np.pi * rng.random(len(f))) * (f > 50) / np.maximum(f, 160) ** .9 / np.sqrt(1 + (f / 1100) ** 2), L); y = a / a.std() * np.exp(.38 * w / w.std())
        for _ in range(110): d = int((.004 + .02 * rng.random()) * WORK); c = rng.normal(size=d) * np.exp(-np.arange(d) / d * 6); c = np.diff(c, prepend=0) if rng.random() < .6 else c; p = int(rng.integers(L)); y[(p + np.arange(d)) % L] += c * (1.2 + 4 * rng.random() ** 3)
        return y
    if kind == 'joint':     # Two axles over a bridge joint, heard through the deck: the same tyre thump twice, dull.
        x = src(*cut[0]); x = onset(x); g = int(o['gap'] * WORK); y = np.zeros(len(x) + g); y[:len(x)] += x; y[g:] += .8 * x; return signal.sosfilt(signal.butter(2, o['low'], 'low', fs=WORK, output='sos'), y)
    if kind == 'stay':      # Wind in bridge stays and railings: noise in narrow, slowly wandering bands (a round bar sings at 0.2 x wind / thickness), over soft air noise. On a ring: no join.
        L = int(11 * WORK); f = np.fft.rfftfreq(L, 1 / WORK); t = np.arange(L) / L * 2 * np.pi; y = np.zeros(L)
        ring = lambda lo, hi: sum(rng.random() / k * np.cos(k * t + 6.28 * rng.random()) for k in range(lo, hi))
        for fc, bw, g in ((58, 5, .9), (93, 7, 1), (141, 9, .8), (217, 14, .5), (338, 20, .28), (520, 34, .14)):
            a = np.fft.irfft(np.exp(2j * np.pi * rng.random(len(f))) * np.exp(-.5 * ((f - fc) / bw) ** 2), L); w = ring(1, 14); y += g * a / a.std() * np.exp(.8 * w / w.std())
        a = np.fft.irfft(np.exp(2j * np.pi * rng.random(len(f))) * (f > 60) / np.maximum(f, 200) ** .8 / np.sqrt(1 + (f / 1500) ** 2), L); w = ring(1, 9); return y + 1.1 * a / a.std() * np.exp(.4 * w / w.std())
    if kind == 'train':     # Two calls of an Indian locomotive horn as they arrive from some kilometres off: high notes gone, and a long smear from the ground between.
        x = src(*cut[0]); n = int(.12 * WORK); a = fades(x[:int(1.2 * WORK)], .12, .2); b = fades(x, .12, .35); y = np.concatenate([a, np.zeros(int(.7 * WORK)), b, np.zeros(int(2.8 * WORK))]); y = signal.sosfiltfilt(signal.butter(2, [190, 950], 'band', fs=WORK, output='sos'), y)
        d = np.arange(int(2.6 * WORK)) / WORK; h = rng.normal(size=len(d)) * np.exp(-d * 2.4) * np.minimum(d / .05, 1); w = signal.fftconvolve(y, h)[:len(y)]; return .45 * y / rms(y) + w / rms(w)
    if kind == 'bars':      # A struck wooden bar: the note, its partial near four times as high that dies fast, and a soft knock.
        g, y = o['gap'], np.zeros(int((o['gap'] * len(o['notes']) + .7) * WORK)); t = np.arange(int(.6 * WORK)) / WORK
        for k, m in enumerate(o['notes']):
            f = 440 * 2 ** ((m - 69) / 12); n = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + .35 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 34) + .12 * rng.normal(size=len(t)) * np.exp(-t * 400); p = int(k * g * WORK); y[p:p + len(t)] += n * (1 - np.exp(-t * 1500)) * (.8 + .2 * k / len(o['notes']))
        return y
    if kind == 'tune':      # Reversing cars in India play a tune on a small beeper. Melody: Beethoven, WoO 59 (public domain); tone made here.
        y = []
        for m, s in zip([76, 75, 76, 75, 76, 71, 74, 72, 69], [.17] * 8 + [.5]): t = np.arange(int(s * WORK)) / WORK; f = 440 * 2 ** ((m + 5 - 69) / 12); y.append(fades(np.tanh(3 * np.sin(2 * np.pi * f * t)) * .7 + .15 * np.sin(6 * np.pi * f * t), .004, .02))
        y = signal.sosfilt(signal.butter(2, [900, 7000], 'band', fs=WORK, output='sos'), np.concatenate(y)); return np.concatenate([y, np.zeros(int(.35 * WORK)), y])

def layers(o): a = o.get('add') or []; return a if isinstance(a, list) else [a]
def one(name):
    kind, cut, o = CUTS[name]; cls = o.get('cls') or kind; target, sr, kbps = CLASS[cls]; rng = np.random.default_rng(sum(map(ord, name))); info = dict(c=cls); ch = 2 if kind == 'bed' else 1; q = {}
    def prep(i, s, t):
        x = highpass(src(i, s, t, ch), o.get('hp', 60)); nz = o.get('noise')
        if o.get('gate'): x = gate(x, o['gate'], highpass(src(*nz), o.get('hp', 60)) if nz else None)
        return x
    is_loop = kind in ('bed', 'loop', 'engine') or o.get('loop')
    if kind == 'made': x = made(o['make'], cut, o, rng); x = highpass(x, o.get('hp')) if not is_loop else x
    elif kind == 'engine': x, q['pulses'] = engine([prep(*c) for c in cut], o['f'], o['rpm'] / o['div'], rng)
    else:
        x = np.concatenate([prep(*c) for c in cut])
        if o.get('add'):
            r0 = rms(x)
            for i, s, t, g in layers(o):
                a = prep(i, s, t); a = a * 10 ** (g / 20) * r0 / rms(a)
                if len(a) < len(x) and kind == 'bed': a, _ = make_loop(a, 1.5); a = np.concatenate([a] * (len(x) // len(a) + 1))
                a = a[:len(x)]; x[:len(a)] += a
    if o.get('tilt'): x = tilt(x, o['tilt'])
    if is_loop:
        if kind in ('bed', 'loop'): x, q['match'] = make_loop(x, 2.5 if kind == 'bed' else min(0.6, len(x) / WORK / 4))
        if ch == 1 and cls in ('engine', 'tyre', 'metro', 'machine', 'crowd') and not o.get('clicks'): x = steady(x, max(.13, 3.5 * o.get('div', 1) / o['rpm'] if kind == 'engine' else .13) if cls != 'crowd' else .5, .9 if cls != 'crowd' else .6)
        if o.get('clicks'): e = signal.decimate(np.abs(highpass(x, 2500)), 8); f = np.abs(np.fft.rfft((e - e.mean()) * np.hanning(len(e)))); fr = np.fft.rfftfreq(len(e), 8 / WORK); k = (fr > 8) & (fr < 220); info['rpm'] = round(float(fr[k][np.argmax(f[k])]), 1)
    else:
        if (cls in SNAP or o.get('snap')) and 'fade' not in o and kind != 'made': x = onset(x)
        x = fades(x, *o.get('fade', (.002 if cls in SNAP else .004, min(.12, len(x) / WORK / 4))))
    if sr < WORK: x = lowpass(x, sr * 0.47, is_loop)       # no bits for what the game will not decode, and the level is measured on what is heard
    # Level. A sound whose peaks would clip is limited softly by a few dB, and beyond that stored lower while the player adds the difference (g).
    now = lufs(x, WORK) if is_loop else momentary(x, WORK); x = x * 10 ** ((target - now) / 20); ceil = -3.0; g = max(0.0, db(np.abs(x).max()) - ceil); lim = 4.0 if cls in ('horn', 'hit', 'engine', 'site', 'bell', 'dog') else 2.0
    if g > 0:
        k = min(g, lim); a = np.abs(x); th = a.max() * 10 ** (-k / 20); knee = 0.7 * th; x = np.where(a > knee, np.sign(x) * (knee + (th - knee) * np.tanh((a - knee) / (th - knee))), x); g = max(0.0, db(np.abs(x).max()) - ceil); x = x * 10 ** (-g / 20)
    info.update(g=round(g, 1), sr=sr, ch=ch)
    if o.get('rpm'): info['rpm'] = o['rpm']
    n = int(MARGIN * WORK)
    if is_loop: q.update(seam(x, WORK)); L = len(x); x = np.concatenate([x[-n:], x, x[:n]]); info['l'] = [MARGIN, round(MARGIN + L / WORK, 6)]
    info['dur'] = round(len(x) / WORK, 3); wav = f'{CUT}/{name}.wav'; save(wav, x, WORK); f = f'{OUT}/{name}.webm'
    subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', wav, '-map_metadata', '-1', '-ar', '48000', '-c:a', 'libopus', '-b:a', f'{kbps}k', '-vbr', 'on', '-application', 'lowdelay', '-mapping_family', '0', '-fflags', '+bitexact', '-flags:a', '+bitexact', f], check=True)
    # Opus in its default mode puts clicks into near-pure tones (found on the koel); 'lowdelay' keeps to one mode. Compare anyway.
    back = load(f, WORK, ch); diff = abs(momentary(back, WORK, .01) - momentary(x, WORK, .01))
    if diff > 1.5: raise ValueError(f'encoding changes the loudest 10 ms by {diff:.1f} dB')
    info['kb'] = round(os.path.getsize(f) / 1024, 1); return name, dict(f=f'{name}.webm', **info), q

def credits(names):
    p = json.load(open('data/raw/audio/pages.json')); use = {}; rows = []
    for n in names:
        _, cut, o = CUTS[n]
        for i in {c[0] for c in cut} | {a[0] for a in layers(o)}: use.setdefault(str(i), []).append(n)
    for i, ns in sorted(use.items(), key=lambda e: int(e[0])):
        e = p[i]; l = sorted(x for x in e['lic'] if '/zero/' in x or re.search(r'/licenses/by/\d', x)); assert l and len(l) == len(e['lic']), (i, e['lic']); zero = '/zero/' in l[0]
        rows.append(dict(title=e['title'], author=re.search(r'/people/([^/]+)/', e['url'])[1], source=e['url'], licence='CC0 1.0' if zero else ' or '.join(f"CC BY {re.search(r'by/([0-9.]+)', x)[1]}" for x in l), licenceUrl=l[0].replace('http:', 'https:'), changes='cut, filtered, levelled, ' + ('looped, ' if any(CUTS[n][0] in ('bed', 'loop', 'engine') for n in ns) else '') + ('firing pulses re-timed, ' if any(CUTS[n][0] == 'engine' for n in ns) else '') + 'encoded to Opus', usedIn=sorted(ns), where=e.get('geo') or '', read=e.get('read')))
    rows.append(dict(title='wind_ride, wind_stay, fire, metro_motor, metro_chime (notes measured in Freesound 620293), site_crane (tones measured in Freesound 417633), reverse_2, ui tones', author='this project', source='tools/assets-audio/build.py', licence='CC0 1.0', licenceUrl='https://creativecommons.org/publicdomain/zero/1.0/', changes='synthesised', usedIn=[n for n in names if CUTS[n][0] == 'made' and not CUTS[n][1]]))
    rows.append(dict(title='Sound map: places.json, places.bin.gz', author='OpenStreetMap contributors', source='https://www.openstreetmap.org/copyright', licence='ODbL 1.0', licenceUrl='https://opendatacommons.org/licenses/odbl/1-0/', changes='distances and densities on a 32 m grid; list of places', usedIn=['places']))
    json.dump(dict(topic='audio', items=rows), open('credits/audio.json', 'w'), ensure_ascii=False, indent=1); return rows

if __name__ == '__main__':
    want = [n for n in CUTS if not sys.argv[1:] or any(n.startswith(a) for a in sys.argv[1:])]; mf = f'{OUT}/audio.json'; old = json.load(open(mf))['sounds'] if os.path.exists(mf) else {}; rep = {}
    def safe(n):
        try: return one(n)
        except Exception as e: print('FAILED', n, repr(e)); return None
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(safe, want):
            if r: old[r[0]] = r[1]; rep[r[0]] = r[2]
    old = {n: old[n] for n in CUTS if n in old}; json.dump(dict(sounds=old), open(mf, 'w'), separators=(',', ':')); rows = credits(old)
    for n in want:
        if n in old: print(f"{n:16}", ' '.join(f'{k}={v}' for k, v in old[n].items() if k not in ('f', 'c', 'ch')), '|', ' '.join(f'{k}={v}' for k, v in (rep.get(n) or {}).items()))
    print(len(old), 'sounds', round(sum(s['kb'] for s in old.values()) / 1024, 2), 'MB', len(rows), 'credits; missing', [n for n in CUTS if n not in old])
