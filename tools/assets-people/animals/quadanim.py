"""Clips for the dog and the cow: body curves + planted feet (IK), written as local quaternions at 30 frames a second.
  python quadanim.py dog|cow [clip ...]"""
import sys; from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
from core import *
TAU = 2 * np.pi; sm = lambda t: (lambda t: t * t * (3 - 2 * t))(np.clip(t, 0, 1)); C = lambda p, k=1, o=0.: np.cos(TAU * (k * p + o)); Sn = lambda p, k=1, o=0.: np.sin(TAU * (k * p + o))
def keys(p, ks, per=1.):
    """smooth periodic curve through (phase, value) keys (values may be vectors)"""
    from scipy.interpolate import PchipInterpolator, CubicSpline
    x = np.array([k[0] for k in ks], float); y = np.array([np.atleast_1d(k[1]) for k in ks], float); X_ = np.r_[x - per, x, x + per]; Y_ = np.r_[y, y, y]; r = PchipInterpolator(X_, Y_)(np.asarray(p) % per); return r[..., 0] if r.shape[-1] == 1 else r
def bump(p, a, b, c, d): p = p % 1; return sm((p - a) / (b - a)) * (1 - sm((p - c) / (d - c)))
class Quad:
    """pose builder: G = global rotation, P = joint position"""
    def __init__(s, id): s.id = id; s.sk = load_skel(id); s.ix = s.sk.ix; s.B = len(s.sk.names); s.r = s.sk.rest; s.L = lambda a, b: np.linalg.norm(s.r[s.ix[b]] - s.r[s.ix[a]])
    def start(s, root, rot): s.G = np.tile(QI, (s.B, 1)); s.P = np.zeros((s.B, 3)); s.done = set(); s.set('hips', rot, root)
    def set(s, b, q, pos=None):
        i = s.ix[b]; p = s.sk.par[i]; s.P[i] = pos if pos is not None else s.P[p] + qrot(s.G[p], s.r[i] - s.r[p]); s.G[i] = norm(q); s.done.add(b)
    def rel(s, b, q): s.set(b, qmul(s.G[s.sk.par[s.ix[b]]], q))
    def at(s, b): i = s.ix[b]; p = s.sk.par[i]; return s.P[p] + qrot(s.G[p], s.r[i] - s.r[p])
    def point(s, b, child, to, twist=None):
        """turn bone b (whose joint is known) so that its child joint lies toward 'to'; keeps the leg's side axis"""
        i = s.ix[b]; o = s.at(b); d0 = s.r[s.ix[child]] - s.r[i]; side = qrot(twist if twist is not None else s.G[s.sk.par[i]], X); s.set(b, qframe(d0, X, to - o, side))
    def leg(s, front, S_, foot, footq, lift_pitch, scap=0., spread=None):
        """foot = position of the last joint (paw / toe / hoof), footq its rotation, lift_pitch = pitch of the bone above it (deg, + = top leans back)"""
        ch = ('scap', 'arm', 'fore', 'wrist', 'paw') if front else (None, 'thigh', 'shin', 'hock', 'toe'); n = [c + S_ if c else None for c in ch]
        if front: s.rel(n[0], aa(X, scap))
        yaw = footq; d0 = s.r[s.ix[n[4]]] - s.r[s.ix[n[3]]]; q3 = qmul(yaw, aa(X, lift_pitch)); mid = foot - qrot(q3, d0)  # joint above the foot
        o = s.at(n[1]); l1, l2 = s.L(n[1], n[2]), s.L(n[2], n[3]); fwd = qrot(s.G[0], -Z); pole = -fwd if front else fwd
        pole = pole if spread is None else norm(pole + spread); k, e, miss = ik2(o, l1, l2, mid, pole); side = qrot(s.G[0], X); i1, i2, i3 = (s.ix[x] for x in n[1:4])
        s.set(n[1], qframe(s.r[i2] - s.r[i1], X, k - o, side)); s.set(n[2], qframe(s.r[i3] - s.r[i2], X, e - k, side)); s.set(n[3], qframe(d0, X, foot - s.at(n[3]), side)); s.set(n[4], footq); s.miss = max(s.miss, miss if s.planted else 0); s.air = max(s.air, miss); s.P[s.ix[n[4]]] = s.P[i3] + qrot(s.G[i3], d0)
    def bake(s, N, f, loop, name, speed=0.):
        s.miss = s.air = 0.; s.planted = True; G = np.zeros((N, s.B, 4)); T = np.zeros((N, 3))
        for i in range(N):
            p = i / N if loop else i / max(N - 1, 1); f(s, p)
            for b in s.sk.names:
                if b not in s.done: s.rel(b, QI)
            G[i] = s.G; T[i] = s.P[0]
        rot = s.sk.local(G); save_clip(s.id, name, rot, T, loop, speed); print(f'{s.id}/{name}: {N} frames, loop {int(loop)}, speed {speed:.3f}, leg over-reach planted {s.miss * 1000:.1f} mm, in the air {s.air * 1000:.1f} mm'); return rot, T
def gait_foot(p, duty, stride, home, h, toe=0.):
    """one foot over a cycle, phase 0 = touch-down. returns offset along z (+ = back), height, pitch of the foot, stance?"""
    p = p % 1; reach = stride * duty  # ground covered while planted
    if p < duty: return -reach / 2 + stride * p, 0., 0., True
    u = (p - duty) / (1 - duty); v = stride * (1 - duty)  # leave and land with the ground's own speed so that nothing jerks
    a, b = reach / 2, -reach / 2; h00, h10, h01, h11 = 2 * u**3 - 3 * u**2 + 1, u**3 - 2 * u**2 + u, -2 * u**3 + 3 * u**2, u**3 - u**2; z = h00 * a + h10 * v * .75 + h01 * b + h11 * v * .75
    return z, h * np.sin(np.pi * u ** .85) ** 1.35, u, False
# ------------------------------------------------------------------------------------------------ dog
def dog_tail(q, base, curl, wag=0., sway=0.):
    """curled over the back: base lifts the root, curl bends each joint further. Rest tail hangs, so + is up"""
    G0 = q.G[0]; a = base
    for i, k in enumerate((0, 1, 2, 3)): a = base if i == 0 else a + curl[i - 1]; q.set(f'tail{i + 1}', qmul(G0, qmul(aa(Y, wag * (.5 + .4 * i)), qmul(aa(Z, sway), aa(X, a)))))
TAILUP = dict(base=-118, curl=(-64, -78, -70))
def dog_spine(q, bend=0., arch=0., neck=0., head=0., yaw=0., tilt=0., n2=None):
    q.rel('spine1', eul(arch, bend * .5)); q.rel('spine2', eul(-arch, bend * .5)); q.rel('neck', eul(neck, yaw * .3)); q.rel('neck2', eul(neck * .5 if n2 is None else n2, yaw * .3)); q.rel('head', eul(head, yaw * .4, tilt))
def ears(q, l=0., r=0., back=0.): q.rel('earL', eul(back, 0, l)); q.rel('earR', eul(back, 0, r))
def dog_gait(kind):
    N, stride, duty, ph, bob, h = dict(walk=(20, .64, .63, dict(HL=0., FL=.25, HR=.5, FR=.75), .008, .055), trot=(13, .90, .44, dict(FL=0., HR=.02, FR=.5, HL=.52), .016, .085))[kind]; speed = stride / (N / 30)
    def f(q, p):
        walk = kind == 'walk'; r = q.r; roll = 2.0 * C(p, 1, .0) if walk else 1.0 * C(p, 1); y = r[0, 1] - (.018 if walk else .026) + bob * C(p, 2, -.18 if walk else -.23 + .5)
        q.start(V(0.006 * Sn(p, 1, .1) * (1 if walk else .3), y, r[0, 2]), eul((.8 if walk else 1.2) * Sn(p, 2, .1), 3.0 * Sn(p, 1, .06), roll)); hb = (3.2 if walk else 2.0) * C(p, 2, -.30 if walk else .1)
        dog_spine(q, bend=-5 * Sn(p, 1, .06), arch=.8 * Sn(p, 2, .2), neck=(-13 if walk else -6) + hb, n2=-4 if walk else -2, head=(14 if walk else 7) - hb * .7, yaw=2.0 * Sn(p, 1, .2)); q.rel('jaw', aa(X, -0.)); ears(q, 2 * C(p, 2), -2 * C(p, 2), 3 + 3 * C(p, 2, .2)); dog_tail(q, **TAILUP, wag=(5 if walk else 7) * Sn(p, 1, .2), sway=4 * Sn(p, 1))
        for k in ('HL', 'HR', 'FL', 'FR'):
            fr = k[0] == 'F'; S_ = k[1]; pp = (p - ph[k]) % 1; dz, hh, u, st = gait_foot(pp, duty, stride, 0, h * (1 if fr else .85)); nm = ('paw' if fr else 'toe') + S_; home = r[q.ix[nm]].copy(); home[0] *= .72 if walk else .60; reach = stride * duty
            foot = home + V(0, hh, dz + (.012 if fr else -.012)); 
            q.planted = st
            if st: t = pp / duty; heel = sm((t - .72) / .28); fp = 0.; lp = (4 if fr else -4) + (-26 if fr else -30) * heel + (0 if fr else 10 * (1 - sm(t / .3))); foot[1] += 0
            else:
                flex = np.sin(np.pi * u ** .8); fp = (-62 if fr else -52) * np.sin(np.pi * np.clip(u * 1.02, 0, 1)) ** 1.0 * (1 - .75 * sm((u - .55) / .45)) ; lp = ((-26 * (1 - u) - 78 * flex + 4 * u) if fr else (-34 * (1 - u) - 26 * flex + 6 * u))
            q.leg(fr, S_, foot, eul(fp), lp, scap=(-12 * dz / (reach / 2)) if fr else 0.)
    return N, f, True, speed
def feet_home(q, dz={}, spread={}, lp=None):
    for S_ in 'LR':
        for fr in (True, False): nm = ('paw' if fr else 'toe') + S_; q.leg(fr, S_, q.r[q.ix[nm]] + V(*dz.get(nm, (0, 0, 0))), QI, (0 if fr else 0) if lp is None else lp.get(nm, 0))
def dog_idle():
    N = 180
    def f(q, p):
        br = C(p, 6); sh = keys(p, [(0, 0), (.30, 0), (.42, 1), (.72, 1), (.86, 0)]); r = q.r; q.start(V(.012 * sh, r[0, 1] - .008 + .0012 * br - .003 * sh, r[0, 2] + .002 * sh), eul(.4 * br * .2, 0, 1.8 * sh)); yaw = keys(p, [(0, 8), (.10, 8), (.17, 52), (.33, 50), (.40, 5), (.50, -46), (.68, -50), (.75, -20), (.84, 6)]); pit = keys(p, [(0, 0), (.17, 4), (.33, 2), (.40, -10), (.50, 5), (.68, 6), (.78, -12), (.9, 0)])
        dog_spine(q, bend=.10 * yaw, neck=2 + .4 * br + .4 * pit, head=.6 * pit - 1, yaw=yaw * .9, tilt=-.10 * yaw); tw = bump(p, .20, .205, .22, .235) + bump(p, .245, .25, .262, .275) + .8 * bump(p, .60, .605, .62, .64); ears(q, 12 * tw - 3, 3 + 9 * bump(p, .56, .565, .58, .6), 10 * tw)
        w = bump(p, .44, .50, .66, .74); dog_tail(q, **TAILUP, wag=26 * w * Sn(p, 18) + 3 * Sn(p, 1), sway=2 * Sn(p, 1)); feet_home(q, dict(pawR=(0, 0, -.035), pawL=(0, 0, .02), toeL=(0, 0, .03)))
    return N, f, True, 0.
def dog_lookup():
    N = 90
    def f(q, p):
        r = q.r; br = C(p, 3); q.start(V(0, r[0, 1] - .012 + .001 * br, r[0, 2] + .006), eul(2.5)); y = keys(p, [(0, 0), (.3, 7), (.6, -6), (.85, 2)]); dog_spine(q, arch=1, neck=20 + 1.0 * br * .3, n2=14, head=8 + 1.2 * Sn(p, 2), yaw=y, tilt=keys(p, [(0, 0), (.35, 0), (.45, 11), (.7, 11), (.8, 0)])); ears(q, -5, 5, -8); dog_tail(q, **TAILUP, wag=20 * Sn(p, 9) * (.6 + .4 * C(p, 1)), sway=3 * Sn(p, 9)); feet_home(q, dict(pawR=(0, 0, -.02)))
    return N, f, True, 0.
def dog_sit():
    N = 120
    def f(q, p):
        br = C(p, 4); r = q.r; pit = 47; q.start(V(0, .150, .150), eul(pit)); yaw = keys(p, [(0, 0), (.2, 0), (.3, 34), (.5, 32), (.6, -8), (.75, -26), (.9, -20)]); q.rel('spine1', eul(-6 + .5 * br, .06 * yaw)); q.rel('spine2', eul(4 + .8 * br, .06 * yaw)); q.rel('neck', eul(-4, yaw * .3)); q.rel('neck2', eul(-14 + .4 * br, yaw * .3)); q.rel('head', eul(-25 + keys(p, [(0, 0), (.3, 2), (.6, -5), (.8, 3)]), yaw * .4, .1 * yaw)); tw = bump(p, .36, .37, .39, .42); ears(q, 11 * tw, 0, 6 * tw)
        for S_, s_ in (('L', -1), ('R', 1)):
            z0 = q.at('arm' + S_)[2]; q.leg(True, S_, V(s_ * .040, r[q.ix['pawL'], 1], z0 + .010 + (.006 * s_)), QI, 2, scap=-28)
            q.leg(False, S_, V(s_ * .078, r[q.ix['toeL'], 1], .040), eul(0, -8 * s_), -76, spread=V(s_ * .55, .1, 0))
        G0 = eul(0); a = [-82, -92, -80, -60]; wg = 12 * Sn(p, 4) * (.5 + .5 * Sn(p, 1)); [q.set(f'tail{i + 1}', qmul(aa(Y, 30 + 24 * i + wg * (i + 1) * .3), aa(X, a_))) for i, a_ in enumerate((-70, -84, -86, -86))]
    return N, f, True, 0.
LIEY = .0
def dog_lie():
    N = 150  # five seconds, one breath and a half would not loop: two slow breaths
    def f(q, p):
        br = C(p, 2); r = q.r; roll = 80; W = qmul(aa(Y, 0), aa(Z, roll)); q.start(V(0, .062 + LIEY, .16), W); b = lambda rx, ry, rz=0: eul(rx, ry, rz)  # on its right side; local x of the body points down, local -y to the legs
        q.rel('spine1', b(-13, 2)); q.rel('spine2', b(-15 + .8 * br, 2)); q.rel('neck', b(-20, -6)); q.rel('neck2', b(-20, -4)); q.rel('head', b(-14, -6)); tw = bump(p, .62, .625, .64, .66); ears(q, 10 * tw, 0, 8 * tw); q.rel('jaw', QI)
        def limb(front, S_, angs): [q.rel(n + S_, eul(a, 0, t)) for n, a, t in zip(('scap', 'arm', 'fore', 'wrist', 'paw') if front else ('thigh', 'shin', 'hock', 'toe'), *angs)]
        limb(True, 'R', ((8, 22, -30, -18, -8), (0, 0, 0, 0, 0))); limb(True, 'L', ((-4, 6, -48, -34, -10), (0, 6, 0, 0, 0))); limb(False, 'R', ((38, -52, 30, -8), (0, 0, 0, 0))); limb(False, 'L', ((56, -66, 38, -10), (6, 0, 0, 0))); tt = 5 * bump(p, .3, .33, .36, .42)
        [q.rel(f'tail{i + 1}', eul(a, 0)) for i, a in enumerate((26, 22 + tt, 24, 26))]
    return N, f, True, 0.
# ------------------------------------------------------------------------------------------------ cow
def cow_tail(q, sw=0., back=0.):
    G0 = eul(0); [q.set(f'tail{i + 1}', qmul(aa(Z, sw * (.35 + .30 * i)), aa(X, back * (1 - .2 * i)))) for i in range(4)]
def cow_ears(q, l=0., r=0.): q.rel('earL', eul(0, l * .8, -l)); q.rel('earR', eul(0, -r * .8, r))
def cow_spine(q, bend=0., neck=0., n2=0., head=0., yaw=0., roll=0.): q.rel('spine1', eul(0, bend * .5)); q.rel('spine2', eul(0, bend * .5)); q.rel('neck', eul(neck, yaw * .35)); q.rel('neck2', eul(n2, yaw * .3)); q.rel('head', eul(head, yaw * .35, roll))
def chew(p, n): a = (p * n) % 1; return 5.5 * np.sin(np.pi * a) ** 2, 4.5 * np.sin(TAU * a)
def cow_walk():
    N, stride, duty = 38, 1.33, .65; ph = dict(HL=0., FL=.24, HR=.5, FR=.74); speed = stride / (N / 30)
    def f(q, p):
        r = q.r; q.start(V(.014 * Sn(p, 1, .1), r[0, 1] - .030 + .010 * C(p, 2, -.18), r[0, 2]), eul(.5 * Sn(p, 2, .1), 2.0 * Sn(p, 1, .06), 1.8 * C(p))); hb = 3.0 * C(p, 2, -.32); cow_spine(q, bend=-3.4 * Sn(p, 1, .06), neck=-7 + hb, n2=-4 + hb * .4, head=7 - hb * .9, yaw=1.5 * Sn(p, 1, .2)); q.rel('dewlap', eul(0, 0, 8 * Sn(p, 1, .30))); q.rel('jaw', QI); cow_ears(q, 5 * C(p, 2, .1), 5 * C(p, 2, .1)); cow_tail(q, 7 * Sn(p, 1, .1), -4 + 2 * C(p, 2))
        for k in ('HL', 'HR', 'FL', 'FR'):
            fr = k[0] == 'F'; S_ = k[1]; pp = (p - ph[k]) % 1; dz, hh, u, st = gait_foot(pp, duty, stride, 0, .095 if fr else .080); nm = ('paw' if fr else 'toe') + S_; home = r[q.ix[nm]].copy(); home[0] *= .74; reach = stride * duty; foot = home + V(0, hh, dz + (.0 if fr else -.045))
            q.planted = st
            if st: t = pp / duty; fp = 0.; lp = (2 if fr else 2) + (-20 if fr else -22) * sm((t - .72) / .28) + (6 if fr else 10) * (1 - sm(t / .25))
            else: flex = np.sin(np.pi * u ** .8); fp = -46 * np.sin(np.pi * u) * (1 - .6 * sm((u - .5) / .5)); lp = (-18 * (1 - u) - 62 * flex + 8 * u) if fr else (-20 * (1 - u) - 26 * flex + 12 * u)
            q.leg(fr, S_, foot, eul(fp), lp, scap=(-9 * dz / (reach / 2)) if fr else 0.)
    return N, f, True, speed
CF = dict(pawR=(0, 0, -.07), pawL=(0, 0, .03), toeL=(0, 0, .06), toeR=(0, 0, -.05))
def cow_idle():
    N = 210
    def f(q, p):
        br = C(p, 3); r = q.r; q.start(V(.012 * Sn(p), r[0, 1] - .014 + .002 * br, r[0, 2]), eul(0, 0, .8 * Sn(p))); yaw = keys(p, [(0, 0), (.15, 0), (.28, 26), (.46, 25), (.60, -8), (.82, -10)]); cow_spine(q, bend=.08 * yaw, neck=-3 + .5 * br + keys(p, [(0, 0), (.3, 3), (.6, -5), (.8, -3)]), n2=-2, head=1 + keys(p, [(0, 0), (.3, -2), (.6, 4)]), yaw=yaw); a, s_ = chew(p, 5); g = bump(p, .60, .66, .94, 1.0); q.rel('jaw', eul(-a * g, s_ * g)); q.rel('dewlap', eul(0, 0, .15 * yaw * 0 + 2 * Sn(p, 3)))
        fl = lambda c: bump(p, c - .012, c, c + .006, c + .022); cow_ears(q, -26 * (fl(.10) + fl(.14)) + 8 * fl(.52), -26 * (fl(.36) + fl(.40) + fl(.77)))
        sw = keys(p, [(0, 0), (.04, 10), (.09, -52), (.15, 46), (.21, -30), (.27, 14), (.33, -4), (.5, 3), (.55, 8), (.61, -46), (.68, 34), (.75, -14), (.82, 6), (.9, -2)]); cow_tail(q, sw, -5 - abs(sw) * .25); feet_home(q, CF)
    return N, f, True, 0.
def cow_graze():
    N = 180
    def f(q, p):
        br = C(p, 3); r = q.r; q.start(V(0, r[0, 1] - .020 + .002 * br, r[0, 2] - .01), eul(-2.5)); tug = Sn(p, 6) * bump(p, .05, .1, .85, .95); yaw = keys(p, [(0, -9), (.45, 11), (.8, -4)]); cow_spine(q, bend=.1 * yaw, neck=-44 + 2.0 * tug, n2=-40 + 1.5 * tug, head=8 - 5 * tug, yaw=yaw); a, s_ = chew(p, 7); q.rel('jaw', eul(-a, .8 * s_)); q.rel('dewlap', eul(26, 0, 2 * Sn(p, 2))); fl = lambda c: bump(p, c - .014, c, c + .008, c + .028); cow_ears(q, -22 * (fl(.2) + fl(.62)), -22 * (fl(.25) + fl(.8)))
        sw = keys(p, [(0, 0), (.30, 4), (.36, -44), (.44, 38), (.52, -20), (.60, 8), (.7, 0)]); cow_tail(q, sw, -5 - abs(sw) * .2); feet_home(q, dict(pawR=(0, 0, -.16), pawL=(0, 0, .02), toeL=(0, 0, .06), toeR=(0, 0, -.05)))
    return N, f, True, 0.
def cow_lie():
    N = 180
    def f(q, p):
        br = C(p, 3); r = q.r; q.start(V(.02, .47 + .003 * br, r[0, 2] - .1), eul(3.0, 0, 13)); q.rel('spine1', eul(-2, 1, -4)); q.rel('spine2', eul(-3 + .3 * br, 1, -7)); yaw = keys(p, [(0, 4), (.35, 14), (.7, -4)]); q.rel('neck', eul(3, yaw * .35)); q.rel('neck2', eul(-3, yaw * .3)); q.rel('head', eul(1 + keys(p, [(0, 0), (.4, 3), (.7, -2)]), yaw * .35)); a, s_ = chew(p, 7); q.rel('jaw', eul(-a, s_)); q.rel('dewlap', eul(-10, 0, 2 * Sn(p, 3)))
        fl = lambda c: bump(p, c - .014, c, c + .008, c + .028); cow_ears(q, -24 * (fl(.3) + fl(.36)), -24 * fl(.68)); LIE(q)
        [q.set(f'tail{i + 1}', qmul(aa(Y, -14 * i + 5 * Sn(p, 1) * (i > 1)), eul(t, 0, 0))) for i, t in enumerate((10, -14, -52, -84))]
    return N, f, True, 0.
def LIE(q):
    """brisket on the ground, front legs folded under, hind legs out to the left side"""
    for S_, s_ in (('L', -1), ('R', 1)):
        q.rel('scap' + S_, aa(X, -14)); o = q.at('arm' + S_); q.point('arm' + S_, 'fore' + S_, o + V(s_ * .03, -.10, .22)); e = q.at('fore' + S_); q.point('fore' + S_, 'wrist' + S_, V(e[0] + .01 * s_, .075, e[2] - .5)); k = q.at('wrist' + S_); q.point('wrist' + S_, 'paw' + S_, V(k[0] - .05 * s_, .055, k[2] + .4)); q.set('paw' + S_, qmul(q.G[q.ix['wrist' + S_]], aa(X, -20)))
    for S_, kx, kz, hx, hz, fx, fz in (('L', -.36, .33, -.43, .73, -.48, .42), ('R', .27, .30, .20, .74, .0, .50)):
        o = q.at('thigh' + S_); ky = .28 if S_ == 'R' else .24; q.point('thigh' + S_, 'shin' + S_, V(kx, ky, kz)); k = q.at('shin' + S_); q.point('shin' + S_, 'hock' + S_, V(hx, .075, hz)); h = q.at('hock' + S_); q.point('hock' + S_, 'toe' + S_, V(fx, .055, fz)); q.set('toe' + S_, qmul(q.G[q.ix['hock' + S_]], aa(X, -15)))
CLIPS = dict(dog=dict(walk=lambda: dog_gait('walk'), trot=lambda: dog_gait('trot'), idle_stand=dog_idle, lie=dog_lie, sit=dog_sit, look_up=dog_lookup), cow=dict(walk=cow_walk, idle_stand=cow_idle, graze=cow_graze, lie=cow_lie))
if __name__ == '__main__':
    id = sys.argv[1]; q = Quad(id)
    for n in sys.argv[2:] or CLIPS[id]: N, f, lp, sp = CLIPS[id][n](); q.bake(N, f, lp, n, sp)
