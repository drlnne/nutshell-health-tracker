"""Pictures for the lists: things to buy, wishes, good things, and the framed memory for the room."""
import numpy as np
from brush import E
from woods import At

heart = lambda x, y, k: f'M{x} {y+7*k}C{x-7*k} {y+2*k} {x-9*k} {y-2*k} {x-8*k} {y-5*k} {x-7*k} {y-9*k} {x-2*k} {y-9*k} {x} {y-5*k} {x+2*k} {y-9*k} {x+7*k} {y-9*k} {x+8*k} {y-5*k} {x+9*k} {y-2*k} {x+7*k} {y+2*k} {x} {y+7*k}Z'
star = lambda x, y, k: 'M' + 'L'.join(f'{x+k*(1 if i%2==0 else .48)*np.sin(i*np.pi/5)} {y-k*(1 if i%2==0 else .48)*np.cos(i*np.pi/5)}' for i in range(10)) + 'Z'
def buy(s):
    a = At(s, 'translate(41 18) rotate(20)'); m = a.fill('M-6-15C-4-20 4-20 6-15L7 20H-7Z', '#e5a552', 1.7, k=1.05); a.lines(['M-5-9l9-3', 'M-5-1l10-3', 'M-6 7l11-3'], 1.6, col='#8a4a1e', light=False)
    for t in (-30, -4, 22): At(s, f'translate(22 26) rotate({t})').fill('M-2 4C-6-6-5-16 0-21 5-16 6-6 2 4Z', '#74ad72', 1.4, k=1.05)
    s.line('M18 30C16 12 46 12 45 30', 4.6, light=False, lost=0); s.line('M18 30C16 12 46 12 45 30', 2.2, col='#c98f69', a=1, light=False, lost=0)
    m = s.fill('M9 27H55L52 55Q51 60 46 60H18Q13 60 12 55Z', '#fbeadf', 1.9, k=.62); s.wash('M44 27H55L52 55Q51 60 36 60 48 50 44 27Z', '#d9a58c', k=.5, clip=m, soft=2.2); s.fill(heart(32, 44, 1.05), '#dd5f78', 1.4, k=1.05)
def wish(s):
    m = s.fill('M9 34H55V55Q55 59 51 59H13Q9 59 9 55Z', '#8fb9c9', 1.9, k=1.05); s.wash('M44 34H55V55Q55 59 51 59H34Q48 52 44 34Z', '#3f7186', k=.5, clip=m, soft=2.2); m = s.fill('M6 25H58V35H6Z', '#a5cbd8', 1.8, k=1.02); s.fill('M27 25H37V59H27Z', '#dd5f78', 1.5, k=1.05)
    for q in (-1, 1): At(s, f'translate(32 25) scale({q} 1)').fill('M0 0C3-9 14-13 19-7 21 0 11 3 0 0Z', '#dd5f78', 1.5, k=1.05)
    s.fill(E(32, 24, 4), '#c9485f', 1.3); s.fill(star(32, 11, 8.5), '#ffd46b', 1.5); s.fill(star(52, 14, 3.6), '#ffd46b', 1); s.fill(star(12, 13, 3.2), '#ffd46b', 1)
def good(s):
    m = s.fill('M4 16Q18 9 32 15 46 9 60 16V54Q46 48 32 54 18 48 4 54Z', '#dd5f78', 1.9, k=1.05); m = s.fill('M8 14Q20 8 32 15V50Q20 44 8 49Z', '#fbeadf', 1.6, k=.6); m2 = s.fill('M56 14Q44 8 32 15V50Q44 44 56 49Z', '#fbeadf', 1.6, k=.6); s.wash('M24 10Q30 11 32 15V50Q28 46 23 46Z', '#d9a58c', k=.45, clip=m, soft=1.6)
    s.tint(E(20, 27, 9), '#ffe08f', .7, 3); s.fill(E(20, 27, 5.6), '#ffcf5e', 1.4, k=1); s.lines([f'M{20+8*np.cos(u)} {27+8*np.sin(u)}l{3*np.cos(u)} {3*np.sin(u)}' for u in np.linspace(0, 5.5, 8)], 1.5, col='#d9862e', light=False)
    s.lines(['M38 22q7-4 13-1', 'M38 29q7-4 13-1', 'M38 36q5-3 8-2'], 1.5, col='#a86a72', light=False); s.fill(heart(49, 40, .5), '#dd5f78', 1.1, k=1.05); s.line('M32 15V52', 1.6)
def frame(s):
    s.line('M258 176L240 188M258 176L276 188', 1.2, col='#6b4436'); s.fill(E(258, 175, 2.2), '#6b4436', .9)
    m = s.fill('M231 187H285V233H231Z', '#c98f56', 1.8, k=1.05); s.wash('M276 187H285V233H231V226H276Z', '#7d4a35', k=.5, clip=m, soft=1.2); m = s.fill('M237 193H279V227H237Z', '#fbe3c8', 1.4, k=.7)
    s.wash('M237 193H279V212H237Z', '#f7bcc8', k=.6, clip=m, soft=2); s.fill(E(258, 210, 7.5), '#ffd46b', 1, k=.95); m3 = s.fill('M237 214Q248 205 258 213 268 206 279 212V227H237Z', '#7fae98', 1.1, k=1); s.fill(heart(270, 200, .5), '#dd5f78', 1, k=1.05); s.lines(['M246 220q2-5 4-1 2-4 4 1'], 1, col='#3d6e4b', light=False)
LISTS = {**{f'i-{n}': ((0, 0, 64, 64), 4, f) for n, f in dict(buy=buy, wish=wish, good=good).items()}, 'frame': ((226, 170, 64, 68), 2, frame)}
