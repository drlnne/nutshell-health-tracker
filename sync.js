// Keeps someone's own devices the same, without a server of ours. Everything is locked on the device (AES-GCM) and then kept as small files
// in a private repository on their own GitHub, one file for tasks, one for meta, and one per month of days. Only their devices have the lock's key.
// Rules that keep things safe: changes from both sides are combined, never written over; a device that is suddenly empty never empties the others;
// a file is only replaced if nobody changed it in the meantime (GitHub checks its sha); what is here gets saved before we note down that it matches.
const MATCH = (() => {
  const KINDS = ['tasks', 'days', 'meta'], LK = 'dormouse-den-link', LB = 'dormouse-den-synced', LM = LB + '-mid', REPO = 'nutshell-sync';
  const plain = x => !!x && typeof x === 'object' && !Array.isArray(x), copy = x => x === undefined ? x : JSON.parse(JSON.stringify(x));
  const canon = v => JSON.stringify(v, (_, x) => plain(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x), same = (a, b) => canon(a) === canon(b);

  /* ---------- combining: b is what both sides last agreed on, l is here, r is there. first = they never met before ---------- */
  function lists(b, l, r, kind, first) {                                    // entries are known by their time (days), id (meta) or text (steps)
    const name = x => !plain(x) ? canon(x) : kind === 'meta' ? '=' + (x.id ?? canon(x)) : '=' + x.t + '|' + (x.id ?? ''), by = a => new Map(a.map(x => [name(x), x])), B = by(b), L = by(l), R = by(r), out = [];
    for (const [k, x] of R) if (L.has(k)) out.push(plain(x) ? mix(B.get(k), L.get(k), x, kind, '', first) : x); else if (!B.has(k) || !same(x, B.get(k))) out.push(x);
    for (const [k, x] of L) if (!R.has(k) && (!B.has(k) || !same(x, B.get(k)))) out.push(x);
    return out.every(x => plain(x) && typeof x.t === 'number') ? out.sort((x, y) => x.t - y.t) : out;
  }
  function mix(b, l, r, kind, name, first) {
    if (same(r, b) || (first && same(l, r))) return l; if (same(l, b)) return r;       // only one side changed it
    const A = Array.isArray; if ((A(l) || l == null) && (A(r) || r == null) && (A(l) || A(r))) return lists(A(b) ? b : [], l || [], r || [], kind, first);
    if (plain(l) && plain(r)) { const n = {}; for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = mix(b?.[k], l[k], r[k], kind, k, first); if (v !== undefined && !(kind === 'days' && A(v) && !v.length)) n[k] = v; } return n; }
    if (l == null || r == null) return l ?? r;                              // taken away on one side, changed on the other: keep it
    if (kind === 'days' && name === 'n' && typeof l === 'number' && typeof r === 'number') return first ? Math.max(l, r) : Math.max(0, l + r - (+b || 0));     // minutes and pages add up
    return first ? r : l;
  }
  function combine(b, l, r, first) {
    const o = {}; for (const kind of KINDS) { o[kind] = {}; for (const id of new Set([...Object.keys(r[kind] || {}), ...Object.keys(l[kind] || {})])) { const v = mix(b?.[kind]?.[id], l[kind]?.[id], r[kind]?.[id], kind, id, first); if (v !== undefined && v !== null) o[kind][id] = v; } }
    const done = new Set(), got = new Set(); for (const d of Object.values(o.days)) { for (const x of d.done || []) if (!x.s) done.add(x.id); for (const x of d.buy || []) got.add(x.id); }
    for (const id in o.tasks) if (!o.tasks[id].rep && done.has(id)) delete o.tasks[id];                       // finished somewhere is finished
    if (o.meta.buy?.list?.some(x => got.has(x.id))) o.meta.buy = { ...o.meta.buy, list: o.meta.buy.list.filter(x => !got.has(x.id)) };
    return o;
  }

  /* ---------- small files ---------- */
  const names = o => [...new Set(Object.keys(o.days || {}).map(k => 'days-' + k.slice(0, 7)))].sort().concat('meta', 'tasks');        // days first, so a finished task never goes missing in between
  const part = (o, n) => n.startsWith('days-') ? Object.fromEntries(Object.entries(o.days || {}).filter(([k]) => k.startsWith(n.slice(5)))) : o[n] || {};
  const lay = (o, n, v) => { if (!n.startsWith('days-')) { o[n] = v; return; } for (const k in o.days) if (k.startsWith(n.slice(5))) delete o.days[k]; Object.assign(o.days, v); };
  const empty = o => !Object.keys(o.tasks || {}).length && !Object.keys(o.days || {}).length;

  /* ---------- the lock ---------- */
  const te = s => new TextEncoder().encode(s), b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const url64 = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const zip = async (u, how) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(how)).arrayBuffer());
  const aes = k => crypto.subtle.importKey('raw', un64(k), 'AES-GCM', false, ['encrypt', 'decrypt']), newKey = () => url64(crypto.getRandomValues(new Uint8Array(32)));
  async function seal(k, n, o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te(n) }, await aes(k), await zip(te(JSON.stringify(o)), new CompressionStream('gzip')))), u = new Uint8Array(13 + c.length); u[0] = 1; u.set(iv, 1); u.set(c, 13); return u; }
  async function unseal(k, n, u) { if (u[0] !== 1) throw 'lock'; let p; try { p = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(1, 13), additionalData: te(n) }, await aes(k), u.slice(13))); } catch { throw 'lock'; } return JSON.parse(new TextDecoder().decode(await zip(p, new DecompressionStream('gzip')))); }

  /* ---------- a code to scan (QR, level L, up to 520 characters) ---------- */
  function qr(text) {
    const EC = [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22], BL = [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6], D = te(text);
    const raw = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v > 6) r -= 36; } return r; };
    let v = 1; while (v < 16 && D.length + (v < 10 ? 2 : 3) > (raw(v) >> 3) - EC[v - 1] * BL[v - 1]) v++; if (v > 15) return null;
    const cap1 = (raw(v) >> 3) - EC[v - 1] * BL[v - 1], bits = [], push = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1); };
    push(4, 4); push(D.length, v < 10 ? 8 : 16); D.forEach(x => push(x, 8)); push(0, Math.min(4, cap1 * 8 - bits.length)); push(0, (8 - bits.length % 8) % 8); for (let i = 0; bits.length < cap1 * 8; i++) push(i % 2 ? 17 : 236, 8);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 285; z ^= (y >>> i & 1) * x; } return z; }, E = EC[v - 1], B = BL[v - 1], div = Array(E).fill(0); div[E - 1] = 1;
    for (let i = 0, root = 1; i < E; i++, root = mul(root, 2)) for (let j = 0; j < E; j++) div[j] = mul(div[j], root) ^ (div[j + 1] || 0);
    const rs = d => { const r = Array(E).fill(0); for (const x of d) { const f = x ^ r.shift(); r.push(0); div.forEach((c, i) => r[i] ^= mul(c, f)); } return r; };
    const all = raw(v) >> 3, short = B - all % B, len = Math.floor(all / B) - E, bl = []; for (let i = 0, k = 0; i < B; i++) { const d = cw.slice(k, k += len + (i < short ? 0 : 1)); bl.push([d, rs(d)]); }
    const out = []; for (let i = 0; i <= len; i++) bl.forEach(x => i < x[0].length && out.push(x[0][i])); for (let i = 0; i < E; i++) bl.forEach(x => out.push(x[1][i]));
    const S = v * 4 + 17, m = Array.from({ length: S }, () => Array(S).fill(0)), f = Array.from({ length: S }, () => Array(S).fill(0)), set = (x, y, on) => { if (x >= 0 && y >= 0 && x < S && y < S) { m[y][x] = +on; f[y][x] = 1; } };
    for (let i = 0; i < S; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [S - 4, 3], [3, S - 4]]) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
    if (v > 1) { const n = Math.floor(v / 7) + 2, st = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, P = [6]; for (let p = S - 7; P.length < n; p -= st) P.splice(1, 0, p); P.forEach((cx, i) => P.forEach((cy, j) => { if (i + j === 0 || i === 0 && j === n - 1 || i === n - 1 && j === 0) return; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); })); }
    const form = mask => { const d = 8 | mask; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 1335; const w = (d << 10 | r) ^ 21522, q = i => w >>> i & 1; for (let i = 0; i < 6; i++) set(8, i, q(i)); set(8, 7, q(6)); set(8, 8, q(7)); set(7, 8, q(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, q(i)); for (let i = 0; i < 8; i++) set(S - 1 - i, 8, q(i)); for (let i = 8; i < 15; i++) set(8, S - 15 + i, q(i)); set(8, S - 8, 1); };
    form(0); if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 7973; const w = v << 12 | r; for (let i = 0; i < 18; i++) { const a = S - 11 + i % 3, c = Math.floor(i / 3); set(a, c, w >>> i & 1); set(c, a, w >>> i & 1); } }
    let i = 0; for (let R = S - 1; R > 0; R -= 2) { if (R === 6) R = 5; for (let k = 0; k < S; k++) for (let j = 0; j < 2; j++) { const x = R - j, y = (R + 1 & 2) === 0 ? S - 1 - k : k; if (!f[y][x] && i < out.length * 8) { m[y][x] = out[i >> 3] >>> 7 - (i & 7) & 1; i++; } } }
    const M = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2], flip = k => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!f[y][x] && M[k](x, y) === 0) m[y][x] ^= 1; };
    const ugly = () => { let n = 0; for (let y = 0; y < S; y++) for (const get of [x => m[y][x], x => m[x][y]]) for (let x = 1, run = 1; x < S; x++) { run = get(x) === get(x - 1) ? run + 1 : 1; if (run === 5) n += 3; else if (run > 5) n++; } for (let y = 1; y < S; y++) for (let x = 1; x < S; x++) if (m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) n += 3; return n; };
    let best = 0, low = 1 / 0; for (let k = 0; k < 8; k++) { flip(k); form(k); const n = ugly(); if (n < low) low = n, best = k; flip(k); } flip(best); form(best);
    let d = ''; m.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; })); return `<svg class="qr" viewBox="-4 -4 ${S + 8} ${S + 8}" role="img" aria-label="Code to scan" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h${S + 8}v${S + 8}h-${S + 8}z"/><path fill="#1c0d12" d="${d}"/></svg>`;
  }

  /* ---------- meeting on GitHub ---------- */
  let host = null, link = null, base = null, busy = false, again = false, trying = false, timer, state = 'off';
  const say = s => { if (state !== s) { state = s; host?.changed(s); } }, get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const owner = () => location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : 'someone';     // always the repository next to the app, never one named in a link
  async function api(path, o = {}) { let r; try { r = await fetch(`https://api.github.com/repos/${owner()}/${REPO}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(20000), method: o.method || 'GET', body: o.body && JSON.stringify(o.body), headers: { Authorization: 'Bearer ' + link.t, Accept: o.accept || 'application/vnd.github+json', ...(o.body ? { 'Content-Type': 'application/json' } : {}) } }); } catch { throw 'net'; }
    if (r.status === 401) throw 'key'; if (r.status === 403 || r.status === 429) throw r.status === 429 || r.headers.get('x-ratelimit-remaining') === '0' ? 'net' : 'write'; if (r.status >= 500) throw 'net'; return r; }
  async function files() { const r = await api('/contents?now=' + Date.now()); if (r.status === 404) { if (/empty/i.test((await r.json().catch(() => ({}))).message)) return {}; if ((await api('')).status === 404) throw 'repo'; return {}; } if (!r.ok) throw 'net';
    return Object.fromEntries((await r.json()).filter(x => x.type === 'file' && x.name.endsWith('.nut')).map(x => [x.name.slice(0, -4), x.sha])); }
  async function load(n, sha) { const r = await api('/git/blobs/' + sha, { accept: 'application/vnd.github.raw+json' }); if (!r.ok) throw 'net'; let u; try { u = new Uint8Array(await r.arrayBuffer()); } catch { throw 'net'; } return unseal(link.k, n, u); }
  async function store(n, v, sha) { const r = await api('/contents/' + n + '.nut', { method: 'PUT', body: { message: 'Nutshell', content: b64(await seal(link.k, n, v)), ...(sha ? { sha } : {}) } }); if (r.status === 409 || r.status === 422) return null; if (r.status === 404) throw 'write'; if (!r.ok) throw 'net'; return (await r.json()).content.sha; }
  // what is here is saved first; only then do we note down that it matches. The other way round, a crash could look like something was deleted
  const note = () => { set(LM, 1); if (!host.save() || !set(LB, base)) throw 'full'; localStorage.removeItem(LM); };          // closed between the two? then the next time counts as a first meeting
  // Inside each file: o, the things themselves, and by, the number of the last save of every device. That way a device recognises its own save when the answer got lost
  // (sent holds the ones we never heard back about), and an old list from GitHub never looks like something was taken away
  async function once(tries) {
    const F = await files(), blank = { sha: {}, sent: {}, by: {}, tasks: {}, days: {}, meta: {} }, R = {}, me = link; let B = base && !(empty(host.get()) && !empty(base)) ? copy(base) : null; const first = !B; B ??= blank;
    const gone = new Set(Object.keys(B.sha).filter(n => !(n in F)));         // gone from there: it will be put back, never deleted here
    await Promise.all(Object.keys(F).filter(n => F[n] !== B.sha[n]).map(async n => { R[n] = await load(n, F[n]); }));
    if (link !== me) return true;                                            // switched off meanwhile
    for (const n in R) { const was = B.by[n], by = R[n].by; if (was && Object.keys(by).every(d => by[d] <= (was[d] || 0))) { delete R[n]; if (tries < 2) F[n] = B.sha[n]; continue; }      // an older one than we know
      const mine = B.sent[n]?.find(x => x.num === by[link.id]); if (mine) lay(B, n, mine.v); B.by[n] = by; if (B.sent[n]) B.sent[n] = B.sent[n].filter(x => x.num > (by[link.id] || 0)); }
    const r = copy(B); for (const n in R) lay(r, n, R[n].o);
    const l = copy(host.get()), o = combine(B, l, r, first); if (!same(o, { tasks: l.tasks, days: l.days, meta: l.meta })) host.set(copy(o));       // a copy, so later changes here can't touch what we note down as agreed
    base = { sha: { ...F }, sent: B.sent, by: B.by, tasks: r.tasks, days: r.days, meta: r.meta }; note();
    for (const n of new Set([...names(base), ...names(host.get())])) { const now = copy(part(host.get(), n)); if (!gone.has(n) && same(now, part(base, n))) continue; const old = base.sent[n] || [], num = Math.max(base.by[n]?.[link.id] || 0, ...old.map(x => x.num)) + 1, by = { ...base.by[n], [link.id]: num }; base.sent[n] = [...old, { num, v: now }].slice(-6); note();
      const sha = await store(n, { o: now, by }, F[n]); if (link !== me) return true; if (!sha) { base.sent[n] = old; note(); return false; } lay(base, n, now); base.sha[n] = sha; base.by[n] = by; delete base.sent[n]; note(); }
    return true;
  }
  const one = f => globalThis.navigator?.locks ? navigator.locks.request(LB, { ifAvailable: true }, l => l ? f() : null) : f();      // two windows of the app: one of them does it
  const rounds = async () => { for (let i = 0; i < 5; i++) { if (await once(i)) return; await new Promise(ok => setTimeout(ok, 200 + Math.random() * 600)); } throw 'net'; };
  async function run() { if (!link?.t) return; if (busy) { again = true; return; } clearTimeout(timer); timer = null; busy = true; try { await one(async () => { base = known(); await rounds(); }); if (link?.t) { link.at = Date.now(); set(LK, link); say('ok'); } } catch (e) { if (link?.t) say(typeof e === 'string' ? e : 'net'); } busy = false; host.changed(state); if (again) { again = false; soon(1500); } }
  const known = () => get(LM) ? null : get(LB);
  const soon = (ms = 5000) => { if (!link?.t) return; clearTimeout(timer); timer = setTimeout(run, ms); };
  const read = s => { const m = String(s).trim().match(/((?:github_pat|ghp)_\w+)(?:\.([\w-]{43}))?\s*$/); return m && { t: m[1], k: m[2] || null }; };
  async function connect(text) {                                            // a key from GitHub, or the code from a device that is already connected
    const n = read(text), was = link, wasB = base, old = get(LK); if (!n) throw 'bad'; while (busy) await new Promise(ok => setTimeout(ok, 100)); busy = trying = true;
    try { link = { t: n.t, k: n.k || old?.k || null, id: old?.id || newKey().slice(0, 8) }; const r = await api(''); if (r.status === 404) throw 'repo'; if (!r.ok) throw 'net'; if ((await r.json()).private === false) throw 'public';
      const F = await files(); if (!link.k) { if (Object.keys(F).length) throw 'other'; link.k = newKey(); } base = null; await rounds(); link.at = Date.now(); if (!set(LK, link)) throw 'full'; trying = false; say('ok'); }
    catch (e) { link = was; base = wasB; throw e === 'lock' ? 'other' : typeof e === 'string' ? e : 'net'; } finally { busy = trying = false; }
  }
  function start(h) {
    host = h; link = get(LK); base = known(); if (link?.t) { state = 'wait'; run(); } else link = null;
    setInterval(() => { if (!document.hidden) run(); }, 60000); addEventListener('online', run); document.addEventListener('visibilitychange', () => { if (!document.hidden || timer) run(); });
  }
  const stop = () => { const { k, id } = link || {}; link = null; base = null; clearTimeout(timer); timer = null; localStorage.removeItem(LB); set(LK, { k, id }); say('off'); };       // the lock's key stays, so this device can come back
  return { combine, same, names, part, lay, seal, unseal, newKey, qr, read, connect, start, stop, run, soon, on: () => !!link?.t && !trying, state: () => state, busy: () => busy, at: () => link?.at, code: () => link?.t && `${location.origin}${location.pathname}#match=${link.t}.${link.k}`, REPO, owner };
})();
if (typeof module !== 'undefined') module.exports = MATCH;
