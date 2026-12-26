// The burrow, assembled from paintings in img/ (made by paint/art.py). Scene space is 800 x 440.
const ART = (() => {
  const B = { 'squirrel-awake': [-112, -242, 288, 272], 'squirrel-drowsy': [-112, -242, 288, 272], 'squirrel-sleep': [-112, -242, 288, 272], 'nest-back': [244, 318, 324, 134], nest: [244, 318, 324, 134], window: [50, 80, 214, 214], bg: [-800, 0, 2400, 940],
    lights: [0, 16, 800, 96], tea: [536, 264, 164, 140], fern: [4, 236, 176, 168], rug: [148, 358, 504, 86], quilt: [264, 340, 272, 110], shelf: [562, 134, 210, 104], lamp: [590, 200, 264, 256], record: [158, 252, 118, 140], moon: [240, 0, 124, 158], snail: [524, 358, 120, 80], wtree: [100, 316, 100, 148], blossom: [100, 325, 100, 139], sunflower: [100, 325, 100, 139], pumpkins: [98, 385, 106, 79] };
  // the clearing: x counts from where she sits, y from the top of the woods, which are 500 high
  const C = { birdhouse: [325, 170, 100], bench: [-324, 336, 206], hedgehog: [250, 388, 102], lanterns: [-426, 216, 136], campfire: [140, 346, 130] };
  const url = n => `img/${n}.webp`, img = (n, box) => { const [x, y, w, h] = box || B[n] || [74, 104, 152, 152]; return `<image href="${url(n)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`; };
  const nut = `<img src="${url('nut')}" alt="" width="24" height="24">`, WEAR = ['scarf', 'boots', 'glasses', 'crown', 'beret'], worn = o => WEAR.filter(w => o.owned.includes(w));
  // clothes are painted on the same sheet as each pose, so they are simply laid on top; she takes them off to sleep
  const pet = (mood, on = []) => `<g class="br">${img('squirrel-' + mood)}${mood === 'awake' ? blink : ''}${mood === 'sleep' ? '' : on.map(w => img(`wear-${w}-sit`, B['squirrel-awake'])).join('')}</g>`,
    blink = '<clipPath id="ec"><circle cx="-27" cy="-127" r="18.5"/><circle cx="27" cy="-127" r="18.5"/></clipPath><g class="blink" clip-path="url(#ec)">' + img('squirrel-drowsy') + '</g>';
  // layer: 0 behind the nest, 1 in front of it, 2 glowing, so it stays bright when the room dims
  const items = [...[['rug', 'Round rug', 25, 0], ['lights', 'String lights', 10, 2], ['tea', 'Tea for two', 15, 0], ['fern', 'Potted fern', 20, 0], ['quilt', 'Patchwork quilt', 30, 1], ['shelf', 'Bookshelf', 40, 0], ['lamp', 'Mushroom lamp', 50, 2], ['record', 'Record player', 60, 0], ['moon', 'Moon mobile', 75, 2], ['snail', 'Snail flatmate', 100, 1]].map(([id, name, cost, layer]) => ({ id, name, cost, layer })),
    ...[['birdhouse', 'Bird house', 35], ['bench', 'Cosy bench', 45], ['lanterns', 'Paper lanterns', 60], ['campfire', 'Campfire', 80]].map(([id, name, cost]) => ({ id, name, cost, woods: true }))];
  const SEASON = { winter: 'wtree', spring: 'blossom', summer: 'sunflower', autumn: 'pumpkins' };
  const when = m => [11, 0, 1].includes(m) ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
  // the woods for walks: two painted strips that scroll forever while #scene has the class `go`; found hazelnuts are added to #found
  const woods = o => {
    const pic = (n, x = '') => `<img src="${url(n)}" alt="" ${x}>`, dress = pose => worn(o).map(w => pic(`wear-${w}-${pose}`)).join('');
    // everything stands there twice, one full round of the woods apart, so it passes by without a jump
    const stand = L => L.filter(n => o.owned.includes(n)).map(n => [0, 1800].map(d => pic(n, `style="left:calc(50vw + var(--H)*${(C[n][0] + d) / 500});top:${C[n][1] / 5}%;width:calc(var(--H)*${C[n][2] / 500})"`)).join('')).join('');
    return `<div class="woods" role="img" aria-label="${o.label}">${['far', 'near'].map(l => `<div class="ly ${l}" style="background-image:url(${url(`woods-${l}-${when(o.month)}`)})">${l === 'near' ? stand(['birdhouse', 'bench', 'hedgehog']) : ''}</div>`).join('')}<div class="run"><div class="r1">${pic('squirrel-run1')}${dress('run1')}</div><div class="r2">${pic('squirrel-run2')}${dress('run2')}</div></div><div class="sit br">${pic('squirrel-awake')}${dress('sit')}</div><i class="dim ${o.sky}"></i><div class="ly near glow">${stand(['lanterns', 'campfire'])}</div><div id="found"></div></div>`; };
  // small slow movements that belong to a thing in the room; without animations (a calm room, or the phone's own setting) they simply don't show
  const glow = (x, y, r, i = 0) => `<circle class="glow1" cx="${x}" cy="${y}" r="${r}" fill="url(#gw)" style="animation-delay:-${(i * 1.7 % 5).toFixed(1)}s"/>`, note = i => `<g transform="translate(${166 - i * 6} 292)"><g class="note" style="animation-delay:-${i * 4.5}s"><path d="M0 0V-17L11-20V-4" fill="none" stroke="#4a2a2f" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="-3.500" cy="0" rx="4.500" ry="3.400" fill="#4a2a2f"/><ellipse cx="7.500" cy="-3.500" rx="4.500" ry="3.400" fill="#4a2a2f"/></g></g>`;
  const LIFE = { lights: [[60, 64], [135, 75], [210, 65], [330, 71], [400, 80], [470, 71], [595, 67], [665, 76], [738, 65]].map(([x, y], i) => glow(x, y, 26, i)).join(''), lamp: glow(722, 318, 110), wtree: glow(150, 331, 24, 1), record: note(0) + note(1),
    tea: [0, 1].map(i => `<path class="steam" style="animation-delay:-${i * 2.4}s" d="M${645 + i * 9} 296q-6-7 0-14t0-14" fill="none" stroke="#fff6ea" stroke-width="2.600" stroke-linecap="round"/>`).join('') };
  const live = id => { const g = `<g class="a-${id}">${img(id)}</g>`, x = LIFE[id] || ''; return id === 'lamp' ? x + g : g + x; };
  // what drifts past the window: snow, petals or leaves
  const DRIFT = { winter: ['#ffffff', 2.4, 2.4], spring: ['#f7b3c2', 3.4, 2.2], autumn: ['#d0703f', 3.8, 2.4] };
  const drift = s => DRIFT[s] ? [...Array(9)].map((_, i) => `<ellipse class="fall" cx="${84 + i * 53 % 134}" cy="${112 + i * 47 % 136}" rx="${DRIFT[s][1] * (.7 + i % 3 * .2)}" ry="${DRIFT[s][2] * (.7 + i % 3 * .2)}" fill="${DRIFT[s][0]}" style="animation-duration:${9 + i % 4 * 2}s;animation-delay:-${i * 2.3}s"/>`).join('') : '';
  function scene(o) {
    const season = when(o.month), find = o.owned.includes(SEASON[season]) ? live(SEASON[season]) : '', on = l => items.filter(i => i.layer === l && o.owned.includes(i.id)).map(i => live(i.id)).join('');
    return `<svg class="art" viewBox="0 0 800 440" role="img" aria-label="${o.label}"><clipPath id="wc"><circle cx="150" cy="180" r="75"/></clipPath><radialGradient id="gw"><stop stop-color="#ffeeb0" stop-opacity=".8"/><stop offset="1" stop-color="#ffd76f" stop-opacity="0"/></radialGradient>${img('bg')}<g clip-path="url(#wc)">${img('sky-' + o.sky)}${img('hills-' + season)}${drift(season)}${o.sky === 'night' ? '<rect x="70" y="200" width="160" height="60" fill="#262a63" opacity=".45"/>' : ''}</g>${img('window')}
    ${on(0)}${season === 'winter' ? '' : find}${img('nest-back')}<g transform="translate(400 368)"><g id="pet">${pet(o.mood, worn(o))}</g></g>${img('nest')}${on(1)}<rect class="dim ${o.sky}" x="-800" width="2400" height="940"/>${on(2)}${season === 'winter' ? find : ''}</svg>`;
  }
  return { nut, pet, items, scene, woods, url, when, SEASON, WEAR };
})();
