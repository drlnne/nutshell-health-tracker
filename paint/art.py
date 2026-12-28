"""Paints every picture in the den. Run: python3 paint/art.py [names...]"""
import sys, os, numpy as np
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(__file__))
from svgelements import Path
from brush import Sheet, E, G, INK, rgb, PAPER, points
OUT = os.path.join(os.path.dirname(__file__), '..', 'img')
FUR, FURD, PINK, ROSE, DARK = '#e59250', '#b05a30', '#f3a3a0', '#d9667a', '#33191f'

# ---- the squirrel ----
TAIL = 'M22-8C60 8 106 0 120-34 132-64 112-86 114-104 116-114 124-112 132-108 150-104 164-128 156-156 144-200 92-214 68-186 46-160 62-130 66-104 70-78 62-52 32-44Z'
BODY = 'M0-114C38-114 57-76 56-42 55-12 34-1 0-1S-55-12-56-42C-57-76-38-114 0-114Z'
HEAD = 'M0-172C26-173 48-160 57-140 63-126 63-112 55-100 44-85 24-79 0-79S-44-85-55-100C-63-112-63-126-57-140-48-160-26-173 0-172Z'
def fluffy(d, split=.5, size=27, amp=6.5, seed=1):
    """Turn a smooth outline into fur: little tufts that all lean towards the tip, which sits at `split` along the outline."""
    r = np.random.default_rng(seed); p = points(d, 1.6)[0]; n = len(p); t = np.gradient(p, axis=0); nr = np.stack([t[:, 1], -t[:, 0]], 1); nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-6
    if ((p - p.mean(0)) * nr).sum() < 0: nr = -nr
    off, i, k = np.zeros(n), 0, int(n * split)
    while i < n:
        L = int(size * r.uniform(.7, 1.35) / 1.6); j = min(n, i + L); u = np.linspace(0, 1, L)[:j - i]; f = np.where(u < .82, np.sin(u / .82 * np.pi / 2) ** 1.5, np.cos((u - .82) / .18 * np.pi / 2)) * amp * r.uniform(.6, 1.2); off[i:j] = f if i < k else f[::-1]; i = j
    off *= np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 12, 0, 1); q = p + nr * off[:, None]
    return 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in q) + 'Z'
def ear(s, P):
    """P maps a drawn left ear to its place."""
    for t, x in (((-60, -219), -3), ((-40, -218), 4), ((-51, -229), 0)): s.fill(P([(-57 + x, -186), (-60 + x, -200), (t[0] + 1, t[1] + 10), t, (t[0] + 4, t[1] + 12), (-41 + x, -204), (-39 + x, -188)]), FURD, 1.2, k=1.05)
    m = s.fill(P([(-53, -134), (-62, -166), (-59, -190), (-50, -206), (-34, -197), (-20, -184), (-14, -160)]), FUR, 0, k=1.05); s.wash(P([(-64, -186), (-62, -200), (-56, -212), (-49, -212), (-40, -210), (-34, -200), (-34, -188)]), FURD, k=.9, clip=m, soft=3)
    s.line(P([(-53, -134), (-62, -166), (-59, -190), (-50, -206), (-34, -197), (-20, -184), (-14, -160)]), 1.8, lost=.3)
    i = P([(-46, -146), (-52, -168), (-51, -182), (-47, -193), (-37, -184), (-29, -174), (-25, -158)]); s.base(i); s.wash(i, '#f0a09a', k=1, edge=.3)
def earpath(cx, cy, k, q, dx=0, dy=0): return lambda v: (lambda u: f'M{u[0][0]} {u[0][1]}C{u[1][0]} {u[1][1]} {u[2][0]} {u[2][1]} {u[3][0]} {u[3][1]}C{u[4][0]} {u[4][1]} {u[5][0]} {u[5][1]} {u[6][0]} {u[6][1]}Z')([(cx + q * x * k + dx, cy + (y + 126) * k + dy) for x, y in v])
def hairs(s, ds, col='#8a3f20', w=1): s.lines(ds, w, col=col, a=.75)
def tail(s, d, shade, glow, strokes, split):
    f = fluffy(d, split); m = s.fill(f, FUR, 1.9, k=1.12); s.wash(shade, FURD, k=.7, clip=m, soft=2.5); s.tint(glow, '#ffd9a8', .5, 5, clip=m); hairs(s, strokes, w=1.1)
def face(s, lids, mouth=0):                                      # lids: 0 open, 1 closed, 2 smiling; mouth: 0 at rest, 1 open wide, 2 full cheeks
    for q in (1, -1): ear(s, earpath(0, -126, 1, q))
    for q in (-1, 1): s.fill(f'M{q*48}-120Q{q*60}-113 {q*70}-112 {q*65}-105 {q*61}-103 {q*66}-101 {q*68}-98 {q*61}-91 {q*54}-90L{q*40}-88Z', FUR, 1.5)
    m = s.fill(HEAD, FUR, 2); s.wash('M34-162C62-146 66-112 48-94 36-82 18-80 4-80 40-96 46-134 34-162Z', FURD, k=.5, clip=m, soft=1.8)
    s.wash('M-12-172Q0-150 12-172L5-140Q0-132-5-140Z', FURD, k=.4, clip=m, soft=2)
    hairs(s, ['M-8-170q-1 7-4 12', 'M0-172q0 8 0 13', 'M8-170q1 7 4 12', 'M-46-150q-3 4-4 8', 'M46-150q3 4 4 8'])
    cheeks = 'M-54-105C-42-118-14-117 0-105 14-117 42-118 54-105 47-88 24-80 0-80S-47-88-54-105Z'
    s.base(cheeks); s.wash(cheeks, '#f9e3c4', k=.6, edge=.2)
    if mouth == 2:
        for q in (-1, 1): s.base(E(q * 34, -97, 22, 16)); s.wash(E(q * 34, -97, 22, 16), '#f9e3c4', k=.6, edge=.2); s.line(f'M{q*11}-94Q{q*20}-78 {q*38}-80 {q*52}-82 {q*57}-94', 1.5, light=False)
    for x in (-42, 42): s.wash(E(x, -104, 11, 8), '#ef8f90', k=.85, edge=.1, soft=1.6)
    for x in (-27, 27): s.tint(E(x, -127, 17.5, 18), '#ffeeda', .75, 1.2)
    for x in (-27, 27):
        if lids == 2: s.line(f'M{x-12}-120q12-15 24 0', 3, col=DARK, light=False)
        elif lids: s.line(f'M{x-12}-127q12 11 24 0', 2.6, col=DARK, light=False); s.lines([f'M{x-9}-121l-3 4', f'M{x+9}-121l3 4'], 1.2, col=DARK)
        else:
            s.base(E(x, -126, 12.5, 13.5)); s.wash(E(x, -126, 12.5, 13.5), DARK, k=1.5, edge=.2, vary=.15); s.tint(f'M{x-8.5}-122Q{x}-107 {x+8.5}-122 {x}-115 {x-8.5}-122Z', '#b0664c', .75, .9)
            s.tint(E(x - 4, -131, 4.8, 5.2), '#fffaf2', 1, .25); s.tint(E(x + 4.5, -120.5, 2, 2), '#fffaf2', .9, .2)
    s.line(f'M-38-146q8-6 17-4', 1.3, col='#8f5426'); s.line(f'M38-146q-8-6-17-4', 1.3, col='#8f5426')
    if mouth == 1: s.fill('M-9-97Q0-93 9-97 10-84 0-82-10-84-9-97Z', '#8f3040', 1.5, k=1.15); s.tint(E(0, -85.5, 5, 2.6), '#ef8f90', .9, .8)
    if mouth < 2: s.fill('M-5-95Q0-93 5-95L4.500-87Q2.500-85.500 .3-87-2-85.500-4.500-87Z', '#fffaf0', 1, k=.15); s.line('M0-94v6', .7, light=False)
    else: s.line('M-6-92q3 3 6 0 3 3 6 0', 1.6, light=False)
    s.fill('M-7.500-112Q0-116 7.500-112 6-103 0-102.500-6-103-7.500-112Z', '#cf5a68', 1.2, k=1.1); s.line('M0-102q0 5-1 7' + ('M-11-95q6 5 11 0 5 5 11 0' if not mouth else ''), 1.5, light=False)
    s.lines(['M-46-99Q-62-103-78-103', 'M-46-94Q-62-93-76-88', 'M46-99Q62-103 78-103', 'M46-94Q62-93 76-88'], .8, a=.7)
def side(s, lids=0):                                              # her head from the side, looking to the right, for running
    ear(At(s, 'rotate(-13 6 -150)'), earpath(48, -127, .92, 1)); ear(At(s, 'rotate(-17 -20 -150)'), earpath(23, -124, 1, 1))
    s.fill('M-44-118Q-58-113-68-110-64-104-59-102-65-99-68-95-60-90-52-90-54-85-54-80-44-80-30-86Z', FUR, 1.5)
    d = 'M-6-172C18-173 36-162 46-146 52-137 61-131 69-125 76-120 77-112 71-107 65-100 55-94 45-88 33-81 16-79 0-79-30-79-50-92-56-111-62-137-44-171-6-172Z'
    m = s.fill(d, FUR, 2); s.wash('M-6-172C-44-171-62-137-56-111-50-92-30-79 0-79-26-92-40-112-36-134-32-154-20-164-6-172Z', FURD, k=.5, clip=m, soft=2.4); s.wash('M8-172C28-168 40-156 46-146 54-135 62-130 70-124L62-122C48-130 34-150 8-172Z', FURD, k=.45, clip=m, soft=1.8)
    hairs(s, ['M-20-166q6 3 9 9', 'M-34-158q6 4 8 10', 'M-46-128q3 6 3 12'])
    c = 'M73-109C64-113 54-112 47-108 34-116 10-114-2-102-2-90 12-81 26-81 44-86 62-96 71-106Z'; s.base(c); s.wash(c, '#f9e3c4', k=.6, edge=.2, clip=m); s.wash(E(12, -103, 11, 8), '#ef8f90', k=.85, edge=.1, soft=1.6, clip=m)
    s.tint(E(29, -129, 16.5, 18), '#ffeeda', .75, 1.2, clip=m); s.base(E(30, -128, 11.5, 13.5)); s.wash(E(30, -128, 11.5, 13.5), DARK, k=1.5, edge=.2, vary=.15); s.tint('M23-124Q31-109 39-125 32-117 23-124Z', '#b0664c', .75, .9); s.tint(E(33, -133, 4.6, 5.2), '#fffaf2', 1, .25); s.tint(E(26, -122.5, 2, 2), '#fffaf2', .9, .2)
    s.line('M20-148q8-5 16-1', 1.3, col='#8f5426'); s.fill('M58-103L65-105 64.500-95 59-95Z', '#fffaf0', 1, k=.15); s.fill('M64-121Q71-125 77-118 77-111 70-110 64-113 64-121Z', '#cf5a68', 1.2, k=1.1); s.line('M69-110q-1 6-7 7-8 2-14-3', 1.5, light=False)
    s.lines(['M52-106Q64-99 80-99', 'M50-103Q62-93 74-88', 'M48-101Q56-90 63-81'], .8, a=.7)
def arms(s):
    for q in (-1, 1):
        s.fill(f'M{q*49}-74C{q*46}-52 {q*30}-42 {q*15}-44 {q*7}-46 {q*8}-57 {q*16}-57 {q*28}-57 {q*32}-64 {q*33}-76Z', FUR, 0, k=1.02, edge=.25); s.line(f'M{q*49}-70C{q*45}-52 {q*30}-42 {q*15}-44 {q*7}-46 {q*8}-57 {q*16}-57 {q*25}-57 {q*30}-62 {q*32}-68', 1.8, light=False); s.lines([f'M{q*10}-54l{q*4} 1', f'M{q*10}-49l{q*4} 1'], 1)
PARTS = ('tail', 'body', 'head', 'z')
def sit(s, lids, mouth=0, parts=PARTS):      # with a full or open mouth she has no acorn, and her paws are a picture of their own, so a treat fits in between. In her room she is painted in parts, which breathe by themselves
    if 'tail' in parts:
        tail(s, TAIL, 'M40-6C90 6 122-14 120-40 128-66 112-84 112-106 92-92 100-70 96-50 88-24 62-14 40-6Z', 'M78-60C92-90 78-118 84-150 92-176 122-184 140-160 148-140 140-122 130-120 132-140 116-156 104-140 96-120 106-90 100-64 94-44 82-44 78-60Z',
             ['M52-20q20 0 32-12', 'M70-30q16-6 22-22', 'M88-50q8-14 4-30', 'M82-70q4-16-2-32', 'M96-84q-4-14-2-26', 'M78-112q-4-18 2-34', 'M94-122q-2-18 8-30', 'M84-158q8-16 24-20', 'M108-162q12-8 24-2', 'M118-150q12 0 16 12', 'M136-164q10 8 10 22', 'M104-30q8-8 10-20', 'M126-124q8 2 12-4'], .62)
    if 'body' in parts:
        m = s.fill(BODY, FUR, 1.9); s.wash('M26-108C56-88 60-50 52-26 46-8 26-2 4-4 36-20 42-70 26-108Z', FURD, k=.6, clip=m, soft=1.6)
        b = s.base('M0-80C22-80 35-60 34-38 33-14 20-4 0-4S-33-14-34-38C-35-60-22-80 0-80Z'); s.wash('M0-78C20-78 32-60 32-38 31-15 18-6 0-6S-31-15-32-38C-32-60-20-78 0-78Z', '#f9e6c8', k=.7, edge=.25); s.wash('M8-70C30-60 34-20 8-6 22-24 22-50 8-70Z', '#dba97a', k=.5, clip=b, soft=2)
    if 'head' in parts: face(s, lids, mouth)
    if 'body' in parts:
        if not mouth: s.fill('M-17-58H17C20-46 12-35 0-33-12-35-20-46-17-58Z', '#c07a3f', 1.5, k=1.1); s.fill('M-20-55C-20-68-10-72 0-72S20-68 20-55C12-51-12-51-20-55Z', '#80502f', 1.5, k=1.1); s.lines(['M-10-66l5 9', 'M-2-69l5 11', 'M8-67l4 8', 'M0-72q1-5 4-7'], 1); s.wash('M4-56C14-52 16-42 6-35 12-42 10-50 4-56Z', '#8a4a22', k=.6, soft=.6)
        if not mouth: arms(s)
        for x in (-24, 24): s.fill(E(x, -4, 15, 7), '#f0a79c', 1.6, k=.95); s.lines([f'M{x-5}-7v6', f'M{x+3}-7v6'], 1)
def snug(s):                                                      # for tired days: wrapped up to her chin in a blanket, with a mug of tea, and her toes peeking out
    for x in (-22, 22): s.fill(E(x, 1, 15, 7), '#f0a79c', 1.6, k=.95); s.lines([f'M{x-5}-2v6', f'M{x+3}-2v6'], 1)
    w = 'M-40-98C-62-90-76-54-80-8-66 2-52-4-38 0-22 5-10-3 4 1 20 5 34-3 48 0 62 3 74-2 82-8 78-54 62-90 40-98 24-84-24-84-40-98Z'
    m = s.fill(w, '#8fb8b3', 2, k=1.05); c0, a0 = s.c.copy(), s.a.copy()
    for x in (-60, -34, -8, 18, 44, 66): s.line(f'M{x*.5} -92C{x*.86}-66 {x*1.02}-34 {x*1.08} 2', 4.6, col='#f7ecd9', a=.55, light=False)
    for y in (-76, -52, -28): s.line(f'M-82 {y+10}Q0 {y+22} 82 {y+10}', 4.6, col='#f7ecd9', a=.5, light=False)
    for y in (-68, -44, -20): s.line(f'M-82 {y+10}Q0 {y+22} 82 {y+10}', 1.6, col='#d9788a', a=.7, light=False)
    s.c = c0 + (s.c - c0) * m[..., None]; s.a = a0 + (s.a - a0) * m                       # the pattern stays on the cloth
    s.wash('M30-92C66-80 78-40 82-8 66 2 50 0 40 0 58-30 52-66 30-92Z', '#4f7f80', k=.5, clip=m, soft=3)
    s.wash('M34-88C22-56-2-28-34 0L-24 3C8-24 32-52 42-84Z', '#4f7f80', k=.6, clip=m, soft=2); s.line('M36-90C24-56 0-28-36 0', 1.9, light=False)
    s.fill('M-42-98C-24-84 24-84 42-98 48-90 46-82 38-78 18-68-18-68-38-78-46-82-48-90-42-98Z', '#a9ccc6', 1.7, k=1)
    s.lines([f'M{x} {-4 + (x % 3)}l{-.8} 8' for x in range(-74, 80, 8) if abs(abs(x) - 22) > 14], 1.5, col='#f7ecd9', light=False)
    s.line('M13-58C27-62 27-40 12-43', 3.4, col='#c9576c', light=False); s.fill('M-15-64H15C16-50 14-38 9-35Q0-32-9-35C-14-38-16-50-15-64Z', '#e88a98', 1.7, k=1); s.fill(E(0, -64, 15, 3.6), '#a8683a', 1.4, k=1.1); s.tint('M0-41C-9-47-8-55-3.500-55-1.500-55 0-53 0-51.500 0-53 1.500-55 3.500-55 8-55 9-47 0-41Z', '#fff4e6', .95, .3)
    for q in (-1, 1): s.fill(f'M{q*31}-60C{q*24}-64 {q*13}-60 {q*11}-53 {q*10}-46 {q*18}-42 {q*26}-44 {q*34}-47 {q*36}-56 {q*31}-60Z', FUR, 1.7, k=1.02); s.lines([f'M{q*14}-53l{q*4} 1', f'M{q*14}-48l{q*4} 0'], 1)
def curl(s, parts):
    if 'body' in parts:
        body = 'M-34-2C-44-60 10-84 52-80 88-76 106-48 100-22 96 0 70 6 30 6 0 6-30 6-34-2Z'
        m = s.fill(body, FUR, 2, k=1.05); s.wash('M2-60C40-70 66-40 62 4L20 5C30-20 20-44 2-60Z', FURD, k=.75, clip=m, soft=3); hairs(s, ['M22-40q9 4 13 12', 'M20-24q9 3 13 10', 'M42-30q6 6 7 14'])
        tail(s, 'M66 8C74-14 70-36 50-44 34-50 20-42 8-46-8-52-6-78 14-92 42-112 92-104 112-68 128-38 122-8 104 10Z', 'M70 8C78-16 76-44 52-52 34-56 20-48 8-50 16-40 34-42 46-36 60-28 62-10 60 8Z', 'M18-80C44-100 88-90 102-60 110-36 106-14 98 2 90-10 98-40 80-60 62-78 40-70 18-64Z',
             ['M100-2q6-16 2-32', 'M88 0q4-20-4-36', 'M104-44q-4-16-16-26', 'M84-48q-8-12-22-16', 'M80-80q-14-10-30-10', 'M58-70q-14-6-28-2', 'M40-88q-14 0-24 10', 'M26-66q-10 0-16 8', 'M112-20q2-10 0-18', 'M78-14q2-10-2-18'], .001)
    if 'head' in parts:
        for q in (1, -1): ear(s, earpath(-46, -42, .74, q, 0, 0))
        for q in (-1, 1): s.fill(f'M{-46+q*42}-38Q{-46+q*53}-32 {-46+q*62}-31 {-46+q*57}-25 {-46+q*53}-23 {-46+q*58}-21 {-46+q*60}-18 {-46+q*53}-11 {-46+q*46}-10L{-46+q*34}-8Z', FUR, 1.5)
        H = 'M-46-85C-24-86-4-76 4-56 10-40 6-20-8-8-20 1-34 2-46 2S-76 0-86-9C-100-22-102-42-94-58-86-76-66-85-46-85Z'
        m = s.fill(H, FUR, 2); s.wash('M-14-78C10-62 12-28-8-8-18 2-34 2-46 2-10-10-4-50-14-78Z', FURD, k=.45, clip=m, soft=1.8); hairs(s, ['M-54-84q0 7-3 11', 'M-46-85q0 8 0 12', 'M-38-84q1 7 4 11'])
        ch = 'M-93-26C-82-38-58-37-47-26-36-37-12-38-1-26-8-8-26 0-47 0S-86-8-93-26Z'; s.base(ch); s.wash(ch, '#f9e3c4', k=.6, edge=.2)
        for x in (-83, -11): s.wash(E(x, -25, 10, 7), '#ef8f90', k=.85, edge=.1, soft=1.5)
        s.lines(['M-83-43q11 10 22 0', 'M-34-43q11 10 22 0'], 2.5, col=DARK, light=False); s.lines(['M-81-38l-3 4', 'M-63-38l3 4', 'M-32-38l-3 4', 'M-14-38l3 4'], 1.1, col=DARK)
        s.fill('M-54-31Q-47-35-40-31-42-23-47-22.500-52-23-54-31Z', '#cf5a68', 1.1, k=1.1); s.line('M-57-16q5 4 10 0 5 4 10 0', 1.4, light=False)
        s.fill('M-4 8C-8-4 4-12 18-9 30-6 32 4 28 10Z', FUR, 1.7); s.lines(['M4-6q-3 4-2 9', 'M12-7q-2 4-1 9'], 1)
    if 'z' in parts:
        for x, y, k in ((22, -122, .8), (42, -141, 1.1), (68, -166, 1.5)): s.line(f'M{x} {y}h{11*k}l{-10*k} {13*k}h{11*k}', 2.3 * k ** .5, col='#fff4e6', light=False, a=.95)

# ---- the room ----
def bg(s, up=0):      # up: how much higher the ceiling hangs, for tablets held sideways; above it there is only earth
    lift = lambda d: (Path(d) * f'translate(0 {-up})').d(); wall = f'M-800 {-up}H1600V332H-800Z'; s.a[:] = 1
    s.wash(wall, '#d98591', k=1, edge=0, vary=.32, pool=(0, .1)); s.wash('M-800 200H1600V332H-800Z', '#c96f7f', k=.5, edge=0, soft=30, vary=.5)
    light = np.exp(-(((np.arange(s.W) / s.S + s.x - 330) / 330) ** 2))[None, :] * np.exp(-(((np.arange(s.H) / s.S + s.y - 230 + up * .3) / (170 + up * .5)) ** 2))[:, None]
    s.c = s.c + (rgb('#ffe3c4') - s.c) * (.34 * light * (1 + .25 * s.n(30)))[..., None].clip(0, 1)
    r = np.random.default_rng(4)                                                                                  # hand-painted sprigs, like old wallpaper
    for j, y in enumerate(range(78 - up // 62 * 62, 326, 62)):
        for x in range(-780 + (j % 2) * 48, 1600, 96):
            x2, y2 = x + r.normal(0, 5), y + r.normal(0, 4)
            for a, b, c, d in ((-7, -5, -13, -13), (7, -8, 13, -16), (0, -12, 0, -23)): s.wash(f'M{x2+a*.2} {y2+b*.4}Q{x2+a-4} {y2+b-6} {x2+c} {y2+d}Q{x2+a+5} {y2+b} {x2+a*.2} {y2+b*.4}Z', '#c25f74', k=.55, edge=.3)
            s.line(f'M{x2} {y2+7}q1-8 0-14', .8, col='#b04f66', a=.55); s.wash(E(x2 + 11, y2 + 2, 2.6), '#ffd9b0', k=.1)
    roof = 'M-800-10H1600V34Q1500 12 1370 30T1130 24 960 36 800 20Q700 46 590 24T370 28 170 20 0 34Q-120 14-260 32T-520 22-800 36Z'
    if up: roof = lift(roof.replace('M-800-10H1600V34', 'M-800-900H1600V34'))
    m = s.mask(roof, amp=2.5); s.base(None, m=m); s.wash(roof, '#a5566a', k=1.15, m=m, vary=.14, edge=.4); s.line(roof, 1.6, a=.7, lost=.3)
    for d in ('M98 22q8 28-7 46 8 8 2 18', 'M494 26q-8 34 12 52 6 14-2 36', 'M-210 26q10 26-4 52', 'M940 30q10 30-6 58', 'M1180 24q-8 26 6 44', 'M-430 24q-6 24 6 40', 'M500 60q-10 6-12 16', 'M94 48q9 3 12 12'): s.line(lift(d) if up else d, 3.6, col='#8d4458', light=False, a=.85)
    fl = 'M-800 330H1600V980H-800Z'; m = s.mask(fl, amp=.6); s.base(None, m=m); s.wash(fl, '#b67a58', k=1.05, m=m, edge=.1, vary=.35, pool=(0, .25))
    ys = [330, 362, 400, 446, 500, 566, 646, 740, 850, 980]
    for i in range(9):
        x = -800 + (i * 137) % 210
        while x < 1600:
            L = r.uniform(170, 300); p = f'M{x} {ys[i]}H{x+L}V{ys[i+1]}H{x}Z'; s.wash(p, r.choice(['#c98f69', '#a96b4c', '#bd8260', '#9d6048']), k=r.uniform(.15, .5), edge=.2)
            s.line(f'M{x} {ys[i]+1}L{x+r.normal(0,1.5)} {ys[i+1]-1}', 1.3, col='#6d3c30', a=.8)
            for _ in range(2): gx, gy = x + r.uniform(20, L - 60), r.uniform(ys[i] + 8, ys[i + 1] - 8); s.line(f'M{gx} {gy}q{r.uniform(15,30)} {r.normal(0,3)} {r.uniform(35,60)} 0', .8, col='#7d4a3a', a=.45)
            x += L
        s.line(f'M-800 {ys[i]}Q-400 {ys[i]+1.5} 0 {ys[i]}T800 {ys[i]}T1600 {ys[i]}', 1.8 if i else 2.6, col='#5f332b', a=.85)
def frame(s):
    s.tint(E(156, 188, 88), '#7a3548', .35, 5); s.a *= 1 - s.mask(E(150, 180, 74), rough=0); m = s.mask(E(150, 180, 86)) * (1 - s.mask(E(150, 180, 70)))
    s.base(None, m=m); s.wash(None, '#b27750', m=m, k=1.05); s.wash('M190 104A88 88 0 0 1 150 268L150 250A70 70 0 0 0 180 116Z', '#7d4a35', k=.6, clip=m, soft=2)
    s.line(E(150, 180, 86), 2.1); s.line(E(150, 180, 70), 1.7); s.lines([f'M{150+78*np.cos(a)} {180+78*np.sin(a)}q{9*-np.sin(a+.1)} {9*np.cos(a+.1)} {17*-np.sin(a+.2)} {17*np.cos(a+.2)}' for a in np.arange(.2, 6.2, .52)], .9, col='#7d4a35', a=.7)
    for d in ('M146 110H155V250H146Z', 'M80 176H220V185H80Z'): s.fill(d, '#b27750', 1.5)
    s.fill('M66 262Q150 257 234 262L230 276Q150 280 70 276Z', '#a96b48', 1.9); s.lines(['M90 268q30-3 55 0', 'M165 270q25-2 45-1'], .9, col='#7d4a35')
SKY = dict(night=('#5a5f97', '#39407c'), dawn=('#f9cda2', '#f29d94'), day=('#a5d6e6', '#6fb7d6'), dusk=('#f4a58d', '#8e6fae'))
def sky(s, k):
    a, b = SKY[k]; d = 'M70 100H230V260H70Z'; s.a[:] = 1; q = .62 if k == 'day' else .85 if k != 'night' else 1; s.wash(d, a, k=q, edge=0, vary=.35); s.wash('M70 90H230V190H70Z', b, k=.95 * q, edge=0, soft=16, vary=.5)
    if k == 'night':
        s.tint(E(184, 142, 25), '#fff0b8', .3, 5); s.tint('M186 126a17 17 0 1 0 14 27 15 15 0 0 1-14-27Z', '#fff3cf', 1, .3)
        for x, y, r in ((106, 142, 2), (132, 124, 1.6), (166, 148, 1.8), (122, 168, 1.4), (100, 172, 1.2), (142, 146, 1.2), (206, 172, 1.4), (172, 118, 1.3)): s.tint(E(x, y, r), '#fff6dc', 1, .3)
    else:
        x, y = (188, 138) if k == 'day' else (118, 196); s.tint(E(x, y, 26), '#fff2c4', .55, 7); s.tint(E(x, y, 15), '#fff0b0', .95, .8)
        for cx, cy in (((112, 140), (176, 178)) if k == 'day' else ((176, 140), (112, 128))): s.tint(f'M{cx-24} {cy+6}q2-10 12-9 4-10 14-6 10-4 13 5 11 0 11 10-26 4-50 0Z', '#fffaf3', .75, 1.2)
def hills(s, k):
    A, B, T = dict(winter=('#cdd9ea', '#e9eff6', '#5e8d86'), spring=('#a8cf97', '#86bd7c', '#e79db0'), summer=('#9cc486', '#6fa869', '#4f8a5c'), autumn=('#e2b57c', '#cf8c55', '#c4613f'))[k]
    s.fill('M60 228Q108 188 160 216T244 206V274H60Z', A, 1.1, k=.85); s.fill('M60 242Q120 216 178 238T244 230V274H60Z', B, 1.2, k=.7 if k == 'winter' else 1)
    for x, y, h in ((102, 236, 34), (192, 238, 28), (178, 240, 18)):
        if k in ('winter', 'summer'):
            s.line(f'M{x} {y}v-8', 2.2, col='#6b4a40'); s.fill(f'M{x} {y-h}L{x+h*.32} {y-h*.55}L{x+h*.22} {y-h*.55}L{x+h*.42} {y-5}H{x-h*.42}L{x-h*.22} {y-h*.55}L{x-h*.32} {y-h*.55}Z', T, 1.1, k=1.1)
            if k == 'winter': s.tint(f'M{x} {y-h}l{h*.2} {h*.28}-{h*.18}-{h*.06}-{h*.2} {h*.08}Z', '#ffffff', .9, .4)
        else: s.line(f'M{x} {y}v-{h*.5}', 1.8, col='#6b4a40'); s.fill(E(x, y - h * .68, h * .34, h * .36), T, 1.1)
def nestback(s):
    s.tint(E(406, 424, 142, 13), '#4a2030', .42, 4); s.fill(E(400, 356, 128, 27), '#8d5c35', 1.9, k=1.2); s.fill(E(400, 354, 113, 19), '#f1a7aa', 1.6); s.wash(E(400, 360, 96, 11), '#c96f7f', k=.4, soft=4); s.lines(['M308 350q20 8 44 9', 'M450 361q28-2 42-10'], 1, col='#b04f66')
def nest(s):
    d = 'M272 354Q400 406 528 354C530 372 529 388 524 398 510 414 470 428 400 430S290 414 276 398C271 388 270 372 272 354Z'; m = s.fill(d, '#d79c57', 2.1, k=1.05); s.wash('M462 380Q506 370 528 354 530 390 520 404 490 426 420 430 474 410 462 380Z', '#96602f', k=.65, clip=m, soft=3)
    r = np.random.default_rng(2)
    f = lambda x, t: (354 + 26 * (1 - ((x - 400) / 128) ** 2)) * (1 - t) + (400 + 30 * (1 - ((x - 400) / 128) ** 2)) * t
    for i, t in enumerate((.24, .44, .64, .84)):
        for x in np.arange(284 + (i % 2) * 9, 508, 18): s.line(f'M{x} {f(x,t)}Q{x+7} {f(x+7,t)-5} {x+14} {f(x+14,t)}', 1.25, col='#7a4722', a=.8, light=False)
    rim = 'M266 350Q400 404 534 350 538 356 535 363 400 417 265 363 262 356 266 350Z'; s.fill(rim, '#e4b06c', 1.9)
    s.lines([f'M{x} {356+24.5*(1-((x-400)/130)**2)+r.normal(0,.6)}q5 3 9 9' for x in range(276, 524, 13)], 1.2, col='#7a4722', a=.8)

# ---- things to collect ----
def lights(s):
    s.line('M2 30Q135 92 270 34Q400 98 530 34Q665 92 798 30', 1.9, light=False)
    for i, (x, y) in enumerate(((60, 50), (135, 61), (210, 51), (330, 57), (400, 66), (470, 57), (595, 53), (665, 62), (738, 51))):
        c = ('#ffd76f', '#ff9f8f', '#ffe9a6')[i % 3]; s.tint(E(x, y + 14, 24), c, .5, 6); s.fill(f'M{x-3.5} {y}h7v6h-7Z', '#6b4048', 1.1); s.fill(f'M{x-4} {y+6}C{x-13} {y+14} {x-7} {y+27} {x} {y+28}S{x+13} {y+14} {x+4} {y+6}Z', c, 1.4, k=.9); s.tint(E(x - 3, y + 14, 2, 3.5), '#fffdf4', .9, .5)
def tea(s):
    s.tint(E(622, 386, 62, 8), '#4a2030', .38, 4); m = s.fill('M564 336C572 356 570 372 560 388 580 397 650 398 668 387 656 372 654 356 664 336Z', '#a5694a', 1.9); s.wash('M626 340q14 24 6 54l36-6q-14-18-6-52Z', '#6e3f30', k=.6, clip=m, soft=2); s.lines(['M580 352q3 16-1 30', 'M600 354q2 16 0 36', 'M622 356q-2 14 2 32', 'M644 352q-2 16 4 30'], 1, col='#6e3f30')
    s.fill(E(614, 335, 53, 13), '#e6bd8c', 1.8); s.lines([E(614, 335, 34, 7.5), E(612, 335, 17, 3.5)], .9, col='#a5694a', lost=.4)
    s.fill('M580 316C565 314 558 301 552 290L560 286C565 296 571 301 580 301Z', '#fbeadf', 1.6, k=.8); s.line('M620 302q18-3 17 9-2 11-17 10', 5.6, light=False); s.line('M620 302q18-3 17 9-2 11-17 10', 3.3, col='#fbefe6', light=False, a=1)
    m = s.fill('M574 306C574 288 588 286 598 286S622 288 622 306C626 322 618 331 612 332H584C577 331 570 322 574 306Z', '#fbeadf', 1.8, k=.7); s.wash('M608 288C630 294 626 328 610 332 616 318 616 302 608 288Z', '#d69aa0', k=.55, clip=m, soft=2)
    for x, y in ((590, 308), (602, 318), (606, 302)): s.wash(E(x, y, 4.5), '#dd5f78', k=.95); s.wash(E(x, y, 1.5), '#ffd76f', k=.1); s.line(f'M{x+4} {y+3}q4 0 5 4', .9, col='#5f8f63')
    s.fill(E(598, 287, 18, 4.5), '#f3d3cd', 1.4); s.fill(E(598, 280, 4.5), '#dd5f78', 1.3); s.fill('M637 314H660Q660 328 648 330 638 328 637 314Z', '#ffd76f', 1.6); s.line('M660 317q8 0 6 6-3 4-8 3', 1.5); s.lines(['M644 306q-5-6 0-12 4-6 0-11', 'M654 306q-5-6 0-12 4-6 0-11'], 1.6, col='#fff6ea', a=.8, light=False)
def fern(s):
    s.tint(E(96, 394, 40, 6), '#4a2030', .38, 3.5); r = np.random.default_rng(3)
    for i, (x, y, cx, cy) in enumerate(((20, 306, 44, 270), (48, 266, 66, 280), (160, 318, 128, 282), (144, 276, 116, 270), (98, 250, 92, 286), (74, 254, 80, 290), (124, 256, 106, 280))):
        P = [np.array(((1 - t) ** 2 * 90 + 2 * t * (1 - t) * cx + t * t * x, (1 - t) ** 2 * 344 + 2 * t * (1 - t) * cy + t * t * y)) for t in np.linspace(.12, 1, 11)]
        for j in range(10):
            p, v = P[j], P[j + 1] - P[j]; v = v / np.hypot(*v); n = np.array((-v[1], v[0])); L = 17 * (1 - j / 13)
            for q in (-1, 1): e = p + n * q * L + v * L * .7; a = p + v * 5 + n * q * L * .35; b = p + n * q * L * .7 + v * -1; c = '#74ad72' if (i + j) % 3 else '#4f8f62'; s.fill(f'M{p[0]} {p[1]}Q{a[0]} {a[1]} {e[0]} {e[1]}Q{b[0]} {b[1]} {p[0]} {p[1]}Z', c, .9, k=1.05)
        s.line(f'M90 344Q{cx} {cy} {x} {y}', 1.7, col='#3d6e4b')
    m = s.fill('M58 342H122L113 388Q90 396 67 388Z', '#eab39a', 1.9); s.wash('M98 342H124L113 390 92 394Q104 370 98 342Z', '#b8705c', k=.6, clip=m, soft=2); s.fill('M52 334Q90 330 128 334L126 347Q90 351 54 347Z', '#f2c4ac', 1.8); s.line('M66 366q6-5 12 0t12 0 12 0 12 0', 1.5, col='#fff3e6', a=.9, light=False)
def rug(s):
    for a, b, c, k in ((238, 35, '#e98f9b', .85), (206, 29, '#ffe0b0', .8), (170, 23, '#7fb39c', .85), (134, 17, '#fbeadf', .7)): s.fill(E(400, 402, a, b), c, 1.4 if a < 230 else 1.9, k=k)
    for t in np.arange(0, 6.28, .16): x, y = 400 + 238 * np.cos(t), 402 + 35 * np.sin(t); s.line(f'M{x} {y}l{8*np.cos(t)} {4+3*np.sin(t)}', 1.7, col='#c25f74', light=False)
    for t in np.arange(0, 6.28, .26): s.wash(E(400 + 222 * np.cos(t), 402 + 32 * np.sin(t), 3.6, 2.2), '#a83f5a', k=.7)
def quilt(s):
    top = lambda x: 352 + 50 * (1 - ((x - 400) / 118) ** 2) * .52; bot = lambda x: 400 + 34 * (1 - ((x - 400) / 126) ** 2)
    xs = np.linspace(286, 514, 8); C = ['#ffd98a', '#f1a0a6', '#fbeadf', '#8fbfa6']
    for i in range(7):
        for j in range(2):
            f = lambda x, t: top(x) * (1 - t) + bot(x) * t; a, b, t0, t1 = xs[i], xs[i + 1], j / 2, (j + 1) / 2; c = C[(i + j * 2) % 4]
            s.fill(f'M{a} {f(a,t0)}Q{(a+b)/2} {f((a+b)/2,t0)+.8} {b} {f(b,t0)}L{b} {f(b,t1)}Q{(a+b)/2} {f((a+b)/2,t1)+.8} {a} {f(a,t1)}Z', c, 1, k=.95); x, y = (a + b) / 2, f((a + b) / 2, (t0 + t1) / 2)
            if (i + j) % 2: s.wash(E(x, y, 4.5), '#c94f69', k=.75)
            else: s.lines([f'M{x-6} {y-4}l5 7', f'M{x} {y-5}l5 7'], 1.1, col='#a86a72')
    s.line('M284 353Q400 405 516 353L524 400Q400 468 276 400Z', 1.9); s.lines([f'M{x} {bot(x)-1}q3 5 0 9' for x in range(282, 520, 9)], 1.4, col='#c94f69')
def shelf(s):
    s.tint('M580 216H762V226H580Z', '#7a3548', .4, 4); s.lines(['M600 214v12q6 6 12 0', 'M730 214v12q6 6 12 0'], 2.4); s.fill('M572 202Q664 199 760 202V215Q664 218 572 215Z', '#b27750', 1.9); s.lines(['M590 209q40-3 80 0', 'M690 210q30-3 55-1'], .9, col='#7d4a35')
    for x, h, w, c in ((584, 48, 18, '#ffd98a'), (603, 58, 15, '#8d4a62'), (619, 44, 20, '#f1a0a6'), (640, 54, 14, '#7fae98'), (655, 40, 17, '#fbeadf')):
        s.fill(f'M{x} {202-h}Q{x+w/2} {200-h} {x+w} {202-h}V202H{x}Z', c, 1.5); s.lines([f'M{x+2} {210-h}h{w-4}', f'M{x+2} {214-h}h{w-4}', f'M{x+2} 194h{w-4}'], .9)
    s.fill('M677 163L692 157 708 199 694 203Z', '#e98f9b', 1.5); s.line('M682 170l13-5M691 194l13-5', .9); s.line('M722 180q-3-14-15-17M724 180q3-18 15-20M723 180q0-12-3-24', 1.4, col='#4f8f62')
    for x, y in ((706, 162), (740, 158), (719, 153), (712, 172), (735, 169)): s.fill(E(x, y, 6, 4), '#74ad72', .9)
    s.fill('M713 180H734Q738 194 731 202H717Q709 194 713 180Z', '#fbeadf', 1.5, k=.75); s.line('M715 190q4-3 8 0t9 0', 1.1, col='#dd5f78')
def lamp(s):
    s.tint(E(722, 330, 74), '#ffd76f', .42, 15); s.tint(E(722, 388, 40, 7), '#4a2030', .35, 4); m = s.fill('M706 334C710 360 706 376 696 388 716 397 732 397 750 388 739 376 734 360 738 334Z', '#fbe4bb', 1.8, k=.8); s.wash('M728 336q2 32 4 58l20-6q-14-18-14-54Z', '#c99a5f', k=.6, clip=m, soft=2); s.lines(['M704 342q-2 7-6 8M716 344v9M730 344q1 6 4 9'], 1, col='#a5784a')
    m = s.fill('M662 338C664 296 690 274 722 274S780 296 782 338C764 348 744 351 722 351S680 348 662 338Z', '#e8596c', 2.1); s.wash('M740 278C778 290 784 322 782 340 768 348 752 350 738 350 764 330 762 300 740 278Z', '#a02d49', k=.6, clip=m, soft=3); s.wash('M690 340Q722 352 756 341L752 350H694Z', '#ffd76f', k=.5, clip=m, soft=2)
    for x, y, a, b in ((698, 304, 12, 9), (735, 293, 8, 6.5), (724, 325, 9, 7), (760, 320, 7, 6.5), (680, 328, 6, 5)): s.base(E(x, y, a, b)); s.wash(E(x, y, a, b), '#fdeedd', k=.5); s.line(E(x, y, a, b), 1, lost=.4)
    s.line('M680 304q8-14 20-20', 2, col='#ffd9d0', a=.8)
def record(s):
    s.tint(E(222, 380, 50, 7), '#4a2030', .38, 4); s.fill('M232 343C245 326 243 309 224 304L227 296C252 302 254 328 241 345Z', '#e9b04f', 1.6)
    m = s.fill('M236 304C212 306 192 316 176 332 166 306 172 280 194 262 206 282 222 292 240 294Z', '#ffd98a', 1.9); s.wash('M238 304C212 306 192 316 176 332 172 322 172 314 174 308 198 304 220 300 240 298Z', '#cf8a35', k=.7, clip=m, soft=2); s.fill('M176 332C166 308 172 282 194 262 200 288 194 314 176 332Z', '#a5662f', 1.6, k=1.1); s.lines(['M232 299q-22 3-38 14', 'M228 296q-16-4-28-16'], 1, col='#a5662f')
    m = s.fill('M174 346Q218 340 264 346V376Q218 386 174 376Z', '#a5694a', 1.9); s.wash('M240 344H266V378L236 382Z', '#6e3f30', k=.55, clip=m, soft=2); s.lines(['M184 356q26-3 50-1M206 371q20 1 44-1'], .9, col='#6e3f30'); s.fill(E(218, 343, 38, 8), '#4b2b3a', 1.6, k=1.1); s.lines([E(218, 343, 28, 5.5), E(218, 343, 20, 4)], .7, col='#c08a9a', lost=.5); s.fill(E(218, 343, 10, 2.8), '#e98f9b', .9); s.fill(E(192, 365, 4.5), '#ffd76f', 1.2)
def moon(s):
    s.line('M300 0v86M262 60v32M338 60v44', 1.3); s.line('M256 61q44-4 88 0', 2.6, col='#7d4a35', light=False); s.tint(E(302, 114, 34), '#ffe9a6', .4, 7); m = s.fill('M308 84C286 84 272 100 273 117 275 136 292 146 310 141 318 139 324 134 327 128 308 128 298 104 308 84Z', '#ffe39a', 1.9, k=.9); s.wash('M276 124C284 142 306 146 326 129 310 134 292 134 276 124Z', '#e0a04a', k=.6, clip=m, soft=1.5); s.line('M285 112q4 4 8 0', 1.5, light=False); s.wash(E(284, 121, 4, 3), '#ef8f90', k=.7, soft=.8)
    st = lambda x, y, k: 'M' + 'L'.join(f'{x+k*(1 if i%2==0 else .48)*np.sin(i*np.pi/5)} {y-k*(1 if i%2==0 else .48)*np.cos(i*np.pi/5)}' for i in range(10)) + 'Z'
    s.fill(st(262, 103, 13), '#fbeadf', 1.5, k=.8); s.fill(st(338, 115, 13), '#ffd98a', 1.5)
def snail(s):
    s.tint(E(582, 428, 50, 5), '#4a2030', .38, 3); m = s.fill('M534 427C536 416 546 413 556 413H596C606 410 606 400 608 390 612 380 628 380 632 390 636 402 632 416 622 423 610 430 560 429 534 427Z', '#f4cfae', 1.8); s.wash('M606 424C628 420 636 404 632 390 640 410 632 428 600 429Z', '#c98a6e', k=.55, clip=m, soft=1.5)
    s.line('M614 386q-1-9-4-14M626 385q2-9 6-13', 1.8); s.fill(E(609, 370, 3.6), DARK, 0, k=1.5); s.fill(E(633, 371, 3.6), DARK, 0, k=1.5)
    m = s.fill(E(574, 398, 26, 25), '#b48bc4', 1.9); s.wash('M588 376A26 26 0 0 1 574 424Q600 402 588 376Z', '#75508f', k=.6, clip=m, soft=2); s.line('M574 401q-1-7 6-7 9 2 8 12-4 12-17 9-14-6-10-21 7-13 21-10', 2.1, light=False); s.line('M616 401q4 3 7-1', 1.4, light=False); s.wash(E(614, 398, 4, 2.6), '#ef8f90', k=.7, soft=.6); s.fill('M560 378q6-10 14-4 8-8 14 1 0 6-14 7-13 1-14-4Z', '#dd5f78', 1.2)
def nut(s):
    m = s.fill('M16 29C6 27 3 20 4 12H28C29 20 26 27 16 29Z', '#d89149', 1.1); s.wash('M20 12H29C29 21 26 27 17 29 21 24 22 18 20 12Z', '#8f5426', k=.7, clip=m, soft=.6); s.fill('M3 14C2 7 8 4 16 4S30 7 29 14C24 16 8 16 3 14Z', '#8d5a36', 1.1); s.line('M16 4q0-2 2-3', 1.3); s.lines(['M9 7l2 6', 'M15 6l1 8', 'M21 7l-1 6'], .6); s.tint('M9 17q0 4 2 7l1.500-.500q-2-3-2-6.500Z', '#fff0d8', .8, .3)

# ---- small paintings for the tiles, each on a 64 x 64 square. No soft glow around them: on the dark look it turns into a brown stain ----
def i_today(s):
    m = s.fill('M14 8H49Q52 8 52 11V53Q52 56 49 56H14Z', '#fbeadf', 1.7, k=.6); s.wash('M44 9H52V55H20Q46 48 44 9Z', '#d9a58c', k=.45, clip=m, soft=2); s.fill('M10 11Q10 7 14 7H20V57H14Q10 57 10 53Z', '#dd5f78', 1.7, k=1.05); s.lines(['M27 19h17', 'M27 28h13'], 1.5, col='#a86a72', light=False); s.line('M27 42l6 7 13-16', 4, col='#4f8f62', light=False, a=1)
def i_care(s):
    m = s.fill('M37 8C20 8 9 20 10 34 11 48 23 57 37 55 46 54 52 49 55 43 38 45 27 27 37 8Z', '#ffe08f', 1.8, k=.95); s.wash('M12 40C18 54 40 58 55 43 42 50 24 50 12 40Z', '#dd9a44', k=.65, clip=m, soft=1.6); s.line('M18 33q4 4 8 0', 1.7, light=False); s.wash(E(19, 41, 3.8, 2.8), '#ef8f90', k=.8, soft=.8)
    s.fill('M50 11l2.500 6 6 1-4.500 4 1.500 6-5.500-3-5.500 3 1.500-6-4.500-4 6-1Z', '#fbeadf', 1.4, k=.8)
def i_supp(s):
    m = s.fill('M14 22Q14 17 20 17H38Q44 17 44 22V52Q44 57 39 57H19Q14 57 14 52Z', '#d98a3c', 1.8, k=1.05); s.wash('M36 18H44V57H22Q40 48 36 18Z', '#8a4a1c', k=.55, clip=m, soft=2); s.fill('M17 7H41V17H17Z', '#fbeadf', 1.6, k=.8); s.lines(['M23 9v6', 'M29 9v6', 'M35 9v6'], 1.1, col='#a86a72'); s.fill('M14 28H44V46H14Z', '#fbeadf', 1.3, k=.55)
    s.fill('M22 41C21 33 27 30 36 31 37 39 31 44 22 41Z', '#74ad72', 1.3, k=1.05); s.line('M23 41q5-5 9-7', 1, col='#3d6e4b', light=False); s.tint('M18 20h3v6h-3Z', '#fff4de', .7, .5)
    m = s.fill('M45 45L55 38Q60 36 62 41 63 45 59 48L50 55Q45 57 43 53 42 48 45 45Z', '#fbeadf', 1.6, k=.6); s.wash('M52 40L55 38Q60 36 62 41 63 45 59 48L56 50Z', '#dd5f78', k=1.15, clip=m); s.line('M52 40l4 9', 1.2, light=False)
def i_jar(s):
    body = 'M17 18H47Q55 24 55 33V50Q55 58 47 58H17Q9 58 9 50V33Q9 24 17 18Z'; s.base(body); s.wash(body, '#dcecef', k=.45)
    heart = lambda x, y, k: f'M{x} {y+7*k}C{x-7*k} {y+2*k} {x-9*k} {y-2*k} {x-8*k} {y-5*k} {x-7*k} {y-9*k} {x-2*k} {y-9*k} {x} {y-5*k} {x+2*k} {y-9*k} {x+7*k} {y-9*k} {x+8*k} {y-5*k} {x+9*k} {y-2*k} {x+7*k} {y+2*k} {x} {y+7*k}Z'
    star = lambda x, y, k: 'M' + 'L'.join(f'{x+k*(1 if i%2==0 else .5)*np.sin(i*np.pi/5)} {y-k*(1 if i%2==0 else .5)*np.cos(i*np.pi/5)}' for i in range(10)) + 'Z'
    for d, c in ((heart(20, 50, .75), '#ee7d8d'), (star(33, 50, 7), '#ffd76f'), (heart(45, 50, .75), '#8fbfa6'), (star(20, 37, 6), '#b48bc4'), (heart(33, 37, .8), '#dd5f78'), (star(46, 37, 6), '#ffb46b')): s.fill(d, c, 1.2, k=1.05)
    s.line(body, 1.9); s.fill('M15 8Q32 5 49 8V18Q32 21 15 18Z', '#dd5f78', 1.8, k=1.05); s.lines(['M21 9v8', 'M27 8.500v9', 'M33 8v9.500', 'M39 8.500v9'], .9, col='#8f2f48'); s.line('M14 30q-1 8 0 16', 2.4, col='#ffffff', a=.85, light=False)
def i_me(s):
    m = s.fill('M32 56C13 44 6 34 7 22 9 9 24 7 32 19 40 7 55 9 57 22 58 34 51 44 32 56Z', '#ee7d8d', 1.9, k=1.05); s.wash('M50 12C60 20 58 40 32 56 48 38 52 28 50 12Z', '#b23c58', k=.6, clip=m, soft=2); s.lines(['M19 28q3.500 4 7 0', 'M38 28q3.500 4 7 0'], 2, light=False); s.line('M28 34q4 4 8 0', 1.6, light=False)
    for x in (17, 47): s.wash(E(x, 35, 3.6, 2.6), '#c8405c', k=.6, soft=.8)
    s.tint('M14 18q2-5 7-5l1 3q-4 0-6 4Z', '#fff4ee', .85, .4)
def i_study(s):
    s.fill('M13 47H46V56H17Q10 56 10 51Z', '#fbeadf', 1.5, k=.7); m = s.fill('M10 13Q10 8 15 8H46V48H16Q10 48 10 53Z', '#7fae98', 1.8, k=1.05); s.wash('M38 9H46V48H22Q40 40 38 9Z', '#3f7564', k=.55, clip=m, soft=2); s.fill('M19 17H37V27H19Z', '#fbeadf', 1.2, k=.6); s.line('M23 22h10', 1.3, light=False)
    s.fill('M52 16L58 20 45 49 38 54 39 46Z', '#ffd46b', 1.5); s.fill('M52 16L54 12 60 15.500 58 20Z', '#e98f9b', 1.3); s.fill('M39 48L38 54 43 50.500Z', '#5b3438', .8)
def i_hobby(s):
    m = s.fill('M31 9C14 9 5 20 6 33 7 46 18 55 30 54 38 53 33 45 38 41 43 38 51 44 56 37 62 25 50 9 31 9Z', '#e6b67e', 1.9); s.wash('M44 11C58 18 62 30 55 39 50 44 42 38 37 42 33 46 37 53 30 54 26 46 50 40 44 11Z', '#a5662f', k=.5, clip=m, soft=2)
    for x, y, a, c in ((18, 25, 5, '#dd5f78'), (31, 19, 5, '#ffd76f'), (45, 25, 5, '#7cc0da'), (16, 39, 5, '#6fae86')): s.base(E(x, y, a)); s.wash(E(x, y, a), c, k=1.1); s.line(E(x, y, a), 1.1)
def i_photo(s):
    m = s.fill('M8 20H19L24 12H40L45 20H56Q60 20 60 24V49Q60 53 56 53H8Q4 53 4 49V24Q4 20 8 20Z', '#7fae98', 1.9, k=1.05); s.wash('M50 20H60V53H14Q52 46 50 20Z', '#3f7564', k=.5, clip=m, soft=2); s.fill('M4 28H60V33H4Z', '#fbeadf', 1.1, k=.6); s.fill(E(32, 36, 13), '#5b3f4c', 1.8, k=1.1); s.base(E(32, 36, 8.5)); s.wash(E(32, 36, 8.5), '#7cc0da', k=1.15); s.line(E(32, 36, 8.5), 1.2); s.tint(E(29, 33, 2.4), '#ffffff', .95, .3); s.fill('M48 22.500h6v3.500h-6Z', '#ffd76f', 1)
def i_read(s):
    s.fill('M4 17L32 21 60 17V53Q44 50 32 57 20 50 4 53Z', '#dd5f78', 1.8, k=1.05); m = s.fill('M32 18Q20 9 7 13V48Q20 45 32 53Z', '#fbeadf', 1.6, k=.55); s.wash('M25 12L32 18V53L22 47Z', '#d9a58c', k=.5, clip=m, soft=2); s.fill('M32 18Q44 9 57 13V48Q44 45 32 53Z', '#fbeadf', 1.6, k=.55); s.lines(['M12 21q8-1 14 3', 'M12 29q8-1 14 3', 'M12 37q8-1 14 3', 'M52 21q-8-1-14 3', 'M52 29q-8-1-14 3'], 1.3, col='#a86a72', light=False)
def i_draw(s):
    m = s.fill('M8 9H46V56H8Z', '#fbeadf', 1.7, k=.6); s.wash('M40 9H46V56H16Q42 48 40 9Z', '#d9a58c', k=.45, clip=m, soft=2)
    for a, b in ((24, 19), (30, 24), (28, 31), (20, 31), (18, 24)): s.wash(E(a, b, 4.2), '#ee7d8d', k=.95)
    s.wash(E(24, 26, 3), '#ffd76f', k=1.1); s.line('M24 33q-2 7 0 15M24 42q5-1 7-5', 1.6, col='#4f8f62', light=False); s.fill('M52 14L58 18 45 47 38 52 39 44Z', '#ffd46b', 1.5); s.fill('M52 14L54 10 60 13.500 58 18Z', '#e98f9b', 1.3); s.fill('M39 46L38 52 43 48.500Z', '#5b3438', .8)
def i_journal(s):
    m = s.fill('M13 8H49Q53 8 53 12V52Q53 56 49 56H13Z', '#b48bc4', 1.8, k=1.05); s.wash('M43 8H53V56H20Q46 48 43 8Z', '#6f4a88', k=.55, clip=m, soft=2); s.line('M20 9v46', 1.3, light=False); s.line('M46 9v46', 2.4, col='#fbeadf', light=False, a=.9); s.fill('M33 41C25 35 23 31 24 27 25 23 31 23 33 27 35 23 41 23 42 27 43 31 40 36 33 41Z', '#fbeadf', 1.3, k=.6)
def i_later(s):
    s.fill('M13 31C13 3 51 3 51 31H46C45 11 19 11 18 31Z', '#c08a4a', 1.6); s.fill(E(25, 27, 8, 8), '#a5662f', 1.4); s.fill(E(39, 26, 8, 8.5), '#d89149', 1.4); m = s.fill('M9 32H55L50 54Q32 59 14 54Z', '#dba25c', 1.8); s.wash('M44 32H55L50 55Q36 58 26 57 44 50 44 32Z', '#8f5a2a', k=.6, clip=m, soft=2)
    for i, y in enumerate((38, 44, 50)): s.lines([f'M{x} {y}q3-3 6 0' for x in range(14 + (i % 2) * 4, 47, 8)], 1.1, col='#7a4722')
    s.fill('M6 28Q32 32 58 28V33.500Q32 38 6 33.500Z', '#e9b873', 1.6)
def i_timer(s):
    m = s.fill('M32 60C13 57 7 44 8 27H56C57 44 51 57 32 60Z', '#d89149', 1.8, k=1.05); s.wash('M46 28H56C57 44 51 57 32 60 44 50 48 40 46 28Z', '#8f5426', k=.6, clip=m, soft=2); s.fill('M6 29C4 13 17 9 32 9S60 13 58 29C48 34 16 34 6 29Z', '#8d5a36', 1.8, k=1.1); s.lines(['M17 13l4 16', 'M27 10l2 20', 'M37 10l-2 20', 'M47 13l-4 16'], 1); s.line('M32 9q0-4 4-6', 3, light=False)
    s.fill(E(32, 42, 12.5), '#fbeadf', 1.6, k=.5); s.lines(['M32 32.500v2.500', 'M41.500 42h-2.500', 'M32 51.500v-2.500', 'M22.500 42h2.500'], 1.2); s.line('M32 42V36', 2, light=False); s.line('M32 42l4.500 3', 2, col='#c9485f', light=False)
def i_home(s):
    s.fill('M44 14H51V28H44Z', '#c07a5a', 1.4); m = s.fill('M13 30H51V56H13Z', '#fbeadf', 1.7, k=.7); s.wash('M42 30H51V56H34Q44 48 42 30Z', '#d9a58c', k=.5, clip=m, soft=2); s.fill('M32 7L59 31Q57 35 54 34L32 16 10 34Q7 35 5 31Z', '#dd5f78', 1.8, k=1.05); s.fill('M27 56V43Q32 36 37 43V56Z', '#a5694a', 1.4); s.fill('M41 38h6v6h-6ZM17 38h6v6h-6Z', '#ffd76f', 1.1)
def i_people(s):
    m = s.fill('M7 17H57V50H7Z', '#fbeadf', 1.8, k=.7); s.wash('M46 17H57V50H20Q50 44 46 17Z', '#d9a58c', k=.45, clip=m, soft=2); s.lines(['M8 49L26 33', 'M56 49L38 33'], 1.3); s.fill('M7 17H57L36 37Q32 40 28 37Z', '#f6d3c4', 1.6, k=.8); s.fill('M32 42C25 37 22 33 23 29 24 25 30 25 32 29 34 25 40 25 41 29 42 33 39 37 32 42Z', '#dd5f78', 1.3)
def i_beauty(s):
    s.fill('M27 7H38L40 30H25Z', '#5b3f4c', 1.6, k=1.1); m = s.fill('M19 32Q32 25 45 32L47 52Q46 57 41 57H23Q18 57 17 52Z', '#e8708a', 1.8, k=1.05); s.wash('M39 29L45 32 47 52Q46 57 41 57H30Q42 48 39 29Z', '#a5304f', k=.6, clip=m, soft=2); s.line('M23 37l-1 12', 2.6, col='#fff4ee', a=.8, light=False); s.lines(['M30 11l-1 15', 'M35 11l1 15'], .9, col='#c9a3b0')

PET, NEST = (-112, -242, 288, 272), (244, 318, 324, 134)
from woods import At, WOODS, run
from gifts import GIFTS
from places import PLACES
from finds import FINDS
from treats import TREATS
from lists import LISTS
JOBS = {'squirrel-awake': (PET, 2, lambda s: sit(s, 0)), 'squirrel-tail': (PET, 2, lambda s: sit(s, 0, 0, ['tail'])), 'squirrel-body': (PET, 2, lambda s: sit(s, 0, 0, ['body'])), 'squirrel-head': (PET, 2, lambda s: sit(s, 0, 0, ['head'])), 'squirrel-lids': (PET, 2, lambda s: sit(s, 1, 0, ['head'])),
  'squirrel-snug': (PET, 2, snug), 'squirrel-smile': (PET, 2, lambda s: sit(s, 2, 0, ['head'])),
  **{f'squirrel-sleep-{p}': (PET, 2, lambda s, p=p: curl(s, [p])) for p in ('body', 'head', 'z')}, 'nest-back': (NEST, 2, nestback), 'nest': (NEST, 2, nest), 'window': ((50, 80, 214, 214), 2, frame), 'bg': ((-800, 0, 2400, 940), 1.3, bg), 'bg-tall': ((-300, -640, 1400, 1340), 1.3, lambda s: bg(s, 210)),
  **{f'sky-{k}': ((74, 104, 152, 152), 2, lambda s, k=k: sky(s, k)) for k in SKY}, **{f'hills-{k}': ((74, 104, 152, 152), 2, lambda s, k=k: hills(s, k)) for k in ('winter', 'spring', 'summer', 'autumn')},
  **{f'squirrel-run{i}': ((-230, -200, 390, 215), 2, lambda s, i=i: run(s, i, side, tail, TAIL, FUR, FURD)) for i in (1, 2)}, **WOODS, **PLACES, **GIFTS, **FINDS, **TREATS, **LISTS, 'squirrel-eat1': (PET, 2, lambda s: sit(s, 2, 1)), 'squirrel-eat2': (PET, 2, lambda s: sit(s, 2, 2)), 'squirrel-paws': (PET, 2, arms),
  'lights': ((0, 16, 800, 96), 2, lights), 'tea': ((536, 264, 164, 140), 2, tea), 'fern': ((4, 236, 176, 168), 2, fern), 'rug': ((148, 358, 504, 86), 1.6, rug), 'quilt': ((264, 340, 272, 110), 2, quilt), 'shelf': ((562, 134, 210, 104), 2, shelf), 'lamp': ((590, 200, 264, 256), 2, lamp), 'record': ((158, 252, 118, 140), 2, record), 'moon': ((240, 0, 124, 158), 2, moon), 'snail': ((524, 358, 120, 80), 2, snail), 'nut': ((0, 0, 32, 32), 4, nut),
  **{'i-' + n: ((0, 0, 64, 64), 4, f) for n, f in dict(today=i_today, care=i_care, supp=i_supp, jar=i_jar, me=i_me, study=i_study, hobby=i_hobby, photo=i_photo, read=i_read, draw=i_draw, journal=i_journal, later=i_later, timer=i_timer, home=i_home, people=i_people, beauty=i_beauty).items()}}
def job(n):
    box, S, f = JOBS[n]; s = Sheet(box, S, n); strip = n.split('-')[0] in ('woods', 'river', 'hill', 'valley'); big = n[:2] == 'bg' or strip; s.k = .11 if big else .14 if n[:3] in ('sky', 'hil') else .2; f(s)
    if strip: s.c, s.a, s.gr = (np.concatenate([x, x[:, ::-1]], 1) for x in (s.c, s.a, s.gr))      # followed by its own mirror image, so it can scroll forever
    s.save(f'{OUT}/{n}.webp', 66 if big else 80); return n
if __name__ == '__main__':
    names = sys.argv[1:] or list(JOBS)
    with Pool(4) as p:
        for n in p.imap_unordered(job, names): print(n, end=' ', flush=True)
