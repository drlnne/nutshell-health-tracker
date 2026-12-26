{
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- time ---------- */
const p2 = n => String(n).padStart(2, '0'), key = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const D = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (k, n) => { const d = D(k); d.setDate(d.getDate() + n); return key(d); };
const gap = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const today = () => key(new Date(Date.now() - 4 * 36e5));               // the day rolls over at 4 am, for late nights
const at = (k, t) => { const d = D(k), [h, m] = t.split(':'); d.setHours(+h, +m); return d; };
const hm = m => { m = Math.max(0, Math.ceil(m)); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : r + ' min'; };
const clock = d => p2(d.getHours()) + ':' + p2(d.getMinutes());
const cap = s => s.replace(/^./, c => c.toUpperCase());
const fmt = (k, o) => D(k).toLocaleDateString('en-GB', o), nice = k => ({ 0: 'today', 1: 'tomorrow', '-1': 'yesterday' })[gap(today(), k)] || fmt(k, { weekday: 'short', day: 'numeric', month: 'short' });
const monday = k => add(k, -((D(k).getDay() + 6) % 7));

/* ---------- storage: private database when signed in, this browser otherwise ---------- */
const KINDS = ['tasks', 'days', 'meta'], LS = 'dormouse-den', CP = LS + '-copy';
const S = { tasks: {}, days: {}, meta: {} };
let mode = 'wait', refs = {}, open = false, dl = null;   // dl = the viewer's way to save a file
const dirty = new Set(), busy = new Set(), tries = {};
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const bar = (t, ...bs) => { $('bar').hidden = !t; $('bar').textContent = t || ''; for (const [b, a] of bs) { const x = document.createElement('button'); x.textContent = b; x.dataset.a = a; $('bar').append(' ', x); } };
function put(kind, id, v) { v ? S[kind][id] = v : delete S[kind][id]; dirty.add(kind + '/' + id); setTimeout(() => flush(kind + '/' + id), 350); keep(); }
async function flush(k) {
  if (!open || busy.has(k) || !dirty.has(k)) return;
  dirty.delete(k);
  if (mode === 'local') { if (ls.set(LS, S)) sync?.soon(); else { dirty.add(k); bar('This browser isn’t letting me save. What you add now will be gone when you close the page.'); } return; }
  const [kind, id] = k.split('/'), v = S[kind][id]; busy.add(k); let ok = true;
  try { v ? await refs[kind].doc(id).set(JSON.parse(JSON.stringify(v))) : await refs[kind].doc(id).delete(); if (tries[k]) { delete tries[k]; if (!Object.keys(tries).length) bar(); } }
  catch (e) { ok = false; dirty.add(k); tries[k] = (tries[k] || 0) + 1; if (e?.code === 'unavailable' && tries[k] < 4) setTimeout(() => flush(k), 1500 * tries[k] + Math.random() * 800); else bar('Saved on this device, but not in your account yet.', ['Try again', 'retry']); }
  busy.delete(k); keep(); if (ok && dirty.has(k)) flush(k);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { keep(); [...dirty].forEach(flush); } else { fresh(); render(); } });
function goLocal(msg) {
  mode = 'local'; if (!window.claude) navigator.storage?.persist?.().catch(() => {}); const o = ls.get(LS), c = o ? null : ls.get(CP); if (o) Object.assign(S, o);
  if (c?.app === 'nutshell') {                                            // out of reach: carry on from the copy, and remember where we started
    const b = {}; for (const k of KINDS) { S[k] = c[k] || {}; b[k] = { ...S[k] }; } for (const k of c.pend || []) { const [kind, id] = split(k); delete b[kind]?.[id]; }
    ls.set(LS + '-base', b); ls.set(LS, S); ls.set(CP, { ...c, pend: [] });
  }
  bar(msg); ready(); sync?.start(meet);
}
// The installed version can match with the owner's other devices (sync.js). In Claude the account does that, so there it stays off.
const sync = window.claude ? null : MATCH; let came = 0;                  // came counts what arrived, so Undo only takes back its own change
const meet = { get: () => S, save: () => ls.set(LS, S), changed: () => quietly(), set: o => { for (const k of KINDS) S[k] = o[k]; came++; quietly(); } };
function fresh() {                                                        // a second window of the app may have saved something
  if (mode !== 'local' || !open || dirty.size) return; const o = ls.get(LS); if (!o || same(o, S)) return; for (const k of KINDS) S[k] = o[k] || {}; quietly();
}
addEventListener('storage', e => { if (e.key === LS) fresh(); });
function quietly() {                                                      // draws again without losing what is being typed
  if (!open) return; const say = () => [...$('main').querySelectorAll('form[data-f] .field')], key = x => x.form.dataset.f + ' ' + x.name, at = document.activeElement, on = say().includes(at) && key(at), was = say().filter(x => x.value !== x.defaultValue).map(x => [key(x), x.value]); render();
  for (const x of say()) { const w = was.find(([k]) => k === key(x)); if (w && x.value !== w[1]) x.value = w[1]; if (on === key(x)) x.focus({ preventScroll: true }); }
}
async function connect() {
  if (!window.claude?.use) return goLocal();
  claude.use('downloads').then(x => { dl = x; if (view === 'den') render(); }).catch(() => {});
  const slow = setTimeout(() => bar('Still waking the den up. Your things are safe, the connection is just slow.'), 10000);
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]).catch(() => []), id = await user?.id?.();
  if (!db || !id) { clearTimeout(slow); return goLocal('Not connected to your account right now. Things save on this device and move over next time.'); }
  mode = 'db'; const seen = new Set();
  for (const kind of KINDS) {
    refs[kind] = db.collection(`data/users/${id}/lists/${kind}`);
    refs[kind].onSnapshot(sn => {
      const got = new Set();
      for (const d of sn.docs) { got.add(d.id); const k = kind + '/' + d.id; if (!dirty.has(k) && !busy.has(k)) S[kind][d.id] = JSON.parse(JSON.stringify(d.data())); }
      if (!sn.metadata.fromCache) { for (const i in S[kind]) if (!got.has(i) && !dirty.has(kind + '/' + i) && !busy.has(kind + '/' + i)) delete S[kind][i];
        seen.add(kind); if (seen.size === KINDS.length && !open) { clearTimeout(slow); bar(); ready(); merge(); mend(); } }
      keepSoon();
      render();
    }, () => { clearTimeout(slow); bar('The den lost its connection. Reload the page to carry on saving.'); if (!open) $('main').inert = true; });
  }
}
// Everything is saved twice: in the account and as a copy on this device. The copy also lists what hasn't reached the account yet (pend).
const canon = v => JSON.stringify(v, (_, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x), same = (a, b) => canon(a) === canon(b);
const join = (a = [], c = [], k) => [...c, ...a.filter(x => !c.some(y => y[k] === x[k]))], split = k => [k.slice(0, k.indexOf('/')), k.slice(k.indexOf('/') + 1)];
function blend(kind, l, r, b) {                                           // l from this device onto r from the account; b is what both started from
  if (!r) return l; const n = { ...r }; for (const f in l) if (!same(l[f], b?.[f])) n[f] = l[f];
  if (kind === 'days') for (const f of ['done', 'up', 'foc', 'ate', 'good', 'buy']) if (l[f] || r[f]) n[f] = join(r[f], l[f], 't'); if (kind === 'meta' && (l.list || r.list)) n.list = join(r.list, l.list, 'id'); return n;
}
let minding = false, kept = null, kt;
function keep() { if (mode === 'db' && minding) kept = ls.set(CP, { app: 'nutshell', v: 1, saved: today(), ...S, pend: [...new Set([...dirty, ...busy])] }); }
const keepSoon = () => { clearTimeout(kt); kt = setTimeout(keep, 250); };
function merge() {                                                        // bring in what was added while the account was out of reach
  const o = ls.get(LS), b = ls.get(LS + '-base') || {}; if (!o) return;
  for (const kind of KINDS) for (const id of new Set([...Object.keys(o[kind] || {}), ...Object.keys(b[kind] || {})])) { const l = o[kind]?.[id], was = b[kind]?.[id], r = S[kind][id];
    if (same(l, was)) continue; if (!l) { if (r && same(r, was)) put(kind, id, null); continue; } put(kind, id, !r || same(r, was) ? l : blend(kind, l, r, was)); }
  ls.set(LS, null); ls.set(LS + '-base', null); render();
}
function mend() {                                                         // compare the copy on this device with the account before writing over it
  const c = ls.get(CP); if (c?.app !== 'nutshell') { minding = true; return keep(); }
  for (const k of c.pend || []) { const [kind, id] = split(k), l = c[kind]?.[id], r = S[kind]?.[id]; if (S[kind] && !same(l, r)) put(kind, id, l ? blend(kind, l, r) : null); }
  const has = o => KINDS.some(k => Object.keys(o[k] || {}).length), lost = Object.keys(c.days || {}).filter(k => !S.days[k]).length;
  if (lost > 1 || !has(S) && has(c)) return bar('This device still has things your account doesn’t.', ['Bring them back', 'mendYes'], ['Leave them', 'mendNo']);
  minding = true; keep(); render();
}
function ready() { open = true; $('main').inert = false; [...dirty].forEach(flush); render(); }

/* ---------- model ----------
   task: { title, date '' = no day yet, time, prep, rep, steps: [{t, d: day it was ticked}], at }
   day also holds the check-in: slp (minutes slept), score (sleep score from a watch or band), rested, energy, mood, stress, moved, light, meds, period, sym[], note
   task also: e 1-4 = how heavy, copied to done when finished; day also: up [{ id, t }] = hearts from the jar
   day also: ate [{ t, id, c: what it cost }] treats she had, foc [{ t, n: minutes, w: on what, s: 1 = studying }] from the timer, walk { n: minutes }, out = when a walk started, st [ids of streaks ticked by hand], star { streak id: 7, 14... } = bonus for every 7th time
   day also: hob { id: { n, g } }, study 1|3, supp [ids], joy id, q [questions skipped today], pe true = period ended
   den also: owned [bought], got [presents], away [put away or taken off]
   meta: den, streaks { list: [{ id, t, src, n: days a week }] }, care { list }, supp { list }, hobbies { list }, study { list, cur }, joys { list, no }
   day:  { done: [{ id, t, title, time, task } | { id, t, title, s: 1 }], skip: [task ids] }          */
/* ---------- matching with the other devices ---------- */
let guest = null, mt = {}, qrOf = ['', ''];                               // guest = a code that was just scanned, mt = how connecting goes
const TROUBLE = {
  bad: 'That doesn’t look like a key. It starts with github_pat_, and you can paste the whole thing.', net: 'I can’t reach GitHub right now. Try again in a moment.', key: 'GitHub doesn’t accept this key. It may be deleted or cut off, so make a new one.',
  repo: 'I can’t find the private place with this key. Is it called nutshell-sync, and is it chosen in the key?', write: 'This key can look but not save. In the key, set Contents to “Read and write”.', public: 'That place is public. Make it private on GitHub first, then try again.',
  other: 'Another device is connected already. Open My devices there and scan its code with this one.', lock: 'What’s there is locked with a different code. Scan the code from your other device again.', full: 'There is no room left to save on this device.'
};
const stuck = () => sync?.on() && (['key', 'repo', 'write', 'public', 'lock', 'full'].includes(sync.state()) || sync.state() === 'net' && Date.now() - sync.at() > 3 * 864e5);
const since = t => { const n = Math.floor((Date.now() - t) / 6e4); return n < 2 ? 'just now' : n < 60 ? n + ' minutes ago' : n < 120 ? 'an hour ago' : n < 1440 ? Math.floor(n / 60) + ' hours ago' : nice(key(new Date(t - 4 * 36e5))); };
async function joinIn(v) {
  if (mt.busy) return; const first = !guest && !/\.[\w-]{43}\s*$/.test(v); mt = { busy: 1, v }; render();
  try { await sync.connect(v); guest = null; mt = first ? { first } : {}; render(); toast(first ? 'Connected! Now add your other device.' : 'Your devices match now.'); } catch (e) { mt = { v: guest ? '' : v, no: TROUBLE[e] || TROUBLE.net }; render(); }
}
function door() {                                                         // the app was opened by scanning a code: keep it out of the address and ask first
  if (!location.hash.startsWith('#match=')) return; if (sync) guest = location.hash.slice(7); mt = {}; history.replaceState(null, '', '#den-devices');
}
function mates(a) {
  if (!sync) return ''; const no = mt.no ? `<p class="no" role="alert">${mt.no}</p>` : '', out = (h, t) => `<a href="https://github.com/${h}" class="more" target="_blank" rel="noopener">${t}</a>`, box = body => `<details id="md" ${a === 'devices' ? 'open' : ''}><summary>My devices</summary>${body}</details>`;
  const paste = (ph, go) => `<form data-f="match"><input name="v" class="field" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ph}" aria-label="${ph}" value="${esc(mt.v || '')}"><button class="pri" ${mt.busy ? 'disabled' : ''}>${mt.busy ? 'Connecting…' : go}</button></form>`;
  if (guest && !sync.on()) return box(`<p><b>Match this device with your other one?</b></p><p>What’s here and what’s there come together, and nothing gets lost.</p>${no}<div class="row">${btn('matchYes', 1, mt.busy ? 'Connecting…' : 'Yes, match them', 'pri', mt.busy ? 'disabled' : '')}${btn('matchNo', 1, 'Not now', 'quiet')}</div>`);
  if (sync.on()) { const c = sync.code(), s = sync.state(); if (qrOf[0] !== c) qrOf = [c, sync.qr(c)];
    return box(`${guest ? '<p>This device is connected already.</p>' : ''}<p>${stuck() && TROUBLE[s] ? TROUBLE[s] : sync.busy() ? 'Matching…' : s === 'ok' ? 'Everything matches. Last time: ' + since(sync.at()) + '.' : 'Waiting for the internet. Everything is safe on this device.'}</p><div class="row">${btn('matchNow', 1, 'Match now', 'quiet')}${btn('matchStop', 1, 'Stop on this device', 'quiet')}</div>
      <details id="md2" ${mt.first ? 'open' : ''}><summary>Add another device</summary><p>Point the camera of your other device at this code, then open the link.</p>${qrOf[1]}<p class="mut">It opens everything in your Nutshell, so only show it to your own devices.</p>${btn('matchCopy', 1, 'Copy it instead', 'quiet')}</details>`); }
  return box(`<p>Your phone and tablet can match by themselves. They meet in a private place on your own GitHub. Everything is locked here first, so nobody can read it there, and nothing is sent until you connect.</p>
      <details id="md3" ${mt.v || mt.no ? 'open' : ''}><summary>Connect my first device</summary><ol><li>${out('new?name=nutshell-sync&visibility=private', 'Make the private place')}. It’s filled in already, so just tap “Create repository”.</li><li>${out('settings/personal-access-tokens/new?name=Nutshell&description=Keeps+my+devices+the+same&expires_in=none&contents=write', 'Make a key')} that opens only that place: under “Repository access” choose “Only select repositories”, then nutshell-sync. Tap “Generate token” and copy it.</li><li>Paste it here. It stays on your devices.</li></ol>${no}${paste('Paste the key', 'Connect')}</details>
      <details id="md4"><summary>Another one is connected already</summary><p>On that one, open The room, My devices, Add another device. Then scan the code with this one’s camera, or copy it there and paste it here.</p>${no}${paste('Paste the code', 'Match')}</details>`);
}
const M = () => ({ name: 'Noisette', owned: [], ...S.meta.den }), setM = o => put('meta', 'den', { ...M(), ...o });
const day = k => S.days[k] || {}, setDay = (k, o) => put('days', k, { ...day(k), ...o });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const whole = k => (day(k).done || []).filter(x => !x.s);
// meals is no longer asked for, but a day that has it still counts, so nobody loses hazelnuts
const CHECK = ['slp', 'score', 'bed', 'wake', 'rested', 'energy', 'mood', 'stress', 'meals', 'moved', 'light', 'meds', 'period', 'note'], checked = d => CHECK.some(f => d[f] != null && d[f] !== '') || !!d.sym?.length;
// doing anything at all on a hobby earns 1, reaching the goal earns 3; studying and supplements add their own
// how heavy a task is, if it's marked: heavier ones earn more hazelnuts and cost that many hearts. A day starts with 10, the happy jar gives 3 back.
const HEFT = { 1: 'Easy', 2: 'Medium', 3: 'Hard', 4: 'Draining' }, cost = d => (d.done || []).reduce((n, x) => n + (!x.s && x.e || 0), 0);
const hearts = (d = day(today())) => [...(d.done || []).filter(x => x.e && !x.s).map(x => [x.t, -x.e]), ...(d.up || []).map(x => [x.t, 3])].sort((a, b) => a[0] - b[0]).reduce((h, x) => Math.max(0, Math.min(10, h + x[1])), 10);
const weighs = () => list().some(t => t.e) || cost(day(today())) > 0, worn = () => weighs() && hearts() < 4, nHearts = n => n + '\u00a0' + (n === 1 ? 'heart' : 'hearts');
const prize = (n, g) => n >= g ? 3 : n > 0 ? 1 : 0;
const earned = () => Object.values(S.days).reduce((a, d) => a + (checked(d) ? 3 : 0) + (d.done || []).reduce((n, x) => n + (x.s ? 1 : x.e ? 2 + x.e : 3), 0) + Object.values(d.hob || {}).reduce((n, h) => n + prize(h.n, h.g), 0) + (+d.study || 0) + (d.supp?.length ? 1 : 0) + trail(d.walk?.n) + (d.foc || []).filter(x => x.n > 4).length + (d.st?.length || 0) + (d.good?.length ? 2 : 0) + (d.buy?.length ? 3 : 0) + 5 * Object.keys(d.star || {}).length, 0);
// a walk brings a hazelnut every 5 minutes, at least one, and six at most: enough is enough
const trail = m => m > 0 ? Math.min(6, Math.max(1, Math.floor(m / 5))) : 0, outFor = d => d.out ? Math.max(0, Math.floor((Date.now() - d.out) / 6e4)) : 0;
const mv = d => d.walk?.n ? Math.max(+d.moved || 0, d.walk.n) : d.moved;       // a walk also answers "did you move?"
const purse = () => Math.max(0, earned() - ART.items.filter(i => M().owned.includes(i.id)).reduce((a, i) => a + i.cost, 0) - Object.values(S.days).reduce((a, d) => a + (d.ate || []).reduce((n, x) => n + (+x.c || 0), 0), 0));
const list = () => Object.entries(S.tasks).map(([id, t]) => ({ id, ...t }));
function occurs(t, k) {
  if (!t.date) return false; if (!t.rep) return t.date === k; const g = gap(t.date, k); if (g < 0) return false;
  const w = D(k).getDay(), a = D(t.date).getDate(), last = new Date(D(k).getFullYear(), D(k).getMonth() + 1, 0).getDate();
  if (t.rep === 'wd') return w > 0 && w < 6; const u = t.rep.at(-1), n = parseInt(t.rep) || 1, x = D(k), y = D(t.date); // '3w' = every 3 weeks
  return u === 'd' ? g % n === 0 : u === 'w' ? g % (7 * n) === 0 : ((x.getFullYear() - y.getFullYear()) * 12 + x.getMonth() - y.getMonth()) % n === 0 && x.getDate() === Math.min(a, last);
}
const byTime = (a, b) => (a.time || '99').localeCompare(b.time || '99') || (a.at || 0) - (b.at || 0);
// Daily things start fresh each day. Weekly and rarer ones wait: a missed one can be done or skipped any day until the next one is due.
const often = t => t.rep === 'd' || t.rep === 'wd';
function cleared(t, k) { for (let i = 0; i < 200; i++) { const x = add(k, i); if (i && (often(t) || x > today() || occurs(t, x))) return false; if (whole(x).some(y => y.id === t.id) || day(x).skip?.includes(t.id)) return true; } return false; }
function missed(t) { const T = today(); if (!t.rep || t.time || often(t) || occurs(t, T)) return ''; for (let i = 1; i < 200; i++) { const x = add(T, -i); if (x < t.date) return ''; if (occurs(t, x)) return cleared(t, x) ? '' : x; } return ''; }
const items = k => list().filter(t => occurs(t, k) && !(t.rep && cleared(t, k))).sort(byTime);
const before = () => list().map(t => ({ ...t, was: t.rep ? missed(t) : t.date && t.date < today() ? t.date : '' })).filter(t => t.was).sort((a, b) => a.was.localeCompare(b.was) || byTime(a, b));
const someday = () => list().filter(t => !t.date).sort((a, b) => (a.at || 0) - (b.at || 0));
const stepOn = (t, s, k) => t.rep ? s.d === k : !!s.d, nextStep = (t, k) => (t.steps || []).find(s => !stepOn(t, s, k));
// The four squares. Whether something is soon comes from its date (within 3 days, or overdue); the only thing ever asked is whether it matters: m = 1 yes, 0 not so much, nothing = not sorted yet. Daily things aren't sorted.
const SQ = { first: ['Do this first', 'Matters to you'], plan: ['Give it a day', 'Matters to you'], quick: ['Keep it quick', 'Matters less'], letgo: ['Let it go', 'Matters less'] };
const ahead = t => { for (let i = 0; i < 200; i++) { const x = add(T0(), i); if (occurs(t, x) && !cleared(t, x)) return x; } return ''; }, nextDay = t => !t.date ? '' : t.rep ? missed(t) || ahead(t) : t.date;
const sortable = () => list().filter(t => !often(t)).map(t => ({ ...t, nx: nextDay(t) })).map(t => ({ ...t, near: !!t.nx && t.nx <= add(T0(), 3) })).sort((x, y) => (x.nx || '9').localeCompare(y.nx || '9') || byTime(x, y));
const square = t => t.m ? t.near ? 'first' : 'plan' : t.near ? 'quick' : 'letgo', unsorted = () => sortable().filter(t => t.m == null), rank = t => t.m === 1 ? 0 : t.time ? 1 : t.m === 0 ? 3 : 2;
const upcoming = () => { const n = new Date(), k = key(n); return [k, add(k, 1)].flatMap(x => items(x).filter(t => t.time).map(t => ({ ...t, on: x, when: at(x, t.time) }))).filter(t => t.when > n).sort((a, b) => a.when - b.when); };

/* ---------- painting ---------- */
const cache = {};
function paint(id, html) { if (cache[id] === html) return; cache[id] = html; const f = document.activeElement?.id, el = $(id), had = f && el.contains(document.activeElement); const op = [...el.querySelectorAll('details[open]')].map(d => d.id); el.innerHTML = html; op.forEach(i => $(i)?.setAttribute('open', '')); if (had) $(f)?.focus({ preventScroll: true }); }
const btn = (a, v, t, c = 'sec', x = '') => `<button type="button" class="${c}" id="b-${a}-${esc(v)}" data-a="${a}" data-v="${esc(v)}" ${x}>${t}</button>`;
const REP = { d: 'every day', '2d': 'every second day', '3d': 'every third day', wd: 'weekdays', w: 'every week', '2w': 'every 2 weeks', '3w': 'every 3 weeks', m: 'every month', '6w': 'every 6 weeks', '2m': 'every 2 months', '3m': 'every 3 months', '6m': 'every 6 months' };
const SYM = ['Headache', 'Brain fog', 'Pain', 'Dizzy', 'Stomach', 'Cramps', 'Heart racing', 'Sore throat'];
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
// older days have bed and wake times instead of a duration
const slept = d => { if (d.slp) return +d.slp; if (!d.bed || !d.wake) return 0; const m = t => { const [h, x] = t.split(':'); return h * 60 + +x; }; return (m(d.wake) - m(d.bed) + 1440) % 1440; };
// one row of the two-week map: name, value 0 to 1 (or null), words, and whether less is nicer
const ROWS = [['Sleep', d => slept(d) ? (slept(d) / 60 - 3.5) / 5 : null, d => slept(d) && hm(slept(d)) + ' of sleep'], ['Sleep score', d => d.score ? (d.score - 30) / 65 : null, d => d.score && `sleep score ${+d.score}`], ...[['Rested', 'rested'], ['Energy', 'energy'], ['Mood', 'mood']].map(([n, f]) => [n, d => d[f] ? d[f] / 5 : null, d => d[f] && `${n.toLowerCase()} ${+d[f]} of 5`]),
  ['Moved', d => mv(d) != null ? mv(d) / 30 : null, d => d.walk?.n ? `walked ${+d.walk.n} min` : d.moved != null && (d.moved ? `moved about ${+d.moved} min` : 'no movement')], ['Daylight', d => d.light ? 1 : null, d => d.light && 'daylight'], ['Meds', d => d.meds ? 1 : null, d => d.meds && 'meds taken'],
  ['Stress', d => d.stress ? d.stress / 5 : null, d => d.stress && `stress ${+d.stress} of 5`, 1], ['Symptoms', d => d.sym?.length ? d.sym.length / 3 : null, d => d.sym?.length && d.sym.join(', ').toLowerCase(), 1], ['Period', (d, k) => isPer(k) ? 1 : null, (d, k) => isPer(k) && 'period', 1]];
const nights = n => { const L = [...Array(n)].map((_, i) => day(add(today(), -i))), s = L.map(slept).filter(Boolean), c = L.map(d => +d.score).filter(Boolean); return [s.length && hm(Math.round(avg(s))) + ' a night', c.length && 'sleep score ' + Math.round(avg(c))].filter(Boolean).join(', '); };
const focused = d => (d.foc || []).reduce((n, x) => n + x.n, 0), words = k => [...ROWS.map(r => r[2](day(k), k)), focused(day(k)) && `timer ${focused(day(k))} min`].filter(Boolean).join(', ');

/* ---------- the new parts: evenings, supplements, hobbies, studying, the happy jar ---------- */
const cfg = i => S.meta[i] || {}, setCfg = (i, o) => put('meta', i, { ...cfg(i), ...o }), T0 = () => today();
const hour = () => new Date().getHours(), moment = () => { const h = hour(); return h < 4 || h >= 18 ? 'evening' : h < 11 ? 'morning' : 'afternoon'; };
const WD = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
// one care thing an evening: the rarest wins, and a weekly or rarer one that was missed waits for the next evening
const cares = () => cfg('care').list || [], careDone = (c, k) => whole(k).some(x => x.id === 'care-' + c.id), anyCare = k => whole(k).find(x => x.id.startsWith('care-'));
// how often: n = every so many days counted from `from`, or days = weekdays, or neither = every day (older saves may have every: 2)
const careOn = (c, k) => k >= (c.from || '') && (c.n ? gap(c.from, k) % c.n === 0 : !c.days || c.days.includes(D(k).getDay()) && (c.every !== 2 || gap(monday(c.from), monday(k)) / 7 % 2 === 0));
const period = c => c.n || (c.days?.length === 1 ? 7 * (c.every || 1) : 1), rare = c => period(c) > 6, often7 = c => c.n ? 7 / c.n : (c.days?.length ?? 7) / (c.every || 1);
const did = (c, k) => careDone(c, k) || !!day(k).supp?.includes(c.id), lastDid = c => { for (let i = 1; i < 60; i++) if (did(c, add(T0(), -i))) return i; return 99; };
const careOwed = (c, k) => { if (!rare(c)) return false; for (let i = 1; i < period(c); i++) { const x = add(k, -i); if (did(c, x)) return false; if (careOn(c, x)) return true; } return false; };
const due = (c, k) => careOn(c, k) || careOwed(c, k), nextOn = (c, k) => { if (c.from > k) k = c.from; for (let i = 0; i < 60; i++) if (careOn(c, add(k, i))) return add(k, i); return ''; };
const nextDue = c => due(c, T0()) && !did(c, T0()) && !day(T0()).off?.includes(c.id) ? T0() : nextOn(c, add(T0(), 1));
// the rarest wins; between two equally rare ones, the one that has waited longest
const tonight = k => cares().filter(c => due(c, k) && !day(k).off?.includes(c.id) && !careDone(c, k)).sort((a, b) => often7(a) - often7(b) || lastDid(b) - lastDid(a))[0];
const FREQ = n => [[1, `Every ${n}`], [2, `Every second ${n}`], [3, `Every third ${n}`], ['days', 'Every week, on days I pick'], [14, 'Every 2 weeks'], [21, 'Every 3 weeks'], [28, 'Every 4 weeks'], [42, 'Every 6 weeks'], [56, 'Every 8 weeks']];
const freqOf = c => c.n || (c.every === 2 ? 14 : c.days && c.days.length < 7 ? 'days' : 1), short = k => fmt(k, { weekday: 'short', day: 'numeric', month: 'short' });
const freqText = (c, n) => { const f = freqOf(c), x = f === 1 || f === 'days' ? '' : nextDue(c); return (f === 'days' ? WD.filter(w => c.days.includes(w[0])).map(w => w[1]).join(', ') : FREQ(n).find(y => y[0] === f)?.[1] || `Every ${f} days`) + (x ? `, next ${x === T0() ? 'today' : short(x)}` : ''); };
const freqForm = (c, n) => { const f = freqOf(c), x = f !== 1 && nextDue(c) || T0(); return `<label>How often?<select name="f" class="field" data-freq>${FREQ(n).map(([v, t]) => `<option value="${v}" ${v === f ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <fieldset data-on="days" ${f === 'days' ? '' : 'hidden'}><legend>On which days?</legend><div class="wd">${WD.map(w => `<label><input type="checkbox" name="d" value="${w[0]}" ${c.days?.includes(w[0]) && c.every !== 2 ? 'checked' : ''}><span>${w[1]}</span></label>`).join('')}</div></fieldset>
    <label data-on="date" ${f === 1 || f === 'days' ? 'hidden' : ''}>Next time<input type="date" name="from" class="field" value="${x}"></label>`; };
// reads those fields back; an untouched rhythm is kept exactly, so something still waiting keeps waiting
const readFreq = (f, was) => { $('toast').hidden = true; const v = f.get('f') === 'days' ? 'days' : +f.get('f'), days = f.getAll('d').map(Number), from = f.get('from') || T0(); if (v === 'days' && !days.length) { toast('Pick at least one day.'); return null; }
  const { n, days: wd, every, from: w0 } = was || {}; if (was && v === freqOf(was) && (v === 'days' ? String([...days].sort()) === String([...wd].sort()) : v === 1 || from === nextDue(was))) return JSON.parse(JSON.stringify({ n, days: wd, every, from: w0 }));
  return v === 'days' ? { days, every: 1, from: T0() } : { n: v, from: v === 1 ? T0() : from }; };
const SLOT = { morning: ['Morning', 4], midday: ['Lunch', 11], evening: ['Evening', 18] };
const supps = () => cfg('supp').list || [], took = i => !!day(T0()).supp?.includes(i), dueSupp = () => { const h = (hour() + 20) % 24 + 4; return supps().filter(s => h >= SLOT[s.w][1] && suppOn(s) && !took(s.id)); }, suppOn = s => due(s, T0());
const HOB = [{ id: 'read', t: 'Reading', pic: 'read', unit: 'pages', goal: 5 }, { id: 'draw', t: 'Drawing', pic: 'draw', unit: 'minutes', goal: 10 }, { id: 'photo', t: 'Photography', pic: 'photo', unit: 'minutes', goal: 10 }, { id: 'journal', t: 'Journalling', pic: 'journal', unit: 'pages', goal: 1 }];
const hobbies = () => cfg('hobbies').list || HOB, hobby = i => hobbies().find(h => h.id === i), setHobby = (i, o) => setCfg('hobbies', { list: hobbies().map(h => h.id === i ? { ...h, ...o } : h) });
const hobN = (i, k = T0()) => day(k).hob?.[i]?.n || 0, count = (n, u) => `${n} ${n === 1 ? u.slice(0, -1) : u}`, STEP = { pages: [1, 5, 10], minutes: [5, 10, 20] };
const hobAgo = i => { const k = Object.keys(S.days).filter(k => hobN(i, k)).sort().at(-1), n = k ? gap(k, T0()) : 99; return !k ? 'whenever you like' : n < 1 ? 'today' : n === 1 ? 'yesterday' : n < 8 ? n + ' days ago' : 'a while ago'; };
const topics = () => cfg('study').list || [], topic = () => topics().find(t => t.id === cfg('study').cur) || topics()[0];
// the notebook: things to buy, wishes, and good things, which are written on the day itself. What was bought moves to that day, too
const buys = () => cfg('buy').list || [], wishes = () => cfg('wish').list || [], wished = () => wishes().length === 1 ? '1 wish' : wishes().length + ' wishes', PAGES = { buy: 'To buy', wish: 'Wishlist', good: 'Good things', pages: 'Good things' };
const goods = (before = '9') => Object.keys(S.days).filter(k => k < before && S.days[k].good?.length).sort().reverse(), wasGood = k => fmt(k, { day: 'numeric', month: 'long', ...(k.slice(0, 4) === T0().slice(0, 4) ? {} : { year: 'numeric' }) });
let mem = 0;      // one good thing from before, another one every day, or when asked
const memory = () => { const L = goods(T0()).flatMap(k => S.days[k].good.map(x => ({ k, v: x.v }))); return L.length ? { ...L[(gap('2026-01-04', T0()) + mem) % L.length], n: L.length } : null; };
const joys = () => cfg('joys').list || [], WHERE = { bed: 'From bed', home: 'At home', out: 'Outside' };
const STARTERS = [['A hot cup of tea and nothing else for ten minutes', 'home'], ['One favourite song, eyes closed', 'bed'], ['Put on a perfume I love, just for me', 'home'], ['Look through old photos', 'bed'], ['A warm shower with the lights low', 'home'], ['A slow walk with my camera', 'out'], ['An episode I already know by heart', 'bed'], ['Something fresh from the bakery', 'out'], ['Reread a page I love', 'bed'], ['Fresh sheets and clean pyjamas', 'home'], ['Sit somewhere sunny for five minutes', 'out'], ['Doodle badly on purpose', 'home'], ['Write down three things that were nice today', 'bed'], ['Light a candle', 'home'], ['Watch videos of small animals', 'bed'], ['Wander around a bookshop', 'out']];
const low = d => +d.energy > 0 && d.energy <= 2 || +d.mood > 0 && d.mood <= 2 || d.stress >= 4;
const isPer = k => { const d = day(k); if (d.period != null) return !!d.period; for (let i = 1; i < 7; i++) { const x = day(add(k, -i)); if (x.period) return !x.pe && k <= T0(); if (x.period === false) return false; } return false; };
const CORNERS = { beauty: ['Beauty', 'beauty'], home: ['Home', 'home'], people: ['Admin and people', 'people'], other: ['Everything else', 'later'] };
const GUESS = [['beauty', /nail|ongle|hair|cheveu|coiff|brow|lash|epil|épil|dermato|skin|serum|sérum|make-?up|perfume|parfum|facial|massage|manicure/i], ['people', /call|appel|phone|e?-?mail|reply|répond|text |message|\bpay\b|bill|factur|invoice|insur|assuranc|mutuelle|bank|banque|tax|impôt|impot|rent|loyer|form|document|passport|visa|\bcaf\b|\bcpam\b|doctor|médecin|dentist|rdv|appointment|birthday|gift|cadeau|meet/i], ['home', /clean|ménage|laundry|lessive|wash|dish|vaisselle|tidy|rang|kitchen|cuisine|bed|sheet|plant|repair|fix|bulb|vacuum|aspir|bin|poubelle|trash|grocer|course|shop|buy|achet|bread|pain/i]];
const corner = t => t.k || (GUESS.find(g => g[1].test(t.title)) || ['other'])[0];
const ask = [['sleep', 1], ['rested', 1], ['energy'], ['mood'], ['stress'], ['moved'], ['more']];
const answered = (q, d) => d.q?.includes(q) || (q === 'sleep' ? slept(d) || d.score : q === 'more' ? false : q === 'moved' ? mv(d) != null : d[q] != null);
const quiz = () => ask.filter(a => !!a[1] === (moment() === 'morning')).map(a => a[0]), pending = () => quiz().filter(q => !answered(q, day(T0())));
const left = () => items(T0()).length + before().length;
// streaks: ticked by hand, or counted by themselves from something the app already knows. Rest days are part of it: with n days a week, up to 7 - n misses from Monday to Sunday change nothing.
const streaks = () => cfg('streaks').list || [], SRC = () => ({ walk: ['Going for a walk', 'walk'], study: ['Studying', 'study'], care: ['My evening care', 'care'], me: ['Checking in with myself', 'me'], supp: ['Taking my supplements', 'supp'], foc: ['Using the timer', 'timer'], good: ['Writing down something good', 'good'], ...Object.fromEntries(hobbies().map(h => ['hob:' + h.id, [h.t, 'hobby-' + h.id]])) });
const hit = (s, k) => { const d = day(k), v = s.src; return !v ? !!d.st?.includes(s.id) : v === 'walk' ? d.walk?.n > 0 : v === 'study' ? !!d.study : v === 'care' ? !!anyCare(k) : v === 'me' ? checked(d) : v === 'supp' ? !!d.supp?.length : v === 'foc' ? !!d.foc?.length : v === 'good' ? !!d.good?.length : hobN(v.slice(4), k) > 0; };
function runs(s) { const T = T0(), first = Object.keys(S.days).sort()[0] || T, all = []; let n = 0, miss = 0;       // [now, longest]; today never counts as missed
  for (let k = T; k >= first; k = add(k, -1)) { if (!D(k).getDay()) miss = 0; if (hit(s, k)) n++; else if (k !== T && ++miss > 7 - s.n) { all.push(n); n = miss = 0; } } all.push(n); return [all[0], Math.max(...all)]; }
const tree = best => 'grow' + (best > 20 ? 4 : best > 6 ? 3 : best > 2 ? 2 : 1), inRow = n => n > 1 ? n + ' in a row' : n ? 'Started' : 'Ready when you are';
const PACE = { 7: 'Every day', 6: '6 days a week, one rest day', 5: '5 days a week, two rest days', 4: '4 days a week', 3: '3 days a week', 2: 'Twice a week', 1: 'Once a week' };
// presents: not for sale, they come from things you do. [name, how often, what counts, how to say it]
const GIFTS = { wtree: ['Little winter tree', 1, 'winter', 'Your first walk in winter'], blossom: ['Blossom branch', 1, 'spring', 'Your first walk in spring'], sunflower: ['Smiling sunflower', 1, 'summer', 'Your first walk in summer'], pumpkins: ['Two pumpkins', 1, 'autumn', 'Your first walk in autumn'],
  scarf: ['Warm scarf', 3, 'walk', 'A walk on 3 days'], crown: ['Flower crown', 3, 'jar', 'Something from the happy jar on 3 days'], beret: ['Artist’s beret', 5, 'hob', 'A hobby on 5 days'], glasses: ['Reading glasses', 5, 'study', 'Studying on 5 days'], hedgehog: ['Hedgehog neighbour', 7, 'streak', 'A streak of 7'], picnic: ['Picnic basket', 6, 'treat', '6 different treats for her'], frame: ['Framed memory', 7, 'good', 'Something good on 7 days'], boots: ['Rain boots', 10, 'walk', 'A walk on 10 days'] };
const tally = () => { const n = { walk: 0, hob: 0, study: 0, jar: 0, good: 0, treat: tasted().size, winter: 0, spring: 0, summer: 0, autumn: 0, streak: Math.max(0, ...streaks().map(s => runs(s)[1])) }; for (const [k, d] of Object.entries(S.days)) { if (d.walk?.n > 0) { n.walk++; n[ART.when(+k.slice(5, 7) - 1)]++; } if (Object.values(d.hob || {}).some(h => h.n > 0)) n.hob++; if (d.study) n.study++; if (d.joy) n.jar++; if (d.good?.length) n.good++; } return n; };
// treasures: one for every 10 minutes past 30, when her cheeks are full. Six for each season, always in the same order and counted from the walks themselves, so nothing extra is saved
const FINDS = { winter: { cone: 'a pine cone', robin: 'a robin’s feather', holly: 'a sprig of holly', bell: 'a little sleigh bell', mitten: 'a tiny lost mitten', flake: 'a snowflake that won’t melt' }, spring: { snowdrop: 'a snowdrop', catkin: 'a soft catkin', egg: 'a blue eggshell', violet: 'a violet', key: 'a mysterious old key', clover: 'a four-leaf clover' },
  summer: { daisy: 'a daisy', pebble: 'a striped pebble', berry: 'a wild strawberry', jay: 'a blue jay feather', shell: 'an empty snail shell', dandelion: 'a dandelion clock' }, autumn: { conker: 'a shiny conker', maple: 'a red maple leaf', toadstool: 'a toadstool', button: 'a lost button', rosehip: 'a sprig of rosehips', ginkgo: 'a golden ginkgo leaf' } };
const season = k => ART.when(+k.slice(5, 7) - 1), extra = m => Math.max(0, Math.floor(((m || 0) - 30) / 10)), found = (s, before = '9') => Object.keys(S.days).reduce((n, k) => n + (k < before && season(k) === s ? extra(S.days[k].walk?.n) : 0), 0);
const finds = (k, m) => { const s = season(k), L = Object.keys(FINDS[s]), n = found(s, k); return [...Array(extra(m))].map((_, i) => L[(n + i) % L.length]); };
const loot = (k, m) => [...Array(trail(m)).fill('nut'), ...finds(k, m).map(f => 'find-' + f)], findName = f => Object.assign({}, ...Object.values(FINDS))[f], label = f => { const t = findName(f).replace(/^an? /, ''); return t[0].toUpperCase() + t.slice(1); };
// everything in the box as [id, how many], this season's first
const findList = () => { const now = season(T0()); return [now, ...Object.keys(FINDS).filter(s => s !== now)].flatMap(s => { const n = found(s); return Object.keys(FINDS[s]).map((f, i) => [f, Math.floor((n - i + 5) / 6)]); }).filter(x => x[1] > 0); };
// treats: worth about two to six tasks, and never needed. She is never hungry, she just likes them. [name, cost, how to say it, crumbs, 1 = to drink]
const TREATS = { berries: ['Blueberries', 6, 'some blueberries', '#5f73b8'], biscuit: ['Hazelnut biscuit', 8, 'a hazelnut biscuit', '#e0a463'], toast: ['Toast and jam', 8, 'toast and jam', '#e8c08a'], croissant: ['Croissant', 10, 'a croissant', '#e5a552'], macaron: ['Macaron', 10, 'a macaron', '#f0a0b0'], cocoa: ['Hot chocolate', 12, 'a hot chocolate', '#7a4528', 1], pancakes: ['Pancakes', 14, 'pancakes', '#e8b06a'], tart: ['Strawberry tart', 16, 'a strawberry tart', '#dda05a'],
  log: ['Yule log', 18, 'a slice of yule log', '#8a5230'], egg: ['Chocolate egg', 18, 'a chocolate egg', '#8a5230'], ice: ['Ice cream', 18, 'an ice cream', '#f7bcc8'], pie: ['Pumpkin pie', 18, 'a slice of pumpkin pie', '#ea9440'] }, SWEET = { winter: 'log', spring: 'egg', summer: 'ice', autumn: 'pie' };
const menu = () => { const s = SWEET[season(T0())]; return Object.keys(TREATS).filter(i => !Object.values(SWEET).includes(i) || i === s); }, tasted = () => new Set(Object.values(S.days).flatMap(d => (d.ate || []).map(x => x.id)));
// what she dreams of today: a new one every day, in a mixed order, and the same one again after 7 to 11 days
const dream = () => { const L = menu(), n = gap('2026-01-04', T0()), r = Math.floor(n / 3); return L[(r % 3 + 3) % 3 + 3 * ['012', '021', '102', '120', '201', '210'][(Math.imul(r, 2654435761) >>> 13) % 6][(n % 3 + 3) % 3]]; };
const HATS = ['crown', 'beret'], away = () => M().away || [], shown = () => [...M().owned, ...(M().got || [])].filter(i => !away().includes(i)), wearing = (id, L = away()) => [...new Set([...L, ...(HATS.includes(id) ? HATS : [])])].filter(i => i !== id);     // one hat at a time
const present = L => L.length > 1 ? `${L.length} presents for ${M().name}!` : L.length ? `A present: ${GIFTS[L[0]][0].toLowerCase()}!` : '';
// hands out what was just earned: presents, which are kept for good, and 5 extra hazelnuts for every 7th time of a streak, written on the day itself
function settle() { const o = { seven: 0, gifts: [] }; if (!open) return o; o.seven = sevens(); const got = M().got || [], n = tally(); o.gifts = Object.keys(GIFTS).filter(g => !got.includes(g) && n[GIFTS[g][2]] >= GIFTS[g][1]);
  if (o.gifts.length) setM({ got: [...got, ...o.gifts], away: o.gifts.reduce((L, g) => wearing(g, L), away()) }); return o; }
function sevens() { if (!streaks().length) return 0; const k = T0(), was = day(k).star || {}, star = { ...was }; let got = 0;
  for (const s of streaks()) { const h = hit(s, k), n = h ? runs(s)[0] : 0; if (n && n % 7 === 0 && !star[s.id]) got = star[s.id] = n; else if (!h) delete star[s.id]; }
  if (!same(star, was)) setDay(k, { star }); return got; }

/* ---------- pieces ---------- */
const pic = n => `<img src="img/i-${n}.webp" alt="">`, meter = p => `<div class="viz bar"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`, pips = (n, of) => `<div class="viz pips">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`).join('')}</div>`;
const tile = (go, icon, label, fact, viz = '', on) => `<a class="tile ${on ? 'on' : ''}" href="#${go}">${pic(icon)}<span>${label}</span><b>${esc(fact)}</b>${viz}</a>`;
const b = (a, v, t, c = 'quiet', x = '') => btn(a, v, t, c, x), nutN = n => `<span class="nn">${ART.nut}${n}</span>`;
const field = (f, ph, go, x = '') => `<form class="add" data-f="${f}"><input name="v" class="field" maxlength="120" autocomplete="off" placeholder="${ph}" aria-label="${ph}" required ${x}><button class="pri">${go}</button></form>`;
function thingRow(t, k) { const nx = nextStep(t, k), sm = [t.m === 1 && 'Matters to you', HEFT[t.e], nx?.t].filter(Boolean).join(', '), em = t.nd ? cap(nice(t.nd)) : t.time || (t.was ? 'from ' + (gap(t.was, T0()) < 7 ? fmt(t.was, { weekday: 'short' }) : fmt(t.was, { day: 'numeric', month: 'short' })) : '');
  return `<li class="thing"><button type="button" class="ck" id="k-${esc(t.id)}" data-a="done" data-v="${esc(t.id)}|${k}" aria-label="Done: ${esc(t.title)}"></button><a href="#thing-${esc(t.id)}~${k}"><span>${esc(t.title)}${sm ? `<small>${esc(sm)}</small>` : ''}</span>${em ? `<em>${em}</em>` : ''}</a></li>`; }
const doneRow = (x, k) => `<li class="thing d"><button type="button" class="ck" id="u-${+x.t}" data-a="undone" data-v="${k}|${+x.t}" aria-label="Not done after all: ${esc(x.title)}"></button><s>${esc(x.title)}</s></li>`;

/* ---------- what the squirrel says, and which one thing matters now ---------- */
function lead() { const d = day(T0()), m = moment(), n = left(); if (!open) return ''; if (d.out) return 'walk'; if (joys().length && (low(d) && !d.joy || worn())) return 'jar'; if (m === 'morning') return pending().length ? 'me' : n ? 'today' : ''; if (m === 'afternoon') return n ? 'today' : pending().length ? 'me' : ''; return tonight(T0()) && !anyCare(T0()) ? 'care' : pending().length ? 'me' : ''; }
function say() {
  if (!open) return esc(M().name) + ' is waking up…';
  const now = new Date(), h = now.getHours(), T = T0(), d = day(T), u = upcoming()[0], tot = u ? (u.when - now) / 6e4 : 1e4, n = left(), late = h >= 23 || h < 4;
  if (tot <= 720 && !(late && tot > 180)) { const free = tot - Math.min(tot, u.prep || 0), ttl = esc(u.title.length > 40 ? u.title.slice(0, 38) + '…' : u.title), w = u.on === key(now) ? '' : nice(u.on) + ' ';
    return `${ttl} ${w}at ${esc(u.time)}. ${free >= 1 ? `You have ${hm(free)}${u.prep ? ' before you get ready' : ''}.` : u.prep ? 'Time to get ready.' : 'It’s starting.'}${free < 180 ? `<div class="left" role="img" aria-label="${hm(free)} left"><i style="width:${Math.round(free / 1.8)}%"></i></div>` : ''}`; }
  if (d.out) return `${esc(M().name)} is out in the woods with you.`;
  if (low(d) && joys().length && !d.joy) return 'Rough one? There’s something nice in your jar.';
  if (late) return 'It’s late. Everything is written down, so your head can rest.';
  if (worn()) return `${esc(M().name)} is running low. ${joys().length ? 'Something nice from the jar?' : 'What’s left can wait.'}`;
  const c = tonight(T) && !anyCare(T), m = moment();
  if (m === 'evening') return c ? (n ? 'The rest can wait. Just one small thing tonight.' : 'Just one small thing tonight.') : 'You did enough today. Your head can rest now.';
  const big = [...before(), ...items(T)].filter(t => t.m === 1).sort(byTime)[0];
  if (!n) return whole(T).length ? 'All done for today.' : 'Nothing planned today. That’s allowed.';
  return (m === 'morning' ? 'Good morning. ' : '') + (n === 1 ? 'Just one thing today.' : `${n} things today. ${big ? `Start with “${esc(big.title.length > 40 ? big.title.slice(0, 38) + '…' : big.title)}”.` : 'Start with the easiest.'}`);
}

/* ---------- screens: each one does one job ---------- */
const skipped = new Set();      // "I don't know" while sorting: not asked again until the app is reopened
let dayk = null, sub = '', jf = null, jid = null, forced = null, last = null, thingsLog = [];
const V = {
  home() { const T = T0(), d = day(T), n = left(), dn = whole(T).filter(x => !x.id.startsWith('care-')).length, on = lead(), q = pending(), Q = quiz(), c = tonight(T), cd = anyCare(T), st = topic(), ev = moment() === 'evening', ds = dueSupp(), w = d.walk?.n || 0, sk = streaks().map(s => [s, ...runs(s)]).sort((x, y) => y[1] - x[1]), [s1, s1n, s1b] = sk[0] || [], nxs = Object.keys(SLOT).map(w => supps().find(s => s.w === w && suppOn(s) && !took(s.id))).find(Boolean);
    const hl = hobbies().filter(h => hobN(h.id)).sort((x, y) => (d.hob[y.id].t || 0) - (d.hob[x.id].t || 0))[0], hw = [...Array(7)].reduce((a, _, i) => a + Object.values(day(add(T, -i)).hob || {}).filter(h => h.n).length, 0), some = someday().length;
    return `<div class="say">${say()}</div><div class="tiles">
    ${tile('today', 'today', 'Today', n ? n + (ev ? ' can wait' : ' left') : dn ? 'All done' : 'Nothing planned', n + dn ? meter(dn / (n + dn) * 100) : '', on === 'today')}
    ${tile('me', 'me', 'How I am', q.length ? (q.length === 1 ? 'One question' : `${q.length} quick taps`) : 'Noted', pips(Q.length - q.length, Q.length), on === 'me')}
    ${tile('care', 'care', 'Tonight', cd ? 'Done' : c ? c.t : cares().length ? 'A free evening' : 'Plan my evenings', '', on === 'care')}
    ${tile('walk', 'walk', 'Walk', d.out ? hm(Math.max(1, outFor(d))) + ' so far' : w ? hm(w) : 'Fancy one?', w && !d.out ? meter(w / 30 * 100) : '', on === 'walk')}
    ${tile('study', 'study', 'Studying', st ? st.t : 'Pick a topic', d.study ? meter(d.study > 1 ? 100 : 33) : '')}
    ${hl ? tile('hobby', hl.pic, esc(hl.t), hobN(hl.id) >= d.hob[hl.id].g ? count(hobN(hl.id), hl.unit) : `${hobN(hl.id)} of ${count(d.hob[hl.id].g, hl.unit)}`, meter(hobN(hl.id) / d.hob[hl.id].g * 100)) : tile('hobby', 'hobby', 'Hobbies', hw ? `${hw} this week` : 'No rush')}
    ${s1 ? tile('streak', tree(s1b), s1n ? esc(s1.t) : 'Streaks', inRow(s1n), pips(sk.filter(x => hit(x[0], T)).length, sk.length)) : tile('streak', 'grow1', 'Streaks', 'Grow one')}
    ${tile('later', 'later', 'Later', some ? `${some} kept safe` : 'Empty')}</div>
    <div class="pair">${ds.length ? `<div class="tile due"><button type="button" class="ck" data-a="takeAll" data-v="1" id="b-takeAll-1" aria-label="I took them"></button><a href="#supp"><span>Supplements</span><b>${esc(ds.map(s => s.t).join(', '))}</b></a></div>` : tile('supp', 'supp', 'Supplements', !supps().length ? 'Add mine' : nxs ? 'Next: ' + SLOT[nxs.w][0].toLowerCase() : d.supp?.length ? 'All taken' : 'None today')}
    ${ev && !d.good && !low(d) ? tile('notes-good', 'good', 'Notebook', 'Something good?') : tile('notes', 'good', 'Notebook', buys().length ? buys().length + ' to buy' : d.good ? count(d.good.length, 'good things') : wishes().length ? wished() : 'Lists and joys')}</div>${stuck() ? `<div class="supp">${pic('later')}<a href="#den-devices"><span>My devices</span><b>Not matching right now</b></a></div>` : stale() ? `<div class="supp">${pic('later')}<a href="#den-backup"><span>${sync?.on() ? 'Now and then' : 'Once a month'}</span><b>Save a backup</b></a></div>` : ''}`; },
  today() { const T = T0(), k = dayk && dayk > T ? dayk : T, L = [...(k === T ? before() : []), ...items(k)].sort((x, y) => rank(x) - rank(y) || byTime(x, y)), dn = whole(k), weigh = L.reduce((n, t) => n + (t.e || 0), 0);
    return `<div class="days">${[...Array(7)].map((_, i) => { const x = add(T, i); return `<button type="button" id="d-${x}" data-a="day" data-v="${x}" aria-pressed="${x === k}" aria-label="${fmt(x, { weekday: 'long', day: 'numeric', month: 'long' })}">${fmt(x, { weekday: 'short' })}<b>${D(x).getDate()}</b></button>`; }).join('')}</div>
    ${k === T && weigh > hearts() ? `<p class="mut mid">This list costs ${nHearts(weigh)} and ${esc(M().name)} has ${hearts()}. What could wait?</p>` : ''}${L.length || dn.length ? `<ul>${L.map(t => thingRow(t, k)).join('')}${dn.map(x => doneRow(x, k)).join('')}</ul>` : `<div class="one"><h2>${k === T ? 'Nothing for today' : 'A free day'}</h2><p class="mut">It can stay that way.</p></div>`}`; },
  thing(a) { const [id, k] = a.split('~'), t = S.tasks[id]; if (!t) return ''; const T = T0(), st = t.steps || [], meta = [t.date ? cap(t.rep ? REP[t.rep] : nice(t.date)) : 'No day yet', t.time && 'at ' + t.time].filter(Boolean).join(', '), v = esc(id) + '|' + (k || T);
    return `<div class="one"><h2>${esc(t.title)}</h2><p class="mut">${esc(meta)}</p>${st.length ? `<ul class="steps">${st.map((s, i) => { const y = stepOn(t, s, k || T); return `<li><button type="button" class="step1 ${y ? 'd' : ''}" id="s-${i}" data-a="stepI" data-v="${v}|${i}" aria-pressed="${y}"><i class="ck"></i>${esc(s.t)}</button></li>`; }).join('')}</ul>` : ''}
    <button type="button" class="pri" id="b-done" data-a="done" data-v="${v}">Done</button><div>${t.date !== T && !t.rep ? b('pull', v, 'Do it today') : ''}${t.rep ? b('skipNow', v, 'Skip it this once') : b('tomorrow', v, 'Move to tomorrow')}${b('edit', v, 'Edit')}${b('timeFor', 'task|' + v, 'Timer')}</div>
    <p class="mut">Does it matter to you?</p><div class="chips">${[[1, 'It matters'], [0, 'Not so much']].map(([n, l]) => b('matter', id + '|' + n, l, '', `aria-pressed="${t.m === n}"`)).join('')}</div>
    <p class="mut">How much does it take out of you?</p><div class="chips">${Object.entries(HEFT).map(([n, l]) => b('heft', id + '|' + n, l, '', `aria-pressed="${t.e === +n}"`)).join('')}</div><p class="mut sm">${t.e ? `Costs ${nHearts(t.e)}, earns ${2 + t.e} hazelnuts.` : 'Heavier things earn more hazelnuts, but cost hearts. Your happy jar gives hearts back.'}</p></div>`; },
  me() { const d = day(T0()), q = forced || pending()[0], Q = quiz(), i = Q.indexOf(q), five = (f, t, x, y) => `<h2>${t}</h2><div class="five">${[1, 2, 3, 4, 5].map(n => b('ans', f + ':' + n, n, '', `aria-pressed="${d[f] === n}"`)).join('')}</div><div class="ends"><span>${x}</span><span>${y}</span></div>`;
    if (!q) return `<div class="one">${pic('me')}<h2>Noted, thank you</h2>${low(d) && !d.joy ? `<p class="mut">That sounds heavy. You don’t have to fix it today.</p><a class="pri" href="#jar">Something nice from my jar</a>${memory() ? `<p class="mut">You wrote this on ${wasGood(memory().k)}:</p><p class="big1">${esc(memory().v)}</p>` : ''}` : moment() !== 'morning' && !d.good && !low(d) ? `<p>Was there something good today?</p>${field('good', 'It can be tiny', 'Keep')}` : ''}
      <p class="mut">Your ${moment() === 'morning' ? 'sleep' : 'energy'} this week</p><div class="week">${[...Array(7)].map((_, j) => { const k = add(T0(), j - 6), am = moment() === 'morning', s = slept(day(k)), v = am ? Math.min(10, s / 60) * 7 : (+day(k).energy || 0) * 14; return `<span><i class="${j === 6 ? 'f' : ''}" style="height:${Math.round(v) || 4}px" title="${am ? s ? hm(s) : '' : day(k).energy || ''}"></i>${fmt(k, { weekday: 'narrow' })}</span>`; }).join('')}</div>${moment() === 'morning' && nights(7) ? `<p class="mut">On average: ${nights(7)}</p>` : ''}<div>${moment() !== 'morning' ? b('force', 'sleep', slept(d) || d.score ? 'Change last night’s sleep' : 'Add last night’s sleep') : ''}<a class="quiet" href="#look">Look back</a>${b('again', 1, 'Change an answer')}</div></div>`;
    const num = (n, l, v, max) => `<label>${l}<input type="number" inputmode="numeric" name="${n}" id="s${n}" min="0" max="${max}" autocomplete="off" value="${v}"></label>`, m = slept(d), body = { sleep: () => `<h2>How did you sleep?</h2><form class="sl" data-f="sleep"><div class="f2 f3">${num('h', 'Hours', m ? m / 60 | 0 : '', 23)}${num('m', 'Minutes', m ? m % 60 : '', 59)}${num('s', 'Sleep score', +d.score || '', 100)}</div><p class="mut">Copy the numbers from your band. Just one is fine too.</p><button class="pri" id="b-next">Next</button></form>`,
      rested: () => five('rested', 'How rested do you feel?', 'Not at all', 'Very'), energy: () => five('energy', 'How much energy do you have?', 'Empty', 'Full'), mood: () => five('mood', 'How is your mood?', 'Low', 'Lovely'), stress: () => five('stress', 'How stressed are you?', 'Calm', 'Very'),
      moved: () => `<h2>Did you move a bit today?</h2><div class="five four">${[[0, 'No'], [10, '10 min'], [20, '20 min'], [30, '30+']].map(([v, t]) => b('ans', 'moved:' + v, t, '', `aria-pressed="${d.moved === v}"`)).join('')}</div>`,
      more: () => { const p = isPer(T0()), chip = (f, t, on) => b('flag', f, t, '', `aria-pressed="${!!on}"`); return `<h2>Anything else today?</h2><div class="chips">${chip('light', 'Got daylight', d.light)}${chip('meds', 'Meds taken', d.meds)}${p && !d.period ? chip('pe', 'Period ended', d.pe) : chip('period', 'Period started', d.period)}</div><p class="mut">Bothered by any of these?</p><div class="chips">${SYM.map(x => b('sym', x, x, '', `aria-pressed="${!!d.sym?.includes(x)}"`)).join('')}</div><button type="button" class="pri" id="b-next" data-a="next" data-v="more">That’s all</button>`; } }[q]();
    return `<div class="one">${q === 'more' ? '' : pic('me')}<div class="dots">${i < 0 ? '' : Q.map((_, j) => `<i class="${j <= i ? 'f' : ''}"></i>`).join('')}</div>${body}${q === 'more' ? '' : b('next', q, 'Skip')}</div>`; },
  look() { const T = T0(), K = [...Array(14)].map((_, i) => add(T, i - 13)), k = K[hov]; if (!K.some(x => checked(day(x)))) return `<div class="one">${pic('me')}<h2>Nothing to look back on yet</h2><p class="mut">After a few check-ins, your two weeks show up here as one small colour map.</p></div>`;
    const E = Object.entries(S.days), cmp = (yes, no, f, txt) => { const a = E.filter(([x, d]) => d[f] && yes(d, x)).map(e => +e[1][f]), z = E.filter(([x, d]) => d[f] && no(d, x)).map(e => +e[1][f]); return a.length > 2 && z.length > 2 ? txt(avg(a).toFixed(1), avg(z).toFixed(1)) : ''; }, fun = d => Object.values(d.hob || {}).some(h => h.n);
    const sc = E.map(e => +e[1].score).filter(Boolean), mid = sc.length ? Math.round(avg(sc)) : 0, hi = d => d.score >= mid, lo = d => d.score && d.score < mid;
    const L = [nights(14) && `On average: ${nights(14)}.`, cmp(hi, lo, 'rested', (x, z) => `How rested you feel after a sleep score of ${mid} or more: ${x}. After a lower one: ${z}.`), cmp(hi, lo, 'energy', (x, z) => `Energy after a sleep score of ${mid} or more: ${x}. After a lower one: ${z}.`), cmp(d => slept(d) >= 420, d => slept(d) && slept(d) < 420, 'energy', (x, z) => `Energy after 7 hours of sleep or more: ${x}. After less: ${z}.`), cmp(d => cost(d) > 5, d => cost(d) < 6, 'energy', (x, z) => `Energy on days that cost 6 hearts or more: ${x}. On lighter days: ${z}.`), cmp(d => mv(d) > 0, d => mv(d) === 0, 'mood', (x, z) => `Mood on days you moved: ${x}. On days you didn’t: ${z}.`), cmp(fun, d => !fun(d), 'mood', (x, z) => `Mood on days with a hobby: ${x}. On days without: ${z}.`)].filter(Boolean);
    return `<div class="card"><p aria-live="polite"><b>${cap(nice(k))}:</b> ${esc(words(k) || 'nothing noted')}${day(k).good ? `<br><b>Good:</b> ${esc(day(k).good.map(x => x.v).join(', '))}` : ''}</p><div class="map">${ROWS.map(r => `<span>${r[0]}</span>${K.map((x, i) => { const v = r[1](day(x), x); return `<i data-a="hov" data-v="${i}" class="${i === hov ? 'on' : ''}" ${v == null ? '' : `style="--h:var(--${r[3] ? 'less' : 'more'});--v:${Math.round(18 + 82 * Math.max(0, Math.min(1, v)))}%"`}></i>`; }).join('')}`).join('')}<span></span>${K.map((x, i) => `<u>${(13 - i) % 3 ? '' : D(x).getDate()}</u>`).join('')}</div><p class="mut sm">Tap a day to read it. Pink is good, gold is draining, and stronger means more.</p></div>
    ${L.length ? `<div class="card"><b>What I’m noticing</b>${L.map(x => `<p>${x}</p>`).join('')}<p class="mut sm">Rest, energy and mood are out of 5. A hint, not proof.</p></div>` : ''}<p class="mid">${b('copy', 1, 'Copy my two weeks as text')}</p>`; },
  care() { const T = T0(), x = anyCare(T), c = tonight(T);
    if (!cares().length) return `<div class="one">${pic('care')}<h2>One small thing each evening</h2><p class="mut">Put your care things on their days once. After that, just open this and do what it says.</p><a class="pri" href="#plan-new">Add the first one</a></div>`;
    return `<div class="one">${pic('care')}${x ? `<h2>Done, sleep well</h2><p class="mut">${esc(x.title)} is off your mind.</p>${b('undone', T + '|' + x.t, 'Undo')}` : c ? `<h2>${esc(c.t)}</h2><p class="mut">${esc(c.note || 'Nothing else tonight.')}</p><button type="button" class="pri" id="b-care" data-a="care" data-v="${esc(c.id)}">Done</button>${b('tired', c.id, rare(c) ? 'Too tired, keep it for tomorrow' : 'Too tired, skip it tonight')}` : '<h2>A free evening</h2><p class="mut">Nothing to do tonight. Enjoy it.</p>'}<div>${c && !x ? `<a class="quiet" href="#plan-${esc(c.id)}">Change how often</a>` : ''}<a class="quiet" href="#plan">My evenings</a></div></div>`; },
  plan(a) { const c = a === 'new' ? { t: '', note: '', days: [], every: 1 } : cares().find(x => x.id === a);
    if (!c) return `<div class="say pad">Tap one to change how often it comes.</div><ul>${[...cares()].sort((x, y) => often7(x) - often7(y)).map(x => `<li><a class="thing" href="#plan-${esc(x.id)}"><span>${esc(x.t)}<small>${freqText(x, 'evening')}</small></span><em>Edit</em></a></li>`).join('')}</ul><p class="mut mid">If two land on the same evening, you only see the rarer one.</p><p class="mid"><a class="pri" href="#plan-new">Add another</a></p>`;
    return `<form class="one left1" data-f="plan"><input type="hidden" name="id" value="${esc(c.id || '')}"><label>What is it?<input name="v" class="field" required maxlength="80" autocomplete="off" value="${esc(c.t)}"></label>${freqForm(c, 'evening')}<label>A note for tired me<input name="note" class="field" maxlength="160" autocomplete="off" value="${esc(c.note || '')}"></label><button class="pri">Save</button>${c.id ? b('careDel', c.id, 'Remove it') : ''}</form>`; },
  supp(a) { const L = supps(), e = L.find(x => x.id === a), rest = L.filter(y => !suppOn(y) && !took(y.id)); if (!L.length || a === 'new' || e) return `<form class="one left1" data-f="supp">${pic('supp')}<input type="hidden" name="id" value="${esc(e?.id || '')}"><label>What do you take?<input name="v" class="field" required maxlength="60" autocomplete="off" placeholder="Magnesium" value="${esc(e?.t || '')}"></label><fieldset><legend>When?</legend><div class="wd">${Object.entries(SLOT).map(([v, s]) => `<label><input type="radio" name="w" value="${v}" ${v === (e?.w || 'morning') ? 'checked' : ''}><span>${s[0]}</span></label>`).join('')}</div></fieldset>${freqForm(e || {}, 'day')}<button class="pri">${e ? 'Save' : 'Add it'}</button>${e ? b('suppDel', e.id, 'Remove it') : ''}</form>`;
    return `${Object.entries(SLOT).map(([v, s]) => { const x = L.filter(y => y.w === v && (suppOn(y) || took(y.id))); return x.length ? `<h3>${s[0]}</h3><ul>${x.map(y => `<li class="thing ${took(y.id) ? 'd' : ''}"><button type="button" class="ck" id="t-${esc(y.id)}" data-a="take" data-v="${esc(y.id)}" aria-pressed="${took(y.id)}" aria-label="Took ${esc(y.t)}"></button><a href="#supp-${esc(y.id)}"><span>${esc(y.t)}${freqOf(y) === 1 ? '' : `<small>${freqText(y, 'day')}</small>`}</span><em>Edit</em></a></li>`).join('')}</ul>` : ''; }).join('')}${rest.length ? `<h3>Not today</h3><ul>${rest.map(y => `<li><a class="thing" href="#supp-${esc(y.id)}"><span>${esc(y.t)}<small>${freqText(y, 'day')}</small></span><em>Edit</em></a></li>`).join('')}</ul>` : ''}<p class="mid pad"><a class="pri" href="#supp-new">Add another</a></p>`; },
  study(a) { const x = topic(), d = day(T0()); if (!x || a === 'new') return `<div class="one">${pic('study')}<h2>What would you like to learn?</h2><p class="mut">Anything useful for work. It can be small.</p>${field('topic', 'SQL basics', 'Add')}</div>`;
    if (sub === 'swap') return `<div class="say pad">What do you feel like learning?</div><ul>${topics().map(t => `<li class="thing"><button type="button" class="wide1" id="p-${esc(t.id)}" data-a="topic" data-v="${esc(t.id)}">${esc(t.t)}</button>${b('topicDel', t.id, 'Finished', 'small')}</li>`).join('')}</ul><p class="mid pad"><a class="quiet" href="#study-new">Add a topic</a></p>`;
    if (sub === 'did') return `<div class="one">${pic('study')}<h2>${d.study > 1 ? 'Goal reached' : 'Nice, that counts'}</h2><p>${nutN(d.study || 1)} for you</p><p class="mut">Where will you pick it up next time?</p>${field('next', 'Lesson 4', 'Save')}</div>`;
    return `<div class="one">${pic('study')}<h2>${esc(x.t)}</h2>${x.at ? `<p class="mut">You stopped at: ${esc(x.at)}</p>` : '<p class="mut">10 minutes is enough.</p>'}<button type="button" class="pri wide" id="b-st3" data-a="studied" data-v="3">I did 10 minutes ${nutN(3)}</button><button type="button" class="sec wide" id="b-st1" data-a="studied" data-v="1">I did a bit ${nutN(1)}</button>${b('sub', 'swap', topics().length > 1 ? 'Learn something else' : 'My topics')}${b('timeFor', 'study', 'Start a timer')}</div>`; },
  hobby(a) { if (a === 'new' || sub === 'edit' && hobby(a)) return V.hobbyForm(a); const h = hobby(a);
    if (!h) return `<div class="say pad">What would feel nice?</div><div class="tiles list">${hobbies().map(h => { const n = hobN(h.id), g = day(T0()).hob?.[h.id]?.g || h.goal; return `<a class="tile" href="#hobby-${esc(h.id)}">${pic(h.pic)}<span>${n ? `${n} of ${count(g, h.unit)}` : hobAgo(h.id)}</span><b>${esc(h.t)}</b>${n ? meter(n / g * 100) : ''}</a>`; }).join('')}</div><p class="mid pad"><a class="quiet" href="#hobby-new">Add a hobby</a></p>`;
    const n = hobN(a), g = day(T0()).hob?.[a]?.g || h.goal, p = prize(n, g); return `<div class="one">${pic(h.pic)}<h2>${n ? `${count(n, h.unit)} today` : 'Even a little counts'}</h2><div class="goal">${meter(n / g * 100)}<div><span class="${p ? '' : 'off'}">${ART.nut}1 for starting</span><span class="${p > 2 ? '' : 'off'}">${ART.nut}3 for ${count(g, h.unit)}</span></div></div><div class="five">${STEP[h.unit].map(x => b('plus', a + '|' + x, '+' + x, '', `aria-label="Add ${count(x, h.unit)}"`)).join('')}</div><p class="mut near">${h.unit}</p><div>${n ? b('minus', a, 'Undo') : ''}${b('sub', 'edit', 'Change my goal')}${b('timeFor', 'hob|' + a, 'Start a timer')}</div></div>`; },
  hobbyForm(a) { const h = hobby(a) || { t: '', pic: 'hobby', unit: 'minutes', goal: 10 }; return `<form class="one left1" data-f="hobby"><input type="hidden" name="id" value="${esc(h.id || '')}"><label>${h.id ? 'Name' : 'What do you enjoy?'}<input name="v" class="field" required maxlength="40" autocomplete="off" value="${esc(h.t)}"></label><fieldset><legend>My goal for a day</legend><div class="gl"><input name="goal" class="field" type="number" inputmode="numeric" min="1" max="999" required value="${+h.goal}" aria-label="Goal"><select name="unit" class="field" aria-label="Pages or minutes"><option value="pages">pages</option><option value="minutes" ${h.unit === 'minutes' ? 'selected' : ''}>minutes</option></select></div><p class="mut sm">Pick what you’d manage on a tired day.</p></fieldset>${h.id ? '' : `<fieldset><legend>A picture</legend><div class="wd pics">${['hobby', 'read', 'draw', 'photo', 'journal'].map((x, i) => `<label><input type="radio" name="pic" value="${x}" ${i ? '' : 'checked'}><span>${pic(x)}</span></label>`).join('')}</div></fieldset>`}<button class="pri">Save</button>${h.id ? b('hobbyDel', h.id, 'Remove this hobby') : ''}</form>`; },
  timer() { const x = tmr, f = x.k === 'off' ? tfor : x.f, h = f?.w === 'hob' && hobby(f.id), len = x.len || 10, on = v => `aria-pressed="${!!v}"`, name = f?.t ? `<p class="mut">${esc(f.t)}</p>` : '', stop = b('tstop', 1, 'Enough for now');
    if (x.k === 'off') { const L = [5, 10, 15, 25, 45], other = sub === 'other' || !L.includes(len);
      return `<div class="one">${pic('timer')}<h2>How long?</h2>${name}<div class="chips">${L.map(n => b('tlen', n, n, '', on(!other && len === n))).join('')}${b('sub', 'other', 'Other', '', on(other))}</div>${other ? `<form class="add" data-f="tlen"><input name="v" id="tmin" class="field" type="number" inputmode="numeric" min="1" max="180" required aria-label="Minutes" placeholder="Minutes" value="${L.includes(len) ? '' : len}"><button class="sec">Set</button></form>` : ''}
      <div class="chips">${b('tpomo', '', 'Just once', '', on(!x.pomo))}${b('tpomo', 1, 'Pomodoro', '', on(x.pomo))}</div><p class="mut">${x.pomo ? `${count(len, 'minutes')}, then a 5 minute break. As many rounds as you like, with a longer break after every fourth.` : `${count(len, 'minutes')}, then a soft bell.`}</p><button type="button" class="pri" id="b-tgo" data-a="tgo" data-v="1">Start</button><p class="mut sm">${alone() && navigator.wakeLock ? 'The screen stays on, so you can hear it ring.' : 'Keep the app open and the screen on, so you can hear it ring.'} If you leave the app, it keeps counting, but it can’t ring.</p></div>`; }
    if (x.k === 'done') return `<div class="one short"><h2>Time’s up</h2>${name}<p class="mut">You can stop here. It counts.</p>${f?.w === 'task' && S.tasks[f.id] ? b('tdone', 1, 'It’s done', 'pri') + b('tmore', 5, '5 more minutes', 'sec') : h && h.unit === 'pages' ? `<a class="pri" href="#hobby-${esc(h.id)}">Add my pages</a>` + b('tmore', 5, '5 more minutes', 'sec') : b('tmore', 5, '5 more minutes', 'pri')}${stop}</div>`;
    if (x.k === 'ready') return `<div class="one short"><h2>The break is over</h2>${name}<p class="mut">${x.round === 1 ? 'One round' : x.round + ' rounds'} done. Another only if you feel like it.</p>${b('tround', 1, 'Another round', 'pri')}${stop}</div>`;
    const rest = x.k === 'break', off = x.left != null; return `<div class="one short"><div class="ring ${rest ? 'rest' : ''}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55"/><circle id="tarc" cx="60" cy="60" r="55" pathLength="100" stroke-dasharray="100 200"/></svg><b id="tleft" role="timer"></b><span>${off ? 'Paused' : rest ? 'Break' : x.pomo ? 'Round ' + ((x.round || 0) + 1) : 'to go'}</span></div>${rest ? '<p class="mut">Stretch a little, sip your tea, look out of the window.</p>' : name}
    ${b('tpause', 1, off ? 'Go on' : 'Pause', off ? 'pri' : 'sec')}<div>${rest ? b('tround', 1, 'Skip the break') : b('tmore', 5, '5 more minutes')}${stop}</div></div>`; },
  walk() { const d = day(T0()), w = d.walk?.n || 0, m = outFor(d), f = trail(w + m), full = f > 5, nm = esc(M().name), got = finds(T0(), w + m), row = `<div class="trail" role="img" aria-label="${f} of 6 hazelnuts found">${[...Array(6)].map((_, i) => `<img class="${i < f ? '' : 'off'}" src="${ART.url('nut')}" alt="">`).join('')}</div>${got.length ? `<div class="finds" role="img" aria-label="Treasures: ${got.map(findName).join(', ')}">${got.map(x => `<img src="${ART.url('find-' + x)}" alt="">`).join('')}</div>` : ''}`;
    if (d.out) return `<div class="one short"><h2>${m ? hm(m) + ' so far' : 'Off you go'}</h2>${row}<p class="mut">${full ? `${nm}’s cheeks are full. If you both feel like going on, there’s a treasure every 10 minutes.` : `${nm} finds a hazelnut every 5 minutes. You can put your phone away.`}</p>${b('back', 1, 'We’re back', 'pri')}${b('walkNo', 1, 'Never mind')}</div>`;
    return `<div class="one short"><h2>${sub === 'late' ? 'That was a long one. How long did you walk?' : w ? hm(w) + ' today' : 'Shall we go for a walk?'}</h2>${row}<p class="mut">${full ? `${nm}’s cheeks are full.${got.length ? ' The treasures are in the box in her room.' : ' Any longer, and she picks up little treasures instead.'}` : w ? 'Every step counted.' : `${nm} finds a hazelnut every 5 minutes.`}</p>${sub === 'late' ? '' : b('walk', 1, w ? 'Go again' : 'Start walking', w ? 'sec' : 'pri') + '<p class="mut">Already back? Add the minutes.</p>'}<div class="five">${[5, 10, 20].map(n => b('walked', n, '+' + n, '', `aria-label="Add ${n} minutes"`)).join('')}</div></div>`; },
  streak(a) { const L = streaks(), e = L.find(x => x.id === a), src = SRC(), T = T0();
    if (!L.length && a !== 'new') return `<div class="one">${pic('grow1')}<h2>Grow something small</h2><p class="mut">Pick one thing you’d like to do often. Every time you do it, its little tree grows. Rest days are part of it.</p><a class="pri" href="#streak-new">Plant the first one</a></div>`;
    if (a === 'new' || e && sub === 'edit') { const s = e || { t: '', src: '', n: 5 }; return `<form class="one left1" data-f="streak"><input type="hidden" name="id" value="${esc(e?.id || '')}"><label>What is it?<input name="v" class="field" maxlength="60" autocomplete="off" placeholder="Stretching" value="${esc(s.t)}"></label><label>How often?<select name="n" class="field">${[7, 6, 5, 4, 3, 2, 1].map(n => `<option value="${n}" ${n === s.n ? 'selected' : ''}>${PACE[n]}</option>`).join('')}</select></label><label>Who counts it?<select name="src" class="field"><option value="">I’ll tick it myself</option>${Object.entries(src).map(([v, x]) => `<option value="${esc(v)}" ${v === s.src ? 'selected' : ''}>By itself: ${esc(x[0].toLowerCase())}</option>`).join('')}</select></label><p class="mut sm">Rest days never break a streak. A tree never shrinks, even if you start again.</p><button class="pri">${e ? 'Save' : 'Plant it'}</button>${e ? b('streakDel', e.id, 'Remove it') : ''}</form>`; }
    if (!e) return `<ul class="pad">${L.map(s => { const [n, best] = runs(s), h = hit(s, T), act = `aria-label="${h ? 'Done today' : 'Done'}: ${esc(s.t)}"`; return `<li class="thing ${h ? 'd' : ''}">${s.src ? `<a class="ck" href="#${esc(src[s.src]?.[1] || 'streak')}" ${act}></a>` : `<button type="button" class="ck" id="k-${esc(s.id)}" data-a="tick" data-v="${esc(s.id)}" aria-pressed="${h}" ${act}></button>`}<a class="wide2" href="#streak-${esc(s.id)}"><span>${esc(s.t)}<small>${inRow(n)}</small></span><img class="tree" src="${ART.url('i-' + tree(best))}" alt=""></a></li>`; }).join('')}</ul><p class="mid pad"><a class="pri" href="#streak-new">Plant another</a></p>`;
    const [n, best] = runs(e), h = hit(e, T), mon = monday(T), week = [...Array(7)].map((_, i) => add(mon, i)), rest = 7 - e.n - week.filter(k => k < T && !hit(e, k)).length;
    return `<div class="one">${pic(tree(best))}<h2>${n ? inRow(n) : 'Ready when you are'}</h2><p class="mut">${esc(e.t)}${best > n ? `. Your longest was ${best}.` : ''}</p><div class="wk7">${week.map(k => `<span><i class="${hit(e, k) ? 'f' : ''} ${k === T ? 't' : ''}" title="${hit(e, k) ? 'Done' : ''}"></i>${fmt(k, { weekday: 'narrow' })}</span>`).join('')}</div>${rest > 0 && e.n < 7 ? `<p class="mut">${rest === 1 ? 'One rest day' : rest + ' rest days'} left this week, if you need ${rest === 1 ? 'it' : 'them'}.</p>` : ''}
    ${h ? `<p class="big1">Done for today</p>` : e.src ? `<a class="pri" href="#${esc(src[e.src]?.[1] || 'streak')}">Do it now</a>` : `<button type="button" class="pri" id="b-tick" data-a="tick" data-v="${esc(e.id)}">Done today</button>`}<p class="mut sm">Every 7th time brings 5 extra hazelnuts.</p>${b('sub', 'edit', 'Change it')}</div>`; },
  later(a) { const s = someday(), T = T0(), soon = list().map(t => ({ ...t, nx: t.date > add(T, 6) ? t.date : t.rep && !often(t) ? ahead(t) : '' })).filter(t => t.nx > add(T, 6)).sort((x, y) => x.nx.localeCompare(y.nx));
    if (a === 'squares') { const L = sortable(), u = unsorted().length, cell = q => { const n = L.filter(t => t.m != null && square(t) === q).length; return `<a class="sq ${q === 'first' && n ? 'on' : n ? '' : 'no'}" href="#later-${q}">${pic(q)}<b>${SQ[q][0]}</b><span>${SQ[q][1]}</span><em>${n || 'Empty'}</em></a>`; };
      return `<div class="sqs"><p>Soon</p><p>No rush</p>${Object.keys(SQ).map(cell).join('')}</div><p class="mid">${u ? `<a class="${L.length > u ? 'sec' : 'pri'}" href="#later-sort">${u === 1 ? 'Sort one thing' : `Sort ${u} things`}</a>` : `<span class="mut">${L.length ? 'Everything is sorted.' : 'Nothing to sort right now.'}</span>`}</p>`; }
    if (a === 'sort') { const L = unsorted().filter(t => !skipped.has(t.id)), t = L[0]; if (!t) return `<div class="one">${pic('squares')}<h2>${unsorted().length ? 'That’s enough sorting' : 'All sorted'}</h2><p class="mut">${unsorted().length ? 'The rest can stay as it is.' : 'You don’t have to hold any of it in your head.'}</p><a class="pri" href="#later-squares">See the squares</a></div>`;
      return `<div class="one"><p class="mut">${L.length === 1 ? 'Just this one' : L.length + ' to go'}</p><h2>${esc(t.title)}</h2>${t.nx ? `<p class="mut">${cap(nice(t.nx))}</p>` : ''}<p>Does it matter to you?</p><div class="row two2">${b('sort', t.id + '|1', 'It matters', 'pri')}${b('sort', t.id + '|0', 'Not so much', 'sec')}</div>${b('sortNo', t.id, 'I don’t know')}</div>`; }
    if (a?.startsWith('day~')) { const t = S.tasks[a.slice(4)]; if (!t) return ''; const L = [1, 2, 3, 4, 5, 6].map(i => add(T, i)).map(k => { const L = items(k).filter(x => !often(x)); return { k, n: L.length, w: L.reduce((n, x) => n + 1 + (x.e || 0), 0) }; }), calm = L.reduce((x, y) => y.w < x.w ? y : x), full = k => fmt(k, { weekday: 'long' });
      return `<div class="one">${pic('plan')}<h2>${esc(t.title)}</h2><p class="mut">${full(calm.k)} looks ${calm.n ? 'the calmest' : 'free'}.</p>${b('giveDay', a.slice(4) + '|' + calm.k, full(calm.k), 'pri')}<div class="chips">${L.filter(x => x !== calm).map(x => b('giveDay', a.slice(4) + '|' + x.k, fmt(x.k, { weekday: 'short', day: 'numeric' }), '', `aria-label="${full(x.k)}, ${count(x.n, 'things')} already"`)).join('')}</div>${b('edit', a.slice(4) + '|' + T, 'Another date')}</div>`; }
    if (SQ[a]) { const L = sortable().filter(t => t.m != null && square(t) === a), tip = { first: 'Pick one. The others will wait.', plan: 'These are easy to lose, because they never shout.', quick: 'Good enough is enough. Could someone else do it?', letgo: 'You’re allowed not to do these.' }[a], end = { plan: t => t.nx ? '' : `<a class="small" href="#later-day~${esc(t.id)}">Pick a day</a>`, letgo: t => b('letgo', t.id, 'Let it go', 'small') }[a];
      if (!L.length) return `<div class="one">${pic(a)}<h2>Nothing here</h2><p class="mut">${a === 'letgo' ? 'Nothing to let go of right now.' : 'One less thing.'}</p></div>`;
      return `<div class="say pad">${tip}</div><ul>${L.map(t => end ? `<li class="thing"><a href="#thing-${esc(t.id)}~${t.nx}"><span>${esc(t.title)}${t.nx ? `<small>${cap(nice(t.nx))}</small>` : ''}</span></a>${end(t)}</li>` : thingRow({ ...t, was: t.nx < T ? t.nx : '', nd: t.nx > T ? t.nx : '' }, t.nx > T ? t.nx : T)).join('')}</ul>`; }
    if (a === 'soon') return `<ul class="pad">${soon.map(t => `<li><a class="thing" href="#thing-${esc(t.id)}~${t.nx}"><span>${esc(t.title)}</span><em>${fmt(t.nx, { day: 'numeric', month: 'short' })}</em></a></li>`).join('')}</ul>`;
    if (CORNERS[a]) { const L = s.filter(t => corner(t) === a); return L.length ? `<ul class="pad">${L.map(t => `<li class="thing"><a href="#thing-${esc(t.id)}~"><span>${esc(t.title)}</span></a>${b('pull', t.id + '|', 'Today', 'small')}</li>`).join('')}</ul>` : `<div class="one">${pic(CORNERS[a][1])}<h2>Nothing here</h2><p class="mut">One less thing.</p></div>`; }
    return `<div class="say pad">It’s all kept safe here, so your head doesn’t have to.</div><div class="tiles list">${tile('later-squares', 'squares', 'Four squares', (n => n ? n + ' to sort' : 'What matters, what can go')(unsorted().length))}${Object.entries(CORNERS).map(([c, [n, p]]) => { const x = s.filter(t => corner(t) === c).length; return c === 'other' && !x ? '' : tile('later-' + c, p, n, x || 'Empty'); }).join('')}${soon.length ? tile('later-soon', 'today', 'Further away', soon.length) : ''}</div>`; },
  notes(a) { const T = T0(), d = day(T), [w, id] = a.split('~'), x = w === 'wish' && id && wishes().find(x => x.id === id), row = (k, x, del) => `<li>${pic('me')}<span>${esc(x.v)}</span>${del ? b('goodDel', k + '|' + x.t, 'Remove', 'small') : ''}</li>`, none = (p, h, t) => `<div class="one short">${pic(p)}<h2>${h}</h2><p class="mut">${t}</p></div>`;
    if (x) return `<div class="one">${pic('wish')}<h2>${esc(x.t)}</h2>${x.at && x.at < T ? `<p class="mut">On your wishlist since ${wasGood(x.at)}.</p>` : ''}${b('came', x.id, 'It came true', 'pri')}${b('toBuy', x.id, 'Put it on my shopping list', 'sec')}${b('unwish', x.id, 'I don’t want it any more')}</div>`;
    if (w === 'buy') { const L = buys(), got = d.buy || []; return `<div class="pad">${field('buy', 'Milk, candles…', 'Add')}</div>${L.length + got.length ? `<ul class="pad">${L.map(x => `<li class="thing"><button type="button" class="ck" id="k-${esc(x.id)}" data-a="bought" data-v="${esc(x.id)}" aria-label="Bought: ${esc(x.t)}"></button><span>${esc(x.t)}</span></li>`).join('')}${got.map(x => `<li class="thing d"><button type="button" class="ck" id="u-${+x.t}" data-a="unbuy" data-v="${+x.t}" aria-label="Not bought after all: ${esc(x.v)}"></button><s>${esc(x.v)}</s></li>`).join('')}</ul>` : none('buy', 'Nothing to buy', 'Write things down as you think of them, then forget them until you’re in the shop.')}`; }
    if (w === 'wish') return `<div class="pad">${field('wish', 'What do you dream of?', 'Add')}</div>${wishes().length ? `<ul class="pad">${wishes().map(x => `<li><a class="thing" href="#notes-wish~${esc(x.id)}"><span>${esc(x.t)}</span></a></li>`).join('')}</ul>` : none('wish', 'A place for wishes', 'A thing, a trip, a tiny luxury. You don’t have to earn it first.')}`;
    if (w === 'pages') return goods().length ? goods().map(k => `<div class="card page"><b>${cap(k === T ? nice(k) : wasGood(k))}</b><ul>${S.days[k].good.map(x => row(k, x, 1)).join('')}</ul></div>`).join('') : none('good', 'Nothing here yet', 'The first good thing can be very small.');
    if (w === 'good') { const m = memory(); return `<div class="one short">${d.good ? '' : pic('good')}<h2>${d.good ? 'Anything else good today?' : 'What was good today?'}</h2>${field('good', 'It can be tiny', 'Keep')}</div>${d.good ? `<div class="card page"><b>Today</b><ul>${d.good.map(x => row(T, x)).join('')}</ul></div>` : ''}${m ? `<div class="card page"><b>Do you remember? ${wasGood(m.k)}</b><ul>${row(m.k, m)}</ul></div>` : ''}<p class="mid">${m?.n > 1 ? b('mem', 1, 'Another memory') : ''}${goods().length ? '<a class="quiet" href="#notes-pages">See them all</a>' : ''}</p>`; }
    return `<div class="tiles list pad">${tile('notes-buy', 'buy', 'To buy', buys().length ? count(buys().length, 'things') : 'Nothing right now')}${tile('notes-wish', 'wish', 'Wishlist', wishes().length ? wished() : 'What do you dream of?')}${tile('notes-good', 'good', 'Good things', d.good ? count(d.good.length, 'good things') + ' today' : 'What was good today?', '', moment() === 'evening' && !d.good && !low(d))}</div>`; },
  jar(a) { const J = joys(), d = day(T0()), no = cfg('joys').no || [], add1 = `<form class="one left1" data-f="joy">${pic('jar')}<label>What makes you happy?<input name="v" class="field" required maxlength="120" autocomplete="off"></label><fieldset><legend>Where does it happen?</legend><div class="wd">${Object.entries(WHERE).map(([v, t], i) => `<label><input type="radio" name="e" value="${v}" ${i === 1 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset><button class="pri">Put it in the jar</button></form>`;
    if (a === 'new') return add1;
    if (a === 'all') return J.length ? `<ul class="pad">${J.map(j => `<li class="thing"><span>${esc(j.t)}<small>${WHERE[j.e] || ''}</small></span>${b('joyDel', j.id, 'Remove', 'small')}</li>`).join('')}</ul><p class="mid pad"><a class="quiet" href="#jar-new">Add my own</a><a class="quiet" href="#jar-ideas">Give me ideas</a></p>` : add1;
    if (a === 'ideas' || !J.length) { const i = STARTERS.findIndex((x, i) => !no.includes(i) && !J.some(j => j.t === x[0])); return i < 0 ? `<div class="one">${pic('jar')}<h2>That’s all my ideas</h2><p class="mut">Yours are better anyway.</p><a class="pri" href="#jar-new">Add my own</a></div>` : `<div class="one">${pic('jar')}<p class="mut">${J.length ? `${J.length} in your jar` : 'Let’s fill it while you feel okay.'} Does this make you happy?</p><h2>${STARTERS[i][0]}</h2><button type="button" class="pri" id="b-keep" data-a="keep" data-v="${i}">Yes, keep it</button>${b('nope', i, 'Not really', 'sec')}<div><a class="quiet" href="#jar-new">Write my own</a>${J.length ? '<a class="quiet" href="#jar">Finished</a>' : ''}</div></div>`; }
    if (sub === 'enjoy' && d.joy) return `<div class="one">${pic('jar')}<h2>Enjoy it</h2><p class="big1">${esc(J.find(j => j.id === d.joy)?.t || '')}</p><p class="mut">Nothing else matters for a little while.</p></div>`;
    const f = jf ?? (d.energy && d.energy <= 2 && J.some(j => j.e === 'bed') ? 'bed' : ''), L = J.filter(j => !f || j.e === f); let j = L.find(x => x.id === jid); if (!j && L.length) { j = L[Math.random() * L.length | 0]; jid = j.id; }
    return `<div class="one">${pic('jar')}<div class="chips">${[['', 'Anywhere'], ...Object.entries(WHERE)].map(([v, t]) => b('jf', v, t, '', `aria-pressed="${f === v}"`)).join('')}</div>${j ? `<h2>${esc(j.t)}</h2><button type="button" class="pri" id="b-enjoy" data-a="enjoy" data-v="${esc(j.id)}">I’ll do this</button>${L.length > 1 ? b('another', f, 'Show me another', 'sec') : ''}` : '<h2>Nothing here yet</h2>'}<div><a class="quiet" href="#jar-new">Add an idea</a><a class="quiet" href="#jar-all">See them all</a></div></div>`; },
  treats() { const p = purse(), w = dream(), had = day(T0()).ate?.some(x => x.id === w), nm = esc(M().name), h = new Date().getHours(), nap = h >= 23 || h < 6;
    const line = eating ? (TREATS[eating.id][4] ? 'Sip, sip…' : 'Munch, munch…') : yum || (had ? `${nm} is happy and full of ${TREATS[w][2].replace(/^(an?|some) /, '')}.` : `${nap ? 'Asleep, and dreaming' : nm + ' is dreaming'} of ${TREATS[w][2]}.`), far = TREATS[w][1] - p, low1 = Math.min(...menu().map(i => TREATS[i][1]));
    return `<div class="say" aria-live="polite">${line}</div>${eating || yum ? '' : !had && far > 0 ? `<p class="mut mid togo">${count(far, 'hazelnuts')} to go, and no rush.</p>` : p < low1 ? `<p class="mut mid togo">${count(low1 - p, 'hazelnuts')} until the next snack.</p>` : ''}<div class="snacks">${menu().map(i => btn('feed', i, `<img src="${ART.url('treat-' + i)}" alt=""><b>${TREATS[i][0]}</b>${nutN(TREATS[i][1])}`, i === w && !had && p >= TREATS[i][1] ? 'dream' : '', eating || p < TREATS[i][1] ? 'disabled' : '')).join('')}</div>`; },
  den(a) { const n = tally(), now = ART.when(new Date().getMonth()), put = (id, off, on) => b('away', id, away().includes(id) ? on : off, 'small'), shop = L => `<div class="shop">${[...L].sort((x, y) => x.cost - y.cost).map(i => { const o = M().owned.includes(i.id); return `<div><img class="${o || purse() >= i.cost ? '' : 'off'}" src="${ART.url(i.id)}" alt=""><b>${i.name}</b>${o ? put(i.id, 'Put away', 'Bring out') : b('buy', i.id, `${ART.nut}${i.cost}`, 'small', purse() < i.cost ? 'disabled' : '')}</div>`; }).join('')}</div>`;
    const gift = id => { const [name, need, what, how] = GIFTS[id], o = M().got?.includes(id), wear = ART.WEAR.includes(id), when = Object.keys(ART.SEASON).find(s => ART.SEASON[s] === id); return `<div><img class="${o ? '' : 'off'}" src="${ART.url(wear ? 'wear-' + id : id)}" alt=""><b>${name}</b>${!o ? `<small>${how}${need > 1 ? `<br>${Math.min(n[what], need)} of ${need}` : ''}</small>` : when && when !== now ? `<small>Comes out in ${when}</small>` : wear ? put(id, 'Take off', 'Put on') : id === 'hedgehog' ? put(id, 'Let it wander', 'Invite it back') : put(id, 'Put away', 'Bring out')}</div>`; };
    const m = M(), p = purse(), nx = [...ART.items].sort((x, y) => x.cost - y.cost).filter(i => !m.owned.includes(i.id)); const x = nx[0];
    return `<div class="one short">${x ? `<h2>${p >= x.cost ? x.name + (/s$/.test(x.name) ? ' are' : ' is') + ' waiting for you' : 'Next up: ' + x.name.toLowerCase()}</h2>${x.woods ? '<p class="mut">For your clearing in the woods</p>' : ''}${p >= x.cost ? `<button type="button" class="pri" id="b-buy1" data-a="buy" data-v="${x.id}">Bring it home ${nutN(x.cost)}</button>` : `<div class="goal">${meter(p / x.cost * 100)}<p class="mut">${x.cost - p} hazelnuts to go</p></div>`}` : '<h2>Everything is home</h2>'}<a class="sec" href="#treats">A treat for ${esc(m.name)}</a></div>
    <details id="all"><summary>Everything for the room</summary>${shop(ART.items.filter(i => !i.woods))}</details>
    <details id="wd"><summary>A clearing in the woods</summary><p class="mut">You pass it on every walk.</p>${shop(ART.items.filter(i => i.woods))}</details>
    <details id="pr"><summary>Presents</summary><p class="mut">Not for sale. They come from things you do, and they stay.</p><div class="shop">${Object.keys(GIFTS).map(gift).join('')}</div></details>
    <details id="tb"><summary>Treasure box</summary>${(() => { const mine = findList(), left = Object.keys(FINDS[now]).slice(found(now)), n = 6 - left.length;
      return `<p class="mut">When you walk longer than 30 minutes, ${esc(m.name)} picks up a treasure every 10 minutes. ${n > 5 ? `All six ${now} treasures are here! New ones come with the next season.` : `${n} of 6 from this ${now} so far.`}</p><div class="shop finds6">${mine.map(([f, c]) => `<div><img src="${ART.url('find-' + f)}" alt=""><b>${label(f)}</b>${c > 1 ? `<small>${c} of them</small>` : ''}</div>`).join('')}${left.map(f => `<div><img class="who" src="${ART.url('find-' + f)}" alt=""><small>Still out there</small></div>`).join('')}</div>`; })()}</details>
    <details id="wk"><summary>What I did this week</summary>${[...Array(7)].map((_, i) => add(T0(), -i)).filter(k => whole(k).length).map(k => `<p><b>${cap(nice(k))}</b><br>${whole(k).map(y => esc(y.title)).join(', ')}</p>`).join('') || '<p class="mut">Finished things land here, for days when it feels like you did nothing.</p>'}</details>
    <details id="lk2"><summary>Colours and movement</summary><p class="mut">The room always follows the time of day, whatever you choose here.</p><div class="chips">${Object.entries(LOOK).map(([v, t]) => b('look', v, t, '', `aria-pressed="${look() === v}"`)).join('')}</div><p class="mut">Little movements in the room</p><div class="chips">${b('still', '', 'On', '', `aria-pressed="${!m.still}"`)}${b('still', 1, 'Off', '', `aria-pressed="${!!m.still}"`)}</div></details>
    ${mates(a)}
    <details id="bk" ${a === 'backup' ? 'open' : ''}><summary>Backup</summary>${sync?.on() ? '<p>Everything is saved on this device, and a locked copy is in your private place on GitHub. Only your own devices can open that one.</p>' : alone() ? '<p>Everything is saved on this device only, and nobody else can see it. There is no online copy, so save a file now and then.</p>' : ''}${mode === 'db' ? `<p>${kept === false ? 'Everything is saved in your Claude account. This browser doesn’t let me keep a second copy here.' : 'Everything is saved in your Claude account, and copied to this device by itself.'}</p>` : ''}<p>A backup file is your own extra copy, for a new phone or if you ever delete the app. It isn’t locked, so keep it somewhere private.</p><p class="mut">${m.bk ? 'Last file: ' + nice(m.bk) : 'No file yet'}</p><div class="row">${dl?.save || !window.claude ? b('backup', 1, 'Save a backup file', 'pri') : ''}${b('bkText', 1, 'Copy it as text')}</div>
      <details id="bk2"><summary>Bring a backup back</summary><p class="mut">This adds what’s missing. What you have now stays as it is.</p><label class="file">Choose the file<input type="file" id="bkf" accept=".json,application/json"></label><form data-f="back"><textarea name="v" class="field" rows="2" aria-label="Or paste the text" placeholder="Or paste the text here"></textarea><button class="sec">Bring it back</button></form></details></details>
    <details id="nm"><summary>My squirrel’s name</summary>${field('name', 'Name', 'Save', `value="${esc(m.name)}"`)}</details>`; },
};
const TITLE = { today: 'Today', thing: 'One thing', me: 'How I am', look: 'Looking back', care: 'Tonight', plan: 'My evenings', supp: 'Supplements', timer: 'Timer', walk: 'Walk', streak: 'Streaks', study: 'Studying', hobby: 'Hobbies', later: 'Later', jar: 'Happy jar', notes: 'Notebook', treats: 'Treats', den: 'The room' };
// outside Claude the backup file is the only safety net, so after a week of entries, and then monthly, home shows one quiet line about it
const alone = () => open && !window.claude, stale = () => alone() && Object.keys(S.days).length > 6 && (!M().bk || gap(M().bk, T0()) > (sync?.on() ? 90 : 30));
const LOOK = { dark: 'Dark', light: 'Light', auto: 'Same as my phone' }, look = () => LOOK[M().look] ? M().look : 'dark';
let view = 'home', arg = '', hov = 13, nutsWas = null;
const parts = () => { const h = decodeURIComponent(location.hash.slice(1)), i = h.indexOf('-'), v = i < 0 ? h : h.slice(0, i); return TITLE[v] ? [v, i < 0 ? '' : h.slice(i + 1)] : ['home', '']; };
const up = () => { if (view === 'treats') return 'den'; if (view === 'notes' && arg) return arg === 'pages' ? 'notes-good' : arg.includes('~') ? 'notes-wish' : 'notes'; if (sub && view !== 'home') return view + (arg ? '-' + arg : ''); if (view === 'later' && (SQ[arg] || arg === 'sort')) return 'later-squares'; if (view === 'later' && arg?.startsWith('day~')) return 'later-plan'; if (view === 'thing' && SQ[last?.slice(6)]) return last; if (view === 'thing') { const t = S.tasks[arg.split('~')[0]]; return t && !t.date ? 'later-' + corner(t) : 'today'; } if (view === 'plan') return arg ? 'plan' : 'care'; if (view === 'look') return 'me'; return arg ? view : ''; };
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
// she has the left side to herself (a tablet held sideways, a computer): then she is there on every screen, and so is the button to write things down
const wide = matchMedia('(min-width:900px) and (min-height:560px) and (orientation:landscape)');
wide.addEventListener('change', () => { cache.scene = null; render(); });
function render() {
  if (view === 'thing' && open && !S.tasks[arg.split('~')[0]]) return go(last || 'today');
  const { gifts } = settle(); if (gifts.length) setTimeout(() => { if ($('toast').hidden) toast(present(gifts)); }, 60);
  const p = purse(), out = !!day(T0()).out, W = wide.matches, wood = view === 'walk' || (W || view === 'home') && out, room = !wood && (W || view === 'home' || view === 'den' || view === 'treats' || view === 'timer' && tmr.k !== 'off'), h = new Date().getHours(), T = T0(), sky = h < 6 || h > 20 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'dusk', root = document.documentElement;
  // the interface colours are the user's choice, kept in the account and remembered here so the page never opens in the wrong ones
  if (open && root.dataset.look !== look()) { root.dataset.look = look(); ls.set(LS + '-look', look()); }
  $('scene').dataset.sky = sky; document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle($('title').parentElement).backgroundColor);
  $('scene').hidden = !room && !wood; $('back').hidden = view === 'home'; $('foot').hidden = !W && !['home', 'today', 'later'].includes(view); $('jarb').hidden = W ? view === 'jar' : view !== 'home'; $('jarb').classList.toggle('on', view === 'home' && lead() === 'jar');
  paint('nuts', ART.nut + (open ? Math.max(0, p) : '')); $('nuts').setAttribute('aria-label', Math.max(0, p) + ' hazelnuts, open the room'); if (nutsWas != null && p > nutsWas) { $('nuts').classList.remove('pop'); void $('nuts').offsetWidth; $('nuts').classList.add('pop'); } if (open) nutsWas = p;
  $('title').textContent = view === 'home' ? fmt(T, { weekday: innerWidth < 480 ? 'short' : 'long', day: 'numeric', month: 'long' }) : view === 'hobby' && hobby(arg) ? hobby(arg).t : view === 'later' && CORNERS[arg] ? CORNERS[arg][0] : arg === 'soon' ? 'Further away' : view === 'notes' && arg ? PAGES[arg.split('~')[0]] || TITLE.notes : view === 'later' && SQ[arg] ? SQ[arg][0] : view === 'later' && arg.startsWith('day~') ? 'Give it a day' : view === 'later' && arg ? 'Four squares' : TITLE[view];
  if (eating && !day(T).ate?.some(x => x.t === eating.t)) eating = null; $('scene').classList.toggle('close', view === 'treats');
  if (room) paint('scene', ART.scene({ tall: W, treat: view === 'treats' && eating?.id, mood: !open || h >= 23 || h < 6 || h >= 21 && anyCare(T) || weighs() && !hearts() ? 'sleep' : h < 10 || worn() || view === 'timer' && tmr.k === 'break' ? 'drowsy' : 'awake', sky, month: new Date().getMonth(), owned: shown(), label: `${esc(M().name)} the squirrel in a cosy pink room` }) + (open && weighs() ? `<div class="hp"><img src="img/i-me.webp" alt=""><div class="bar"><i style="width:${hearts() * 10}%"></i></div>${hearts()}</div>` : ''));
  if (wood) paint('scene', ART.woods({ tall: W, sky, month: new Date().getMonth(), owned: shown(), label: `${esc(M().name)} the squirrel in the woods` }));
  if (!out) seen = null; else if (wood && open) { const d = day(T), L = loot(T, (d.walk?.n || 0) + outFor(d)), more = L.slice(seen ?? loot(T, d.walk?.n).length); seen = L.length; gather(more); }
  let go1 = wood && (out || Date.now() < roam);
  if (wood && !go1 && $('scene').classList.contains('go') && document.querySelector('.near img')) {      // she runs on until she is back at her clearing
    const rest = 1e4 - (document.querySelector('.near').getAnimations()[0]?.currentTime ?? 0) % 1e4; if (rest > 300 && rest < 9700) { go1 = true; roam = Date.now() + rest; setTimeout(render, rest + 20); } }
  $('scene').classList.toggle('go', go1); $('scene').classList.toggle('still', !!M().still); $('scene').href = wood ? '#walk' : '#den';
  $('scene').setAttribute('aria-label', wood ? 'Your walk' : view === 'den' || view === 'treats' || view === 'timer' ? `Cuddle ${M().name}` : 'Open the squirrel’s room' + (open && weighs() ? `, ${hearts()} of 10 hearts left` : ''));
  paint('main', V[view](arg)); tdraw();
}
/* ---------- the timer ----------
   It lives on this device only: { k: off | focus | break | ready | done, len: minutes picked, pomo, tot: minutes of this stretch, end, left (while paused), round, f: what it's for { w: task | study | hob, id, k, t } }
   Only the end time is kept, so it stays right when the app is closed. A web app can't ring while it's closed, so the screen is kept on. */
let tmr = ls.get(LS + '-timer') || { k: 'off', len: 10 }, tfor = null, sound = null, lock = null;
const tset = o => { tmr = o; ls.set(LS + '-timer', o); }, ticking = () => (tmr.k === 'focus' || tmr.k === 'break') && tmr.left == null, tleft = () => tmr.left ?? Math.max(0, (tmr.end || 0) - Date.now()), mmss = ms => { const s = Math.ceil(ms / 1000); return `${s / 60 | 0}:${p2(s % 60)}`; };
// a browser only lets a page make sound after a tap, so the first tap after reopening gets the bell ready again
const ear = () => { try { sound ??= new AudioContext(); sound.resume(); } catch { } };
const trun = (k, min, o = {}) => { const { left, ...x } = tmr; tset({ ...x, k, tot: min, end: Date.now() + min * 6e4, ...o }); ear(); render(); };
function bell(k) { sound?.resume(); navigator.vibrate?.([200, 120, 200]); try { [0, 1.7, 3.4].forEach(t => (k === 'break' ? [523, 659] : [659, 880]).forEach((hz, i) => { const at = sound.currentTime + .05 + t + i * .28, o = sound.createOscillator(), g = sound.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.22, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + 1.5); o.connect(g).connect(sound.destination); o.start(at); o.stop(at + 1.6); })); } catch { } }
// minutes land where they belong: studying, a hobby counted in minutes, and one hazelnut for any stretch of 5 minutes or more
function credit(min, at, f = {}) { min = Math.floor(min); if (min < 1) return; const k = key(new Date(at - 4 * 36e5)), h = f?.w === 'hob' && hobby(f.id);
  act(`${count(min, 'minutes')} done.`, [['days', k]], () => { const d = day(k), foc = [...(d.foc || []), { t: at, n: min, w: f?.t || '', ...(f?.w === 'study' ? { s: 1 } : {}) }], o = { foc }; if (f?.w === 'study') o.study = Math.max(d.study || 0, foc.reduce((n, x) => n + (x.s ? x.n : 0), 0) > 9 ? 3 : 1);
    if (h && h.unit === 'minutes') { const was = d.hob?.[h.id]; o.hob = { ...d.hob, [h.id]: { n: (was?.n || 0) + min, g: was?.g || h.goal, t: at } }; } setDay(k, o); }); }
function tick() {
  for (let i = 0; open && ticking() && tmr.end <= Date.now() && i < 3; i++) { const x = tmr, fresh = Date.now() - x.end < 6e4, round = (x.round || 0) + 1, br = round % 4 ? 5 : 15;
    if (x.k === 'break') tset({ ...x, k: 'ready' }); else { tset(x.pomo ? { ...x, k: 'break', round, tot: br, end: x.end + br * 6e4 } : { ...x, k: 'done', round }); credit(x.tot, x.end, x.f); }
    if (fresh) bell(x.k); render(); }
  tdraw(); const want = ticking() && !document.hidden; if (want && !lock) { lock = 'asked'; navigator.wakeLock?.request('screen').then(l => { lock = l; l.addEventListener('release', () => lock = null); }).catch(() => { }); } else if (!want && lock?.release) { lock.release(); lock = null; } else if (!want) lock = null;
}
function tdraw() { const on = tmr.k === 'focus' || tmr.k === 'break', t = on ? mmss(tleft()) : ''; $('hleft').hidden = !on || view === 'timer'; $('hleft').textContent = t; $('clock').setAttribute('aria-label', on ? `Timer, ${t} left` : 'Timer'); if (on && $('tleft')) { $('tleft').textContent = t; $('tarc').setAttribute('stroke-dashoffset', (100 - tleft() / (tmr.tot * 600)).toFixed(2)); } }
const toff = () => { const f = tmr.f; tset({ k: 'off', len: tmr.len, pomo: tmr.pomo }); return f?.w === 'study' ? 'study' : f?.w === 'hob' ? 'hobby-' + f.id : f?.w === 'task' ? 'today' : ''; };
// hazelnuts roll in with the path, she jumps them into her cheeks, and when the last one is found she sits down
let roam = 0, seen = null;
function gather(L) {
  L = L.slice(-8); const n = L.length;
  const box = $('found'), W = $('scene').clientWidth / 2, H = document.querySelector('.woods')?.clientHeight, roll = W / (H * .36) * 1000, all = roll + 450, el = (tag, x) => { const e = document.createElement(tag); Object.assign(e, x); box.append(e); return e; };
  if (!box || !(n > 0) || !H || matchMedia('(prefers-reduced-motion:reduce)').matches) return; box.replaceChildren();
  for (let i = 0; i < n; i++) { const x = el('img', { src: ART.url(L[i]), alt: '', className: L[i] === 'nut' ? '' : 'big' });
    x.animate([{ transform: `translateX(${W}px)` }, { transform: 'none', opacity: 1, offset: roll / all }, { transform: `translate(${-H * .03}px,${-H * .2}px) scale(.5)`, opacity: 0 }], { duration: all, delay: i * 850, fill: 'both' }).onfinish = () => { if (!x.isConnected) return; x.remove(); if (L[i] !== 'nut') return; const p = el('b', { textContent: '+1' }); p.animate([{ opacity: 1 }, { transform: 'translateY(-30px)', opacity: 0 }], 800).onfinish = () => p.remove(); }; }
  roam = Date.now() + all + (n - 1) * 850 + 250; setTimeout(render, roam - Date.now() + 30); $('scene').classList.add('go');
}
// in her room, or in her clearing, a tap on the picture is a cuddle: a little hop if she's awake, and a heart either way
function cuddle() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const pet = $('pet') || document.querySelector('.woods .sit'), nap = !!document.querySelector('#pet [href*=sleep]'), h = document.createElement('img'); Object.assign(h, { src: ART.url('i-me'), alt: '', className: 'love' }); $('scene').append(h);
  if (!nap) pet?.animate([{ transform: 'none' }, { transform: 'translateY(-7%)', easing: 'ease-in' }, { transform: 'none' }, { transform: 'translateY(-3%)' }, { transform: 'none' }], 620), document.querySelector('.blink')?.animate([{ opacity: 1 }, { opacity: 1 }], 900);
  h.animate([{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, offset: .25 }, { opacity: 0, transform: `translate(${Math.random() * 50 - 25 | 0}px,-64px) scale(1.15)` }], { duration: 1500, easing: 'ease-out' }).onfinish = () => h.remove();
}
// four bites (or sips), a bit of chewing, crumbs, and a happy hop at the end; two hops more if it was what she dreamed of
let eating = null, yum = '';
function munch(first) {
  const e = eating, [name, , how, col, sip] = TREATS[e.id], wish = e.id === dream(), at = (ms, f) => setTimeout(() => { if (eating === e) f(); }, ms), q = s => document.querySelector('#pet ' + s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const end = () => { eating = null; yum = wish ? 'Just what she was dreaming of!' : first ? `Her first ${name.toLowerCase()}. She loves it!` : ['Yum!', 'That was good.', 'Crumbs everywhere, and very happy.'][e.t % 3]; if (sip && !wish && !first) yum = 'Warm all the way down to her paws.'; render(); if (!calm) for (let i = 0; i < (wish ? 3 : 1); i++) setTimeout(() => view === 'treats' && !eating && cuddle(), i * 650); };
  if (calm) return at(2500, end);
  q('#snack')?.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .7 }, { transform: 'none' }], 420);
  for (let i = 0; i < 4; i++) { const t = 750 + i * 950;
    at(t, () => { q('.chew')?.setAttribute('opacity', 0); q('#hold')?.animate([{ transform: 'none' }, { transform: 'translateY(-15px)', offset: .45 }, { transform: 'translateY(-15px)', offset: .6 }, { transform: 'none' }], 520); if (sip) q('#snack')?.animate([{ transform: 'none' }, { transform: 'rotate(-14deg)', offset: .5 }, { transform: 'none' }], 520); });
    at(t + 280, () => { if (i === 3) q('#snack')?.setAttribute('display', 'none'); else if (!sip) document.querySelectorAll('#pet .bit')[i]?.removeAttribute('display'); if (!sip) crumbs(col); q('.chew')?.setAttribute('opacity', 1); });
    at(t + 430, () => q('.chew')?.animate([{ transform: 'none' }, { transform: 'translateY(2.500px)' }, { transform: 'none' }, { transform: 'translateY(2.500px)' }, { transform: 'none' }], 480)); }
  at(4700, end);
}
function crumbs(col) { const g = $('eater'); if (!g) return; for (let i = 0; i < 5; i++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'), x = Math.random() * 44 - 22; for (const [k, v] of Object.entries({ cx: x, cy: -84, r: 1.6 + Math.random() * 1.6, fill: col })) c.setAttribute(k, v); g.append(c); c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * .5}px,${50 + Math.random() * 28}px)`, opacity: 0 }], { duration: 620 + i * 60, easing: 'ease-in' }).onfinish = () => c.remove(); } }
function route() { door(); const was = view + arg; const [v, a] = parts(); if (view !== 'thing') last = view === 'home' ? '' : view + (arg ? '-' + arg : ''); view = v; arg = a; sub = ''; forced = null; jf = null; if (v !== 'jar') jid = null; if (v !== 'timer') tfor = null; yum = ''; eating = null; if (was !== v + a) { cache.main = null; scrollTo(0, 0); } render(); if (was !== v + a) $('title').focus({ preventScroll: true }); if (v === 'den' && a) $(a === 'devices' ? 'md' : 'bk')?.scrollIntoView(); }
const report = () => { const T = today(); return ['My last 14 days, self-logged', nights(14) && 'Average: ' + nights(14), ...[...Array(14)].map((_, i) => add(T, i - 13)).map(k => { const d = day(k), a = [!d.slp && d.bed && d.wake && `asleep ${d.bed} to ${d.wake}`, words(k), whole(k).length && 'done: ' + whole(k).map(x => x.title).join(', '), d.good && 'good things: ' + d.good.map(x => x.v).join(', '), d.note && 'note: ' + d.note].filter(Boolean); return a.length ? `${fmt(k, { weekday: 'short', day: 'numeric', month: 'short' })}: ${a.join('; ')}` : ''; }).filter(Boolean)].join('\n'); };

/* ---------- changing things, always with undo ---------- */
let undoFn, undoAt = null, tt;
function toast(t, undo) { clearTimeout(tt); undoFn = undo; undoAt = undo && sync?.on() ? { came, s: copyOf(S) } : null; $('toast').innerHTML = `<span>${esc(t)}</span>${undo ? '<button type="button" data-a="undo">Undo</button>' : '<span style="width:8px"></span>'}`; $('toast').hidden = false; tt = setTimeout(() => $('toast').hidden = true, 8000); }
const copyOf = x => x ? JSON.parse(JSON.stringify(x)) : null;
function act(text, touched, fn) {
  const was = touched.map(([k, i]) => [k, i, copyOf(S[k][i])]), n0 = earned(), h0 = hearts(); fn(); const { seven, gifts } = settle(), n = earned() - n0, h = hearts() - h0;
  toast([seven ? seven + ' in a row!' : text, present(gifts), [n > 0 && `+${n}\u00a0${n === 1 ? 'hazelnut' : 'hazelnuts'}`, h && n >= 0 && weighs() && (h > 0 ? '+' : '−') + nHearts(Math.abs(h))].filter(Boolean).join(', ')].filter(Boolean).join(' '), () => { was.forEach(([k, i, v]) => put(k, i, v)); render(); }); render();
}
// "Physio 16:30", "16h30 physio", "Physio at 4pm" all become a title and a time
function read(s) {
  const m = s.match(/(?:^|\s)(?:(?:at|à)\s+)?(?:([01]?\d|2[0-3])[:h]([0-5]\d)|([01]?\d|2[0-3])h|(1[0-2]|[1-9])\s?(am|pm))(?=$|[\s,.])/i); if (!m) return { title: s.trim() };
  const title = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').replace(/^[\s,.]+|[\s,]+$/g, ''); if (!title) return { title: s.trim() };
  const h = m[4] ? (+m[4] % 12) + (/pm/i.test(m[5]) ? 12 : 0) : +(m[1] ?? m[3]); return { title, time: p2(h) + ':' + (m[2] || '00') };
}
function newTask(o) { const id = uid(); put('tasks', id, { date: '', time: '', prep: 0, rep: '', steps: [], at: Date.now(), ...o, title: o.title.slice(0, 200) }); return id; }
function finish(id, k) { const t = S.tasks[id]; if (!t) return; const T = today(), on = t.rep && k ? k : T;
  act(['Done!', 'Look at you.', 'That counts.', 'Off your mind.'][Math.random() * 4 | 0], [['tasks', id], ['days', on]], () => {
    setDay(on, { done: [...(day(on).done || []), { id, t: Date.now(), title: t.title, time: t.time || '', ...(t.e ? { e: t.e } : {}), ...(t.rep ? {} : { task: t }) }] }); if (!t.rep) put('tasks', id, null); }); }


/* ---------- the one form ---------- */
let eid = null, eday = '';
const chips = () => { const T = today(), sat = add(monday(T), 5), v = $('tdate').value, c = [['Today', T], ['Tomorrow', add(T, 1)], ...(gap(T, sat) > 1 ? [['Saturday', sat]] : []), ['Next Monday', add(monday(T), 7)], ['Later', '']]; paint('when', c.map((x, i) => btn('when', x[1], x[0], '', `aria-pressed="${v === x[1]}"`)).join('')); $('lprep').hidden = !$('ttime').value; $('lk').hidden = !!$('tdate').value; };
function form(id, k, o) { const t = S.tasks[id] || { title: '', date: k, time: '', prep: 0, rep: '', steps: [] }; eid = S.tasks[id] ? id : null; eday = k; const v = o || { ti: t.title, tdate: t.date || '', ttime: t.time || '', tprep: t.prep || 0, trep: t.rep || '', tsteps: (t.steps || []).map(s => s.t).join('\n'), tk: t.k || '', tef: t.e || '', tm: t.m ?? '' };
  for (const i in v) $(i).value = v[i]; $('tdh').textContent = eid ? 'Edit this thing' : 'Add something'; $('tdel').hidden = !eid; $('tskip').hidden = !(eid && t.rep && k); chips(); if (!$('tdlg').open) $('tdlg').showModal(); $(eid ? 'tdh' : 'ti').focus(); }
const FI = ['ti', 'tdate', 'ttime', 'tprep', 'trep', 'tsteps', 'tk', 'tef', 'tm'];
$('tform').onsubmit = e => { e.preventDefault(); const title = $('ti').value.trim(); if (!title) return; const old = S.tasks[eid]?.steps || [], time = $('ttime').value, rep = $('trep').value;
  const o = { title, time, rep, date: $('tdate').value || (time || rep ? today() : ''), prep: time ? +$('tprep').value : 0, ...($('tk').value ? { k: $('tk').value } : {}), ...($('tef').value ? { e: +$('tef').value } : {}), ...($('tm').value ? { m: +$('tm').value } : {}), steps: $('tsteps').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 30).map(x => ({ t: x, d: old.find(s => s.t === x)?.d || '' })) };
  if (eid) { const { k, e, m, ...keep } = S.tasks[eid]; put('tasks', eid, { ...keep, ...o }); } else newTask(o); $('tdlg').close(); render(); };
$('tform').addEventListener('input', chips); $('tform').addEventListener('change', chips);

/* ---------- actions ---------- */
const two = v => v.split('|'), move = (id, date, msg) => act(msg, [['tasks', id]], () => put('tasks', id, { ...S.tasks[id], date }));
const setSub = v => { sub = v; cache.main = null; render(); scrollTo(0, 0); };
// into the notebook: "milk, eggs" becomes two things to buy (but "1,5 l" stays whole)
function note(w, L) { L = (w === 'buy' ? L.flatMap(x => x.split(/,(?!\d)/)) : L).map(x => x.trim().slice(0, 300)).filter(Boolean); if (!L.length) return false; const k = T0(), t = Date.now(); cache.main = null;
  if (w === 'good') act(L.length > 1 ? 'Written down, all of it.' : 'Written down.', [['days', k]], () => setDay(k, { good: [...(day(k).good || []), ...L.map((v, i) => ({ t: t + i, v }))] }));
  else act(w === 'buy' ? 'On your shopping list.' : 'On your wishlist.', [['meta', w]], () => setCfg(w, { list: [...(cfg(w).list || []), ...L.map(t => ({ id: uid(), t, ...(w === 'wish' ? { at: k } : {}) }))] })); return true; }
const out1 = (w, id) => setCfg(w, { list: (cfg(w).list || []).filter(x => x.id !== id) }), jot = w => o => { note(w, [o.v]); if (w !== 'good') document.querySelector('main form.add input')?.focus(); };
const drop = (kind, id, msg) => { const was = cfg(kind).list || (kind === 'hobbies' ? HOB : []); setCfg(kind, { list: was.filter(x => x.id !== id) }); render(); toast(msg, () => { setCfg(kind, { list: was }); render(); }); };
const A = {
  retry: () => [...dirty].forEach(flush), mendYes: () => { const c = ls.get(CP); bar(); minding = true; unpack(JSON.stringify(c)); }, mendNo: () => { bar(); minding = true; keep(); }, undo: () => {
    const u = undoAt; undoAt = null; $('toast').hidden = true; if (!u || u.came === came) return void undoFn?.();
    const now = copyOf(S); Object.assign(S, copyOf(u.s)); undoFn?.(); Object.assign(S, sync.combine(u.s, now, copyOf(S))); ls.set(LS, S); sync.soon(); render();      // something came in from another device since: that stays
  },
  matchNow: () => { sync.run(); render(); }, matchYes: () => joinIn(guest), matchNo: () => { guest = null; mt = {}; render(); },
  matchCopy: async () => { try { await navigator.clipboard.writeText(sync.code()); toast('Copied. Paste it in Nutshell on your other device.'); } catch { toast('Copying was blocked here, sorry.'); } },
  matchStop: () => { const c = sync.code(); sync.stop(); mt = {}; render(); toast('Stopped here. Everything stays on this device.', () => joinIn(c)); }, close: () => $('tdlg').close(),
  day: v => { dayk = v; render(); }, done: v => { const [id, k] = two(v); if (view === 'thing') { const to = up(); finish(id, k); go(to); } else finish(id, k); }, edit: v => form(...two(v)),
  when: v => { $('tdate').value = v; if (!v) $('ttime').value = ''; chips(); }, notime: () => { $('ttime').value = ''; chips(); },
  undone: v => { const [k, t] = two(v), x = day(k).done.find(y => String(y.t) === t); act('Back on the list.', [['days', k], ['tasks', x.id]], () => { setDay(k, { done: day(k).done.filter(y => y !== x) }); if (x.task && !S.tasks[x.id]) put('tasks', x.id, x.task); }); },
  stepI: v => { const [id, k, i] = two(v), t = S.tasks[id], s = t.steps[i], T = T0(), on = stepOn(t, s, k); const flip = d => put('tasks', id, { ...t, steps: t.steps.map(x => x === s ? { ...x, d } : x) });
    if (on) return act('Not yet, then.', [['tasks', id], ['days', T]], () => { flip(''); const L = [...(day(T).done || [])], j = L.findLastIndex(x => x.s && x.id === id && x.title === s.t); if (j >= 0) { L.splice(j, 1); setDay(T, { done: L }); } });
    act('One step down.', [['tasks', id], ['days', T]], () => { flip(t.rep ? k : T); setDay(T, { done: [...(day(T).done || []), { id, t: Date.now(), title: s.t, s: 1 }] }); }); },
  matter: v => { const [id, n] = two(v), { m, ...t } = S.tasks[id]; put('tasks', id, m === +n ? t : { ...t, m: +n }); render(); },
  sort: v => { const [id, n] = two(v), t = { ...unsorted().find(x => x.id === id), m: +n }; act({ first: 'Do this first.', plan: 'Matters, no rush.', quick: 'Keep it quick.', letgo: 'You could let this one go.' }[square(t)], [['tasks', id]], () => put('tasks', id, { ...S.tasks[id], m: +n })); }, sortNo: id => { skipped.add(id); render(); },
  giveDay: v => { const [id, k] = two(v); move(id, k, `It has a day now: ${fmt(k, { weekday: 'long' })}.`); go('later-plan'); }, letgo: id => act('Let go. One less thing to carry.', [['tasks', id]], () => put('tasks', id, null)),
  heft: v => { const [id, n] = two(v), { e, ...t } = S.tasks[id]; put('tasks', id, e === +n ? t : { ...t, e: +n }); render(); },
  tomorrow: v => { const to = up(); move(two(v)[0], add(T0(), 1), 'Moved to tomorrow. No harm done.'); go(to); }, pull: v => { const to = up(); move(two(v)[0], T0(), 'It’s on today.'); if (view === 'thing') go(to); },
  skipNow: v => { const [id, k] = two(v); act('Skipped this once.', [['days', k]], () => setDay(k, { skip: [...(day(k).skip || []), id] })); if (view === 'thing') go('today'); }, skip: () => { $('tdlg').close(); A.skipNow(eid + '|' + (eday || T0())); },
  tdel: () => { $('tdlg').close(); act('Gone.', [['tasks', eid]], () => put('tasks', eid, null)); },
  // how I am
  ans: v => { const [f, n] = v.split(':'), k = T0(), first = !checked(day(k)); setDay(k, { [f]: +n }); forced = null; cache.main = null; render(); if (first) toast('Checked in. +3 hazelnuts'); },
  next: q => { const k = T0(), d = day(k); if (!answered(q, d)) setDay(k, { q: [...(d.q || []), q] }); forced = null; cache.main = null; render(); }, force: q => { forced = q; render(); }, again: () => { const k = T0(), d = day(k), Q = quiz(); const { q, ...o } = d; for (const f of Q) if (f === 'sleep') ['slp', 'score', 'bed', 'wake'].forEach(x => delete o[x]); else delete o[f]; const was = copyOf(d); put('days', k, o); render(); toast('Starting these over.', () => { put('days', k, was); render(); }); },
  flag: f => { const k = T0(), d = day(k), first = !checked(d); setDay(k, f === 'pe' ? { pe: !d.pe, period: null } : { [f]: d[f] ? null : true }); render(); if (first && checked(day(k))) toast('Checked in. +3 hazelnuts'); },
  sym: x => { const k = T0(), d = day(k), s = d.sym || [], first = !checked(d); setDay(k, { sym: s.includes(x) ? s.filter(y => y !== x) : [...s, x] }); render(); if (first && checked(day(k))) toast('Checked in. +3 hazelnuts'); },
  hov: v => { hov = +v; render(); },
  bought: id => { const x = buys().find(x => x.id === id), k = T0(); if (x) act('Bought.', [['meta', 'buy'], ['days', k]], () => { out1('buy', id); setDay(k, { buy: [...(day(k).buy || []), { t: Date.now(), id, v: x.t }] }); }); },
  unbuy: t => { const k = T0(), L = day(k).buy || [], x = L.find(x => String(x.t) === t), rest = L.filter(y => y !== x); if (x) act('Back on the list.', [['meta', 'buy'], ['days', k]], () => { setDay(k, { buy: rest.length ? rest : null }); setCfg('buy', { list: [...buys(), { id: x.id, t: x.v }] }); }); },
  came: id => { const x = wishes().find(x => x.id === id), k = T0(); if (!x) return; act('How lovely! It’s in your good things, too.', [['meta', 'wish'], ['days', k]], () => { out1('wish', id); setDay(k, { good: [...(day(k).good || []), { t: Date.now(), v: 'Came true: ' + x.t }] }); }); go('notes-wish'); },
  toBuy: id => { const x = wishes().find(x => x.id === id); if (!x) return; act('On your shopping list.', [['meta', 'wish'], ['meta', 'buy']], () => { out1('wish', id); setCfg('buy', { list: [...buys(), { id, t: x.t }] }); }); go('notes-wish'); }, unwish: id => { drop('wish', id, 'Off your wishlist.'); go('notes-wish'); },
  goodDel: v => { const [k, t] = two(v), rest = (day(k).good || []).filter(x => String(x.t) !== t); act('Taken out.', [['days', k]], () => setDay(k, { good: rest.length ? rest : null })); }, mem: () => { mem++; render(); },
  copy: async () => { try { await navigator.clipboard.writeText(report()); toast('Copied. Paste it anywhere.'); } catch { toast('Copying was blocked here, sorry.'); } },
  // the timer
  timeFor: v => { const [w, id, k] = v.split('|'), t = w === 'task' ? S.tasks[id]?.title : w === 'study' ? topic()?.t : hobby(id)?.t; tfor = { w, id, k, t }; go('timer'); },
  tlen: n => { tset({ ...tmr, len: +n }); if (sub) setSub(''); else render(); }, tpomo: v => { tset({ ...tmr, pomo: !!v }); render(); }, tgo: () => { const f = tfor; tfor = null; trun('focus', tmr.len || 10, { round: 0, f }); scrollTo(0, 0); },
  tpause: () => { if (tmr.left != null) trun(tmr.k, tmr.tot, { end: Date.now() + tmr.left }); else { tset({ ...tmr, left: tleft() }); render(); } },
  tmore: n => { if (tmr.k === 'done') return trun('focus', +n); const t = +n * 6e4; tset({ ...tmr, tot: tmr.tot + +n, ...(tmr.left != null ? { left: tmr.left + t } : { end: tmr.end + t }) }); render(); },
  tround: () => trun('focus', tmr.len), tdone: () => { const { id, k } = tmr.f; toff(); finish(id, k); go('today'); },
  tstop: () => { const x = tmr, min = x.k === 'focus' ? x.tot - tleft() / 6e4 : 0, to = toff(); if (min >= 1) credit(min, Date.now(), x.f); go(to); },
  // walks and streaks
  walk: () => { setDay(T0(), { out: Date.now() }); render(); }, walkNo: () => { const k = T0(); act('Another time, then.', [['days', k]], () => setDay(k, { out: null })); },
  back: () => { const k = T0(), m = outFor(day(k)); if (m > 180) { setDay(k, { out: null }); return setSub('late'); } A.walked(Math.max(1, m)); },
  walked: v => { const k = T0(), w = day(k).walk?.n || 0, n = Math.min(600, w + +v), more = loot(k, n).slice(loot(k, w).length), F = finds(k, n).slice(extra(w)); if (sub) setSub(''); act('Welcome back.' + (F.length ? ` ${M().name} found ${F.length > 1 ? F.length + ' treasures' : findName(F[0])}!` : more.length ? '' : ' That counts too.'), [['days', k]], () => setDay(k, { walk: { n }, out: null })); gather(more); },
  tick: id => { const k = T0(), s = day(k).st || [], on = s.includes(id), x = streaks().find(y => y.id === id), n = runs(x)[0] + 1; act(on ? 'Not today, then.' : n > 1 ? `That’s ${n} in a row.` : 'A good start.', [['days', k]], () => setDay(k, { st: on ? s.filter(y => y !== id) : [...s, id] })); }, streakDel: id => { drop('streaks', id, 'Removed. Your hazelnuts stay.'); go('streak'); },
  // evenings and supplements
  care: id => { const c = cares().find(x => x.id === id), k = T0(); act('Done. That’s it for tonight.', [['days', k]], () => setDay(k, { done: [...(day(k).done || []), { id: 'care-' + id, t: Date.now(), title: c.t, time: '' }] })); },
  tired: id => { const c = cares().find(x => x.id === id), k = T0(), n = nextOn(c, add(k, 1)); act(rare(c) ? 'It will wait for tomorrow. Rest.' : `Skipped. Next one ${n ? nice(n) : 'another day'}.`, [['days', k]], () => setDay(k, { off: [...(day(k).off || []), id] })); }, careDel: id => { drop('care', id, 'Removed.'); go('plan'); },
  take: id => { const k = T0(), s = day(k).supp || []; act(s.includes(id) ? 'Not taken yet, then.' : 'Taken.', [['days', k]], () => setDay(k, { supp: s.includes(id) ? s.filter(x => x !== id) : [...s, id] })); }, takeAll: () => { const k = T0(), ids = dueSupp().map(s => s.id); act('Supplements taken.', [['days', k]], () => setDay(k, { supp: [...(day(k).supp || []), ...ids] })); }, suppDel: id => { drop('supp', id, 'Removed from the list.'); go('supp'); },
  sub: v => setSub(sub === v ? '' : v),
  // studying and hobbies
  studied: v => { const k = T0(); act(v > 1 ? 'Ten whole minutes.' : 'A bit is not nothing.', [['days', k]], () => setDay(k, { study: Math.max(day(k).study || 0, +v) })); setSub('did'); }, topic: id => { setCfg('study', { cur: id }); setSub(''); }, topicDel: id => drop('study', id, 'Finished with that one.'),
  plus: v => { const [id, n] = two(v), k = T0(), h = hobby(id), o = day(k).hob?.[id], was = o?.n || 0; thingsLog.push([id, k, +n]); act(was < (o?.g || h.goal) && was + +n >= (o?.g || h.goal) ? 'Goal reached!' : 'Noted.', [['days', k]], () => setDay(k, { hob: { ...day(k).hob, [id]: { n: was + +n, g: o?.g || h.goal, t: Date.now() } } })); },
  minus: id => { const k = T0(), i = thingsLog.findLastIndex(l => l[0] === id && l[1] === k), n = i < 0 ? 1e9 : thingsLog.splice(i, 1)[0][2], o = day(k).hob[id], m = Math.max(0, o.n - n), hob = { ...day(k).hob, [id]: { ...o, n: m } }; if (!m) delete hob[id]; setDay(k, { hob }); $('toast').hidden = true; render(); }, hobbyDel: id => { drop('hobbies', id, 'Removed. What you did still counts.'); go('hobby'); },
  // the happy jar
  keep: i => { setCfg('joys', { list: [...joys(), { id: uid(), t: STARTERS[i][0], e: STARTERS[i][1] }] }); if (arg !== 'ideas') go('jar-ideas'); else render(); }, nope: i => { setCfg('joys', { no: [...(cfg('joys').no || []), +i] }); render(); }, jf: v => { jf = v; jid = null; render(); },
  another: f => { const L = joys().filter(j => (!f || j.e === f) && j.id !== jid); jid = L[Math.random() * L.length | 0].id; render(); }, enjoy: id => { const k = T0(); act('Enjoy it.', [['days', k]], () => setDay(k, { joy: id, up: [...(day(k).up || []), { id, t: Date.now() }] })); setSub('enjoy'); }, joyDel: id => drop('joys', id, 'Taken out of the jar.'),
  backup: async () => { const f = { filename: `nutshell-${T0()}.json`, data: pack() };
    try { if (dl?.save) await dl.save(f); else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.data], { type: 'application/json' })); a.download = f.filename; a.click(); } setM({ bk: T0() }); render(); toast('Backup saved.'); }
    catch (e) { toast(e?.code === 'declined' ? 'No file saved.' : e?.code === 'rate_limited' ? 'One moment, then try again.' : 'Files can’t be saved from here. Open Nutshell in your browser, or copy it as text.'); } },
  bkText: async () => { try { await navigator.clipboard.writeText(pack()); setM({ bk: T0() }); render(); toast('Copied. Paste it into a private note.'); } catch { toast('Copying was blocked here, sorry.'); } },
  look: v => { setM({ look: v }); render(); }, still: v => { setM({ still: !!v }); render(); }, away: id => { setM({ away: away().includes(id) ? wearing(id) : [...away(), id] }); render(); },
  feed: id => { const [name, c] = TREATS[id], first = !tasted().has(id), t = Date.now(), k = T0(); if (eating || purse() < c) return; eating = { id, t }; yum = ''; act(`${name}, ${c === 1 ? '1 hazelnut' : c + ' hazelnuts'}.`, [['days', k]], () => setDay(k, { ate: [...(day(k).ate || []), { t, id, c }] })); scrollTo({ top: 0, behavior: 'smooth' }); munch(first); },
  buy: id => { const i = ART.items.find(x => x.id === id), was = M().owned; if (purse() < i.cost || was.includes(id)) return; setM({ owned: [...was, id] }); if (i.woods) go('walk'); else render(); scrollTo(0, 0); toast(`${i.name}: it’s home.`, () => { setM({ owned: was }); render(); }); },
};
// a backup is everything saved, as plain text; bringing one back only ever adds
const pack = () => JSON.stringify({ app: 'nutshell', v: 1, saved: T0(), ...S }, null, 1);
function unpack(text) {
  let o; try { o = JSON.parse(text); } catch { } if (o?.app !== 'nutshell') return toast('That doesn’t look like a Nutshell backup.');
  const gone = new Set(Object.values(S.days).flatMap(d => (d.done || []).filter(x => !x.s).map(x => x.id)));   // finished since then, so it stays finished
  const was = copyOf(S), keys = [];
  for (const kind of KINDS) for (const [id, l] of Object.entries(o[kind] || {})) { if (!/^[\w-]{1,80}$/.test(id) || id === '__proto__' || !l || typeof l !== 'object') continue; const r = S[kind][id]; let n = l; if (kind === 'tasks' && !l.rep && gone.has(id)) continue;
    if (r) { if (kind === 'tasks') continue; n = { ...l, ...r }; if (kind === 'days') for (const f of ['done', 'up', 'foc', 'ate', 'good', 'buy']) if (l[f] || r[f]) n[f] = join(l[f], r[f], 't'); if (kind === 'meta' && (l.list || r.list)) n.list = join(l.list, r.list, 'id'); if (id === 'den') for (const f of ['owned', 'got']) n[f] = [...new Set([...(r[f] || []), ...(l[f] || [])])]; }
    if (r && JSON.stringify(Object.entries(n).sort()) === JSON.stringify(Object.entries(r).sort())) continue; S[kind][id] = n; keys.push(kind + '/' + id); }
  const save = async () => { keys.forEach(k => dirty.add(k)); keep(); for (const k of keys) await flush(k); };       // one after the other, so a big backup isn't refused
  save(); render(); if (!keys.length) return toast('Nothing was missing. It’s all here already.');
  toast('It’s all back.', () => { for (const k of keys) { const [kind, id] = k.split('/'); was[kind][id] ? S[kind][id] = was[kind][id] : delete S[kind][id]; } save(); render(); });
}
// small forms that live inside a screen
const F = {
  topic: o => { const id = uid(); setCfg('study', { list: [...topics(), { id, t: o.v, at: '' }], cur: id }); go('study'); }, next: o => { const x = topic(); setCfg('study', { list: topics().map(t => t.id === x.id ? { ...t, at: o.v } : t) }); go(''); toast('I’ll remember where you stopped.'); },
  name: o => { setM({ name: o.v }); render(); toast(`Hello, ${o.v}.`); }, buy: jot('buy'), wish: jot('wish'), good: jot('good'), joy: o => { setCfg('joys', { list: [...joys(), { id: uid(), t: o.v, e: o.e }] }); go('jar-all'); toast('It’s in the jar.'); },
  supp: (o, f) => { const L = supps(), was = L.find(x => x.id === o.id), q = readFreq(f, was); if (!q) return; const n = { id: was?.id || uid(), t: o.v, w: o.w, ...q }; setCfg('supp', { list: was ? L.map(x => x === was ? n : x) : [...L, n] }); go('supp'); cache.main = null; render(); },
  tlen: o => A.tlen(Math.max(1, Math.min(180, Math.round(+o.v) || 10))),
  streak: o => { const L = streaks(), was = L.find(x => x.id === o.id), t = o.v || SRC()[o.src]?.[0]; if (!t) return toast('Give it a name first.'); const s = { id: was?.id || uid(), t, src: o.src, n: +o.n || 5 }; setCfg('streaks', { list: was ? L.map(x => x === was ? s : x) : [...L, s] }); if (was) setSub(''); else go('streak'); },
  hobby: o => { const g = Math.max(1, Math.min(999, +o.goal || 1)); if (o.id) { const h = hobby(o.id), k = T0(), x = day(k).hob?.[o.id]; if (x) { if (h.unit !== o.unit) { const hob = { ...day(k).hob }; delete hob[o.id]; setDay(k, { hob }); } else setDay(k, { hob: { ...day(k).hob, [o.id]: { ...x, g } } }); } setHobby(o.id, { t: o.v, goal: g, unit: o.unit }); setSub(''); } else { const id = uid(); setCfg('hobbies', { list: [...hobbies(), { id, t: o.v, pic: o.pic, unit: o.unit, goal: g }] }); go('hobby-' + id); } },
  back: (o, f, el) => { el.reset(); unpack(o.v); }, match: o => joinIn(o.v),
  sleep: o => { const k = T0(), first = !checked(day(k)), to = (v, max) => Math.max(0, Math.min(max, Math.round(+v || 0))), slp = to(o.h, 23) * 60 + to(o.m, 59) || null, score = to(o.s, 100) || null; setDay(k, { slp, score, bed: null, wake: null }); if (first && checked(day(k))) toast('Checked in. +3 hazelnuts'); A.next('sleep'); },
  plan: (o, f) => { const was = cares().find(c => c.id === o.id), q = readFreq(f, was); if (!q) return; const c = { id: o.id || uid(), t: o.v, note: (o.note || '').trim(), ...q }; setCfg('care', { list: was ? cares().map(x => x === was ? c : x) : [...cares(), c] }); go('plan'); },
};
document.addEventListener('submit', e => { const n = e.target.dataset.f, f = F[n]; if (!f) return; e.preventDefault(); const d = new FormData(e.target), o = Object.fromEntries(d); o.v = (o.v || '').trim(); if (o.v || n === 'sleep' || n === 'streak') f(o, d, e.target); });
document.addEventListener('click', e => { const x = e.target.closest('[data-a]'); if (x && !x.disabled) A[x.dataset.a]?.(x.dataset.v); });
document.addEventListener('change', e => { if (e.target.id === 'bkf') { const f = e.target.files[0]; e.target.value = ''; f?.text().then(unpack); return; } if ('freq' in e.target.dataset) { const v = e.target.value, f = e.target.form; f.querySelector('[data-on=days]').hidden = v !== 'days'; f.querySelector('[data-on=date]').hidden = v === 'days' || v === '1'; return; } });
$('back').addEventListener('click', () => { if (forced && view === 'me') { forced = null; return render(); } go(up()); });
$('scene').addEventListener('click', e => { if (view === 'treats' && eating) return e.preventDefault(); if (view === 'den' || view === 'treats' || view === 'timer' || view === 'walk' && !$('scene').classList.contains('go')) { e.preventDefault(); cuddle(); } });
$('add').addEventListener('click', () => { $('dlg').showModal(); $('what').focus(); });
$('what').addEventListener('input', e => ls.set(LS + '-draft', e.target.value || null));
$('cancel').addEventListener('click', () => $('dlg').close());
$('dform').addEventListener('submit', e => { e.preventDefault(); const w = e.submitter?.value || 'today', v = $('what').value, L = v.split('\n').map(x => x.replace(/^\s*[-*•]\s*/, '').trim()).filter(Boolean); if (!L.length) return $('what').focus(); const clear = () => { $('what').value = ''; ls.set(LS + '-draft', null); $('dlg').close(); };
  if (PAGES[w]) { clear(); if (note(w, L)) { const u = undoFn; undoFn = () => { u(); $('what').value = v; ls.set(LS + '-draft', v); }; } return; }
  if (w === 'other') { const o = read(L[0]); clear(); if (L.length > 1) L.slice(1).forEach(title => newTask({ title })); form(null, '', { ti: o.title, tdate: '', ttime: o.time || '', tprep: 0, trep: '', tsteps: '', tk: '', tef: '' }); return; }
  const ids = L.map((x, i) => { const o = w === 'later' ? { title: x } : read(x); return newTask({ ...o, at: Date.now() + i, date: w === 'later' ? '' : w === 'tomorrow' ? add(T0(), 1) : view === 'today' && dayk > T0() ? dayk : T0() }); });
  clear(); render(); toast(ids.length > 1 ? `${ids.length} things out of your head.` : 'Got it. You can forget it now.', () => { ids.forEach(i => put('tasks', i, null)); $('what').value = v; ls.set(LS + '-draft', v); render(); }); });

/* ---------- start ---------- */
addEventListener('hashchange', route);
setInterval(() => { if (!document.hidden) render(); }, 20000); setInterval(tick, 1000); document.addEventListener('pointerdown', () => { if (ticking()) ear(); }); document.addEventListener('visibilitychange', tick);
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ what: $('what').value, hash: location.hash, dayk, dlg: $('tdlg').open ? { eid, eday, v: Object.fromEntries(FI.map(i => [i, $(i).value])) } : null }));
function boot(d) {
  $('what').value = d?.what || ls.get(LS + '-draft') || ''; dayk = d?.dayk || null; if (d?.hash && !location.hash) location.hash = d.hash; door(); [view, arg] = parts(); render();
  const wait = setInterval(() => { if (!open) return; clearInterval(wait); if (d?.dlg) form(d.dlg.eid, d.dlg.eday, d.dlg.v); }, 100);
  connect();
}
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
