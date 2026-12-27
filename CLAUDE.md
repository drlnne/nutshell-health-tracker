# Nutshell: notes for Claude

A personal, single-user web app. Plain HTML, CSS and JavaScript, with no build step and no libraries.

## Files
- `index.html`: styles, page frame, the two dialogs
- `app.js`: time, saving, planning rules, screens (`V`), button actions (`A`), small forms (`F`)
- `art.js`: puts the room together from the pictures
- `img/`: painted pictures, made by `paint/art.py` (`JOBS` lists them all). `paint/woods.py` holds the woods, the running squirrel and the little trees, `paint/gifts.py` the presents, her clothes and the clearing, `paint/brush.py` is the watercolour engine, `paint/paper.py` makes the paper grain
- `tests/`: `npm test` runs every check; screenshots land in `tests/shots`

## Design rules, agreed with the owner
- Avoid visual clutter: it makes concentrating impossible. One job per screen, one fact per tile, one highlighted (yellow) thing at most.
- The app is called Nutshell. The squirrel is called Noisette (the owner can rename them in the app).
- Always keep the room illustration, and the slightly grainy watercolour style.
- The room follows the clock only (dawn, day, dusk, night), and tells the time by its light, never by a dark veil (the owner found lamps in a grey room incoherent): the window's light lies on the floor (`sun`), round with the shadow of the cross in it, just like the window, and in the evening the corners get deeper while each lamp lights up what is around it (`LAMPS`, `shade` in `art.js`). A new thing that shines goes into `LAMPS`. The woods turn blue at night, and she stays a little brighter. The interface colours are a separate choice under The room > App colours: dark (default), light, or same as the phone.
- Kind words, never guilt. A smaller reward for doing a bit, the full one for the goal. Hazelnuts are never taken away.
- Tasks can be marked easy, medium, hard or draining. Heavier ones earn more hazelnuts (3 to 6) and cost hearts (1 to 4 of 10). The happy jar gives 3 hearts back, never hazelnuts. Every day starts with 10. At zero nothing is lost or blocked: the squirrel curls up and rests. Hearts only show once something is marked.
- Noisette is a she.
- The app icon is a close-up of her face with the acorn (the owner could barely see her before), off-centre, with her head tilted towards a pair of wallpaper leaves beside her cheek. The owner loves those as a little heart, but only faded and uneven: a neat heart was too much, and so was a symmetric picture. `pages/icons.py` paints it; a phone only notices a new icon under a new file name.
- Two fonts: Fredoka (`--round`, weight 500) for titles and everything you tap, Nunito for everything you read or write. Cozy but clean, and text never touches an edge: at least 12px in tiles, 18 to 20px in cards. Both come along in `pages/fonts/` for the installable version (licence in `pages/fonts-license.txt`).
- Good things are written in a field that grows with the text (`longField`), up to 4000 characters and with line breaks. What is typed is kept on the device (`dormouse-den-draft-good`) until it is saved, and Undo gives it back.
- The Hobbies tile always says Hobbies and never turns into one of them, because several fit in a day (the owner's wish): it lists today's one or two, or "3 done".
- Walks: a hazelnut every 5 minutes, at least 1 and at most 6 a day, so nobody overdoes it. Longer walks bring treasures instead (`FINDS`): one for every 10 minutes past 30, six for each season, in a fixed order. They are counted from the walks (`found`, `finds`), so nothing extra is saved; new ones go at the end of a season's list. The box is in her room, and the pictures are in `paint/finds.py`. While a walk is on, home shows her running through the woods; the found hazelnuts roll in and she collects them (`gather`). The woods follow the clock and the season.
- Streaks: ticked by hand, or counted by themselves from something already logged. Rest days are built in (n days a week, Monday to Sunday). A streak that ends just starts again; its tree follows the longest run and never shrinks. Every 7th time brings 5 extra hazelnuts, written on the day (`star`).
- Hazelnuts buy things for the room (425 in all) and for the clearing in the woods (220), which stands where she sits on the Walk screen. Presents (`GIFTS`) are never for sale: they come from things the owner does, are kept for good (`got`), and always say how to earn them. One seasonal find per season, from the first walk, which comes out in its season by itself. Everything can be put away or taken off (`away`). One hat at a time, and she sleeps without clothes on. New clothes need three pictures: `sit`, `run1`, `run2`.
- Treats (`TREATS`, the Treats screen behind her room) cost 6 to 18 hazelnuts, so about two to six tasks (the owner asked for that), and she eats them on the spot (`munch`): eight all year, one that changes with the season. She is never hungry and nothing happens without them. Every day she dreams of one of them (`dream`, the same one again after 7 to 11 days), which only brings a happier dance. Six different ones bring a picnic basket to the clearing. Pictures are in `paint/treats.py`; while she eats she has no acorn, and her paws are a picture of their own.
- In the woods she is seen from the side and looks where she runs (`side` in `paint/art.py`), so clothes have a side version too (`SIDE` in `paint/gifts.py`).
- In her room she is put together from parts (`pet` in `art.js`; `parts` of `sit` and `curl` in `paint/art.py`), so that she breathes and not her basket (the owner noticed): the belly fills from the feet up, the head follows, the tail sways; asleep her back rises. Feet, basket and cushion never move. Hats, glasses and scarf go with the head, boots with the belly. Animations inside the picture need their `transform-origin` in its own units, because `.art g` uses `view-box`.
- The room is quietly alive (blinking, steam, notes, snow or petals past the window, glowing lights): slow and small, because movement distracts. It can be switched off (`still`), and the phone's own reduced-motion setting is respected. Tapping her in the room or the clearing is a cuddle.
- The timer opens from the clock in the bar, or from a task, studying or a hobby, and then fills in the minutes there. Once or pomodoro (5 minute breaks, 15 after every fourth round). It never starts a new round by itself, and stopping early counts too. A stretch of 5 minutes or more brings a hazelnut. Its state stays on the device (`dormouse-den-timer`), and only the end time is kept, so it is right after the app was closed. A web app can't ring while it is closed or the phone is locked, so the screen is kept on, and the page says so honestly.
- The four squares (Eisenhower) open from their own button in the top bar, on every screen (the owner wanted them without so much clicking), and from Later. Back leads to where they were opened from. Soon or no rush comes from the date (within 3 days, or overdue), so the only thing ever asked is "Does it matter to you?", one task at a time, and "I don't know" is a fine answer. Do this first, Give it a day (suggests the calmest day), Keep it quick, Let it go (with Undo). Daily things aren't sorted. In Today, what matters comes first.
- The Notebook is one tile next to the supplements (the owner's idea) with three pages: To buy, Wishlist, Good things. "milk, eggs" becomes two things to buy; what was bought moves to that day (`buy`) and stays struck through until tomorrow. A wish can come true (which writes a good thing), move to the shopping list, or go. Good things are written on the day (`good`), and an old one comes back as a memory. In the evening the tile asks for one, and so does the end of a check-in, but never on a heavy day: then a memory is shown instead. The first thing bought in a day brings 3 hazelnuts, the first good thing 2, and seven days with one bring the framed memory for the wall. The quick-add box can put things straight into the notebook. Pictures: `paint/lists.py`.
- Tablets: upright, the phone layout is simply bigger (CSS `zoom`, two columns, everything on one page). Sideways, and on a computer (`wide` in `app.js`, the same media query in `index.html`: keep both alike), she has the left side to herself on every screen, with "Get it out of my head" and the jar under her, and the screen is on the right. That picture is tall: `bg-tall` has a higher wall, the woods go on as their own mirror image with mist above (`MIST`), and the clearing stands closer together (`CT` in `art.js`). A phone on its side keeps the phone layout.
- Left out on purpose: meal tracking, water tracking, exam countdowns.
- Matching between devices without a Claude account is parked on the branch `matching-devices` (tested, never used for real). The owner wants accounts in the app first, so don't bring it up unless asked.
- Agree on bigger redesigns first, with a clickable draft.
- Works from 360px wide, in light and dark, with 44px tap targets and an Undo for changes.

## Saved data: keep these names, or saved things get lost
Everything is saved twice: in the account, and as a copy on the device (`dormouse-den-copy`, written by `keep`). On opening, `mend` sends what never reached the account and offers to bring back what the account has lost. Without a connection the app carries on from the copy, and `merge` moves the changes over next time.

Three groups, `tasks`, `days` and `meta`. In claude.ai they live in the artifact database under `data/users/<id>/lists/...`; elsewhere in localStorage under `dormouse-den` (the old name, on purpose).
- `tasks`: title, date, time, prep, rep (`d`, `wd`, `w`, `3w`, `m`, `6m`...), steps, k (corner), e (1 to 4, how heavy), m (1 matters, 0 not so much, missing = not sorted yet)
- `days` (by date, a day ends at 4 am): done, up (jar ideas that gave hearts), skip, off, slp (minutes) and score from the owner's fitness band, typed in by hand (older days: bed, wake), rested, energy, mood, stress, moved, light, meds, period, pe, sym, q, hob, study, supp, joy, walk (n minutes), out (when a walk started), foc (timer: t when it ended, n minutes, w on what, s studying), ate (treats: t, id, c what it cost, which is taken off the purse), st (streaks ticked by hand), star (streak bonuses), good (good things: t, v the text), buy (what was bought: t, id, v the text)
- `meta`: den (name, owned, got = presents, away = put away or taken off, still = no movement, look, bk = day of the last backup), care, supp, hobbies, study, joys, streaks (list of id, t, src, n days a week), buy (to buy: id, t), wish (id, t, at = since when)
- How often (care and supplements): `n` = every n days from `from`, or `days` = weekdays, or neither = every day. Older saves may have `every: 2`.

## Two versions of the same app
- **In Claude** (the artifact): saves to the account, and Claude can read the entries when asked.
- **Installable** (GitHub Pages, https://drlnne.github.io/nutshell-health-tracker/): `npm run site` builds it into `site/` from the same files plus `pages/` (icons, font, manifest, offline copy). There is no account there: everything stays on that device, so the backup file matters. `.github/workflows/publish.yml` puts it online after every push to main, once the repository is public.
- The owner chose the installable one for every day (December 2026), and shares a backup file or copied text in a chat when they want insights. Treat those as private: never save them in this repository.
- They don't share entries. A backup file moves them from one to the other.
- Dear Things lives on the same github.io address and shares its browser storage: keep our names (`dormouse-den...`, `nutshell-...`) and never clear storage or caches that aren't ours.

## Putting a change live
The app is a private claude.ai artifact: https://claude.ai/artifact/KoaMJevEYdQtnVaUaEjUWS
1. Run `npm test` and look at the screenshots.
2. Update that same artifact (never a new one), sending only `index.html`, `app.js`, `art.js` and changed pictures.
3. Commit and push, which also updates the installable version.

The artifact declares `db`, `user`, `downloads` and `ui`; keep all four. Backups (`pack`, `unpack` in `app.js`) must keep opening files made by older versions.

Never put personal routines, health details or names in the code, tests or commits. They belong in the saved data only.
