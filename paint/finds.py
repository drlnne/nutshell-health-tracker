"""Treasures for the box: what she picks up on a walk once her cheeks are full. Six for every season, all drawn on 64 by 64."""
import numpy as np
from brush import E
from woods import At, shroom

leaf = lambda s, t, col='#74ad72', d='M0 0C3-9 12-13 22-9 20 1 10 7 0 0Z', vein='M1-1q8-4 16-6': (lambda a: (a.fill(d, col, 1.5, k=1.05), a.line(vein, 1, col='#3d6e4b', light=False)))(At(s, t))
def cone(s):
    m = s.fill('M32 6C45 10 52 26 49 42 46 54 39 58 32 58S18 54 15 42C12 26 19 10 32 6Z', '#a9713f', 1.8, k=1.05); s.wash('M40 9C50 20 52 40 44 54L32 58C44 44 46 24 40 9Z', '#6b3d22', k=.5, clip=m, soft=2)
    for r, (y, w) in enumerate(((50, 13), (42, 17), (34, 17), (26, 14), (18, 9))):
        for x in np.linspace(-w, w, 4 if r % 2 else 3): s.fill(f'M{32+x-6.5} {y-5}C{32+x-6} {y+3} {32+x-3} {y+6} {32+x} {y+6.5}S{32+x+6} {y+3} {32+x+6.5} {y-5}Q{32+x} {y-9} {32+x-6.5} {y-5}Z', '#c58a52' if r % 2 else '#b67a45', 1.1, k=.95)
    s.line('M32 8q0-4 3-6', 3, col='#6b3d22', light=False)
def holly(s):
    d = 'M0 0C2-4 1-8 5-9 7-7 9-9 11-13 13-9 16-9 20-12 21-7 25-5 30-5 26-1 24 2 24 6 20 4 16 4 14 8 11 5 8 4 5 7 4 3 2 1 0 0Z'
    for t in ('translate(33 38) rotate(-32) scale(.98)', 'translate(31 38) rotate(212) scale(.98 -.98)'): a = At(s, t); a.fill(d, '#4f8f62', 1.7, k=1.1); a.line('M2-.5q12-3 24-4', 1.1, col='#bcd9a8', light=False)
    for x, y in ((26, 42), (38, 43), (32, 50)): m = s.fill(E(x, y, 6.6), '#d94a5e', 1.5, k=1.1); s.tint(E(x - 2, y - 2.5, 1.7), '#ffffff', .85, .4)
def mitten(s):
    a = At(s, 'rotate(12 32 32)'); m = a.fill('M20 44C17 32 17 20 22 12 27 5 39 6 42 14 44 20 44 25 44 29 48 25 54 26 54 31 54 37 48 40 45 44Z', '#dd5f78', 1.8, k=1.05); a.wash('M37 8C46 14 43 24 44 29 48 25 54 26 54 31 54 37 48 40 45 44H32C42 34 42 20 37 8Z', '#8f2c46', k=.42, clip=m, soft=2)
    a.fill('M17 43H48Q50 43 50 46V54Q50 57 47 57H18Q15 57 15 54V46Q15 43 17 43Z', '#fbeadf', 1.6, k=.65); a.lines([f'M{x} 45v10' for x in (21, 27, 33, 39, 45)], 1.1, col='#c9a48c'); a.lines(['M30 17v13', 'M24 20l12 7', 'M36 20l-12 7'], 2, col='#fff4ea', light=False)
def feather(s, c, tip, bars=0):
    a = At(s, 'translate(32 32) rotate(38)'); m = a.fill('M1-31C9-26 12-16 11-7L6-3 11-2C11 4 9 9 7 12L3 11 5 16C3 19 1 20 0 20-3 19-5 17-6 15L-3 11-8 11C-10 7-11 2-11-2L-6-3-11-7C-12-18-8-28 1-31Z', c, 1.7, k=1); a.wash('M1-31C9-26 12-16 11-7Q0-13-11-7C-12-18-8-28 1-31Z', tip, k=1.05, clip=m, soft=2)
    if bars: a.lines([f'M-10 {y}Q0 {y+4} 10 {y}' for y in (-12, -6, 0, 6)], 2, col='#2f4f7d', a=.75, light=False)
    a.line('M0-24Q1 0 0 31', 2, col='#6b4436', light=False); a.lines(['M0-10l7-6', 'M0-2l8-6', 'M0 6l7-5', 'M0-10l-7-6', 'M0-2l-8-6', 'M0 6l-7-5'], .9, col='#6b4436', a=.6)
def flake(s):
    s.tint(E(32, 32, 25), '#cfeaf5', .55, 6)
    for i in range(6):
        a = At(s, f'translate(32 32) rotate({i*60})')
        for w, c in ((6.4, '#5b97b5'), (3.4, '#e9f7fc')): a.lines(['M0 0V-25', 'M0-13l-7-7', 'M0-13l7-7', 'M0-20l-4-4', 'M0-20l4-4'], w if c[1] == '5' else w * .8, col=c, a=1, light=False)
    s.fill(E(32, 32, 5), '#ffffff', 1.2, k=.6)
def bell(s):
    for t in ('translate(32 16) rotate(-14)', 'translate(32 16) rotate(14) scale(-1 1)'): At(s, t).fill('M0 0C5-9 15-12 20-6 21 2 12 7 0 0Z', '#dd5f78', 1.6, k=1.05)
    m = s.fill(E(32, 38, 19, 18.5), '#f0b83e', 1.8, k=1.05); s.wash('M44 22C54 32 52 50 36 57 46 48 48 34 44 22Z', '#a8641b', k=.6, clip=m, soft=2); s.tint(E(24, 29, 5, 3.5), '#fff6da', .85, 1.2); s.line('M14 40Q32 46 50 40', 1.8, col='#8a5418', light=False); s.line('M32 45V55', 3, col='#5b3438', light=False); s.fill(E(32, 45, 3), '#5b3438', .8, k=1.1); s.fill(E(32, 16, 4), '#c9485f', 1.3)
def clover(s):
    s.line('M33 34Q36 48 28 60', 3, col='#4f8f62', light=False)
    for i in range(4): a = At(s, f'translate(32 30) rotate({i*90+42})'); m = a.fill('M0 0C-6-5-14-9-13-17-12-24-4-25 0-19 4-25 12-24 13-17 14-9 6-5 0 0Z', '#74ad72', 1.7, k=1.08); a.line('M-7-15Q0-9 7-15', 2, col='#d7ebc2', a=.85, light=False); a.line('M0-2V-13', 1, col='#3d6e4b', light=False)
def snowdrop(s):
    leaf(s, 'translate(22 60) rotate(-62) scale(1.5 1)'); s.line('M26 60C24 40 24 18 36 12 42 10 45 15 44 21', 2.8, col='#5f8f4c', light=False)
    for t in (24, -24): At(s, f'translate(44 24) rotate({t})').fill('M0 0C8 6 9 18 0 27-9 18-8 6 0 0Z', '#fbf4ef', 1.5, k=.5)
    s.fill('M44 23C51 30 51 42 44 50 37 42 37 30 44 23Z', '#ffffff', 1.6, k=.5); s.line('M41 44l3 4 3-4', 2, col='#74ad72', light=False); s.fill(E(44, 23, 4.6, 4), '#74ad72', 1.3, k=1.05)
def egg(s):
    m = s.fill('M9 30L16 25 21 32 28 24 34 32 41 25 46 31 55 27C57 44 47 57 32 57S7 45 9 30Z', '#8fcbd6', 1.8, k=1.05); s.wash('M46 31L55 27C57 44 47 57 30 57 44 52 49 42 46 31Z', '#3f7f90', k=.5, clip=m, soft=2)
    for x, y, r in ((17, 38, 1.8), (26, 45, 1.4), (36, 40, 2), (43, 47, 1.5), (30, 52, 1.6), (22, 51, 1.1), (46, 38, 1.3)): s.fill(E(x, y, r), '#7a5566', 0, k=1)
    a = At(s, 'translate(44 15) rotate(24)'); a.fill('M-11 6L-7 1-2 6 3 0 8 5 12 2C13-8 6-12 0-12S-13-6-11 6Z', '#a5d8e0', 1.6, k=1); a.fill(E(-3, -5, 1.4), '#7a5566', 0, k=1); a.fill(E(5, -4, 1.1), '#7a5566', 0, k=1)
def violet(s):
    s.line('M32 32Q36 48 30 60', 2.8, col='#4f8f62', light=False); leaf(s, 'translate(31 56) rotate(-8) scale(1.1)'); 
    for t, k in ((-42, 1), (42, 1), (-108, .95), (108, .95), (180, 1.12)): a = At(s, f'translate(32 27) rotate({t}) scale({k})'); m = a.fill('M0 0C-7-4-10-12-7-18-4-22 4-22 7-18 10-12 7-4 0 0Z', '#9a7fd0' if abs(t) < 60 else '#b39ae0', 1.6, k=1.05); a.line('M0-3V-10', 1, col='#5a3f94', light=False)
    s.fill(E(32, 28, 3.8), '#ffcf5e', 1.2, k=1.05)
def catkin(s):
    s.line('M13 61C21 48 27 36 40 14', 3.2, col='#7d4a35', light=False)
    for x, y, t in ((22, 45, -40), (28, 34, 48), (36, 24, -28)): a = At(s, f'translate({x} {y}) rotate({t})'); m = a.fill('M0 1C-8-3-9-13-5-18-2-22 3-22 6-18 9-13 8-3 0 1Z', '#d9d2d6', 1.5, k=.8); a.wash('M3-20C9-14 8-3 0 1 4-5 5-13 3-20Z', '#9a8a96', k=.6, clip=m, soft=1.5); a.lines(['M-4-8l-1-4', 'M0-6l0-4', 'M4-8l1-4', 'M-2-14l0-3', 'M3-14l0-3'], 1, col='#ffffff', a=.9, light=False); a.fill('M0 2C-6 0-7-4-6-7-2-5 2-5 6-7 7-4 6 0 0 2Z', '#8a5230', 1.2, k=1)
def key(s):
    a = At(s, 'translate(32 32) rotate(38)'); a.fill('M-3-8H3V30H-3Z', '#e0a63c', 1.7, k=1.05); a.fill('M3 18H11V22H8V24H11V29H3Z', '#e0a63c', 1.6, k=1.05); a.fill('M-5-9H5V-5H-5Z', '#c98a2a', 1.4, k=1)
    for x, y in ((0, -24), (-8, -15), (8, -15)): a.line(E(x, y, 6), 6.4, light=False, lost=0); a.line(E(x, y, 6), 3.6, col='#edb94e', a=1, light=False, lost=0)
    a.fill(E(0, -14, 3.4), '#dd5f78', 1.2, k=1.1); a.line('M-1-3V26', 1, col='#fff0c4', a=.9, light=False)
def daisy(s):
    s.line('M32 34Q30 48 34 61', 2.8, col='#5f8f4c', light=False); leaf(s, 'translate(33 55) rotate(-20) scale(.85)')
    for i in range(13): At(s, f'translate(32 27) rotate({i*27.7})').fill('M-3-6C-6-14-4-23 0-24 4-23 6-14 3-6Z', '#fffaf4', 1.1, k=.5)
    m = s.fill(E(32, 27, 8), '#ffcf5e', 1.6, k=1.05); s.wash('M36 20C42 26 39 34 30 35 36 31 37 26 36 20Z', '#d9862e', k=.6, clip=m, soft=1.4)
def berry(s):
    m = s.fill('M32 59C18 53 9 38 13 26 18 18 46 18 51 26 55 38 46 53 32 59Z', '#e2495c', 1.8, k=1.1); s.wash('M46 21C58 32 48 54 32 59 42 48 48 34 46 21Z', '#8f2438', k=.5, clip=m, soft=2.2)
    for x, y in ((22, 32), (32, 30), (42, 32), (26, 41), (37, 41), (31, 50)): s.fill(E(x, y, 1.5, 2.1), '#ffe3a0', .7, k=.9)
    for t in (-74, -38, 0, 38, 74): At(s, f'translate(32 19) rotate({t})').fill('M-3 1C-5-5-3-10 0-14 3-10 5-5 3 1Z' if abs(t) < 50 else 'M-3 1C-5-7-3-13 0-17 3-13 5-7 3 1Z', '#74ad72', 1.3, k=1.05)
    s.line('M32 16q0-8 6-12', 2.4, col='#5f8f4c', light=False)
def shell(s):
    m = s.fill('M12 54C6 40 10 16 32 11 52 9 60 28 54 42 50 52 40 56 30 56Z', '#e8b98a', 1.8, k=1); s.wash('M48 16C62 30 54 54 30 56 46 48 52 32 48 16Z', '#a8683f', k=.55, clip=m, soft=2.4)
    t = np.linspace(0, 4.6 * np.pi, 60); r = 2 + 1.28 * t; s.line('M' + 'L'.join(f'{35+a*np.cos(b)} {33+a*.95*np.sin(b)}' for a, b in zip(r, t)), 2.2, col='#8a4a28', light=False); s.line('M12 54Q24 60 38 55', 2.2); s.tint(E(24, 21, 5, 3), '#fff6ea', .7, 1.4)
def pebble(s):
    m = s.fill('M7 38C6 25 20 16 36 17 50 18 59 27 57 38 55 49 43 53 30 53S8 49 7 38Z', '#9aa7b5', 1.8, k=1); s.wash('M44 19C60 26 60 48 40 53 50 44 51 30 44 19Z', '#566275', k=.5, clip=m, soft=2.4)
    s.tint('M8 32Q30 40 56 28L57 34Q32 46 7 39Z', '#fffaf2', .92, .7, clip=m); s.tint('M16 48Q36 50 52 42L50 46Q36 53 20 51Z', '#fffaf2', .85, .6, clip=m); s.tint(E(24, 24, 6, 2.6), '#ffffff', .6, 1.4)
def dandelion(s):
    s.line('M31 32Q34 48 29 62', 2.8, col='#7f9f5a', light=False); s.tint(E(32, 25, 21), '#fbf4f0', .72, 3)
    for i in range(18): u = i * np.pi / 9; x, y = 32 + 18 * np.sin(u), 25 - 18 * np.cos(u); s.line(f'M32 25L{x} {y}', .9, col='#9a7f86', a=.8, light=False); s.lines([f'M{x} {y}L{x+5*np.sin(u+q)} {y-5*np.cos(u+q)}' for q in (-.7, 0, .7)], 1.2, col='#8f7780', a=.85, light=False)
    s.fill(E(32, 25, 4.2), '#a5795a', 1.3, k=1.05); s.lines(['M55 8l3-4', 'M55 8l5 0', 'M55 8l-3 5'], 1.1, col='#8f7780', light=False)
def maple(s):
    m = s.fill('M32 5L37 16 45 11 44 23 57 20 53 29 60 34 47 41 49 48 34 46 32 48 30 46 15 48 17 41 4 34 11 29 7 20 20 23 19 11 27 16Z', '#d9543f', 1.8, k=1.08); s.wash('M32 5L37 16 45 11 44 23 57 20 53 29 60 34 47 41 49 48 33 47Z', '#f09a3c', k=.55, clip=m, soft=4)
    s.lines(['M32 46V14', 'M32 42L50 25', 'M32 42L14 25', 'M32 44L46 44', 'M32 44L18 44'], 1.2, col='#8f2c26', light=False); s.line('M32 46Q33 54 29 61', 2.6, col='#8f2c26', light=False)
def conker(s):
    for i in range(9): a = At(s, f'translate(26 38) rotate({i*27-185})'); a.fill('M-3-19L0-27 3-19Z', '#8fb95f', 1.1)
    m = s.fill('M6 38C6 24 16 17 28 18L24 40 30 58C16 60 6 50 6 38Z', '#9cc56c', 1.7, k=1.05); m = s.fill(E(37, 39, 19, 18), '#96502b', 1.8, k=1.12); s.wash('M50 26C60 38 52 56 36 57 48 50 52 38 50 26Z', '#4f2413', k=.55, clip=m, soft=2.2)
    s.fill(E(37, 51, 9.5, 4.6), '#ecd2ad', 1.1, k=.8); s.tint(E(30, 30, 5, 3.2), '#fff2e2', .85, 1)
def toadstool(s): shroom(s, 29, 59, 1.62); shroom(s, 50, 60, .72)
def ginkgo(s):
    m = s.fill('M31 44C22 40 11 36 5 25 9 13 20 7 30 9L32 20 35 9C46 7 56 14 59 25 53 36 42 40 33 44Z', '#f3c23f', 1.8, k=1.05); s.wash('M35 9C46 7 56 14 59 25 53 36 42 40 32 44 44 32 44 18 35 9Z', '#d98a2a', k=.42, clip=m, soft=3)
    s.lines([f'M32 42Q{32+(x-32)*.4} {34} {x} {y}' for x, y in ((9, 25), (15, 16), (24, 12), (40, 12), (49, 16), (55, 25))], 1, col='#a8701c', a=.75, light=False); s.line('M32 43Q34 53 28 61', 2.6, col='#a8701c', light=False)
def button(s):
    m = s.fill(E(32, 32, 23), '#5f9fa3', 1.8, k=1.05); s.wash('M46 14C62 28 54 54 32 55 48 46 52 28 46 14Z', '#2c5f66', k=.5, clip=m, soft=2.4); s.line(E(32, 32, 16.5), 1.6, col='#2c5f66', light=False, lost=.05)
    for x in (26, 38):
        for y in (26, 38): s.fill(E(x, y, 3.3), '#29444a', 1, k=1.2)
    s.lines(['M26 26L38 38', 'M38 26L26 38'], 2.4, col='#fbe3d0', a=1, light=False); s.line('M38 38Q50 46 47 54T56 61', 1.8, col='#dd5f78', light=False); s.tint(E(21, 18, 5, 2.6), '#ffffff', .55, 1.2)
def rosehip(s):
    s.lines(['M12 60C22 48 28 36 30 20', 'M23 41Q36 38 44 42', 'M28 30Q38 25 46 25'], 2.8, col='#7d4a35', light=False); leaf(s, 'translate(20 46) rotate(-150) scale(.75)'); leaf(s, 'translate(29 20) rotate(-165) scale(.8)')
    for x, y, t in ((30, 17, 0), (48, 25, 80), (46, 45, 108)): a = At(s, f'translate({x} {y}) rotate({t}) translate(0 -3) scale(.92)'); m = a.fill('M0 9C-9 8-11-1-8-6-5-10 5-10 8-6 11-1 9 8 0 9Z', '#dd4a3f', 1.6, k=1.1); a.tint(E(-3, -2, 2, 3), '#ffffff', .6, .8); a.lines(['M0-8l0-6', 'M-2-8l-4-4', 'M2-8l4-4'], 1.6, col='#5b3438', light=False)
ALL = dict(cone=cone, holly=holly, mitten=mitten, robin=lambda s: feather(s, '#d9c4b0', '#ec6a34'), flake=flake, bell=bell, clover=clover, snowdrop=snowdrop, egg=egg, violet=violet, catkin=catkin, key=key,
    daisy=daisy, berry=berry, shell=shell, pebble=pebble, jay=lambda s: feather(s, '#7fb2dc', '#3f6fae', 1), dandelion=dandelion, maple=maple, conker=conker, toadstool=toadstool, ginkgo=ginkgo, button=button, rosehip=rosehip)

# ---- the four squares ----
def squares(s):
    for x, y, c, d in ((6, 6, '#f2c05a', '#c98526'), (33, 6, '#74ad72', '#3f7a4d'), (6, 33, '#7fb2dc', '#456f9f'), (33, 33, '#e98f9b', '#b0485f')):
        m = s.fill(f'M{x} {y+1}Q{x+12} {y-1} {x+25} {y}Q{x+26} {y+12} {x+25} {y+25}Q{x+12} {y+26} {x} {y+25}Q{x-1} {y+12} {x} {y+1}Z', c, 1.7, k=1); s.wash(f'M{x+16} {y}H{x+26}V{y+26}H{x+4}Q{x+20} {y+20} {x+16} {y}Z', d, k=.4, clip=m, soft=2.4); s.lines([f'M{x+4} {y+4}h17', f'M{x+4} {y+21}h17'], 1.3, col='#fff4ea', light=False, a=.9, lost=.3)
    s.fill('M19 24C13 20 11 16 13 13.500 15 11 18 12 19 14.500 20 12 23 11 25 13.500 27 16 25 20 19 24Z', '#dd5f78', 1.2, k=1.05); leaf(s, 'translate(39 24) rotate(-28) scale(.68)'); s.fill('M46 39l2.200 4.600 5 .6-3.700 3.400 1 5-4.500-2.500-4.500 2.500 1-5-3.700-3.400 5-.6Z', '#fbeadf', 1.2, k=.6); s.fill(E(19, 46, 5), '#fbeadf', 1.2, k=.6)
def first(s):
    s.line('M18 60V7', 4.4, light=False); s.line('M18 60V7', 2.2, col='#a9713f', a=1, light=False); m = s.fill('M19 9C29 4 38 16 54 10 50 18 50 24 55 32 40 38 30 27 19 33Z', '#dd5f78', 1.8, k=1.05); s.wash('M40 13C46 13 50 12 54 10 50 18 50 24 55 32 48 35 42 33 36 31 44 26 44 18 40 13Z', '#8f2c46', k=.5, clip=m, soft=2)
    s.fill('M34 28C28 24 26 20 28 17.500 30 15 33 16 34 18.500 35 16 38 15 40 17.500 42 20 40 24 34 28Z', '#fbeadf', 1.2, k=.6); s.fill('M8 60C10 53 26 53 30 60Z', '#74ad72', 1.5, k=1.05)
def plan(s):
    m = s.fill('M9 14Q9 11 12 11H52Q55 11 55 14V53Q55 57 51 57H13Q9 57 9 53Z', '#fbeadf', 1.8, k=.6); s.wash('M44 12H55V57H18Q46 48 44 12Z', '#d9a58c', k=.4, clip=m, soft=2); s.fill('M9 14Q9 11 12 11H52Q55 11 55 14V23H9Z', '#74ad72', 1.7, k=1.05); s.lines(['M20 6v10', 'M44 6v10'], 3.4, light=False)
    for i, x in enumerate((17, 27, 37, 47)):
        for j, y in enumerate((31, 40, 49)):
            if (i, j) != (2, 1): s.fill(E(x, y, 2.1), '#cfa793', 0, k=.9)
    s.fill('M37 48C28 42 26 37 29 33.500 32 31 36 32 37 35.500 38 32 42 31 45 33.500 48 37 46 42 37 48Z', '#dd5f78', 1.5, k=1.05)
def quick(s):
    s.lines(['M4 50q8 2 13-3', 'M10 59q9 0 14-7'], 1.6, col='#7fb2dc', light=False, a=.9); m = s.fill('M59 7L6 28 23 36Z', '#fbf4ef', 1.8, k=.6); s.fill('M59 7L23 36 26 53 33 42Z', '#8fb5d6', 1.8, k=1); m = s.fill('M59 7L31 39 47 49Z', '#fbf4ef', 1.8, k=.6); s.wash('M59 7L40 34 47 49Z', '#a9c6dd', k=.6, clip=m, soft=1.6)
def letgo(s):
    s.line('M33 41Q26 48 33 53T30 63', 1.8, col='#8d5a4a', light=False); m = s.fill('M33 39C20 36 13 25 17 14 21 4 44 2 49 14 53 25 46 36 33 39Z', '#e98f9b', 1.8, k=1); s.wash('M42 6C56 16 48 35 33 39 42 28 46 18 42 6Z', '#a8495f', k=.5, clip=m, soft=2.2); s.fill('M29.500 43L33 38 36.500 43Z', '#dd5f78', 1.3, k=1.05); s.tint(E(25, 15, 3, 5), '#ffffff', .75, 1)
    s.tint('M47 50C45 45 51 42 54 45 58 42 63 46 61 50 62 54 48 54 47 50Z', '#dfeaf2', .95, 1); s.tint('M3 34C2 30 7 27 10 30 13 28 17 31 15 34 14 37 4 37 3 34Z', '#dfeaf2', .95, 1)
FINDS = {f'find-{n}': ((-1, -1, 66, 66), 2, f) for n, f in ALL.items()}
FINDS |= {f'i-{n}': ((0, 0, 64, 64), 4, f) for n, f in dict(squares=squares, first=first, plan=plan, quick=quick, letgo=letgo).items()}
