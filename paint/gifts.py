"""Presents: things Noisette wears, small seasonal finds for the room, and everything for the clearing in the woods."""
import numpy as np
from brush import E
from woods import HEAD, At, blob, pine

# ---- things to wear, drawn where her head and feet are when she sits; `run` puts them on the running squirrel ----
def scarf(s, tail=True):
    d = 'M-46-92C-34-80-16-77 0-77 16-77 34-80 46-92 53-86 53-76 46-71 30-61 14-59 0-59-14-59-30-61-46-71-53-76-53-86-46-92Z'
    if tail: m = s.fill('M20-66C27-54 27-42 23-27L41-24C46-40 44-56 37-70Z', '#cf4d63', 1.6, k=1.05); s.wash('M33-68C38-54 38-40 33-25L41-24C46-40 44-56 37-70Z', '#8f2c46', k=.5, clip=m, soft=1.2); s.lines(['M25-38l18 3', 'M26-46l18 2'], 2.2, col='#fbe3d0', a=.95, light=False); s.lines([f'M{x}-26l{-.6} 6' for x in (25, 29, 33, 37)], 1.4, col='#8f2c46', light=False)
    m = s.fill(d, '#dd5f74', 1.8, k=1.05); s.wash('M-46-74C-30-63-14-61 0-61 14-61 30-63 46-74L46-71C30-59 14-57 0-57S-30-59-46-71Z', '#8f2c46', k=.5, clip=m, soft=1.6)
    s.lines([f'M{x} {-79+abs(x)*.16-abs(x)**2*.003-2}l{x*.06} 17' for x in (-34, -20, -6, 8, 22, 36)], 2.2, col='#fbe3d0', a=.9, light=False)
def beret(s):
    T = At(s, 'rotate(-7 0 -170)'); m = T.fill('M-37-165C-52-178-38-203 2-206 40-208 58-190 47-171 34-158-20-154-37-165Z', '#4f8f8a', 1.9, k=1.1); T.wash('M20-204C48-200 56-184 47-171 34-158-6-156-24-160 14-164 40-180 20-204Z', '#25534f', k=.55, clip=m, soft=2.5); T.line('M-34-166Q4-158 44-172', 1.6, a=.7, light=False); T.line('M2-206q-1-7 3-10', 3, light=False); T.line('M-28-184q8-12 24-14', 1.8, col='#a9d3cb', a=.8, light=False)
def crown(s):
    P = [(np.sin(t) * 55, -120 - np.cos(t) * 56) for t in np.linspace(-.98, .98, 7)]
    s.line('M' + 'L'.join(f'{x} {y}' for x, y in P), 2.4, col='#5f8f4c', light=False)
    for i in range(6): (x, y), (u, v) = P[i], P[i + 1]; a = At(s, f'translate({(x+u)/2} {(y+v)/2}) rotate({i*28-120})'); a.fill('M0 0C2-6 9-8 15-5 13 2 6 5 0 0Z', '#74ad72', 1.2, k=1.05)
    for i, (x, y) in enumerate(P):
        c = ('#f0a0b0', '#fbeadf', '#ffd46b')[i % 3]; r = 6.6 if i % 2 else 7.8
        for q in range(5): u = q * 1.257 + i; s.fill(E(x + r * .72 * np.cos(u), y + r * .72 * np.sin(u), r * .56), c, 1, k=.95)
        s.fill(E(x, y, r * .36), '#e0912f', .9)
def glasses(s):
    for x in (-27, 27): s.tint(E(x, -126, 18), '#dff1f4', .16, .5); s.line(E(x, -126, 18.5), 3.2, col='#5b2f3a', lost=0); s.tint(f'M{x-13}-134q4-7 11-8l1 3q-6 1-9 7Z', '#ffffff', .75, .4)
    s.line('M-9-129Q0-135 9-129', 3, col='#5b2f3a', light=False); s.lines(['M-45-130l-9-4', 'M45-130l9-4'], 2.8, col='#5b2f3a', light=False)
def boot(s, d='M-11-25H11V-11C18-9 21-4 20 2H-20C-21-4-18-9-11-11Z'):
    m = s.fill(d, '#f0b83e', 1.7, k=1.05); s.wash('M4-25H22V3H-4Q8-8 4-25Z', '#b8731d', k=.5, clip=m, soft=1.5)
def boots(s):
    for x in (-24, 24): t = At(s, f'translate({x} 0)'); boot(t); t.fill('M-13-28H13V-21H-13Z', '#fbe3b0', 1.3, k=.8); t.line('M-19-1H19', 2, col='#8a5418', light=False)
def boots_run(s, i):
    side = 'M-9-21H9V-10C17-10 22-5 21 2H-11C-12-6-9-13-9-21Z'
    for t in (('translate(29 -1) scale(.8)', 'translate(-5 1) scale(.95)', 'translate(43 1) scale(.85)') if i == 1 else ('translate(-91 -19) rotate(66) scale(.75)', 'translate(93 -30) rotate(-80) scale(.75)', 'translate(-96 -7) rotate(68) scale(.9)', 'translate(102 -18) rotate(-80) scale(.85)')):
        T = At(s, t); boot(T, side); T.fill('M-11-24H11V-18H-11Z', '#fbe3b0', 1.3, k=.8); T.line('M-10-1H20', 2, col='#8a5418', light=False)
# the same clothes seen from the side, for running: the scarf flies behind her
def scarf_side(s):
    m = s.fill('M-46-100C-66-112-84-92-112-104L-116-84C-92-74-74-92-52-80Z', '#cf4d63', 1.6, k=1.05); s.wash('M-50-86C-74-94-92-76-116-86L-116-84C-92-74-74-92-52-80Z', '#8f2c46', k=.5, clip=m, soft=1.2); s.lines(['M-70-103l-2 17', 'M-86-99l-2 17', 'M-101-101l-3 18'], 2.2, col='#fbe3d0', a=.95, light=False); s.lines([f'M{-113-i} {-102+i*5}l-7 {-1+i*.6}' for i in range(4)], 1.4, col='#8f2c46', light=False)
    m = s.fill('M-56-108C-44-90-16-80 24-82 32-78 32-68 26-65-12-60-50-72-62-94-64-102-62-108-56-108Z', '#dd5f74', 1.8, k=1.05); s.wash('M-62-94C-50-72-12-60 26-65L30-72C-8-68-40-78-58-98Z', '#8f2c46', k=.5, clip=m, soft=1.6); s.lines(['M-46-97l-7 13', 'M-32-89l-5 15', 'M-16-84l-3 17', 'M0-82l-1 18', 'M15-82l1 17'], 2.2, col='#fbe3d0', a=.9, light=False)
def glasses_side(s):
    s.line('M14-131L-24-141', 3, col='#5b2f3a', light=False); s.tint(E(31, -128, 16.5, 18), '#dff1f4', .16, .5); s.line(E(31, -128, 16.5, 18), 3.2, col='#5b2f3a', lost=0); s.tint('M20-136q4-7 11-8l1 3q-6 1-9 7Z', '#ffffff', .75, .4); s.line('M47-131l6 3', 3, col='#5b2f3a', light=False)
SIDE = dict(scarf=scarf_side, glasses=glasses_side, beret=lambda s: beret(At(s, 'translate(3 -21) rotate(10 0 -170) scale(.9)')), crown=lambda s: crown(At(s, 'translate(-4 -2) rotate(-7 0 -120)')))
PET, RUN = (-112, -242, 288, 272), (-230, -200, 390, 215)
WEAR = dict(scarf=(scarf, (-58, -96, 116, 78)), beret=(beret, (-58, -222, 116, 72)), crown=(crown, (-64, -194, 128, 66)), glasses=(glasses, (-62, -152, 124, 52)), boots=(boots, (-50, -34, 100, 42)))

# ---- found on the first walk of each season, for the room ----
def pot(s, c='#e59a86'): s.tint(E(150, 448, 30, 5), '#4a2030', .38, 3); m = s.fill('M130 422H170L164 448Q150 451 136 448Z', c, 1.7, k=1.02); s.wash('M158 422H171L165 449H146Q160 440 158 422Z', '#9a5248', k=.5, clip=m, soft=1.6); s.fill('M127 416Q150 413 173 416L172 425Q150 428 128 425Z', '#f2c4ac', 1.6)
star = lambda x, y, k: 'M' + 'L'.join(f'{x+k*(1 if i%2==0 else .48)*np.sin(i*np.pi/5)} {y-k*(1 if i%2==0 else .48)*np.cos(i*np.pi/5)}' for i in range(10)) + 'Z'
def wtree(s):
    s.tint(E(150, 378, 44, 48), '#ffe3a0', .3, 9); pine(s, 150, 424, 92, '#4f8f74', .55, 1.1, 1.5)
    for x, y, c in ((136, 408, '#dd5f78'), (158, 412, '#ffd46b'), (170, 404, '#dd5f78'), (146, 390, '#ffd46b'), (161, 384, '#dd5f78'), (150, 364, '#fbeadf')): s.fill(E(x, y, 3.6), c, 1, k=1.05)
    pot(s, '#cf6a72'); s.tint(E(150, 330, 11), '#ffe08f', .6, 4); s.fill(star(150, 331, 9.5), '#ffd46b', 1.4)
def blossom(s):
    s.tint(E(150, 448, 24, 4.5), '#4a2030', .38, 3); s.lines(['M150 420Q146 392 158 372T168 336', 'M153 394Q142 380 132 376T120 356', 'M158 372Q150 360 150 346'], 3, col='#7d4a35', light=False)
    r = np.random.default_rng(4)
    for x, y in ((168, 336), (174, 350), (160, 352), (165, 366), (150, 345), (141, 352), (120, 356), (128, 368), (138, 380), (112, 366), (152, 380), (178, 338)):
        for q in range(5): u = q * 1.257 + x; s.fill(E(x + 4.4 * np.cos(u), y + 4.4 * np.sin(u), 3.7), '#f7bcc8' if (x + y) % 3 else '#fbe3e4', .8, k=.9)
        s.fill(E(x, y, 1.9), '#d9566e', 0, k=1.1)
    m = s.fill('M141 414H159C158 424 170 428 169 439 168 448 158 450 150 450S132 448 131 439C130 428 142 424 141 414Z', '#8fb9c9', 1.8, k=1.05); s.wash('M156 414H159C158 424 170 428 169 439 168 448 158 450 146 450 160 442 158 428 156 414Z', '#3f7186', k=.55, clip=m, soft=1.6); s.line('M138 438q3-4 6 0t6 0 6 0 6 0', 1.4, col='#fff6ea', a=.9, light=False)
def sunflower(s):
    s.line('M150 420Q146 398 150 372', 3.4, col='#5f8f4c', light=False)
    for d in ('M149 408C140 396 128 396 120 402 126 412 140 414 149 408Z', 'M149 400C156 386 168 384 178 388 174 400 160 406 149 400Z'): s.fill(d, '#74ad72', 1.5, k=1.05)
    for q, (R, k) in enumerate(((25, 1.1), (22, .9))):
        for i in range(12): t = At(s, f'translate(150 360) rotate({i*30+q*15})'); t.fill(f'M-5-9C-7-18-3-{R} 0-{R+2} 3-{R} 7-18 5-9Z', '#f6bd3c' if q else '#e8a02e', 1.1, k=k)
    m = s.fill(E(150, 360, 12.5), '#8a5230', 1.6, k=1.1); s.lines(['M144 358q2-2.500 4 0', 'M153 358q2-2.500 4 0'], 1.3, col='#fff0d8', light=False, a=1); s.line('M147 364q3.500 3 7 0', 1.3, col='#fff0d8', light=False, a=1); pot(s, '#7fae98')
def pumpkin(s, x, y, k, c='#e58a3c'):
    s.tint(E(x, y, 27 * k, 4.5 * k), '#4a2030', .38, 3)
    for dx, w in ((-16, 13), (16, 13), (-8, 13), (8, 13), (0, 12)): s.fill(E(x + dx * k, y - 17 * k, w * k, 18 * k), c, 1.5, k=1 if dx else 1.12)
    s.fill(f'M{x-3*k} {y-33*k}C{x-3*k} {y-41*k} {x+1*k} {y-45*k} {x+7*k} {y-46*k}L{x+9*k} {y-41*k}C{x+5*k} {y-40*k} {x+4*k} {y-37*k} {x+4*k} {y-32*k}Z', '#6f8f4a', 1.4); s.line(f'M{x+3*k} {y-36*k}q9-2 11 5 0 5-5 3', 1.3, col='#5f8f4c', light=False)
def pumpkins(s): pumpkin(s, 134, 440, 1); pumpkin(s, 171, 449, .78, '#f0b06a'); At(s, 'translate(118 450) rotate(-20)').fill('M-8 0Q-3-6 5-3 9-1 11 0 9 1 5 3-3 6-8 0Z', '#d0703f', 1, k=1.05)

# ---- the clearing: x counts from where she sits, y is the height in the woods (500 high, the path is at about 434) ----
def birdhouse(s):
    s.tint(E(376, 432, 26, 4.5), '#4a2030', .3, 3); s.fill('M369 284H383L385 433H367Z', '#a5795a', 1.7, k=1.05); s.lines(['M374 300q2 40 0 110'], 1, col='#6b4436', a=.7)
    m = s.fill('M345 240L376 210 407 240 400 292H352Z', '#ee9aa6', 1.8, k=1.02); s.wash('M390 236H408L401 293H376Q392 270 390 236Z', '#a8495f', k=.5, clip=m, soft=2); s.fill('M334 240L376 200 418 240 411 249 376 216 341 249Z', '#8d5a4a', 1.8, k=1.1); s.fill(E(376, 254, 10.5), '#4a2a2f', 1.6, k=1.1); s.line('M376 276v9', 3, col='#6b4436', light=False)
    m = s.fill('M382 197C380 184 390 176 400 180 407 182 409 189 408 194L418 199 405 202C398 207 384 206 382 197Z', '#7cb4d0', 1.6, k=1.05); s.wash('M384 200C392 200 400 196 402 188 408 196 400 206 390 204Z', '#fbeadf', k=.2, clip=m); s.fill('M382 190L374 192 382 195Z', '#e8a02e', 1); s.fill(E(389, 188, 1.7), '#33191f', 0, k=1.5); s.lines(['M392 205l-1 6', 'M397 205l1 9'], 1.2)
def bench(s):
    s.tint(E(-228, 434, 88, 6), '#4a2030', .3, 4)
    for x in (-298, -168): s.fill(f'M{x} 346H{x+11}L{x+13} 434H{x-2}Z', '#8a5a44', 1.6, k=1.05)
    for y, c in ((346, '#bd8260'), (366, '#b0744f')): s.fill(f'M-313 {y}Q-228 {y-4}-142 {y}L-141 {y+13}Q-228 {y+9}-314 {y+13}Z', c, 1.8, k=1.02); s.lines([f'M-296 {y+6}q40-3 70-1', f'M-206 {y+7}q26-2 48 0'], .9, col='#7d4a35')
    m = s.fill('M-320 392Q-228 385-134 392L-131 406Q-228 400-323 406Z', '#c98f69', 1.9, k=1.02); s.lines(['M-300 398q50-4 90-2', 'M-190 397q26-1 44 1'], .9, col='#7d4a35')
    m = s.fill('M-298 392C-300 374-290 368-276 368H-262C-250 368-246 378-248 391Q-272 387-298 392Z', '#e98f9b', 1.6); s.lines(['M-288 376l5 5M-272 374l5 5M-258 378l4 5M-280 384l4 4M-264 383l4 4'], 1.5, col='#fbeadf', light=False)
    for x, y, a in ((-316, 404, 11), (-146, 404, 13), (-160, 347, 10)): s.fill(blob(x, y, a, a * .5, np.random.default_rng(int(-x)), 7), '#7fae62', 1.1, k=1.05)
def lanterns(s):
    s.tint(E(-372, 435, 22, 4.5), '#4a2030', .3, 3); s.line('M-372 435V252', 5.6, light=False); s.line('M-372 435V252', 3, col='#7a5566', a=1, light=False); s.line('M-372 262C-374 226-336 222-332 244M-372 262C-370 236-410 234-412 254', 3.6, light=False)
    for x, y, c in ((-332, 246, '#ffb46b'), (-412, 256, '#ffd76f')):
        s.tint(E(x, y + 26, 34), c, .55, 9); s.line(f'M{x} {y}v8', 1.6); m = s.fill(f'M{x-9} {y+10}H{x+9}C{x+20} {y+17} {x+20} {y+37} {x+9} {y+44}H{x-9}C{x-20} {y+37} {x-20} {y+17} {x-9} {y+10}Z', c, 1.7, k=.85); s.tint(E(x, y + 28, 7, 9), '#fff6da', .85, 3, clip=m); s.lines([f'M{x-5} {y+11}q-6 16 0 32', f'M{x+5} {y+11}q6 16 0 32'], .9, col='#b86a2e', a=.7); s.fill(f'M{x-8} {y+7}H{x+8}V{y+11}H{x-8}Z', '#6b4048', 1.2); s.fill(f'M{x-8} {y+43}H{x+8}V{y+47}H{x-8}Z', '#6b4048', 1.2); s.line(f'M{x} {y+47}v7', 1.5, col='#c94f69')
def campfire(s):
    s.tint(E(205, 408, 54, 46), '#ffb14e', .5, 13); s.tint(E(205, 440, 46, 7), '#4a2030', .35, 4)
    for a, b in ((-1, 1), (1, -1)): At(s, f'translate(205 430) rotate({14*a})').fill('M-34-5H32Q37 0 32 6H-34Q-38 0-34-5Z', '#96624a', 1.6, k=1.05)
    m = s.fill('M205 432C184 432 178 416 185 402 189 408 193 408 194 402 192 386 200 376 209 366 208 380 217 386 219 398 222 398 224 394 224 390 234 404 230 432 205 432Z', '#f08a3c', 1.8, k=1.05); s.wash('M205 431C193 431 190 420 196 410 200 414 202 410 204 400 212 408 219 416 216 424 214 430 210 431 205 431Z', '#ffd76f', k=.2, m=None); s.tint('M205 431C193 431 190 420 196 410 200 414 202 410 204 400 212 408 219 416 216 424 214 430 210 431 205 431Z', '#ffe08a', .95, .8)
    for x, y, a in ((168, 440, 9), (184, 445, 8.5), (201, 447, 9), (219, 446, 8.5), (236, 441, 9)): s.fill(E(x, y, a, a * .66), '#b9a7ab', 1.4, k=1)
def hedgehog(s):
    s.tint(E(302, 440, 36, 4.5), '#4a2030', .3, 3); r = np.random.default_rng(8); t = np.linspace(-.15, 1.02, 19) * np.pi; p = []
    for i, u in enumerate(t): k = 1 if i % 2 == 0 else 1.2 + r.uniform(-.03, .06); p.append((308 + 33 * k * np.cos(u), 436 - 37 * k * np.sin(u)))
    m = s.fill('M' + 'L'.join(f'{x} {y}' for x, y in p) + 'Z', '#8a5a48', 1.8, k=1.1); s.wash('M318 398C340 404 346 424 340 440H306C326 430 328 410 318 398Z', '#4f2c2a', k=.5, clip=m, soft=2.5); s.lines([f'M{300+a} {b}l{c} {d}' for a, b, c, d in ((4, 408, 3, -7), (16, 410, 5, -6), (26, 418, 7, -4), (10, 418, 4, -7), (20, 426, 6, -5), (30, 430, 7, -3), (0, 420, 2, -7))], 1.3, col='#e8c3a0', a=.8, light=False)
    s.fill('M300 438C284 440 270 437 262 431 258 428 260 424 264 423 272 412 288 408 298 414 306 420 308 432 300 438Z', '#f7dcb8', 1.7, k=.85); s.fill(E(262, 426, 4.6, 4), '#4a2a2f', .9, k=1.3); s.fill(E(277, 422, 3.2, 3.6), '#33191f', 0, k=1.5); s.tint(E(276, 420.500, 1.1), '#ffffff', 1, .2); s.wash(E(286, 430, 5, 3.4), '#ef8f90', k=.8, soft=.8); s.line('M268 432q4 3 8 0', 1.3, light=False); s.fill(E(299, 411, 5, 5.5), '#d9a07a', 1.3)
    for x in (286, 322): s.fill(E(x, 439, 7, 3.6), '#e0a98a', 1.3)
BOX = dict(wtree=(100, 316, 100, 148), blossom=(100, 325, 100, 139), sunflower=(100, 325, 100, 139), pumpkins=(98, 385, 106, 79), birdhouse=(325, 170, 100, 270), bench=(-330, 336, 206, 120), lanterns=(-446, 216, 136, 226), campfire=(140, 346, 130, 118), hedgehog=(250, 388, 102, 66))
GIFTS = {**{n: (b, 2, f) for (n, b), f in zip(BOX.items(), (wtree, blossom, sunflower, pumpkins, birdhouse, bench, lanterns, campfire, hedgehog))},
    **{f'wear-{n}': (b, 3, f) for n, (f, b) in WEAR.items()}, **{f'wear-{n}-sit': (PET, 2, f) for n, (f, b) in WEAR.items()},
    **{f'wear-{n}-run{i}': (RUN, 2, (lambda s, i=i: boots_run(s, i)) if n == 'boots' else (lambda s, n=n, i=i: SIDE[n](At(s, HEAD[i])))) for n, (f, b) in WEAR.items() for i in (1, 2)}}
