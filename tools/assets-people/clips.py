"""All clips of both skeletons -> build/clips/<skel>.npz (dual quaternions rest -> posed). python clips.py [m f]"""
import sys, json, os, time
import numpy as np
import mh, motion as mo
from motion import *

def joints_of(sk):
    f = mh.CACHE + f'/bind_{sk}.npy'
    if not os.path.exists(f):
        import people; B = mh.Base(); n = next(k for k, c in people.CAST.items() if c['sk'] == sk); np.save(f, people.Person(B, people.CAST[n]).F.J)
    return np.load(f)
def ease(t, a, b): t = np.clip((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
class Set:
    def __init__(s, sk): s.sk, s.J, s.c = sk, joints_of(sk), {}; s.k = s.J[5, 1] / 1.5   # rough size against the men's
    def put(s, name, m, fps=30, **kw):
        seal(m); d = duals(m); lp = int(m.get('loop', 0)); d = resample(d, lp, m['fps'], fps) if fps != m['fps'] else d; s.c[name] = dict(dq=d.astype(np.float32), loop=lp, speed=float(m.get('speed', 0) if lp else 0), fps=fps, **kw)
        sl = m.get('slide_mm'); print(f"{s.sk} {name:14s} {len(d):4d} rows {fps:2d} fps  speed {s.c[name]['speed']:.2f}" + (f"  slide {sl:.1f} mm/frame" if sl is not None else '') + (f"  seam {m['cost']:.3f}" if 'cost' in m else ''), flush=True)
    def arms(s, m, out=9., fore=-2.):
        """recorded actors in suits hold their arms away: turn each arm in at the shoulder until the upper arm hangs `out` degrees from the body
        on average, then turn it about its own length until the forearm points `fore` degrees outward. The swing stays as recorded."""
        for h, sg in ((7, -1), (14, 1)):
            ch = slice(h, h + 6); P = fk(m['q'], m['p'], s.J); u = P[:, h + 2] - P[:, h]; a = np.arctan2(u[:, 0] * sg, -u[:, 1]).mean() - np.radians(out); F = len(u); r = qaxis(np.broadcast_to([0, 0, 1.], (F, 3)), np.full(F, -a * sg)); m['q'][:, ch] = qmul(r[:, None], m['q'][:, ch]); P = fk(m['q'], m['p'], s.J); u = P[:, h + 2] - P[:, h]; u /= np.linalg.norm(u, axis=1, keepdims=True); best = None
            for k in np.radians(np.arange(-60, 61, 3)): f = qrot(qaxis(u, np.full(F, k)), P[:, h + 4] - P[:, h + 2]); e = abs(np.degrees(np.arctan2(f[:, 0] * sg, np.hypot(f[:, 1], f[:, 2]))).mean() - fore) + .04 * abs(np.degrees(k)); best = (e, k) if best is None or e < best[0] else best
            m['q'][:, ch] = qmul(qaxis(u, np.full(F, best[1]))[:, None], m['q'][:, ch])
        return m
    def walk(s, name, src_, a, b, n0, n1, fps=24, edit=None, fade=8, arms=(9., -2.), **kw):
        m = loop(take(src_, s.J, a, b), n0, n1, fade=fade); v = m['speed']; plant(m)
        if not np.isfinite(m['speed']): m = loop(take(src_, s.J, a, b), n0, n1, fade=fade); m['p'][:, 1] += -min(0, (fk(m['q'], m['p'], s.J)[:, [23, 27], 1] - s.J[23, 1]).min())
        if arms: s.arms(m, *arms)
        if edit: edit(m)
        s.put(name, m, fps, **kw)
    def still(s, src_, a, b, n0, n1, fade=20): m = loop(take(src_, s.J, a, b), n0, n1, fade=fade, straight=False); m['speed'] = 0; plant(m, still=True); m['speed'] = 0; return m
    def idle(s, name, src_, a, b, n0, n1, fps=10, edit=None, arms=None, **kw):
        m = s.still(src_, a, b, n0, n1)
        if arms is None and src_ in ('Neutral_ID', 'ArmsBySide_ID', 'Female1_D2_Wait'): arms = (8., 0.)
        if arms: s.arms(m, *arms)
        if edit: edit(m)
        s.put(name, m, fps, **kw)
    # targets in the frame of the chest, so that hands follow the sway: x right, y up, z back
    def near_chest(s, m, x, y, z): P = fk(m['q'], m['p'], s.J); return P[:, 3] + qrot(m['q'][:, 3], np.broadcast_to(np.stack(np.broadcast_arrays(x, y, z), -1) * s.k, P[:, 3].shape))
    def reach(s, m, side, x, y, z, fingers, palm, elbow=None, w=1.):
        sg = -1 if side == 'L' else 1; F = len(m['p']); arm_ik(m, side, s.near_chest(m, np.asarray(x) * sg, y, z), np.broadcast_to(np.array(elbow or (.5, -1, .35)) * [sg, 1, 1], (F, 3)).copy(), np.broadcast_to(hand(s.J, side, np.asarray(fingers, float) * [sg, 1, 1], np.asarray(palm, float) * [sg, 1, 1]), (F, 4)), w)
    def nod(s, m, a, b=0.):
        """head and neck look down by a, and to the right by b"""
        F = len(m['p']); r = lambda k: qmul(qy(np.broadcast_to(-np.asarray(b) * k, (F,))), lean(np.broadcast_to(np.asarray(a) * k, (F,)))); m['q'][:, 4] = qmul(m['q'][:, 4], r(.45)); m['q'][:, 5] = qmul(m['q'][:, 5], r(1.))

    def lift(s, m, r=(.0, .09)):
        """nothing under the ground: feet by their soles, hips, chest, head, knees and hands by their thickness"""
        J = s.J; ids = [0, 2, 3, 5, 11, 18, 21, 25, 23, 27]; th = np.array([.085, .10, .11, .075, .03, .03, .05, .05, J[23, 1], J[23, 1]]) * [s.k] * 1; P = fk(m['q'], m['p'], J)[:, ids, 1]; m['p'][:, 1] += mo.gaussian_filter1d(-(P - th).min(1), 1.5, mode='nearest'); return m
    def chain(s, parts, fade=6):
        """one-shot from recorded pieces (source, first, last, speed-up), joined at the hips and cross-faded"""
        out = None
        for src_, a, b, rate in parts:
            m = take(src_, s.J, a, b); y = np.unwrap(yaw(m['q'][:, 0])); F = len(m['p']); n = max(2, int(round((F - 1) / rate)) + 1); x = np.linspace(0, F - 1, n); i = np.minimum(x.astype(int), F - 2); f = x - i; q = np.stack([slerp(m['q'][i, b_], m['q'][i + 1, b_], f) for b_ in range(32)], 1); P = m['p'][i] * (1 - f[:, None]) + m['p'][i + 1] * f[:, None]; m = dict(q=q, p=P, J=s.J, fps=30, loop=0)
            if out is None: turn(m, -y[:4].mean()); m['p'][:, [0, 2]] -= m['p'][0, [0, 2]]; out = m; continue
            turn(m, yaw(out['q'][-fade:, 0]).mean() - yaw(m['q'][:fade, 0]).mean()); m['p'][:, [0, 2]] += (out['p'][-fade:, [0, 2]] - m['p'][:fade, [0, 2]]).mean(0); w = np.linspace(0, 1, fade + 2)[1:-1]; w = w * w * (3 - 2 * w)
            q = np.stack([slerp(out['q'][-fade:, b_], m['q'][:fade, b_], w) for b_ in range(32)], 1); P = out['p'][-fade:] * (1 - w[:, None]) + m['p'][:fade] * w[:, None]; out['q'] = np.concatenate([out['q'][:-fade], q, m['q'][fade:]]); out['p'] = np.concatenate([out['p'][:-fade], P, m['p'][fade:]])
        return s.lift(out)
    def bend(s, m, a):
        """trunk forward by a radians (per frame), arms and head carried along"""
        F = len(m['p']); P0 = fk(m['q'], m['p'], s.J); a = np.broadcast_to(np.asarray(a, float), (F,))
        for b_, k in ((1, .35), (2, .7), (3, 1.), (4, .8), (5, .6)): m['q'][:, b_] = qmul(lean(a * k), m['q'][:, b_])
        for b_ in range(6, 20): m['q'][:, b_] = qmul(lean(a), m['q'][:, b_])
        return m

def build(sk):
    s = Set(sk); J, man = s.J, sk == 'm'; t0 = time.time()
    # ---- on foot, all recorded
    s.walk('walk', *(('Male1_B3_Walk', 0, None, 28, 80) if man else ('Neutral_FW', 300, 3600, 55, 80)))
    s.walk('walk_f', *(('Neutral_FW', 300, 3600, 55, 80) if man else ('Female1_B03_Walk1', 0, None, 28, 80)))
    s.walk('stroll', *(('ArmsBehindBack_FW', 300, 3300, 55, 90) if man else ('ArmsBySide_FW', 300, 3300, 50, 90)), arms=None if man else (8., 0.))
    s.walk('brisk', 'Rushed_FW', 260, 1700, 40, 70)
    s.walk('phone_walk', 'Neutral_FW', 300, 3600, 55, 80, edit=lambda m: (s.reach(m, 'R', .06, .02, -.30, (-.45, .55, -.7), (0, .75, .65)), s.nod(m, .42)))
    s.walk('call_walk', 'OnPhoneRight_FW', 300, 3700, 55, 80, arms=None)
    s.walk('stop_hand', *(('Male1_B3_Walk', 0, None, 28, 80) if man else ('Female1_B03_Walk1', 0, None, 28, 80)), edit=lambda m: (s.reach(m, 'R', .52, .14, -.20, (.25, .95, -.1), (.93, -.2, -.25), (.2, -1, .2)), s.nod(m, .0, .9)))
    s.walk('run', 'Female1_C03_Run', 0, None, 17, 24, fade=4)
    def jog(m):   # the recorded run with a shorter stride: legs and arms nearer to their mean
        for b_ in (20, 21, 24, 25, 7, 9, 14, 16): c = mean_q(m['q'][:, b_]); m['q'][:, b_] = slerp(np.broadcast_to(c, m['q'][:, b_].shape), m['q'][:, b_], .62)
        for sd in 'LR':
            e = ID['fore' + sd]; m['q'][:, ID['hand' + sd]] = m['q'][:, e]
        h = m['p'][:, 1]; m['p'][:, 1] = h.mean() + (h - h.mean()) * .7; m['fps'] = 27; m['speed'] = m['speed'] * .5; plant(m, m['speed']); P = fk(m['q'], m['p'], J); m['p'][:, 1] -= P[:, [23, 27], 1].min() - J[23, 1]
    s.walk('jog', 'Female1_C03_Run', 0, None, 17, 24, fade=4, edit=jog, arms=(12., -12.))
    s.walk('carry', 'Male1_B20_WalkWithBox' if man else 'Female1_B20_WalkWithBox', 0, None, 28, 80, arms=(9., -8.))
    if not man: s.walk('walk_mid', 'Male1_B3_Walk', 0, None, 28, 80)
    # ---- standing, recorded
    s.idle('idle', *(('Neutral_ID', 240, 780, 150, 240) if man else ('ArmsBySide_ID', 240, 780, 150, 240)))
    s.idle('idle2', *(('HandsInPockets_ID', 230, 815, 150, 240) if man else ('ArmsFolded_ID', 200, 710, 150, 240)))
    s.idle('listen', *(('ArmsFolded_ID', 200, 710, 150, 240) if man else ('Neutral_ID', 240, 780, 150, 240)))
    s.idle('guard', 'ArmsBehindBack_ID', 235, 760, 150, 240); s.idle('call', 'OnPhoneRight_ID', 300, 800, 150, 240)
    s.idle('talk', 'Female1_D3_ConversationGestures', 434, 1000, 170, 300, 15, arms=(13., -10.))
    s.idle('wait', 'Female1_D2_Wait', 0, 560, 150, 260)
    # ---- recorded stand, arms by inverse kinematics
    s.idle('phone', 'Neutral_ID', 240, 780, 120, 180, 12, lambda m: (s.reach(m, 'R', .05, .0, -.29, (-.45, .55, -.7), (0, .75, .65)), s.nod(m, .48)))
    def chai(m):
        F = len(m['p']); t = np.arange(F) / F; w = ease(t, .30, .42) - ease(t, .55, .67); a = lambda x, y: x * (1 - w) + y * w; Fi = np.stack([a(-.75, -.95), a(.05, .25), a(-.65, -.15)], 1); s.reach(m, 'R', a(.13, .055), a(-.09, .165), a(-.27, -.19), Fi, (-.55, -.05, .8), (.75, -.8, .25)); s.nod(m, .04 - .16 * w)
    s.idle('chai', *(('Neutral_ID', 240, 780) if man else ('ArmsBySide_ID', 240, 780)), 160, 200, 15, chai)
    def wave(m): F = len(m['p']); t = np.arange(F) / F * 2 * np.pi * 3; s.reach(m, 'R', .30 + .07 * np.sin(t), .36, -.16, np.stack([.18 + .38 * np.sin(t), np.full(F, .95), np.full(F, -.1)], 1), (0, .05, -1), (.9, -.8, .1))
    s.idle('wave', 'Neutral_ID', 240, 780, 60, 72, 15, wave)
    def serve(m):
        F = len(m['p']); t = np.arange(F) / F * 2 * np.pi; s.reach(m, 'R', .12 + .07 * np.sin(2 * t), -.16 + .05 * np.cos(2 * t), -.33 - .05 * np.cos(t), (-.3, -.15, -.9), (-.5, -.8, 0)); s.reach(m, 'L', .13 + .04 * np.sin(t), -.20 + .03 * np.cos(3 * t), -.30, (-.5, -.1, -.8), (-.3, .9, .2)); s.nod(m, .38 + .08 * np.sin(t), .12 * np.sin(t))
    s.idle('serve', 'Neutral_ID', 240, 780, 120, 150, 15, serve)
    def angry(m): F = len(m['p']); t = np.arange(F) / F * 2 * np.pi; s.reach(m, 'R', .20 + .05 * np.sin(t), .10 + .05 * np.sin(3 * t), -.46 - .05 * np.cos(2 * t), np.stack([np.full(F, .1), .25 + .25 * np.sin(3 * t), np.full(F, -1.)], 1), (-.8, -.5, 0), (.7, -.9, .2)); s.reach(m, 'L', .20, -.38, -.06, (-.75, -.3, -.6), (-.5, .5, .7), (1, -.1, .7)); s.nod(m, .06 + .06 * np.sin(3 * t), .1 * np.sin(t))
    s.idle('angry', 'Neutral_ID', 240, 780, 60, 75, 15, angry)
    def selfie(m): F = len(m['p']); t = np.arange(F) / F * 2 * np.pi; s.reach(m, 'R', .20 + .02 * np.sin(t), .30 + .015 * np.cos(t), -.50, (-.35, .9, -.25), (0, .2, 1.), (.8, -1, 0)); s.nod(m, -.10, .16 + .06 * np.sin(t))
    s.idle('selfie', 'Neutral_ID', 240, 780, 90, 120, 10, selfie)
    def sweep(m):   # a long broom held in front, swung from side to side; the piece 'broom' hangs from the right hand
        F = len(m['p']); t = np.arange(F) / F * 2 * np.pi; s.bend(m, .30 + .03 * np.sin(2 * t)); a = .30 * np.sin(t); r = qy(a)
        for b_, k in ((1, .4), (2, .7), (3, 1.), (4, .6), (5, .4)): m['q'][:, b_] = qmul(qy(a * k), m['q'][:, b_])
        for b_ in range(6, 20): m['q'][:, b_] = qmul(r, m['q'][:, b_])
        s.reach(m, 'R', .08 + .0 * t, -.12, -.33, (-.9, -.2, -.45), (.1, .75, .65)); s.reach(m, 'L', .03 + .0 * t, -.36, -.38, (.9, -.2, -.45), (.1, -.65, .75)); s.nod(m, .25)
    s.idle('sweep', 'Neutral_ID', 240, 780, 54, 64, 15, sweep)
    def rail(m): F = len(m['p']); s.bend(m, .34); s.reach(m, 'R', .17, -.33, -.30, (-.75, .05, -.6), (0, -1, .1), (.9, -.8, .3)); s.reach(m, 'L', .17, -.35, -.26, (-.75, .05, -.6), (0, -1, .1), (.9, -.8, .3)); s.nod(m, -.22)
    s.idle('lean', 'Neutral_ID', 240, 780, 120, 160, 8, rail)
    def point(m): F = len(m['p']); t = np.arange(F) / F * 2 * np.pi; s.reach(m, 'R', .34, .10 + .02 * np.sin(2 * t), -.44 - .03 * np.sin(t), (.45, .12, -1), (-.6, -.75, 0), (.6, -1, .2)); s.nod(m, -.02, .35 + .25 * np.sin(t))
    s.idle('point', 'Neutral_ID', 240, 780, 75, 95, 12, point)
    def eat(m): F = len(m['p']); t = np.arange(F) / F; w = ease(t, .42, .56) * (1 - ease(t, .68, .82)); a = lambda x, y: x * (1 - w) + y * w; s.reach(m, 'L', .06, -.10, -.27, (.75, .05, -.7), (0, 1, .05), (.8, -.8, .3)); s.reach(m, 'R', a(.03, .035), a(-.01, .175), a(-.27, -.185), np.stack([a(-.6, -.75), a(-.75, .30), a(-.3, .1)], 1), (.0, -.2, 1.), (.9, -.5, .2)); s.nod(m, .22 - .12 * w)
    s.idle('eat', 'Neutral_ID', 240, 780, 120, 150, 12, eat)
    # squatting, as people do at a stall or beside somebody who fell
    def squat(name, edit): m = loop(take('Male1_A7_Crouch', J, 70, 118), 30, 40, fade=8, straight=False); m['speed'] = 0; m['fps'] = 10; s.lift(m); edit(m); s.put(name, m, 8)
    def rest(m): s.reach(m, 'R', .10, -.30, -.42, (-.4, -.5, -.8), (-.3, -.8, .4)); s.reach(m, 'L', .10, -.32, -.40, (-.4, -.5, -.8), (-.3, -.8, .4))
    def helping(m): F = len(m['p']); t = np.arange(F) / F * 2 * np.pi; s.bend(m, .22); s.reach(m, 'R', .06 + .03 * np.sin(t), -.34 + .02 * np.cos(2 * t), -.46, (-.2, -.75, -.7), (-.2, -.7, .7)); s.reach(m, 'L', .12, -.30, -.44 + .02 * np.sin(t), (-.2, -.7, -.7), (-.2, -.7, .7)); s.nod(m, .18)
    squat('squat', rest); squat('help', helping)
    # ---- once only
    gone = lambda m: [float(m['p'][-1, 0] - m['p'][0, 0]), 0., float(m['p'][-1, 2] - m['p'][0, 2])]
    LIE, UP = ('Male1_A8_CrouchToLie', 'Male1_A10_LieToCrouch')
    m = s.chain([('Male1_C02_RunToStand', 26, 92, 1.15)]); F = len(m['p']); x = np.arange(F) / F; w = ease(x, .0, .15) * (1 - ease(x, .45, .85)); s.bend(m, .42 * w); s.reach(m, 'R', .38, -.10, -.30, (.5, .2, -.8), (0, -1, -.3), (.8, -.6, .4), w); s.reach(m, 'L', .42, -.02, -.22, (.6, .3, -.7), (0, -1, -.3), (.8, -.6, .4), w); s.lift(m); s.put('stumble', m, 24, move=gone(m))
    m = s.chain([('Male1_C26_RunToCrouch', 28, 84, 1.5), (LIE, 76, 136, 1.7)]); s.put('fall', m, 24, move=gone(m)); end = {k: (v[-1:].copy() if k in 'qp' else v) for k, v in m.items()}; end['p'][:, [0, 2]] = 0   # 'down' and 'getup' have the hips over the origin
    m = dict(q=np.repeat(end['q'], 30, 0), p=np.repeat(end['p'], 30, 0), J=J, fps=10, loop=1, speed=0.); t = np.arange(30) / 30 * 2 * np.pi; r = lean(.025 * np.sin(t))
    for b_ in (3, 4, 5): m['q'][:, b_] = qmul(m['q'][:, b_], r)
    m['q'][:, 5] = qmul(m['q'][:, 5], qy(.12 * np.sin(t))); s.put('down', m, 6)
    m = s.chain([(UP, 74, 150, 1.), ('Male1_A7_Crouch', 108, 172, 1.)]); w = 1 - ease(np.arange(len(m['p'])) / 14, 0, 1); q0 = qmul(qy(np.full(1, float(yaw(m['q'][:4, 0]).mean() - yaw(end['q'][:, 0]).mean())))[:, None], end['q']); m['q'] = np.stack([slerp(m['q'][:, b_], np.broadcast_to(q0[0, b_], m['q'][:, b_].shape), w) for b_ in range(32)], 1); s.lift(m); s.put('getup', m, 20, move=gone(m))
    m = take('Female1_B04_StandToWalkBack', J); f = mo.gaussian_filter1d(fk(m['q'], m['p'], J)[:, 0, [0, 2]], 2, axis=0); v = np.linalg.norm(np.diff(f, axis=0), axis=1) * 30; a = max(int(np.argmax(v > .15)) - 4, 0); y0 = yaw(m['q'][a:a + 5, 0]).mean(); m = take('Female1_B04_StandToWalkBack', J, a, a + 34); turn(m, -y0); m['p'][:, [0, 2]] -= m['p'][0, [0, 2]]; g = fk(m['q'], m['p'], J)[:, [23, 27], 1].min(1); m['p'][:, 1] -= g.min() - J[23, 1]; m['loop'] = 0
    travel = m['p'][-1, 2]; F = len(m['p']); w = ease(np.arange(F) / F, .05, .3) * (1 - .5 * ease(np.arange(F) / F, .6, 1)); s.reach(m, 'R', .20, .02, -.38, (.1, .85, -.5), (-.1, .3, -.95), None, w); s.reach(m, 'L', .20, -.02, -.36, (.1, .85, -.5), (-.1, .3, -.95), None, w); s.put('jump_back', m, 30, move=[0, 0, float(travel)])
    # ---- sitting. 'sit' stands on the ground with a 0.45 m stool under it; the riding clips have the seat contact as origin
    base = s.still('Neutral_ID', 240, 780, 60, 90); hj = .095 * s.k; ft = lambda y: y + J[22, 1]   # the ankle over its sole
    leg = J[20, 1] - J[22, 1]; k = leg / .82
    s.put('sit', seated(J, base, (0, .45 + hj, 0), (-.08, .10, .20, .16, .22, .20), ((-.12, .45 + .17, -.30 * k), (.12, .45 + .17, -.30 * k)), ((-.13, ft(0), -.40 * k), (.14, ft(0), -.43 * k)), toes=(.15, -.2), grips=(hand(J, 'L', (.25, -.15, -1), (0, -1, 0)), hand(J, 'R', (-.25, -.15, -1), (0, -1, 0)))), 12)
    s.put('sit_kerb', seated(J, base, (0, .17 + hj, 0), (-.18, .10, .30, .26, .20, .06), ((-.16, .42, -.34 * k), (.16, .42, -.34 * k)), ((-.12, ft(0), -.42 * k), (.14, ft(0), -.46 * k)), toes=(.15, -.2), grips=(hand(J, 'L', (.35, -.45, -1), (0, -1, .2)), hand(J, 'R', (-.35, -.45, -1), (0, -1, .2)))), 8)
    s.put('sit_chair', seated(J, base, (0, .45 + hj, 0), (-.22, -.12, -.05, .02, .08, .05), ((-.13, .45 + .16, -.24 * k), (.13, .45 + .16, -.24 * k)), ((-.10, ft(0), -.44 * k), (.11, ft(0), -.42 * k)), toes=(.1, -.12), grips=(hand(J, 'L', (.25, -.15, -1), (0, -1, 0)), hand(J, 'R', (-.25, -.15, -1), (0, -1, 0)))), 12)
    # a hand on a bar: knuckles along the bar, fingers closed by another 30 degrees, the bar in the hollow (centre from the wrist and line of the knuckles
    # measured on the bodies with the finger bone turned like that; it leaves a hole of 13 to 17 mm radius)
    c_, k_ = (np.array([-.039, -.047, -.044]), np.array([-.318, .493, -.810])) if man else (np.array([-.031, -.040, -.033]), np.array([-.314, .451, -.835])); flip = np.array([-1, 1, 1.])
    def bar_hand(sg, bar, fingers=(0, -.45, -1)):
        f = flip if sg < 0 else 1; o = 11 if sg < 0 else 18; return aim(k_ * f, J[o + 1] - J[o], -np.atleast_2d(np.array(bar, float) * f), np.atleast_2d(np.array(fingers, float)))[0], c_ * f
    def close(m, deg=30.):
        for o, sg in ((11, -1), (18, 1)): m['q'][:, o + 1] = qmul(m['q'][:, o], np.broadcast_to(qaxis(k_ * (1 if sg > 0 else -flip), np.radians(deg)), m['q'][:, o].shape))
        return m
    def ride(name, g, peg, ln, knee=.35, pitch=0., elbow=((-.38, -1, .30), (.38, -1, .30)), n=12, bar=(1, -.06, .30), **kw):
        # g: middle of the right grip; the ball of the foot is on the peg
        Q = [bar_hand(sg, bar) for sg in (-1, 1)]; H = [np.array([sg * g[0], g[1], g[2]]) - qrot(q_, v) for sg, (q_, v) in zip((-1, 1), Q)]; A = [(sg * peg[0], peg[1] + J[22, 1], peg[2] + .06) for sg in (-1, 1)]; s.put(name, close(seated(J, base, (0, hj, 0), ln, H, A, ((-knee, 1, -.8), (knee, 1, -.8)), (.12, -.12), .45, elbow, [q_ for q_, _ in Q], pitch)), n, origin='seat', **kw)
    ride('ride_scooter', (.31, .205, -.56), (.13, -.46, -.42), (.06, .08, .10, .08, .06, .02), .15)
    ride('ride_bike', (.33, .215, -.52), (.17, -.49, -.24), (.10, .16, .20, .16, .10, .03), .42)
    ride('ride_classic', (.36, .26, -.44), (.20, -.47, -.18), (.0, .04, .06, .04, .03, .0), .5)
    ride('drive_auto', (.28, .33, -.40), (.15, -.40, -.40), (.02, .08, .12, .10, .08, .04), .45)
    s.put('pillion', seated(J, base, (0, hj, 0), (.0, .05, .08, .06, .04, .02), ((-.15, .10, -.24), (.15, .10, -.24)), ((-.20, -.42 + J[22, 1], -.14), (.20, -.42 + J[22, 1], -.14)), ((-.7, .8, -.8), (.7, .8, -.8)), (.35, -.35), .45, grips=(hand(J, 'L', (.3, -.2, -1), (0, -1, 0)), hand(J, 'R', (-.3, -.2, -1), (0, -1, 0)))), 12, origin='seat')
    # side-saddle: the whole person faces left (west), the head turned to the road
    m = seated(J, base, (0, hj, 0), (-.05, .02, .04, .03, .03, .03), ((-.10, .14, -.24), (.20, .13, -.20)), ((-.05, -.43 + J[22, 1], -.36), (.06, -.45 + J[22, 1], -.38)), ((0, .6, -1), (0, .6, -1)), (.05, -.05), .45, grips=(hand(J, 'L', (.4, -.2, -1), (0, -1, 0)), hand(J, 'R', (-.4, -.2, -1), (0, -1, 0)))); s.nod(m, 0., .75); turn(m, np.pi / 2); m['p'][:, 0] += .02; s.put('pillion_side', m, 12, origin='seat')
    # bicycle: one turn of the cranks in 24 frames
    F = 24; a = np.arange(F) / F * 2 * np.pi; b1 = dict(base); idx = np.linspace(0, len(base['p']) - 1, F).astype(int) * 0; b1['q'], b1['p'] = base['q'][idx], base['p'][idx]; cr = np.array([0, -.66 * k - .0, -.235]); r = .165
    ped = lambda ph, sd: np.stack([np.full(F, sd * .115), cr[1] + r * np.cos(a + ph), cr[2] - r * np.sin(a + ph)], 1); pt = lambda ph: .10 + .22 * np.sin(a + ph + .5)   # toes go down on the way back
    fr = lambda ph: lean(pt(ph)); b0 = J[23] - J[22]; b0 = b0 + [0, -.02, .0]
    m = seated(J, b1, (0, hj, 0), (.16, .24, .34, .32, .10, -.02), [np.array([sg * .235, .0, -.56]) - qrot(*bar_hand(sg, (1, 0, .30))) for sg in (-1, 1)], None, elbows=((-.38, -1, .30), (.38, -1, .30)), grips=[bar_hand(sg, (1, 0, .30))[0] for sg in (-1, 1)]); close(m); m['p'][:, 0] = .008 * np.sin(a)
    for sd, ph, sg in (('L', 0, -1), ('R', np.pi, 1)): q = fr(ph); leg_to(m, sd, ped(ph, sg) - qrot(q, np.broadcast_to(b0 * [0, 1, 1], (F, 3))), (sg * .08, .7, -1), q)
    s.put('ride_cycle', m, 30, origin='seat', crank=dict(centre=cr.tolist(), radius=r, left_top_frame=0)); s.c['ride_cycle']['speed'] = 4.4
    # hand in hand: `grip` is where the two hands meet, metres from the feet's origin at size 1, and stays there. A grown-up's left hand (0.80 m above the ground)
    # holds the right hand of a child of eight (1.00 m on skeleton f, 0.80 m when the child is drawn at 0.80)
    def held(sd, at, fingers, palm, elbow, turn_=20.):
        def f(m):
            F = len(m['p']); fd = np.array(fingers, float); fd /= np.linalg.norm(fd); g = np.array(at, float); o = 11 if sd == 'L' else 18
            arm_ik(m, sd, np.broadcast_to(g - fd * .072 * s.k, (F, 3)), np.broadcast_to(np.array(elbow, float), (F, 3)).copy(), np.broadcast_to(hand(J, sd, fd, palm), (F, 4))); m['q'][:, o + 1] = qmul(m['q'][:, o], np.broadcast_to(qaxis(k_ * (1 if sd == 'R' else -flip), np.radians(turn_)), (F, 4)))
        return f
    src_w = ('Male1_B3_Walk', 0, None, 28, 80) if man else ('Neutral_FW', 300, 3600, 55, 80); g = (-(.33 if man else .31), .80, -.05); s.walk('walk_lead', *src_w, edit=held('L', g, (-.25, -1, -.25), (.1, 0, 1), (-.45, -1, .5)), grip=list(g))
    if not man: g = (.27, 1.00, -.06); s.walk('walk_hand', *src_w, edit=held('R', g, (.62, .45, -.35), (-.2, .1, -1), (.5, -1, .45), 15.), grip=list(g))
    os.makedirs(mh.ROOT + '/build/clips', exist_ok=True); info = {n: {k: v for k, v in c.items() if k != 'dq'} for n, c in s.c.items()}; np.savez_compressed(f'{mh.ROOT}/build/clips/{sk}.npz', J=J, info=json.dumps(info), **{n: c['dq'] for n, c in s.c.items()}); print(sk, 'rows', sum(len(c['dq']) + c['loop'] for c in s.c.values()), round(time.time() - t0, 1), 's', flush=True)
if __name__ == '__main__':
    for k in (sys.argv[1:] or 'mf'): build(k)
