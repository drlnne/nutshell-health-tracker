// Three made-up devices and a made-up GitHub: everyone changes things at once, connections break, apps get closed halfway.
// In the end all must be the same, nothing written down may be missing, and nothing taken away may come back. Run: node tests/sync.js [rounds] [seed]
const vm = require('vm'), fs = require('fs'), crypto = require('crypto'), code = fs.readFileSync(__dirname + '/../sync.js', 'utf8'), ROUNDS = +process.argv[2] || 60; let seed = +process.argv[3] || 7;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, int = n => Math.floor(rnd() * n), pick = a => a[int(a.length)], copy = x => JSON.parse(JSON.stringify(x)), fail = [];
const TOKEN = 'github_pat_' + 'a1B2'.repeat(20);
function github() {                                                          // only what the app uses, with the same answers
  const F = new Map(), blobs = new Map(); let down = 0, seen = [], old = [];
  return { F, blobs, seen, set down(x) { down = x; }, fetch: async (url, o = {}) => { await new Promise(r => setTimeout(r, rnd() * 3)); if (rnd() < down) throw new TypeError('Failed to fetch');
    const R = (s, b) => new Response(b instanceof Uint8Array ? b : JSON.stringify(b), { status: s }), p = new URL(url).pathname.replace(/^\/repos\/drlnne\/nutshell-sync/, ''); if (o.headers.Authorization !== 'Bearer ' + TOKEN) return R(401, { message: 'Bad credentials' });
    let out; if (p === '') out = R(200, { private: true }); else if (p === '/contents' && !F.size) out = R(404, { message: 'This repository is empty.' }); else if (p === '/contents') { const now = [...F].map(([name, sha]) => ({ name, sha, type: 'file' })); out = R(200, down && old.length && rnd() < .15 ? pick(old) : now); old = [...old.slice(-3), now]; }      // sometimes an older list
    else if (p.startsWith('/git/blobs/')) out = R(200, blobs.get(p.slice(11))); else { const n = p.slice(10), b = JSON.parse(o.body), u = new Uint8Array(Buffer.from(b.content, 'base64')), sha = crypto.createHash('sha1').update(u).digest('hex'); seen.push(Buffer.from(u).toString('latin1'));
      if (F.has(n) ? F.get(n) !== b.sha : b.sha) out = R(F.has(n) && !b.sha ? 422 : 409, { message: 'does not match' }); else { F.set(n, sha); blobs.set(sha, u); out = R(200, { content: { name: n, sha } }); } }
    await new Promise(r => setTimeout(r, rnd() * 3)); if (rnd() < down) throw new TypeError('Failed to fetch'); return out; } };                    // the answer can get lost, too
}
function device(hub, name) {
  const disk = {}, d = { name, S: { tasks: {}, days: {}, meta: {} } }, ls = { getItem: k => disk[k] ?? null, setItem: (k, v) => { disk[k] = String(v); }, removeItem: k => { delete disk[k]; } };
  d.save = () => { ls.setItem('S', JSON.stringify(d.S)); return true; };
  d.open = () => { d.S = JSON.parse(ls.getItem('S') || '{"tasks":{},"days":{},"meta":{}}'); let gone = false; d.close = () => { gone = true; };
    const never = () => new Promise(() => {}), alive = f => (...a) => gone ? never() : f(...a).then(x => gone ? new Promise(() => {}) : x, e => { if (gone) return new Promise(() => {}); throw e; });
    const c = vm.createContext({ localStorage: ls, location: { hostname: 'drlnne.github.io', origin: 'https://drlnne.github.io', pathname: '/x/' }, document: { hidden: false, addEventListener() {} }, addEventListener() {}, setInterval() {}, setTimeout, clearTimeout, fetch: alive(hub.fetch), crypto: globalThis.crypto, Response, Blob, CompressionStream, DecompressionStream, TextEncoder, TextDecoder, AbortSignal, atob, btoa, console, Uint8Array, Map, Set });
    vm.runInContext(code + ';this.M = MATCH', c); d.M = c.M; const S = d; d.M.start({ get: () => { if (gone) throw 'closed'; return S.S; }, set: o => { if (gone) throw 'closed'; S.S = { tasks: o.tasks, days: o.days, meta: o.meta }; }, save: () => gone ? false : d.save(), changed() {} }); };
  d.settle = async () => { while (d.M.busy()) await new Promise(r => setTimeout(r, 2)); }; d.sync = async () => { await d.settle(); await d.M.run(); await d.settle(); };
  d.open(); return d;
}
(async () => {
  let n = 0; for (let round = 0; round < ROUNDS; round++) {
    const hub = github(), D = ['phone', 'tablet', 'laptop'].map(x => device(hub, x)), T = { good: new Set(), goodGone: new Set(), walk: {}, open: new Set(), done: new Set(), buy: new Set(), bought: new Set(), taken: new Set() }, K = ['2026-11-30', '2026-12-01', '2026-12-02'], at = () => ++n;
    const day = (d, k) => d.S.days[k] ??= {}, list = (d, i) => (d.S.meta[i] ??= { list: [] }).list;
    const DO = [d => { const t = at(); (day(d, pick(K)).good ??= []).push({ t, v: 'g' + t }); T.good.add('g' + t); }, d => { const k = pick(K), m = 5 * (1 + int(4)), x = day(d, k); x.walk = { n: (x.walk?.n || 0) + m }; T.walk[k] = (T.walk[k] || 0) + m; },
      d => { const i = 't' + at(); d.S.tasks[i] = { title: i, date: pick(K), rep: '' }; T.open.add(i); }, d => { const i = pick(Object.keys(d.S.tasks)); if (!i) return; (day(d, pick(K)).done ??= []).push({ id: i, t: at(), title: i, task: copy(d.S.tasks[i]) }); delete d.S.tasks[i]; T.done.add(i); },
      d => { const i = pick(Object.keys(d.S.tasks)); if (i) d.S.tasks[i] = { ...d.S.tasks[i], date: pick(K), e: 1 + int(4) }; }, d => { const i = 'b' + at(); d.S.meta.buy = { list: [...list(d, 'buy'), { id: i, t: 'milk' }] }; T.buy.add(i); },
      d => { const x = pick(list(d, 'buy')); if (!x) return; d.S.meta.buy = { list: list(d, 'buy').filter(y => y !== x) }; (day(d, pick(K)).buy ??= []).push({ t: at(), id: x.id, v: x.t }); T.bought.add(x.id); }, d => { const k = pick(K), L = day(d, k).good, x = L && pick(L); if (!x) return; d.S.days[k].good = L.filter(y => y !== x); if (!d.S.days[k].good.length) d.S.days[k].good = null; T.goodGone.add(x.v); },
      d => { const o = d.S.meta.den ??= { owned: [] }, i = 'item' + int(12); if (!o.owned.includes(i)) d.S.meta.den = { ...o, owned: [...o.owned, i] }; T.taken.add(i); }, d => { day(d, pick(K)).mood = 1 + int(5); }];
    for (let i = 0; i < 4; i++) pick(DO)(D[0]); D[0].save(); await D[0].M.connect(TOKEN); const link = D[0].M.code(); for (const d of D.slice(1)) { if (rnd() < .5) { DO[0](d); d.save(); } await d.M.connect(link); }
    hub.down = .12; for (let step = 0; step < 26; step++) {
      const d = pick(D), r = rnd(); if (r < .62) { pick(DO)(d); d.save(); } else if (r < .9) d.M.run(); else if (r < .96) { d.close(); d.open(); } else await new Promise(r => setTimeout(r, 6));
      if (rnd() < .3) await new Promise(r => setTimeout(r, 2)); }
    hub.down = 0; for (let i = 0; i < 3; i++) for (const d of D) await d.sync();
    const [a, b, c] = D.map(d => d.S), bad = (what, x = '') => fail.push(`round ${round}: ${what} ${x}`), A = Object.values(a.days), good = A.flatMap(d => (d.good || []).map(x => x.v)), M = D[0].M;
    if (!M.same(a, b) || !M.same(b, c)) bad('not the same', JSON.stringify([a, b, c]).slice(0, 600)); for (const v of T.good) if (T.goodGone.has(v) ? good.includes(v) : !good.includes(v)) bad(T.goodGone.has(v) ? 'came back' : 'lost', v); if (new Set(good).size !== good.length) bad('twice');
    for (const k in T.walk) if (a.days[k]?.walk?.n !== T.walk[k]) bad('minutes', k + ' ' + a.days[k]?.walk?.n + ' instead of ' + T.walk[k]); const done = new Set(A.flatMap(d => (d.done || []).map(x => x.id)));
    for (const i of T.open) if (T.done.has(i) ? !done.has(i) || a.tasks[i] : !a.tasks[i]) bad('task', i); const L = a.meta.buy?.list.map(x => x.id) || []; for (const i of T.buy) if (T.bought.has(i) === L.includes(i)) bad('to buy', i); for (const i of T.taken) if (!a.meta.den.owned.includes(i)) bad('bought for the room', i);
    if (hub.seen.some(x => /good|milk|title|mood/.test(x))) bad('readable on GitHub');
    if (!round) {                                                            // the special cases, once
      const say = (what, ok) => ok || bad(what), p = D[0]; const before = copy(p.S); p.close(); p.S = { tasks: {}, days: {}, meta: {} }; p.save(); p.open(); await p.sync(); await D[1].sync(); say('an emptied device emptied the others', M.same(D[1].S, before) && M.same(p.S, before));
      hub.F.clear(); await D[1].sync(); await p.sync(); say('emptied on GitHub: put back', M.same(p.S, before) && hub.F.size > 2); const x = device(hub, 'new'), e = await x.M.connect(TOKEN).then(() => '', e => e); say('without the code it must not connect: ' + e, e === 'other' && !x.M.on());
      const w = await x.M.connect(link.replace(/.{43}$/, m => 'A'.repeat(43))).then(() => '', e => e); say('wrong lock: ' + w, w === 'other' && !x.M.on()); say('nonsense', await x.M.connect('hello').then(() => 0, e => e === 'bad')); say('wrong key', await x.M.connect('github_pat_' + 'x'.repeat(40)).then(() => 0, e => e === 'key'));
      await x.M.connect(link); say('and then it works', M.same(x.S, before)); x.M.stop(); (x.S.days['2026-12-02'] ??= {}).mood = 9; await x.sync(); await p.sync(); say('stopped means stopped', p.S.days['2026-12-02']?.mood !== 9); await x.M.connect(TOKEN); say('it can come back by itself', x.M.on()); }
    D.forEach(d => d.close());
  }
  for (const f of fail.slice(0, 12)) console.log('FAIL', f); console.log(`${ROUNDS} rounds with three devices, ${fail.length} problems`); process.exit(fail.length ? 1 : 0);
})();
