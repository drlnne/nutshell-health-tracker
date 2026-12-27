// Makes the version for GitHub Pages in site/: the same app, plus what a phone needs to install it.
// Run: npm run site
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..'), out = path.join(root, 'site');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const f of ['app.js', 'art.js', 'img']) fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });
for (const f of ['icons', 'fonts', 'manifest.webmanifest']) fs.cpSync(path.join(__dirname, f), path.join(out, f), { recursive: true });
let page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const swap = (a, b) => { if (page.split(a).length !== 2) throw new Error('index.html changed, expected once: ' + a); page = page.replace(a, () => b); };
const face = (n, sub, r) => `@font-face{font-family:${n};font-weight:400 700;font-display:swap;src:url(fonts/${n.toLowerCase()}-${sub}.woff2) format("woff2");unicode-range:${r}}`;
// The fonts come along, so they work offline and nothing is asked from Google. Both are free under the SIL Open Font License (fonts-license.txt).
swap('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400..700&family=Nunito:wght@400..800&display=swap">', `<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/noisette3-192.png">
<link rel="apple-touch-icon" href="icons/noisette3-apple.png">
<meta name="apple-mobile-web-app-title" content="Nutshell">
<meta name="theme-color" content="#55283a">
<style>${['Fredoka', 'Nunito'].flatMap(n => [face(n, 'latin-ext', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF'),
  face(n, 'latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD')]).join('\n')}</style>`);
const files = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => path.relative(out, path.join(f.parentPath ?? f.path, f.name)).replaceAll('\\', '/')).sort();
const sum = x => crypto.createHash('sha256').update(x).digest('hex').slice(0, 16), sums = Object.fromEntries(files.map(f => [f, sum(fs.readFileSync(path.join(out, f)))]));   // so an update only fetches what changed
const worker = fs.readFileSync(path.join(__dirname, 'service-worker.js'), 'utf8'), hash = crypto.createHash('sha256').update(worker + page + JSON.stringify(sums));
const version = hash.digest('hex').slice(0, 12);
swap('</body>', `<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' }).then(w => document.addEventListener('visibilitychange', () => { if (!document.hidden) w.update().catch(() => {}); })).catch(() => {}); /* ${version} */</script>\n</body>`);
fs.writeFileSync(path.join(out, 'index.html'), page);
fs.writeFileSync(path.join(out, 'service-worker.js'), worker.replace('__VERSION__', version).replace('__FILES__', JSON.stringify({ './': sum(page), ...sums })));
console.log(`site/ is ready: ${files.length + 2} files, version ${version}`);
