// Keeps a copy of the app's files on the phone, so Nutshell opens without internet.
// It never touches what you saved. pages/build.js fills in the two values below: the version, and every file with its fingerprint.
const VERSION = '__VERSION__', FILES = __FILES__;
// Other apps on the same github.io address share this storage, so our copies carry our name
const PREFIX = 'nutshell-', COPY = PREFIX + VERSION;
const print = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
async function load(f, sum, wait = [500, 1500]) {                          // a file that stumbles gets two more tries
  try { const r = await fetch(`${f}?v=${VERSION}`, { cache: 'reload' }); if (!r.ok) throw new Error(f + ': ' + r.status);
    if (await print(r) !== sum) throw new Error(f + ' is still an older one'); return r; }
  catch (e) { if (!wait.length) throw e; await new Promise(go => setTimeout(go, wait[0])); return load(f, sum, wait.slice(1)); }
}
async function save() {                                                   // a new version: all files or none
  const copy = await caches.open(COPY);
  const old = await Promise.all((await caches.keys()).filter(n => n.startsWith(PREFIX)).map(n => caches.open(n)));   // the version in use, and an update that was cut short
  const one = async ([f, sum]) => { for (const c of old) { const r = await c.match(f); if (r && await print(r) === sum) return copy.put(f, r); }      // it didn't change, so it isn't downloaded again
    await copy.put(f, await load(f, sum)); };
  const todo = Object.entries(FILES); await Promise.all([...Array(8)].map(async () => { for (let x; x = todo.shift();) await one(x); }));               // eight at a time, GitHub refuses some when asked for all at once
  await self.skipWaiting();                                               // it shows the next time the app opens
}
const tidy = async () => Promise.all((await caches.keys()).filter(n => n.startsWith(PREFIX) && n !== COPY).map(n => caches.delete(n)));
const answer = async q => (await (await caches.open(COPY)).match(q.mode === 'navigate' ? './' : q)) ?? fetch(q);
self.addEventListener('install', e => e.waitUntil(save()));
self.addEventListener('activate', e => e.waitUntil(tidy()));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === self.location.origin) e.respondWith(answer(e.request)); });
