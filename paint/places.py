"""The places she discovers on longer walks: a riverside, a windy hill, a quiet valley, and who lives there.
Like the woods, each is two strips that repeat every 900: far (sky and distance) and near (the path she runs on)."""
import numpy as np
from brush import E
from woods import At, P, blob, pine, trunk, shroom

SKY = dict(winter=('#bccbe0', '#f6e8ea'), spring=('#aed6e4', '#fdf0dc'), summer=('#93cbe6', '#fdf3d8'), autumn=('#cdbccb', '#fce0bd'))
HILL = dict(winter=('#d5cfe0', '#e4dfeb', '#f1edf4'), spring=('#b9cfae', '#a9cb93', '#c3d999'), summer=('#a3c4a0', '#8dbd80', '#a8cc80'), autumn=('#d3b796', '#d9a66f', '#e6bd7e'))
ROUND = lambda x, *w: sum(a * np.cos(x / 900 * n * np.pi) for a, n in w)          # half waves, level at both ends, because the strip is followed by its own mirror image
def ridge(y, *w): return 'M-10 510L' + 'L'.join(f'{x} {y + ROUND(x, *w):.1f}' for x in range(-10, 911, 10)) + 'L910 510Z'
def sky(s, k):
    a, b = SKY[k]; s.a[:] = 1; full = 'M-20-20H920V520H-20Z'; s.wash(full, b, k=1, edge=0, vary=.12, pool=(0, 0)); s.wash('M-20-20H920V190H-20Z', a, k=.95, edge=0, soft=46, vary=.25, pool=(0, 0))
    r = np.random.default_rng(21)
    for x, y, w in ((120, 86, 58), (395, 54, 70), (610, 118, 50), (800, 66, 44)):
        for dx, dy, q in ((-.6, .12, .5), (0, -.1, .62), (.62, .1, .46)): s.tint(blob(x + dx * w, y + dy * w, w * q, w * q * .52, r), '#ffffff', .62, 3)
def tuft(s, x, y, c, h=12, a=.85): s.lines([f'M{x} {y}q-2-{h*.6} -6-{h}', f'M{x+2} {y}q0-{h*.7} 1-{h*1.2}', f'M{x+4} {y}q2-{h*.6} 7-{h*.9}'], 1.7, col=c, a=a, light=False)
def bloom(s, x, y, col, c):
    s.line(f'M{x} {y-7}v10', 1.3, col=c, light=False)
    for q in range(5): u = q * 1.257 + x; d = E(x + 4.6 * np.cos(u), y - 12 + 4.6 * np.sin(u), 3.4); s.base(d); s.wash(d, col, k=1)
    s.base(E(x, y - 12, 2.2)); s.wash(E(x, y - 12, 2.2), '#ffd76f', k=.8)
def ground(s, k, r, spots):
    """the path, the same height everywhere, so she runs on it in every place"""
    c = P[k]; snow = k == 'winter'; top = lambda x: 392 + 5 * np.cos(x / 900 * np.pi * 4); edge = 'L'.join(f'{x} {top(x)}' for x in range(-10, 911, 20))
    m = s.fill(f'M{edge}V520H-10Z', c['ground'], 1.6, k=.75 if snow else .9, pool=(0, .2)); s.wash('M-10 452H910V520H-10Z', c['shade'], k=.6, clip=m, soft=9); s.wash('M-10 418Q230 408 450 416T910 418V450Q680 458 450 452T-10 450Z', c['path'], k=.45 if snow else .55, clip=m, soft=4); s.tint('M-10 420Q230 411 450 418T910 420V446Q680 453 450 447T-10 446Z', c['path'], .7, 4, clip=m)
    for x in np.arange(8, 896, 25): x += r.normal(0, 6); tuft(s, x, top(x) + 2, c['tuft'], r.uniform(8, 15) * (.7 if snow else 1))
    if not snow:
        for x in np.arange(24, 890, 84): x += r.normal(0, 14); tuft(s, x, r.uniform(458, 474), c['tuft'])
    for x, y, a in ((322, 455, 9), (339, 458, 6), (560, 462, 8)): stone(s, x, y, a, snow)
    if k in ('spring', 'summer'):
        for x, y in spots: bloom(s, x, y, (('#f0a0b0', '#f5cf6b', '#c9a4dc') if k == 'spring' else ('#ffffff', '#ee7d8d', '#8fb0dc'))[x % 3], c['tuft'])
    if k == 'autumn':
        for _ in range(20): x, y, t = r.uniform(30, 870), r.choice([r.uniform(398, 412), r.uniform(456, 474)]), r.uniform(0, 180); At(s, f'translate({x} {y}) rotate({t}) scale({r.uniform(.8,1.2)})').fill('M-8 0Q-3-6 5-3 9-1 11 0 9 1 5 3-3 6-8 0Z', c['leaf'][r.integers(3)], 1, k=1.05)
    if snow:
        for x in (70, 470, 700): s.fill(f'M{x-46} 404Q{x-20} 384 {x+6} 388T{x+50} 404Q{x} 412 {x-46} 404Z', '#fbf7fa', 1.1, k=.5)
def stone(s, x, y, a, snow=False, col='#c8b6b4'):
    s.fill(f'M{x-a} {y+a*.45}C{x-a*1.05} {y-a*.3} {x-a*.4} {y-a*.75} {x+a*.15} {y-a*.65}S{x+a*1.1} {y-a*.1} {x+a} {y+a*.45}Q{x} {y+a*.7} {x-a} {y+a*.45}Z', col, 1.3, k=.9)
    if snow: s.tint(E(x, y - a * .45, a * .75, a * .26), '#ffffff', .95, .6)
SPOTS = ((60, 402), (300, 406), (402, 401), (520, 404), (842, 402), (110, 466), (610, 468), (764, 470))

# ---- the riverside ----
def river_far(s, k):
    c, h = P[k], HILL[k]; r = np.random.default_rng(31); snow = k == 'winter'; sky(s, k); s.wash(ridge(232, (16, 2), (-9, 5)), h[0], k=.7, edge=.3); s.wash(ridge(262, (-12, 3), (6, 8)), h[1], k=.75, edge=.3)
    for i, x in enumerate(np.arange(16, 900, 47)):
        if snow or i % 5 == 2: pine(s, x + r.normal(0, 8), 306, r.uniform(66, 104), c['leaf'][i % 2], .7 if snow else 0, k=.75, ink=.8)
        else: q = r.uniform(24, 36); s.wash(f'M{x-2} 306v-22h5v22Z', c['mid'], k=.8); s.fill(blob(x, 278, q, q * .8, r), c['leaf'][i % 3], .9, k=.7)
    bank = 'M-10 296' + ''.join(f'L{x} {300 + ROUND(x, (4, 5)):.1f}' for x in range(-10, 911, 10)) + 'V322H-10Z'; s.fill(bank, c['ground'], 1, k=.8)
    W = dict(winter='#bcd3e4', spring='#8cc3cf', summer='#74b9cf', autumn='#9fb9c4')[k]; w = s.fill('M-10 314' + ''.join(f'L{x} {315 + ROUND(x, (2.5, 7)):.1f}' for x in range(-10, 911, 10)) + 'V520H-10Z', W, 1.1, k=.9, pool=(0, .15))
    for i, x in enumerate(np.arange(16, 900, 47)): s.tint(E(x, 334, 16, r.uniform(12, 20)), c['leaf'][i % 3], .26, 5, clip=w)       # the trees, upside down in the water
    for _ in range(46): x, y = r.uniform(20, 880), r.uniform(326, 392); l = (y - 300) * r.uniform(.24, .44); s.line(f'M{x-l} {y}q{l*.5}-3 {l}-.5t{l}.5', 1.5, col='#ffffff', a=.75, light=False)
    if snow:
        for x, y, a in ((90, 362, 40), (270, 340, 26), (450, 374, 46), (640, 346, 30), (772, 372, 38)): s.fill(f'M{x-a} {y}L{x-a*.5} {y-a*.2}L{x+a*.4} {y-a*.22}L{x+a} {y-a*.02}L{x+a*.5} {y+a*.2}L{x-a*.6} {y+a*.18}Z', '#f8f6fb', 1.1, k=.5)
    else:                                                                                              # a little boat, and lily pads
        b = At(s, 'translate(738 354)'); b.tint(E(0, 17, 50, 6), '#3f6f86', .4, 3); m = b.fill('M-52-10Q0 2 52-12C48 8 36 18 22 18H-24C-38 18-48 8-52-10Z', '#d8677a', 1.7, k=1.05); b.wash('M-47 2Q0 12 48 0C44 12 34 18 22 18H-24C-36 18-44 12-47 2Z', '#8f2f48', k=.5, clip=m, soft=2); b.line('M-50-5Q0 7 51-7', 1.6, col='#fbeadf', light=False); b.fill('M-14-3H16V2H-14Z', '#c98a55', 1.2); b.line('M10-2L46-30', 2.6, col='#8a5a3a', light=False)
        for x, y in ((96, 368), (126, 376), (332, 352), (560, 366), (590, 378)):
            s.fill(f'M{x} {y}L{x+15} {y-3}A16 6 0 1 1 {x+11} {y-5}Z', '#7fb87a' if k != 'autumn' else '#b9a55e', 1, k=.95)
            if x in (96, 332) and k in ('spring', 'summer'): s.fill(f'M{x-8} {y-2}Q{x-9} {y-10} {x-3} {y-9}Q{x} {y-15} {x+3} {y-9}Q{x+9} {y-10} {x+8} {y-2}Q{x} {y+2} {x-8} {y-2}Z', '#f3b3c1', 1.1, k=.9)
def reeds(s, x, y, k, r, n=7):
    c = P[k]
    for i in range(n):
        q = x + (i - n / 2) * 8 + r.normal(0, 2); h = r.uniform(58, 100); l = r.normal(0, 7); s.line(f'M{q} {y}Q{q} {y-h*.6} {q+l} {y-h}', 2, col=c['tuft'], a=.95, light=False); s.line(f'M{q+2} {y}Q{q+3} {y-h*.3} {q+13} {y-h*.62}', 1.8, col=c['tuft'], a=.9, light=False)
        if i % 2 == 0: At(s, f'translate({q+l} {y-h}) rotate({l*1.4})').fill('M-4.500-1C-4.500-6 4.500-6 4.500-1V19C4.500 24-4.500 24-4.500 19Z', '#8a5236', 1.3, k=1.05); k == 'winter' and s.tint(E(q + l, y - h - 3, 4.5, 3), '#ffffff', .95, .5)
def river_near(s, k):
    c = P[k]; r = np.random.default_rng(6); snow = k == 'winter'; reeds(s, 330, 402, k, r, 8); reeds(s, 838, 402, k, r, 8); reeds(s, 30, 402, k, r, 5)
    trunk(s, 178, 40, 400, r, c['bark'], 1.05, 2, c['barkd'], 10)                                    # the willow
    for i, x in enumerate(np.linspace(62, 312, 13)):
        l = 210 + 60 * np.sin(i * 1.9) - abs(x - 187) * .1; d = f'M{187+(x-187)*.5} -10C{x-4} 30 {x+6} {l*.5} {x+r.normal(0,5)} {l}'
        s.line(d, 2, col=c['bark'] if snow else c['tuft'], a=.8, light=False)
        for t in np.linspace(.22, 1, 3 if snow else 9):
            px = (1-t)**3*(187+(x-187)*.5) + 3*(1-t)**2*t*(x-4) + 3*(1-t)*t*t*(x+6) + t**3*x; py = (1-t)**3*-10 + 3*(1-t)**2*t*30 + 3*(1-t)*t*t*l*.5 + t**3*l
            if snow: s.tint(E(px, py, 3, 4), '#ffffff', .9, .5)
            else:
                for q in (-1, 1): At(s, f'translate({px} {py}) rotate({90+q*34}) scale(.95)').fill('M0 0Q8-6 20 0 8 6 0 0Z', c['leaf'][(i + int(t * 9)) % 2 if k != 'autumn' else 2 * (i % 2)], .8, k=.95)
    ground(s, k, r, SPOTS); [stone(s, x, y, a, snow, q) for x, y, a, q in ((422, 400, 20, '#bdb1ba'), (448, 404, 13, '#cdbdb8'), (690, 402, 17, '#c3b3b8'))]

# ---- the windy hill ----
def hill_far(s, k):
    c, h = P[k], HILL[k]; r = np.random.default_rng(41); snow = k == 'winter'; sky(s, k); s.wash(ridge(250, (-22, 2), (12, 5)), h[0], k=.65, edge=.3)
    y2 = lambda x: 286 + ROUND(x, (24, 3), (-10, 4)); s.fill(ridge(286, (24, 3), (-10, 4)), h[1], 1, k=.8, pool=(0, .1))
    for x in (60, 92, 500, 528, 560): (pine(s, x, y2(x) + 4, 46 + x % 17, c['leaf'][0], .7 if snow else 0, k=.8, ink=.8) if snow or x % 4 == 0 else s.fill(blob(x, y2(x) - 12, 17, 15, r), c['leaf'][x % 3], .9, k=.8))
    x, y = 688, y2(688); m = s.fill(f'M{x-21} {y+6}L{x-13} {y-76}H{x+13}L{x+21} {y+6}Z', '#fbeadf', 1.5, k=.7); s.wash(f'M{x+4} {y-76}H{x+13}L{x+21} {y+6}H{x+6}Z', '#c9a08c', k=.5, clip=m, soft=2); s.fill(f'M{x-17} {y-74}Q{x} {y-108} {x+17} {y-74}Z', '#c9576c', 1.5, k=1.05); s.fill(f'M{x-6} {y+5}V{y-14}Q{x} {y-22} {x+6} {y-14}V{y+5}Z', '#8a5a48', 1.2); s.fill(E(x, y - 46, 4.500), '#7fa9b8', 1.1)       # the windmill
    for q in range(4):
        t = At(s, f'translate({x} {y-80}) rotate({q*90+24})'); t.line('M0 0V-56', 2.2, light=False); t.fill('M2-14H15V-54H2Z', '#fff6ea', 1.2, k=.6); t.lines(['M2-24h13', 'M2-34h13', 'M2-44h13', 'M8-14v-40'], .9, col='#a88a86', light=False)
    s.fill(E(x, y - 80, 4), '#8a5a48', 1.2)
    s.fill(ridge(338, (-16, 2), (9, 3)), h[2], 1.1, k=.8, pool=(0, .12)); y3 = lambda x: 338 + ROUND(x, (-16, 2), (9, 3))
    for x, d in ((130, 26), (168, 34), (470, 24), (842, 30)):                                          # sheep, far away
        y = y3(x) + d; s.lines([f'M{x-6} {y+4}v8', f'M{x+5} {y+4}v8'], 1.6, light=False); s.fill(blob(x, y, 12, 9, r, 8), '#fffaf2', 1.1, k=.45); s.fill(E(x - 13, y - 2, 4.500, 5), '#6a4a4e', .9)
def hill_near(s, k):
    c = P[k]; r = np.random.default_rng(8); snow = k == 'winter'
    m = s.fill('M150 402C160 362 156 330 138 296 130 280 116 268 98 258L104 250C122 258 138 268 148 280 146 258 148 240 158 222L168 226C162 246 162 264 166 280 178 262 196 250 218 242L222 251C200 264 184 282 180 304 176 336 178 366 192 402Z', c['bark'], 1.9, k=1.05); s.wash('M172 402C166 360 166 330 172 296 180 280 200 262 222 251 200 264 184 282 180 304 176 336 178 366 192 402Z', c['barkd'], k=.55, clip=m, soft=2)          # one old tree, bent by the wind
    if snow:
        for x, y, a in ((104, 252, 20), (160, 222, 13), (206, 246, 20)): s.fill(blob(x, y - 6, a, 8, r, 7), '#fbf7fa', 1.1, k=.45)
    else:
        for x, y, a, b in ((78, 232, 44, 32), (246, 226, 46, 32), (120, 196, 48, 36), (206, 188, 52, 36), (164, 162, 48, 32), (166, 214, 46, 30)): s.fill(blob(x, y, a, b, r), '#f2b6c3' if k == 'spring' else c['leaf'][r.integers(3)], 1.5, k=.9 if k == 'spring' else .95)
        if k == 'summer':
            for x, y in ((90, 240), (128, 200), (176, 170), (222, 200), (246, 236), (160, 224)): s.fill(E(x, y, 6), '#dd5f6c', 1.2, k=1.05)
    for x in range(420, 860, 62): s.fill(f'M{x} 404V348Q{x+5} 341 {x+10} 348V404Z', '#c99a72', 1.4, k=.85); snow and s.tint(E(x + 5, 345, 7, 3.5), '#ffffff', .95, .5)
    for y in (358, 378): s.fill(f'M408 {y}Q640 {y-5} 868 {y+1}V{y+8}Q640 {y+3} 408 {y+7}Z', '#d8ab82', 1.3, k=.8)
    ground(s, k, r, SPOTS + ((452, 400), (706, 402)))

# ---- the quiet valley ----
def valley_far(s, k):
    c, h = P[k], HILL[k]; r = np.random.default_rng(51); snow = k == 'winter'; sky(s, k); R = dict(winter='#a9aac6', spring='#a3aec4', summer='#98abc4', autumn='#b3a3b8')[k]
    for pts, col, ink, q in ((((-90, 128), (0, 276), (96, 118), (204, 262), (318, 92), (442, 270), (560, 130), (668, 254), (784, 106), (900, 282), (1016, 106)), R, .8, .55), (((-130, 304), (0, 190), (130, 304), (262, 168), (400, 312), (524, 160), (652, 316), (772, 186), (900, 314), (1028, 186)), R, 1.2, .9)):
        s.fill('M' + 'L'.join(f'{x} {y}' for x, y in pts) + 'V420H-60Z', col, ink, k=q)
        for (x0, y0), (x, y), (x1, y1) in zip(pts, pts[1:], pts[2:]):
            if y < y0 and y < y1: a, b = (x0 - x) / (y0 - y), (x1 - x) / (y1 - y); d = 62 if snow else 40; s.tint(f'M{x} {y}L{x+b*d} {y+d}L{x+b*d*.55} {y+d*.72}L{x+b*d*.3} {y+d*1.15}L{x} {y+d*.75}L{x+a*d*.35} {y+d*1.1}L{x+a*d*.6} {y+d*.7}L{x+a*d} {y+d}Z', '#ffffff', .92, .6)
    s.wash(ridge(312, (10, 4), (5, 9)), h[0], k=.8, edge=.35)
    for i, x in enumerate(np.arange(10, 900, 31)): pine(s, x + r.normal(0, 6), 330 + 8 * np.cos(x / 450 * np.pi * 2), r.uniform(44, 78), c['leaf'][i % 2] if k != 'autumn' or i % 3 else '#efc15f', .75 if snow else 0, k=.8, ink=.7)
    s.fill(ridge(338, (7, 2), (4, 5)), h[2], 1, k=.8); m = s.fill('M404 344C440 350 420 358 380 364 340 372 350 384 430 400H560C470 384 448 376 476 366 512 356 500 346 452 342Z', '#8fc4d4' if not snow else '#c8dbea', 1, k=.85); s.lines(['M420 354q14-3 28-1', 'M392 368q18-3 32-1', 'M420 384q20-3 40 0'], 1.3, col='#ffffff', a=.8, light=False)       # the stream
    x, y = 288, 352; m = s.fill(f'M{x-30} {y}V{y-30}H{x+30}V{y}Z', '#fbeadf', 1.5, k=.7); s.wash(f'M{x+8} {y-30}H{x+30}V{y}H{x+12}Z', '#c9a08c', k=.5, clip=m, soft=2); s.fill(f'M{x-39} {y-27}L{x} {y-62}L{x+39} {y-27}Z', '#c9576c', 1.6, k=1.05); snow and s.tint(f'M{x-36} {y-31}L{x} {y-63}L{x+36} {y-31}L{x+20} {y-39}L{x} {y-48}L{x-18} {y-38}Z', '#ffffff', .95, .8); s.fill(f'M{x-7} {y}V{y-18}H{x+7}V{y}Z', '#8a5a48', 1.2)       # a cottage with its lights on
    for q in (-20, 20): s.fill(f'M{x+q-6} {y-22}h12v11h-12Z', '#ffd76f', 1.1, k=1)
    s.fill(f'M{x+14} {y-70}h10v24h-10Z', '#b58a7e', 1.2)
    for i, (a, b, q) in enumerate(((20, -82, 7), (28, -98, 10), (22, -118, 13))): s.tint(blob(x + a, y + b, q, q * .8, r, 7), '#ffffff', .7 - i * .14, 2)
def valley_near(s, k):
    c = P[k]; r = np.random.default_rng(9); snow = k == 'winter'
    for x, y, h, q in ((120, 402, 290, 0), (206, 404, 210, 1), (60, 404, 170, 1)): pine(s, x, y, h, c['leaf'][q], .85 if snow else 0, k=1, ink=1.7, base=c['bark'])
    for x, y, a, q in ((470, 384, 46, '#b9afc0'), (526, 394, 30, '#c9bcc4'), (820, 392, 34, '#bfb2c0')):
        stone(s, x, y, a, snow, q); s.lines([f'M{x-a*.3} {y-a*.3}q{a*.2} {a*.25} {a*.1} {a*.5}', f'M{x+a*.3} {y-a*.25}q{a*.12} {a*.2} {a*.3} {a*.24}'], 1.2, col='#7d6c7c', a=.7)
        if not snow: s.tint(E(x - a * .35, y - a * .5, a * .4, a * .13), c['tuft'], .6, 2)
    s.fill('M668 404V318Q673 312 678 318V404Z', '#b98a62', 1.5); s.fill('M640 326H700L714 336 700 346H640Z', '#e0b58a', 1.6, k=.85); s.fill('M706 352H652L640 361 652 370H706Z', '#d8a878', 1.5, k=.85); s.line('M654 336q6-4 12 0t12 0 12 0', 1.5, col='#7a4a34', light=False); s.line('M664 361h30', 1.5, col='#7a4a34', light=False); snow and s.tint('M638 326Q670 316 702 326L698 330H642Z', '#ffffff', .95, .8)
    ground(s, k, r, SPOTS + ((250, 402), (590, 402), (740, 404))); k in ('autumn', 'summer') and (shroom(s, 262, 404, .9), shroom(s, 282, 407, .64))

# ---- who lives there ----
def eyes(s, a, b, y, r=3.5):
    for x in (a, b): s.fill(E(x, y, r, r * 1.12), '#33191f', 0, k=1.5); s.tint(E(x - 1, y - 1.4, r * .34), '#ffffff', 1, .2)
def blush(s, a, b, y): [s.wash(E(x, y, 5.5, 3.6), '#ef8f90', k=.8, soft=.8) for x in (a, b)]
def otter(s):
    s.tint(E(58, 135, 46, 5), '#4a2030', .3, 3); F, D = '#a9714d', '#5f3626'; m = s.fill('M66 134C90 140 112 130 115 110 110 101 100 108 90 113 80 117 70 113 62 108Z', F, 1.8, k=1.05); s.wash('M72 134C92 138 110 130 115 110 104 126 88 128 72 126Z', D, k=.5, clip=m, soft=2)
    m = s.fill('M27 132C18 104 24 76 36 62H76C89 78 93 106 84 132 68 139 44 139 27 132Z', F, 1.9, k=1.05); s.wash('M70 62H76C89 78 93 106 84 132 78 136 72 137 66 137 80 112 80 86 70 62Z', D, k=.55, clip=m, soft=2.4); s.tint('M40 134C33 110 37 84 46 68H66C76 84 79 110 71 134 60 138 50 138 40 134Z', '#f8e4c6', .85, 1.6, clip=m)
    for x in (28, 83): s.fill(E(x, 21, 7, 7), F, 1.6); s.wash(E(x, 22, 3.4), D, k=.5, soft=.6)
    m = s.fill('M22 42C21 21 37 10 55 10S90 21 89 42C88 59 75 69 55 69S23 59 22 42Z', F, 1.9, k=1.02); s.wash('M74 14C86 20 90 30 89 42 88 59 75 69 58 69 78 58 82 34 74 14Z', D, k=.45, clip=m, soft=2.2); s.tint('M33 54C32 44 43 41 55 41S78 44 77 54C74 64 66 67 55 67S36 64 33 54Z', '#f8e4c6', .92, 1.2, clip=m)
    eyes(s, 40, 70, 36); blush(s, 33, 77, 49); s.fill('M48 43Q55 39 62 43 61 49 55 51 49 49 48 43Z', '#4a2a2f', 1, k=1.3); s.line('M55 51v3m-6 1q3 4 6 0 3 4 6 0', 1.4, light=False); s.lines(['M36 53l-15-3', 'M36 57l-14 2', 'M74 53l15-3', 'M74 57l14 2'], .9, a=.7, light=False)
    m = s.fill('M43 101C44 91 50 88 55 93 60 88 66 91 67 101 65 108 59 112 55 115 51 112 45 108 43 101Z', '#f0a79c', 1.5, k=1)                     # a heart-shaped pebble, just for her
    s.fill('M30 80C27 92 34 104 46 106 50 104 50 99 46 97 42 92 42 84 42 78Z', F, 1.6, k=1.02); s.fill('M80 80C83 92 76 104 64 106 60 104 60 99 64 97 68 92 68 84 68 78Z', F, 1.6, k=1.02)
    for x in (39, 71): s.fill(E(x, 134, 12, 5.5), '#8a5238', 1.6); s.lines([f'M{x-4} 132v4', f'M{x+2} 132v4'], 1)
def lamb(s):
    s.tint(E(62, 127, 46, 5), '#4a2030', .3, 3); r = np.random.default_rng(4)
    for x in (44, 58, 78, 92): s.fill(f'M{x-5} 96L{x-4} 124Q{x} 128 {x+5} 124L{x+5} 96Z', '#6a4a4e', 1.5, k=1)
    m = s.fill(blob(70, 82, 38, 28, r, 13), '#fff4e2', 1.9, k=.5); s.wash('M88 56C108 66 112 92 92 110 76 112 60 112 50 108 82 104 94 84 88 56Z', '#c9a89a', k=.45, clip=m, soft=3); s.lines(['M62 72q6-6 12 0', 'M78 84q6-6 12 0', 'M58 92q6-6 12 0', 'M84 68q5-5 10 0', 'M74 98q6-5 11 0'], 1.2, col='#b8938a', a=.8, light=False)
    s.fill('M14 52C4 48-2 52-2 58 4 64 12 63 18 59Z', '#6a4a4e', 1.5); s.fill('M52 52C62 47 69 50 70 56 64 63 55 63 49 59Z', '#6a4a4e', 1.5)
    m = s.fill('M13 56C13 42 22 36 33 36S54 42 54 56C54 74 46 86 33 86S13 74 13 56Z', '#8a656a', 1.8, k=.95); s.wash('M44 40C52 44 54 50 54 56 54 74 46 86 34 86 46 74 50 56 44 40Z', '#4f3238', k=.45, clip=m, soft=2); s.tint(E(33, 74, 11, 8), '#f3d9cb', .75, 1.5, clip=m)
    for x in (24, 42): s.tint(E(x, 58.5, 5.4, 6), '#f3d9cb', .8, 1)
    eyes(s, 24, 42, 58.5, 3.7); blush(s, 19, 47, 68); s.line('M29 71q4 3 8 0m-4 1v4m-5 1q5 4 10 0', 1.4, light=False); m = s.fill(blob(33, 34, 19, 12, r, 9), '#fff4e2', 1.7, k=.5)
    s.fill(E(21, 87, 5, 5.5), '#f5cf6b', 1.3, k=1.05); s.line('M17 82Q33 92 50 81', 2.4, col='#c9576c', light=False)                                # with a little bell
def fawn(s):
    s.tint(E(70, 119, 54, 5), '#4a2030', .3, 3); F, D = '#c98d5c', '#7d4a2c'
    m = s.fill('M120 86C128 76 134 80 132 88 129 95 122 96 116 95Z', '#fff4e2', 1.5, k=.6); m = s.fill('M42 104C38 84 56 72 82 72 106 72 124 84 122 102 120 114 104 117 80 117 56 117 44 114 42 104Z', F, 1.9, k=1); s.wash('M100 74C116 80 124 90 122 102 120 114 104 117 80 117 104 110 112 92 100 74Z', D, k=.5, clip=m, soft=2.6)
    for x, y, a in ((76, 82, 4), (90, 80, 3.4), (102, 86, 3.8), (84, 93, 3.4), (97, 97, 3.6), (111, 95, 3)): s.tint(E(x, y, a, a * .85), '#fff4e2', .95, .4, clip=m)
    s.fill('M100 106C90 102 74 104 62 110 56 114 58 119 66 119H98C106 118 108 110 100 106Z', F, 1.6, k=1.02); s.fill('M66 119C60 119 57 116 59 112L70 109 72 119Z', '#6a4038', 1.3)
    m = s.fill('M36 112C28 94 30 74 32 58H58C58 72 62 82 70 90 72 104 60 116 46 117 40 117 38 116 36 112Z', F, 1.8, k=1); s.tint('M38 114C32 96 33 76 36 62H48C46 80 48 98 56 114Z', '#fbe9d0', .85, 1.6, clip=m); s.fill('M40 119C32 118 24 118 18 119 12 118 12 112 18 111 28 108 40 108 48 112 52 118 46 120 40 119Z', F, 1.6, k=1.02); s.fill('M18 119C12 118 12 112 18 111L24 110V119Z', '#6a4038', 1.3)
    for q in (-1, 1): t = At(s, f'translate(44 32) scale({q} 1)'); t.fill('M18-8C30-22 46-22 51-16 48-2 36 8 20 6Z', F, 1.8, k=1); t.fill('M23-5C32-15 42-16 46-13 43-4 34 2 24 2Z', '#f3b7ab', 0, k=.8)
    m = s.fill('M20 34C19 16 30 8 44 8S69 16 68 34C67 44 60 50 58 56 55 64 50 67 44 67S33 64 30 56C28 50 21 44 20 34Z', F, 1.9, k=1); s.wash('M58 12C66 18 69 24 68 34 67 44 60 50 58 56 55 64 50 67 45 67 58 50 62 30 58 12Z', D, k=.45, clip=m, soft=2); s.tint('M33 56C32 48 38 46 44 46S56 48 55 56C53 63 49 66 44 66S35 63 33 56Z', '#fbe9d0', .95, 1, clip=m)
    for x, y in ((40, 16), (48, 16), (44, 23)): s.tint(E(x, y, 2.3), '#fff4e2', .95, .3)
    eyes(s, 32, 56, 37, 4); blush(s, 27, 61, 46); s.fill('M38 50Q44 46 50 50 49 55 44 57 39 55 38 50Z', '#4a2a2f', 1, k=1.3); s.line('M44 57v2m-5 1q5 4 10 0', 1.3, light=False)
PLACES = {**{f'{p}-{l}-{k}': ((0, 0, 900, 500), 1.25, lambda s, f=f, k=k: f(s, k)) for p, a, b in (('river', river_far, river_near), ('hill', hill_far, hill_near), ('valley', valley_far, valley_near)) for l, f in (('far', a), ('near', b)) for k in P},
          'otter': ((0, 0, 122, 144), 2, otter), 'lamb': ((-6, 14, 122, 120), 2, lamb), 'fawn': ((-12, 0, 150, 128), 2, fawn)}
