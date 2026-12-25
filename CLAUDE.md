# Nutshell: notes for Claude

A personal, single-user web app. Plain HTML, CSS and JavaScript, with no build step and no libraries.

## Files
- `index.html`: styles, page frame, the two dialogs
- `app.js`: time, saving, planning rules, screens (`V`), button actions (`A`), small forms (`F`)
- `art.js`: puts the room together from the pictures
- `img/`: painted pictures, made by `paint/art.py` (`JOBS` lists them all). `paint/brush.py` is the watercolour engine, `paint/paper.py` makes the paper grain
- `tests/`: `npm test` runs every check; screenshots land in `tests/shots`

## Design rules, agreed with the owner
- Avoid visual clutter: it makes concentrating impossible. One job per screen, one fact per tile, one highlighted (yellow) thing at most.
- The app is called Nutshell. The squirrel is called Noisette (the owner can rename them in the app).
- Always keep the room illustration, and the slightly grainy watercolour style.
- The room follows the clock only (dawn, day, dusk, night). The interface colours are a separate choice under The room > App colours: dark (default), light, or same as the phone.
- Kind words, never guilt. A smaller reward for doing a bit, the full one for the goal. Hazelnuts are never taken away.
- The happy jar never costs or earns anything.
- Left out on purpose: meal tracking, water tracking, exam countdowns.
- Agree on bigger redesigns first, with a clickable draft.
- Works from 360px wide, in light and dark, with 44px tap targets and an Undo for changes.

## Saved data: keep these names, or saved things get lost
Everything is saved twice: in the account, and as a copy on the device (`dormouse-den-copy`, written by `keep`). On opening, `mend` sends what never reached the account and offers to bring back what the account has lost. Without a connection the app carries on from the copy, and `merge` moves the changes over next time.

Three groups, `tasks`, `days` and `meta`. In claude.ai they live in the artifact database under `data/users/<id>/lists/...`; elsewhere in localStorage under `dormouse-den` (the old name, on purpose).
- `tasks`: title, date, time, prep, rep (`d`, `wd`, `w`, `3w`, `m`, `6m`...), steps, k (corner)
- `days` (by date, a day ends at 4 am): done, skip, off, slp (minutes) and score from the owner's fitness band, typed in by hand (older days: bed, wake), rested, energy, mood, stress, moved, light, meds, period, pe, sym, q, hob, study, supp, joy
- `meta`: den (name, owned, look, bk = day of the last backup), care, supp, hobbies, study, joys
- How often (care and supplements): `n` = every n days from `from`, or `days` = weekdays, or neither = every day. Older saves may have `every: 2`.

## Putting a change live
The app is a private claude.ai artifact: https://claude.ai/artifact/KoaMJevEYdQtnVaUaEjUWS
1. Run `npm test` and look at the screenshots.
2. Update that same artifact (never a new one), sending only `index.html`, `app.js`, `art.js` and changed pictures.
3. Commit.

The artifact declares `db`, `user`, `downloads` and `ui`; keep all four. Backups (`pack`, `unpack` in `app.js`) must keep opening files made by older versions.

Never put personal routines, health details or names in the code, tests or commits. They belong in the saved data only.
