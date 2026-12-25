// Keeps a copy of the app's files on the phone, so Nutshell opens without internet.
// It never touches what you saved. pages/build.js fills in the two values below.
const VERSION = '__VERSION__', FILES = __FILES__;
// Other apps on the same github.io address share this storage, so our copies carry our name
const PREFIX = 'nutshell-', COPY = PREFIX + VERSION;
async function save() {                                                   // a new version: all files or none
  const copy = await caches.open(COPY);
  await Promise.all(FILES.map(async f => { const r = await fetch(`${f}?v=${VERSION}`, { cache: 'reload' }); if (!r.ok) throw new Error(f + ': ' + r.status);
    if (f === './' && !(await r.clone().text()).includes(VERSION)) throw new Error('The page is still an older one'); await copy.put(f, r); }));
  await self.skipWaiting();                                               // it shows the next time the app opens
}
const tidy = async () => Promise.all((await caches.keys()).filter(n => n.startsWith(PREFIX) && n !== COPY).map(n => caches.delete(n)));
const answer = async q => (await (await caches.open(COPY)).match(q.mode === 'navigate' ? './' : q)) ?? fetch(q);
self.addEventListener('install', e => e.waitUntil(save()));
self.addEventListener('activate', e => e.waitUntil(tidy()));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === self.location.origin) e.respondWith(answer(e.request)); });
