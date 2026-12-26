"""Treats: what she eats in her room, drawn on 64 by 64, and the picnic basket for the clearing."""
import numpy as np
from brush import E
from woods import At, blob

leaf = lambda s, t: (lambda a: (a.fill('M0 0C3-7 10-10 18-7 16 1 8 6 0 0Z', '#74ad72', 1.4, k=1.05), a.line('M1-1q6-3 12-4', .9, col='#3d6e4b', light=False)))(At(s, t))
def berries(s):
    leaf(s, 'translate(33 20) rotate(-30) scale(1.1)'); leaf(s, 'translate(31 20) rotate(-150) scale(1 -1)')
    for x, y in ((32, 24), (18, 32), (46, 32), (25, 47), (41, 48)):
        m = s.fill(E(x, y, 11.5), '#5f73b8', 1.7, k=1.1); s.wash(f'M{x+5} {y-11}C{x+14} {y-4} {x+12} {y+10} {x} {y+12} {x+7} {y+4} {x+8} {y-4} {x+5} {y-11}Z', '#2f3a78', k=.55, clip=m, soft=1.6); s.tint(E(x - 4, y - 5, 2.8, 2), '#ffffff', .6, .8)
        s.lines([f'M{x+3*np.cos(u)} {y-1+3*np.sin(u)}l{2.4*np.cos(u)} {2.4*np.sin(u)}' for u in np.linspace(0, 5.03, 5)], 1.5, col='#262c5c', light=False)
def biscuit(s):
    d = blob(32, 33, 25, 24.5, np.random.default_rng(3), 15)
    m = s.fill(d, '#e0a463', 1.9, k=1.02); s.wash('M44 10C64 24 60 54 34 59 52 48 54 28 44 10Z', '#9a5a2a', k=.5, clip=m, soft=2.6)
    for x, y, t in ((23, 24, 10), (41, 21, -30), (33, 37, 60), (18, 40, -20), (47, 40, 20), (31, 51, 0)): a = At(s, f'translate({x} {y}) rotate({t})'); a.fill('M-5.500 1C-5-5 4-6 5.500-1 5 5-4 6-5.500 1Z', '#8a5230', 1.3, k=1.1); a.tint(E(-1, -1.5, 1.8, 1), '#ffe9c8', .7, .4)
def toast(s):
    d = 'M12 28C4 20 12 8 24 9H42C54 8 61 20 53 28L52 54Q52 58 48 58H17Q13 58 13 54Z'; s.fill(d, '#b9733a', 1.9, k=1.05); m = s.fill('M16 27C10 20 16 12 25 13H41C50 12 56 20 49 27L48 54H17Z', '#f7ddae', 0, k=.95)
    m = s.fill('M20 27C15 20 22 17 28 18 36 15 46 17 45 25 47 32 44 36 45 42 46 49 38 50 33 48 27 52 19 50 20 42 21 36 18 32 20 27Z', '#dd4f63', 1.3, k=1.1); s.wash('M38 18C48 22 46 44 36 49 42 40 42 28 38 18Z', '#8f2438', k=.5, clip=m, soft=2); s.tint(E(27, 24, 4, 2.2), '#ffffff', .65, .8)
def croissant(s):
    m = s.fill('M5 46C4 24 18 10 33 10 48 10 61 25 59 46 58 52 50 53 47 48 44 40 39 36 32 36S21 40 17 48C14 53 6 52 5 46Z', '#e5a552', 1.9, k=1.05); s.wash('M5 46C6 50 14 52 17 48 21 40 26 36 32 36S44 40 47 48C50 53 58 52 59 46 52 44 46 30 32 30S12 44 5 46Z', '#a8602a', k=.55, clip=m, soft=2)
    s.lines(['M24 12Q21 24 26 37', 'M41 12Q43 24 38 37', 'M13 23Q16 34 20 42', 'M52 23Q48 34 44 42'], 1.6, col='#8a4a1e', light=False); s.lines(['M29 16q4-1 7 0', 'M17 22l3-4', 'M46 19l3 4'], 2, col='#ffe6b0', light=False, a=.85)
def macaron(s):
    m = s.fill('M8 30C8 14 22 9 32 9S56 14 56 30Q32 34 8 30Z', '#f0a0b0', 1.9, k=1.02); s.wash('M42 11C58 18 56 28 56 30Q44 33 32 32 48 28 42 11Z', '#b85a74', k=.45, clip=m, soft=2); s.fill('M9 35Q32 40 55 35L54 41Q32 46 10 41Z', '#fbeadf', 1.3, k=.6)
    m = s.fill('M8 43Q32 48 56 43C57 54 46 58 32 58S7 54 8 43Z', '#f0a0b0', 1.9, k=1.02); s.wash('M56 43C57 54 46 58 32 58 48 54 48 48 56 43Z', '#b85a74', k=.45, clip=m, soft=2)
    for y in (31, 44): s.lines([f'M{x} {y+(1 if y>40 else 1)+2.4*(1-((x-32)/24)**2)}q2 2.600 4 0' for x in range(9, 53, 5)], 1.3, col='#b85a74', light=False)
    s.tint(E(23, 17, 6, 2.6), '#ffffff', .6, 1.2)
def cocoa(s):
    s.lines(['M24 13q-4-4 0-7', 'M35 12q-4-5 0-9'], 1.8, col='#fff6ea', light=False, a=.9); s.line('M49 32C61 29 62 48 47 47', 6, light=False, lost=0); s.line('M49 32C61 29 62 48 47 47', 3, col='#8fc3cc', a=1, light=False, lost=0)
    m = s.fill('M9 22H50C50 40 49 50 45 55Q42 58 38 58H21Q17 58 14 55C10 50 9 40 9 22Z', '#8fc3cc', 1.9, k=1.05); s.wash('M40 22H50C50 40 49 50 45 55Q42 58 34 58 42 44 40 22Z', '#437a88', k=.5, clip=m, soft=2); s.fill('M24 38C18 34 17 30 19.500 28 22 26 24.500 28 25 30.500 26 27 29 26 31 28 33 31 31 35 25.500 40Z', '#dd5f78', 1.2, k=1.05)
    s.fill(E(29.5, 22, 20.5, 6), '#7a4528', 1.7, k=1.15); s.fill('M19 17L27 15 29 22 21 24Z', '#fffaf4', 1.2, k=.4); s.fill('M32 18L40 17 41 23 33 25Z', '#fbdfe2', 1.2, k=.5)
def pancakes(s):
    s.fill(E(32, 55, 28, 5.5), '#dcecef', 1.6, k=.6)
    for y in (49, 41, 33): m = s.fill(f'M9 {y}C9 {y-6} 55 {y-6} 55 {y} 56 {y+8} 46 {y+8} 32 {y+8.5}S8 {y+8} 9 {y}Z', '#e8b06a', 1.7, k=1); s.wash(f'M9 {y+3}Q32 {y+9} 55 {y+3}L54 {y+8}Q32 {y+10} 10 {y+8}Z', '#a8642c', k=.5, clip=m, soft=1.4)
    s.fill('M13 28C16 21 48 21 52 28 53 32 50 33 50 38 50 43 45 43 45 38 45 35 42 34 40 35 39 41 39 47 35 47 31 47 32 40 31 36 28 35 24 35 23 37 23 41 18 41 18 36 18 33 12 32 13 28Z', '#b8641e', 1.5, k=1.1); s.tint('M18 27Q32 22 46 27L44 29Q32 25 20 29Z', '#ffe3a0', .7, .7); s.fill('M25 20L36 17 41 23 30 27Z', '#ffe9a0', 1.5, k=.95)
def tart(s):
    for x, y in ((19, 25), (32, 20), (45, 25), (26, 30), (39, 30)): m = s.fill(f'M{x} {y-12}C{x+9} {y-7} {x+10} {y+3} {x+6} {y+8}H{x-6}C{x-10} {y+3} {x-9} {y-7} {x} {y-12}Z', '#e2495c', 1.5, k=1.1); s.tint(E(x - 3, y - 3, 1.6, 2.6), '#ffffff', .7, .5); s.lines([f'M{x+a} {y+b}v1.500' for a, b in ((3, -4), (0, 1), (5, 2), (-4, 3))], 1.2, col='#ffe3a0', light=False)
    s.fill('M9 34Q14 29 19 33T29 33 39 33 49 33 55 34L54 39H10Z', '#fff4dc', 1.3, k=.5); m = s.fill('M6 37H58L52 54Q51 58 47 58H17Q13 58 12 54Z', '#dda05a', 1.9, k=1.05); s.wash('M46 37H58L52 54Q51 58 40 58 48 50 46 37Z', '#94562a', k=.5, clip=m, soft=2); s.lines([f'M{x} 38L{32+(x-32)*.82} 57' for x in range(12, 55, 6)], 1.3, col='#94562a', light=False)
def log(s):
    m = s.fill('M20 12H46C58 12 62 24 60 36 58 50 52 54 44 54H20Z', '#8a5230', 1.9, k=1.08); s.lines(['M36 14q12 0 20 6', 'M42 22q10 0 16 6', 'M44 32q8 0 14 4', 'M42 44q8 0 12 0'], 1.4, col='#4a2a1c', light=False); m = s.fill(E(22, 33, 18, 21), '#f3cf96', 1.8, k=1)
    t = np.linspace(0, 4.4 * np.pi, 60); r = 1.5 + 1.05 * t; s.line('M' + 'L'.join(f'{22+a*np.cos(b)} {33+a*1.17*np.sin(b)}' for a, b in zip(r, t)), 3, col='#7a4528', a=1, light=False)
    s.tint('M24 12Q34 7 46 11 56 13 59 22 52 17 46 19 40 15 34 18 28 14 24 12Z', '#ffffff', .95, .8)
    for t in ('translate(44 12) rotate(-24) scale(.72)', 'translate(42 12) rotate(-150) scale(.68 -.68)'): leaf(s, t)
    for x, y in ((41, 12), (46, 13), (43, 8)): s.fill(E(x, y, 2.7), '#d94a5e', 1, k=1.1)
def egg(s):
    d = 'M32 5C46 5 55 26 54 39 53 52 44 59 32 59S11 52 10 39C9 26 18 5 32 5Z'; m = s.fill(d, '#8a5230', 1.9, k=1.08); s.wash('M42 9C58 26 58 54 34 59 48 46 50 26 42 9Z', '#4a2618', k=.5, clip=m, soft=2.4)
    s.tint('M8 26L17 31 25 25 33 31 41 25 49 31 57 26V38L49 43 41 37 33 43 25 37 17 43 8 38Z', '#f7bcc8', .95, .5, clip=m); s.line('M10 26L17 31 25 25 33 31 41 25 49 31 54 27', 1.4, col='#5b2f22', light=False); s.line('M10 38L17 43 25 37 33 43 41 37 49 43 54 39', 1.4, col='#5b2f22', light=False)
    for x, y in ((22, 17), (32, 14), (42, 18), (20, 50), (32, 52), (44, 50)): s.fill(E(x, y, 2.2), '#ffd98a', .7, k=.9)
    s.tint(E(20, 22, 2.4, 4), '#ffffff', .5, 1)
def ice(s):
    m = s.fill('M19 33H45L33 61Q32 63 31 61Z', '#e8b06a', 1.8, k=1.02); s.lines(['M24 34L36 53', 'M32 34L39 46', 'M40 34L28 53', 'M32 34L25 46'], 1.2, col='#9a5a2a', light=False); m = s.fill('M15 33C10 24 18 17 24 18 30 16 40 18 41 20 50 18 54 28 49 33 47 37 43 34 40 36 36 39 33 35 30 36 26 39 23 35 21 36 18 37 16 36 15 33Z', '#f7bcc8', 1.8, k=1); s.wash('M40 20C54 20 52 34 44 35 46 28 44 24 40 20Z', '#c9657e', k=.5, clip=m, soft=1.6)
    m = s.fill('M19 19C16 8 26 3 33 3S48 9 45 20C42 24 38 21 35 23 31 25 28 21 25 23 22 24 20 22 19 19Z', '#fbf0d2', 1.8, k=.8); s.wash('M38 5C50 10 46 20 42 22 42 14 42 10 38 5Z', '#d6b074', k=.5, clip=m, soft=1.6); s.fill(E(33, 4.5, 4), '#d94a5e', 1.4, k=1.1)
def pie(s):
    m = s.fill('M4 34L50 20C58 24 61 32 58 40L6 42Z', '#ea9440', 1.9, k=1.08); m = s.fill('M4 36L58 38 56 50Q55 54 50 54L10 47Q4 45 4 36Z', '#d9853a', 1.8, k=1.05); s.wash('M6 44L56 50Q55 54 50 54L10 47Z', '#a8602a', k=.6, clip=m, soft=1); m = s.fill('M47 19C54 13 62 22 62 32 63 42 62 54 56 56 50 57 51 50 54 48 57 38 56 26 47 25Z', '#dda05a', 1.7, k=1.05); s.lines(['M56 20l3-2', 'M58 28l4-1', 'M59 37l4 0', 'M57 46l4 2'], 1.2, col='#94562a', light=False)
    m = s.fill('M24 28C19 24 23 18 28 19 28 13 36 9 37 14 43 13 46 21 41 25 40 30 28 32 24 28Z', '#fffaf2', 1.6, k=.45); s.line('M28 24q5 3 10-2', 1.1, light=False, a=.6)
def picnic(s):                                                     # by the bench: x counts from where she sits, y from the top of the woods
    s.tint(E(-108, 474, 46, 6), '#4a2030', .3, 3); s.line('M-140 440C-140 398-78 398-78 440', 6.4, light=False, lost=0); s.line('M-140 440C-140 398-78 398-78 440', 3.4, col='#c98f56', a=1, light=False, lost=0)
    m = s.fill('M-150 438H-68L-75 470Q-76 474-81 474H-137Q-142 474-143 470Z', '#d9a066', 1.9, k=1.05); s.wash('M-84 438H-68L-75 470Q-76 474-94 474-82 458-84 438Z', '#8f5a30', k=.5, clip=m, soft=2); s.lines([f'M-146 {y}h74' for y in (450, 460)] + [f'M{x} 441v30' for x in range(-138, -76, 10)], 1.2, col='#8f5a30', light=False)
    m = s.fill('M-153 434Q-109 426-65 434L-68 447 -78 442-86 451-96 443-106 453-116 443-126 452-136 443-148 449Z', '#fbeadf', 1.6, k=.6); s.lines(['M-140 433l4 9', 'M-122 431l3 12', 'M-104 430l0 14', 'M-86 431l-3 12', 'M-147 439q38-5 78 0'], 2, col='#dd5f78', light=False, a=.85)
    m = s.fill('M-126 432C-128 420-114 414-104 418-94 414-86 424-90 432Q-108 428-126 432Z', '#e5a552', 1.6, k=1.05); s.lines(['M-116 421l3 8', 'M-106 419l0 9', 'M-97 420l-2 9'], 1.2, col='#8a4a1e', light=False)
ALL = dict(berries=berries, biscuit=biscuit, toast=toast, croissant=croissant, macaron=macaron, cocoa=cocoa, pancakes=pancakes, tart=tart, log=log, egg=egg, ice=ice, pie=pie)
TREATS = {**{f'treat-{n}': ((-1, -1, 66, 66), 4, f) for n, f in ALL.items()}, 'picnic': ((-158, 396, 100, 94), 2, picnic)}
