"""The woods for Noisette's walks, and Noisette running. Painted through paint/art.py, like everything else."""
import numpy as np
from svgelements import Path, Matrix
from brush import E, PAPER, rgb

class At:
    """Paint on the same sheet, but moved, turned or scaled."""
    def __init__(self, s, t): self.s, self.t = s, Matrix(t); self.k = abs(self.t.determinant) ** .5
    def d(self, d): return d if d is None else (Path(d) * self.t).d()
    def base(self, d, **o): return self.s.base(self.d(d), **o)
    def mask(self, d, **o): return self.s.mask(self.d(d), **o)
    def wash(self, d, col, **o):
        if o.get('soft'): o['soft'] *= self.k
        return self.s.wash(self.d(d), col, **o)
    def fill(self, d, col, ink=1.7, **o): return self.s.fill(self.d(d), col, ink and ink * self.k ** .4, **o)
    def tint(self, d, col, a=.3, soft=3, **o): return self.s.tint(self.d(d), col, a, soft * self.k, **o)
    def line(self, d, w=1.7, **o): return self.s.line(self.d(d), w * self.k ** .4, **o)
    def lines(self, ds, w=1.3, **o):
        for d in ds: self.line(d, w, **o)

def run(s, i, side, tail, TAIL, FUR, FURD):
    """1: gathered, feet under the body. 2: stretched out in the middle of a hop."""
    far = '#c9763f'
    def leg(d, col=FUR, toes=None):
        s.fill(d, col, 1.7, k=1.03)
        if toes: s.lines(toes, 1)
    if i == 1: leg('M10-26C6-12 10-4 18-1 26 1 36 0 37-5 34-10 28-11 27-22Z', far); leg('M-22-20C-30-8-24-1-12 0 2 1 10-1 9-7 4-12-6-12-10-22Z', far)
    else: leg('M36-38C54-34 70-30 84-32 92-34 95-28 89-24 74-16 50-20 34-26Z', far); leg('M-40-40C-58-34-74-24-88-22-96-20-94-12-86-11-68-10-48-20-36-26Z', far)
    T = At(s, 'translate(-20 -8) rotate(-8) scale(-.84 .84)' if i == 1 else 'translate(-30 -30) rotate(-24) scale(-.84 .84)')
    tail(T, TAIL, 'M40-6C90 6 122-14 120-40 128-66 112-84 112-106 92-92 100-70 96-50 88-24 62-14 40-6Z', 'M78-60C92-90 78-118 84-150 92-176 122-184 140-160 148-140 140-122 130-120 132-140 116-156 104-140 96-120 106-90 100-64 94-44 82-44 78-60Z',
         ['M52-20q20 0 32-12', 'M70-30q16-6 22-22', 'M88-50q8-14 4-30', 'M82-70q4-16-2-32', 'M96-84q-4-14-2-26', 'M78-112q-4-18 2-34', 'M94-122q-2-18 8-30', 'M84-158q8-16 24-20', 'M108-162q12-8 24-2', 'M136-164q10 8 10 22', 'M104-30q8-8 10-20'], .62)
    if i == 1: B, sh, belly = 'M-50-32C-56-70-24-90 14-86 46-82 62-62 56-38 50-16 26-11-2-11S-46-10-50-32Z', 'M-50-32C-46-12-26-10-2-11 26-11 50-16 56-38 40-24 12-24-10-25-30-26-44-28-50-32Z', 'M8-14C30-14 50-22 54-42 42-54 24-40 8-14Z'
    else: B, sh, belly = 'M-62-42C-60-74-22-82 18-80 54-78 70-60 64-42 54-22 24-19-6-19S-64-20-62-42Z', 'M-62-42C-58-22-30-19-6-19 24-19 54-22 64-42 44-32 16-32-10-32-34-32-52-36-62-42Z', 'M14-21C38-22 58-28 63-46 48-56 30-44 14-21Z'
    m = s.fill(B, FUR, 1.9); s.wash(sh, FURD, k=.55, clip=m, soft=1.8); s.wash(belly, '#fff0d8', k=.1, clip=m, soft=1.5); s.tint(belly, '#f9e6c8', .8, 1.5, clip=m)
    s.lines(['M-30-76q8-4 16-4', 'M-14-66q8-3 14-2', 'M-34-60q6-4 12-4'], 1, col='#8a3f20', a=.75)
    if i == 1:
        leg('M-46-30C-46-54-18-58-6-42 4-28-2-12-10-9 2-10 10-8 10-3 8 2-6 1-20 1-38 1-46-10-46-30Z', toes=['M3-6v5', 'M-3-6v5']); s.line('M-36-46q14-8 24 4', 1, col='#8a3f20', a=.6)
        leg('M26-34C22-18 26-8 32-4 40 1 52 1 53-4 52-10 44-10 43-18L46-32Z', toes=['M47-6v5', 'M42-6v5'])
    else:
        leg('M-56-46C-44-62-18-58-16-40-14-24-32-16-46-13-60-8-74-4-88-3-98-2-99-10-92-13-80-17-68-22-62-28-60-34-60-40-56-46Z', toes=['M-92-10l-3 4', 'M-87-11l-2 5']); s.line('M-48-46q14-8 24 4', 1, col='#8a3f20', a=.6)
        leg('M34-40C52-32 74-24 92-24 101-25 104-18 97-14 80-6 52-10 36-20Z', toes=['M95-21l4 3', 'M91-20l4 4'])
    side(At(s, HEAD[i]))

HEAD = {1: 'translate(54 4) scale(.74)', 2: 'translate(63 7) scale(.74)'}                # where her head goes in each running picture
P = dict(
    winter=dict(mist='#efe3ea', high='#c9b7d3', glow='#fff3ea', far='#c3aebf', mid='#a3868f', bark='#8d6560', barkd='#5b3b43', ground='#f3edf3', shade='#b9aacb', path='#dccfde', leaf=('#6f9a92', '#5b877f', '#84aaa0'), tuft='#a08e86'),
    spring=dict(mist='#f6ead0', high='#cfe0b0', glow='#fff8e0', far='#cbbfa0', mid='#a99273', bark='#a5795a', barkd='#6b4436', ground='#b2cf8c', shade='#7fa865', path='#e3c69c', leaf=('#b5d38f', '#93bf78', '#f0b9c4'), tuft='#5f9458'),
    summer=dict(mist='#eaf0c8', high='#9cc486', glow='#fffbd8', far='#b3bf94', mid='#8f9068', bark='#9a6d4e', barkd='#5f3d30', ground='#94c07a', shade='#5f9558', path='#d9bd8c', leaf=('#7fb56f', '#5f9d62', '#a3c97a'), tuft='#4a8450'),
    autumn=dict(mist='#fae2c0', high='#eab274', glow='#fff2d2', far='#d6ac8c', mid='#ad7c60', bark='#96624a', barkd='#5b372e', ground='#d8a266', shade='#a3673f', path='#ecca96', leaf=('#e39a55', '#d0703f', '#efc15f'), tuft='#a8693a'))
def blob(x, y, a, b, r, n=9):
    """a leafy cloud with a scalloped edge"""
    t = np.linspace(0, 2 * np.pi, n, endpoint=False) + r.uniform(0, .6); p = [(x + a * np.cos(u) * r.uniform(.86, 1.12), y + b * np.sin(u) * r.uniform(.86, 1.12)) for u in t]; d = f'M{p[0][0]} {p[0][1]}'
    for i in range(n): (x0, y0), (x1, y1) = p[i], p[(i + 1) % n]; mx, my = (x0 + x1) / 2, (y0 + y1) / 2; d += f'Q{mx+(mx-x)*.42} {my+(my-y)*.42} {x1} {y1}'
    return d + 'Z'
def pine(s, x, y, h, col, snow, k=1, ink=0, base='#7a5a58'):
    s.wash(f'M{x-h*.025} {y}h{h*.05}v-{h*.2}h-{h*.05}Z', base, k=k)
    for a, b, w in ((.06, .46, .27), (.3, .72, .21), (.55, 1, .145)):
        d = f'M{x} {y-h*b}Q{x+w*h*.35} {y-h*(a+.14)} {x+w*h} {y-h*a}Q{x+w*h*.5} {y-h*(a-.035)} {x+w*h*.25} {y-h*(a-.005)}T{x-w*h*.3} {y-h*(a-.005)}Q{x-w*h*.6} {y-h*(a-.03)} {x-w*h} {y-h*a}Q{x-w*h*.35} {y-h*(a+.14)} {x} {y-h*b}Z'
        s.fill(d, col, ink, k=k) if ink else s.wash(d, col, k=k, edge=.3)
        if snow: s.tint(f'M{x} {y-h*b}Q{x+w*h*.3} {y-h*(a+.17)} {x+w*h*.62} {y-h*(a+.08)}Q{x+w*h*.2} {y-h*(a+.17)} {x-w*h*.05} {y-h*(a+.12)}T{x-w*h*.58} {y-h*(a+.075)}Q{x-w*h*.3} {y-h*(a+.17)} {x} {y-h*b}Z', '#ffffff', snow, .8)
def trunk(s, x, w, y, r, col, k, ink=0, barkd=None, lean=0):
    d = f'M{x-w*.5+lean} -12C{x-w*.42} {y*.35} {x-w*.46} {y*.7} {x-w*.62} {y-26}Q{x-w*.8} {y-6} {x-w*1.15} {y}Q{x} {y+8} {x+w*1.1} {y}Q{x+w*.76} {y-8} {x+w*.6} {y-28}C{x+w*.42} {y*.7} {x+w*.44} {y*.35} {x+w*.5+lean} -12Z'
    if not ink: s.wash(d, col, k=k, edge=.25); return
    m = s.fill(d, col, ink, k=k); s.wash(f'M{x+w*.1+lean} -12C{x+w*.16} {y*.4} {x+w*.08} {y*.8} {x+w*.2} {y+6}H{x+w*1.2}V-12Z', barkd, k=.55, clip=m, soft=2.5)
    for _ in range(9): a, b = x + r.uniform(-.34, .3) * w, r.uniform(10, y - 60); s.line(f'M{a} {b}q{r.normal(0,3)} {r.uniform(14,24)} {r.normal(0,2)} {r.uniform(30,52)}', 1, col=barkd, a=.6)
def far(s, k):
    c = P[k]; r = np.random.default_rng(11); s.a[:] = 1; full = 'M-10-10H910V510H-10Z'
    s.wash(full, c['mist'], k=1, edge=0, vary=.3, pool=(0, .1)); s.wash('M-10-10H910V150H-10Z', c['high'], k=.7, edge=0, soft=36, vary=.5); s.tint(E(450, 250, 330, 120), c['glow'], .6, 34)
    if k == 'winter':
        for x in np.arange(10, 910, 66): pine(s, x + r.normal(0, 12), 392, r.uniform(150, 230), c['leaf'][2], .35, k=.38)
    for x in np.arange(18, 900, 58): trunk(s, x + r.normal(0, 9), r.uniform(9, 14), 392, r, c['far'], .55, lean=r.normal(0, 6))
    if k != 'winter':
        for x in np.arange(0, 940, 74): s.wash(blob(x + r.normal(0, 14), r.uniform(-6, 40), r.uniform(56, 78), r.uniform(44, 62), r), c['leaf'][r.integers(3)], k=.4, edge=.35)
        for x in np.arange(0, 940, 84): s.wash(blob(x + r.normal(0, 14), 386, r.uniform(44, 66), r.uniform(26, 40), r), c['leaf'][r.integers(2)], k=.4, edge=.35)
    for x in (92, 268, 402, 566, 742, 862):
        w = r.uniform(17, 24); trunk(s, x + r.normal(0, 8), w, 396, r, c['mid'], .8, lean=r.normal(0, 8))
        if k == 'winter':
            for q in (-1, 1): b = r.uniform(70, 170); s.line(f'M{x+q*w*.4} {b}q{q*22}-10 {q*34}-40m{-q*16} 20q{q*14}-2 {q*26}-14', 2, col=c['mid'], a=.8, light=False)
    if k == 'winter':
        for x, h in ((180, 250), (490, 290), (665, 230), (806, 270)): pine(s, x, 400, h, c['leaf'][0], .85, k=.85, ink=1.1)
    else:
        for i, x in enumerate(np.arange(30, 940, 104)): col = c['leaf'][(i + (i > 4)) % 3]; d = blob(x + r.normal(0, 12), r.uniform(-14, 14), r.uniform(66, 86), r.uniform(46, 60), r, 11); s.fill(d, col, 1.1, k=.8)
        for x in (190, 505, 775): s.fill(blob(x, 392, r.uniform(48, 62), r.uniform(28, 38), r), c['leaf'][1], 1, k=.75)
def shroom(s, x, y, k):
    s.fill(f'M{x-4*k} {y}C{x-3*k} {y-9*k} {x-4*k} {y-14*k} {x-4*k} {y-16*k}H{x+4*k}C{x+4*k} {y-12*k} {x+3*k} {y-8*k} {x+5*k} {y}Z', '#fbe9d2', 1.2, k=.7); m = s.fill(f'M{x-14*k} {y-14*k}C{x-13*k} {y-28*k} {x-5*k} {y-32*k} {x} {y-32*k}S{x+13*k} {y-28*k} {x+14*k} {y-14*k}Q{x} {y-10*k} {x-14*k} {y-14*k}Z', '#dd5f6c', 1.5)
    for a, b, q in ((-6, -21, 2.6), (3, -26, 2.2), (7, -18, 2)): s.tint(E(x + a * k, y + b * k, q * k), '#fff4e6', .95, .3)
def near(s, k):
    c = P[k]; r = np.random.default_rng(5); top = lambda x: 392 + 5 * np.cos(x / 900 * np.pi * 4)
    edge = 'L'.join(f'{x} {top(x)}' for x in range(-10, 911, 20)); snow = k == 'winter'
    for x, w, l in ((168, 50, 8), (636, 58, -10)):
        trunk(s, x, w, 400, r, c['bark'], 1.05, 2, c['barkd'], l)
        if snow: s.tint(f'M{x-w*1.2} 402Q{x-w*.5} 380 {x} 388T{x+w*1.2} 402Z', '#ffffff', .95, 1.5)
    s.fill(E(640, 238, 11, 15), '#4a2a2f', 1.8, k=1.1); s.line('M626 232q4-18 16-17 12 2 13 18', 1.6, col=c['barkd'])                       # somebody's front door
    if not snow:
        for x in (168, 636):
            for a, b in ((-58, 4), (52, -2), (0, 22)): s.fill(blob(x + a, b, r.uniform(48, 58), r.uniform(36, 44), r), c['leaf'][r.integers(3)], 1.4, k=.95)
    m = s.fill(f'M{edge}V520H-10Z', c['ground'], 1.6, k=.9 if not snow else .75, pool=(0, .2)); s.wash('M-10 452H910V520H-10Z', c['shade'], k=.6, clip=m, soft=9); s.wash(f'M-10 418Q230 408 450 416T910 418V450Q680 458 450 452T-10 450Z', c['path'], k=.55 if not snow else .45, clip=m, soft=4); s.tint('M-10 420Q230 411 450 418T910 420V446Q680 453 450 447T-10 446Z', c['path'], .7, 4, clip=m)
    for x in np.arange(6, 900, 27):
        x += r.normal(0, 7); y = top(x) + 2; h = r.uniform(8, 15) * (.7 if snow else 1); s.lines([f'M{x} {y}q-2-{h*.6} -6-{h}', f'M{x+2} {y}q0-{h*.7} 1-{h*1.2}', f'M{x+4} {y}q2-{h*.6} 7-{h*.9}'], 1.7, col=c['tuft'], a=.85, light=False)
    for x in np.arange(20, 900, 88):
        x += r.normal(0, 16); y = r.uniform(458, 474)
        if not snow: s.lines([f'M{x} {y}q-2-7-7-11', f'M{x+2} {y}q0-8 1-14', f'M{x+4} {y}q2-6 8-10'], 1.8, col=c['tuft'], a=.85, light=False)
    for x, y, a in ((330, 454, 9), (346, 457, 6), (770, 404, 10), (520, 462, 8)): s.fill(E(x, y, a, a * .62), '#c8b6b4', 1.3, k=.9); snow and s.tint(E(x - 1, y - a * .4, a * .8, a * .3), '#ffffff', .95, .5)
    if k in ('autumn', 'summer'): shroom(s, 250, 402, 1.05); shroom(s, 272, 406, .72); shroom(s, 838, 404, .9)
    if k == 'winter':
        for x in (70, 290, 470, 780): s.fill(f'M{x-46} 404Q{x-20} 382 {x+6} 386T{x+50} 404Q{x} 412 {x-46} 404Z', '#fbf7fa', 1.1, k=.5)
        for x in (420, 846): 
            s.line(f'M{x} 400q4-26-2-44m1 20q8-6 14-16m-15 6q-8-4-11-14', 1.7, col='#7a5a58', light=False)
            for a, b in ((-2, -46), (13, -34), (-13, -30), (6, -24)): s.fill(E(x + a, 400 + b, 4), '#d5465c', 1, k=1.05)
    if k == 'spring':
        for x, y in ((60, 402), (300, 406), (402, 401), (520, 404), (720, 406), (842, 402), (110, 466), (590, 468)):
            for q in range(5): u = q * 1.257 + x; s.base(E(x + 4.6 * np.cos(u), y - 12 + 4.6 * np.sin(u), 3.4)); s.wash(E(x + 4.6 * np.cos(u), y - 12 + 4.6 * np.sin(u), 3.4), ('#f0a0b0', '#f5cf6b', '#c9a4dc')[x % 3], k=1)
            s.base(E(x, y - 12, 2.2)); s.wash(E(x, y - 12, 2.2), '#ffd76f', k=.8); s.line(f'M{x} {y-7}v10', 1.3, col=c['tuft'], light=False)
    if k == 'autumn':
        for _ in range(26): x, y, t = r.uniform(30, 870), r.choice([r.uniform(398, 412), r.uniform(456, 474)]), r.uniform(0, 180); At(s, f'translate({x} {y}) rotate({t}) scale({r.uniform(.8,1.2)})').fill('M-8 0Q-3-6 5-3 9-1 11 0 9 1 5 3-3 6-8 0Z', c['leaf'][r.integers(3)], 1, k=1.05)
def i_walk(s):
    m = s.fill('M12 8H34L36 30C40 35 50 35 56 41 59 44 59 49 58 51H10C10 40 13 24 12 8Z', '#c9824a', 1.8, k=1.05); s.wash('M30 8H34L36 30C40 35 50 35 56 41 59 44 59 49 58 51H34C38 42 30 26 30 8Z', '#8a4a28', k=.5, clip=m, soft=2)
    s.fill('M9 50H59V54Q59 58 55 58H45L43 55H26L24 58H13Q9 58 9 54Z', '#5b3438', 1.5, k=.9); s.fill('M9 6Q23 2 37 6V14Q23 17 9 14Z', '#fbeadf', 1.6, k=.6); s.lines(['M25 20l12-2', 'M26 26l12-2', 'M29 32l11-4', 'M35 36l8-6'], 2.2, col='#fbeadf', a=1, light=False); s.lines(['M13 8q1 3 0 6', 'M19 7q1 4 0 8', 'M26 7q1 4 0 8', 'M32 7q1 4 0 7'], .9, col='#c9a48c')
LEAF = lambda x, y, k, t: f'translate({x} {y}) rotate({t}) scale({k})'
def leaf(s, x, y, k, t, col='#74ad72'): a = At(s, LEAF(x, y, k, t)); a.fill('M0 0C2-8 10-11 18-8 17 0 9 6 0 0Z', col, 1.4, k=1.05); a.line('M1-1q6-3 12-5', .9, col='#3d6e4b', light=False)
def soil(s): s.tint(E(32, 57, 24, 4), '#4a2030', .25, 2); s.fill('M9 56C13 47 22 46 32 46S51 47 55 56Q32 62 9 56Z', '#a5694a', 1.6, k=1.05); s.lines(['M20 53q3-2 6 0', 'M38 54q3-2 6 0'], 1, col='#6e3f30')
def grow1(s):
    soil(s); m = s.fill('M32 48C23 46 21 40 22 34H42C43 40 41 46 32 48Z', '#d89149', 1.6); s.fill('M20 36C20 29 25 27 32 27S44 29 44 36C40 38 24 38 20 36Z', '#8d5a36', 1.6, k=1.1); s.line('M32 28q-1-9 2-14', 2.4, col='#5f8f4c', light=False); leaf(s, 33, 17, .75, -12); leaf(s, 33, 20, .6, -150)
def grow2(s):
    soil(s); s.line('M32 50Q30 32 33 12', 2.8, col='#5f8f4c', light=False)
    for x, y, k, t in ((32, 42, .9, 0), (31, 36, .95, -165), (32, 29, .85, -8), (32, 24, .8, -160), (33, 14, .8, -50)): leaf(s, x, y, k, t, '#74ad72' if y % 2 else '#8fc27f')
def grow3(s):
    soil(s); s.fill('M30 50C30 40 30 32 29 24H35C34 32 34 40 36 50Z', '#a5694a', 1.5); r = np.random.default_rng(3)
    for x, y, a, b, c in ((22, 27, 12, 10, '#6fa869'), (43, 26, 12, 10, '#6fa869'), (32, 17, 15, 12, '#8fc27f')): s.fill(blob(x, y, a, b, r, 8), c, 1.5, k=1.05)
def grow4(s):
    soil(s); m = s.fill('M27 52C29 42 28 34 26 28H38C36 34 36 42 39 52Z', '#96624a', 1.6); r = np.random.default_rng(6)
    for x, y, a, b, c in ((16, 28, 13, 11, '#5f9d62'), (48, 28, 13, 11, '#5f9d62'), (32, 30, 14, 9, '#5f9d62'), (22, 16, 13, 11, '#7fb56f'), (43, 16, 13, 11, '#7fb56f'), (32, 11, 13, 9, '#a3c97a')): s.fill(blob(x, y, a, b, r, 8), c, 1.5, k=1.05)
    for x, y in ((18, 28), (30, 20), (45, 25), (37, 32), (25, 11), (45, 13)): s.fill(E(x, y, 2.4, 2.8), '#c07a3f', .9, k=1.1); s.fill(f'M{x-3} {y-1}Q{x} {y-5.5} {x+3} {y-1}Z', '#7a4a2f', .8, k=1.1)
WOODS = {**{'i-' + n: ((0, 0, 64, 64), 4, f) for n, f in dict(walk=i_walk, grow1=grow1, grow2=grow2, grow3=grow3, grow4=grow4).items()}, **{f'woods-far-{k}': ((0, 0, 900, 500), 1.25, lambda s, k=k: far(s, k)) for k in P}, **{f'woods-near-{k}': ((0, 0, 900, 500), 1.25, lambda s, k=k: near(s, k)) for k in P}}
