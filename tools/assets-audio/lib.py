"""Shared audio helpers: decode through ffmpeg, spectra, loudness (BS.1770), loops. Used by look.py, build.py and check.py."""
import subprocess, json, numpy as np
from scipy import signal
SRC = 'data/raw/audio/src'

def load(path, sr=48000, ch=1, ss=None, t=None):
    c = ['ffmpeg', '-v', 'error', '-nostdin']
    if ss is not None: c += ['-ss', str(ss)]
    if t is not None: c += ['-t', str(t)]
    c += ['-i', path, '-f', 'f32le', '-ac', str(ch), '-ar', str(sr), '-']
    a = np.frombuffer(subprocess.run(c, capture_output=True).stdout, np.float32).astype(np.float64)
    return a.reshape(-1, ch) if ch > 1 else a

def save(path, x, sr):
    x = np.asarray(x, np.float32); ch = 1 if x.ndim == 1 else x.shape[1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', str(ch), '-ar', str(sr), '-i', '-', '-c:a', 'pcm_f32le', path], input=x.tobytes(), check=True)

def rms(x): return float(np.sqrt(np.mean(np.square(x)) + 1e-20))
def db(v): return 20 * np.log10(max(v, 1e-9))

def kweight(x, sr):
    """K-weighting of BS.1770, coefficients worked out for any sample rate."""
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = np.tan(np.pi * f0 / sr); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416
    a0 = 1 + K / Q + K * K
    b = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]; a = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    x = signal.lfilter(b, a, x, axis=0)
    f0, Q = 38.13547087602444, 0.5003270373238773; K = np.tan(np.pi * f0 / sr); a0 = 1 + K / Q + K * K
    return signal.lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x, axis=0)

def lufs(x, sr):
    """Integrated loudness with gating; short sounds (under 0.4 s) are measured ungated over their length."""
    x = np.atleast_2d(np.asarray(x).T).T; k = kweight(x, sr); n = int(0.4 * sr)
    if len(k) < n: return -0.691 + 10 * np.log10(np.sum(np.mean(k ** 2, axis=0)) + 1e-12)
    h = n // 4; p = np.array([np.sum(np.mean(k[i:i + n] ** 2, axis=0)) for i in range(0, len(k) - n + 1, h)]) + 1e-12
    g = p[-0.691 + 10 * np.log10(p) > -70]
    if not len(g): return -90.0
    r = -0.691 + 10 * np.log10(g.mean()) - 10; g = g[-0.691 + 10 * np.log10(g) > r]
    return float(-0.691 + 10 * np.log10(g.mean()))

def momentary(x, sr, win=0.1):
    """Loudest short stretch, K-weighted, in LUFS: the measure for one-shots."""
    x = np.atleast_2d(np.asarray(x).T).T; k = kweight(x, sr); n = max(1, min(len(k), int(win * sr))); c = np.cumsum(np.sum(k ** 2, axis=1)); c = np.concatenate([[0], c])
    return float(-0.691 + 10 * np.log10((c[n:] - c[:-n]).max() / n + 1e-12))

def loop(x, sr, fade):
    """Seamless loop: the tail is crossfaded (equal power) into the head. Result is `fade` seconds shorter."""
    n = int(fade * sr); L = len(x) - n; t = np.linspace(0, np.pi / 2, n, endpoint=False); t = t[:, None] if x.ndim > 1 else t
    y = x[:L].copy(); y[:n] = x[:n] * np.sin(t) + x[L:L + n] * np.cos(t); return y

def seam(y, sr, loops=None):
    """How the loop point compares with the rest of the sound: jump in the sample value, and the short-time spectrum
    across the join against ordinary neighbours. 1.0 = like any other place; the numbers are percentiles-free ratios."""
    m = y if y.ndim == 1 else y.mean(1); w = np.concatenate([m[-4096:], m[:4096]]); d = np.abs(np.diff(m)); jump = abs(m[0] - m[-1])
    p99 = np.percentile(d, 99) + 1e-9
    def spec(a): return np.log(np.abs(np.fft.rfft(a * np.hanning(len(a)))) + 1e-5)
    def flux(a): h = 1024; return float(np.mean(np.abs(spec(a[len(a) // 2 - 2 * h:len(a) // 2]) - spec(a[len(a) // 2:len(a) // 2 + 2 * h]))))
    here = flux(w); rng = np.random.default_rng(1); other = [flux(m[i:i + 8192]) for i in rng.integers(0, max(1, len(m) - 8192), 60)] if len(m) > 9000 else [here]
    # high band click test: energy of the 2nd difference in 2 ms at the join against the 99th percentile elsewhere
    hp = np.abs(np.diff(np.concatenate([m[-2048:], m[:2048]]), 2)); k = 96; click = hp[2048 - k // 2:2048 + k // 2].max() / (np.percentile(np.abs(np.diff(m, 2)), 99.5) + 1e-9)
    return dict(jump=round(float(jump / p99), 2), click=round(float(click), 2), flux=round(here / (np.median(other) + 1e-9), 2), level=round(db(rms(m[:sr // 5])) - db(rms(m[-sr // 5:])), 1))

def pitch(x, sr, lo, hi):
    """Firing frequency by autocorrelation of the envelope; returns (Hz, strength 0..1)."""
    b = signal.butter(4, [60, min(4000, sr * 0.45)], 'band', fs=sr, output='sos'); e = np.abs(signal.sosfilt(b, x)); q = max(1, sr // 4000); e = signal.decimate(e, q, ftype='fir') if q > 1 else e; r = sr / q; e -= e.mean()
    f = np.fft.rfft(e, 2 * len(e)); ac = np.fft.irfft(np.abs(f) ** 2)[:len(e)]; ac /= ac[0] + 1e-12; a, z = int(r / hi), min(len(ac) - 2, int(r / lo)); i = a + int(np.argmax(ac[a:z])); 
    y0, y1, y2 = ac[i - 1], ac[i], ac[i + 1]; dlt = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12)
    return r / (i + dlt), float(ac[i])
