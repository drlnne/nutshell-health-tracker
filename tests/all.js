// Runs every part side by side and shows only what went wrong.
const { spawn } = require('child_process'); let ok = 0, bad = 0, left = 21;
for (const k of 'abcdefghijklmnopqrstu') { let out = ''; const p = spawn(process.execPath, [__dirname + '/check.js', k]); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', code => { for (const l of out.split('\n').filter(Boolean)) l.startsWith('ok') ? ok++ : /errors: \[\]$/.test(l) || (bad++, console.log(k, l)); if (code) bad++; if (!--left) { console.log(`${ok} passed, ${bad} problems`); process.exit(bad ? 1 : 0); } }); }
