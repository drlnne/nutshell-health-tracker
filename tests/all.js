// Runs every part, two for each processor core at a time, and shows only what went wrong.
const { spawn } = require('child_process'), parts = [...'abcdefghijklmnopqrstuvwx'], room = Math.max(4, require('os').availableParallelism() * 2); let ok = 0, bad = 0, left = parts.length;
const next = () => { const k = parts.shift(); if (!k) return; let out = ''; const p = spawn(process.execPath, [__dirname + '/check.js', k]); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', code => { for (const l of out.split('\n').filter(Boolean)) l.startsWith('ok') ? ok++ : /errors: \[\]$/.test(l) || (bad++, console.log(k, l)); if (code) bad++; if (!--left) { console.log(`${ok} passed, ${bad} problems`); process.exit(bad ? 1 : 0); } next(); }); };
for (let i = 0; i < room; i++) next();
