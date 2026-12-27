// The burrow, assembled from paintings in img/ (made by paint/art.py). Scene space is 800 x 440.
const ART = (() => {
  const HER = [-112, -242, 288, 272], B = { 'nest-back': [244, 318, 324, 134], nest: [244, 318, 324, 134], window: [50, 80, 214, 214], bg: [-800, 0, 2400, 940], 'bg-tall': [-300, -640, 1400, 1340],
    lights: [0, 16, 800, 96], tea: [536, 264, 164, 140], fern: [4, 236, 176, 168], rug: [148, 358, 504, 86], quilt: [264, 340, 272, 110], shelf: [562, 134, 210, 104], lamp: [590, 200, 264, 256], record: [158, 252, 118, 140], moon: [240, 0, 124, 158], snail: [524, 358, 120, 80], wtree: [100, 316, 100, 148], blossom: [100, 325, 100, 139], sunflower: [100, 325, 100, 139], pumpkins: [98, 385, 106, 79], frame: [248, 158, 70, 74.4] };
  // the clearing: x counts from where she sits, y from the top of the woods, which are 500 high
  const C = { birdhouse: [325, 170, 100], bench: [-324, 336, 206], hedgehog: [250, 388, 102], lanterns: [-426, 216, 136], campfire: [140, 346, 130], picnic: [-158, 396, 100] };
  const CT = { birdhouse: [184, 178, 96], bench: [-286, 338, 196], hedgehog: [190, 394, 92], lanterns: [-290, 212, 130], campfire: [100, 360, 108] };      // closer together in a tall picture, so nobody is cut off
  const url = n => `img/${n}.webp`, img = (n, box) => { const [x, y, w, h] = box || B[n] || /^(squirrel|wear)-/.test(n) && HER || n.startsWith('treat-') && [-34, -92, 68, 68] || [74, 104, 152, 152]; return `<image href="${url(n)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`; };
  const nut = `<img src="${url('nut')}" alt="" width="24" height="24">`, WEAR = ['scarf', 'boots', 'glasses', 'crown', 'beret'], worn = o => WEAR.filter(w => o.owned.includes(w));
  // clothes are painted on the same sheet as each pose, so they are simply laid on top; she takes them off to sleep
  // while she eats: her empty-pawed pose, full cheeks to switch to (only that part of the face, so her fur stays still), then the treat with bites taken out of it, and her paws on top
  const eat = (id, on) => `<clipPath id="ck"><ellipse cx="0" cy="-97" rx="59" ry="22"/></clipPath><mask id="bm" maskUnits="userSpaceOnUse" x="-50" y="-110" width="100" height="100"><rect x="-50" y="-110" width="100" height="100" fill="#fff"/>${[[-14, -84, 15], [13, -82, 16], [-2, -66, 19]].map(([x, y, r]) => `<g class="bit" display="none">${[0, 1, 2, 3, 4].map(i => `<circle cx="${x + r * .62 * Math.cos(i * 1.257)}" cy="${y + r * .62 * Math.sin(i * 1.257)}" r="${r * .55}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * .8}"/></g>`).join('')}</mask><g class="belly" id="eater">${img('squirrel-eat1')}<g class="chew" opacity="0" clip-path="url(#ck)">${img('squirrel-eat2')}</g>${on.map(w => img(`wear-${w}-sit`)).join('')}<g id="hold"><g mask="url(#bm)"><g id="snack">${img('treat-' + id)}</g></g>${img('squirrel-paws')}</g></g>`;
  // she breathes, not her basket: the belly fills from the feet up (asleep it's her back), the head follows a moment later, and the tail sways by itself
  const part = (c, ...L) => `<g class="${c}">${L.join('')}</g>`, wear = L => L.map(w => img(`wear-${w}-sit`)).join('');
  const pet = (mood, on = []) => mood === 'sleep' ? part('back', img('squirrel-sleep-body')) + part('nod', img('squirrel-sleep-head')) + part('zz', img('squirrel-sleep-z'))
    : part('tail', img('squirrel-tail')) + part('belly', img('squirrel-body'), wear(on.filter(w => w === 'boots'))) + part('head', img(mood === 'awake' ? 'squirrel-head' : 'squirrel-lids'), mood === 'awake' ? blink : '', wear(on.filter(w => w !== 'boots'))),
    blink = '<clipPath id="ec"><circle cx="-27" cy="-127" r="18.5"/><circle cx="27" cy="-127" r="18.5"/></clipPath><g class="blink" clip-path="url(#ec)">' + img('squirrel-lids') + '</g>';
  // layer: 0 behind the nest, 1 in front of it, 2 glowing, so it stays bright in the evening
  const items = [...[['rug', 'Round rug', 25, 0], ['lights', 'String lights', 10, 2], ['tea', 'Tea for two', 15, 0], ['fern', 'Potted fern', 20, 0], ['quilt', 'Patchwork quilt', 30, 1], ['shelf', 'Bookshelf', 40, 0], ['lamp', 'Mushroom lamp', 50, 2], ['record', 'Record player', 60, 0], ['moon', 'Moon mobile', 75, 2], ['snail', 'Snail flatmate', 100, 1]].map(([id, name, cost, layer]) => ({ id, name, cost, layer })),
    ...[['birdhouse', 'Bird house', 35], ['bench', 'Cosy bench', 45], ['lanterns', 'Paper lanterns', 60], ['campfire', 'Campfire', 80]].map(([id, name, cost]) => ({ id, name, cost, woods: true }))];
  const SEASON = { winter: 'wtree', spring: 'blossom', summer: 'sunflower', autumn: 'pumpkins' };
  const when = m => [11, 0, 1].includes(m) ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
  // the woods for walks: two painted strips that scroll forever while #scene has the class `go`; found hazelnuts are added to #found
  const MIST = { winter: '#c9b2bd', spring: '#cfcda3', summer: '#a5c388', autumn: '#e7b06d' };      // above the treetops, when the picture is tall
  const woods = o => {
    const pic = (n, x = '') => `<img src="${url(n)}" alt="" ${x}>`, dress = pose => worn(o).map(w => pic(`wear-${w}-${pose}`)).join('');
    // everything stands there twice, one full round of the woods apart, so it passes by without a jump
    const at = o.tall ? { ...C, ...CT } : C, stand = L => L.filter(n => o.owned.includes(n)).map(n => [0, 1800].map(d => pic(n, `style="left:calc(var(--mid,50vw) + var(--H)*${(at[n][0] + d) / 500});top:${at[n][1] / 5}%;width:calc(var(--H)*${at[n][2] / 500})"`)).join('')).join('');
    return `<div class="woods" role="img" aria-label="${o.label}">${['far', 'near'].map(l => `<div class="ly ${l}" style="background-image:url(${url(`woods-${l}-${when(o.month)}`)})">${l === 'near' ? stand(['birdhouse', 'bench', 'hedgehog', 'picnic']) : ''}</div>`).join('')}<i class="mist" style="--mist:${MIST[when(o.month)]}"></i><i class="dim ${o.sky}"></i><div class="run"><div class="r1">${pic('squirrel-run1')}${dress('run1')}</div><div class="r2">${pic('squirrel-run2')}${dress('run2')}</div></div><div class="sit br">${pic('squirrel-awake')}${dress('sit')}</div><div class="ly near glow">${stand(['lanterns', 'campfire'])}</div><div id="found"></div></div>`; };
  // small slow movements that belong to a thing in the room; without animations (a calm room, or the phone's own setting) they simply don't show
  const glow = (x, y, r, i = 0) => `<circle class="glow1" cx="${x}" cy="${y}" r="${r}" fill="url(#gw)" style="animation-delay:-${(i * 1.7 % 5).toFixed(1)}s"/>`, note = i => `<g transform="translate(${166 - i * 6} 292)"><g class="note" style="animation-delay:-${i * 4.5}s"><path d="M0 0V-17L11-20V-4" fill="none" stroke="#4a2a2f" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="-3.500" cy="0" rx="4.500" ry="3.400" fill="#4a2a2f"/><ellipse cx="7.500" cy="-3.500" rx="4.500" ry="3.400" fill="#4a2a2f"/></g></g>`;
  const LIFE = { lights: [[60, 64], [135, 75], [210, 65], [330, 71], [400, 80], [470, 71], [595, 67], [665, 76], [738, 65]].map(([x, y], i) => glow(x, y, 26, i)).join(''), lamp: glow(722, 318, 110), wtree: glow(150, 331, 24, 1), record: note(0) + note(1),
    tea: [0, 1].map(i => `<path class="steam" style="animation-delay:-${i * 2.4}s" d="M${645 + i * 9} 296q-6-7 0-14t0-14" fill="none" stroke="#fff6ea" stroke-width="2.600" stroke-linecap="round"/>`).join('') };
  const live = id => { const g = `<g class="a-${id}">${img(id)}</g>`, x = LIFE[id] || ''; return id === 'lamp' ? x + g : g + x; };
  // what drifts past the window: snow, petals or leaves
  const DRIFT = { winter: ['#ffffff', 2.4, 2.4], spring: ['#f7b3c2', 3.4, 2.2], autumn: ['#d0703f', 3.8, 2.4] };
  const drift = s => DRIFT[s] ? [...Array(9)].map((_, i) => `<ellipse class="fall" cx="${84 + i * 53 % 134}" cy="${112 + i * 47 % 136}" rx="${DRIFT[s][1] * (.7 + i % 3 * .2)}" ry="${DRIFT[s][2] * (.7 + i % 3 * .2)}" fill="${DRIFT[s][0]}" style="animation-duration:${9 + i % 4 * 2}s;animation-delay:-${i * 2.3}s"/>`).join('') : '';
  // The room tells the time by its light and never goes dark: what comes in through the window lies on the floor (the lower the sun, the further in),
  // and in the evening the corners get deeper while every lamp really lights up what is around it. SUN: colour, strength, how far in
  const SUN = { dawn: ['#ffab8c', .5, 70], day: ['#ffe9a3', .5, 0], dusk: ['#ff8a45', .55, 100], night: ['#aeb9ff', .3, 25] };
  const sun = sky => { const [c, a, far] = SUN[sky], P = (u, v) => `${(58 + far * .5 + u * 66 + v * (26 + far * .5)).toFixed(1)} ${343 + v * 38}`, pane = (u, v) => `M${P(u, v)}L${P(u + .88, v)}L${P(u + .88, v + .84)}L${P(u, v + .84)}z`;
    return `<path class="sun" fill="${c}" opacity="${a}" stroke="${c}" stroke-width="4" stroke-linejoin="round" d="${[0, 1].flatMap(u => [0, 1].map(v => pane(u, v))).join('')}"/>`; };
  const LAMPS = { lights: [[130, 70, 300, 210], [400, 70, 330, 230], [670, 70, 300, 210]], lamp: [[722, 330, 330, 270]], moon: [[300, 90, 190, 170]] };      // where they shine: x, y, how wide, how high
  const all = (x = '') => `<rect x="-800" y="-640" width="2400" height="1600" ${x}/>`;
  function shade(o) {
    if (o.sky !== 'night') return o.sky === 'dusk' ? all('class="shade" fill="#ffe8da"') : '';
    const L = Object.keys(LAMPS).filter(i => o.owned.includes(i)).flatMap(i => LAMPS[i]), spot = (c, k, [x, y, w, h]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#${c})" opacity="${k}"/>`, soft = (id, c) => `<radialGradient id="${id}">${[1, .82, .5, .2, 0].map((k, i) => `<stop offset="${i / 4}" stop-color="${c}" stop-opacity="${k}"/>`).join('')}</radialGradient>`;
    return `${soft('hl', '#000')}${soft('wm', '#ffc46b')}<linearGradient id="fl" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="330" y2="438"><stop stop-color="#7a7a7a" stop-opacity="0"/><stop offset="1" stop-color="#7a7a7a"/></linearGradient>
      <mask id="sh" maskUnits="userSpaceOnUse" x="-800" y="-640" width="2400" height="1600">${all('fill="#fff"')}${spot('hl', .85, [400, 290, 520, 330])}${L.map(l => spot('hl', .95, l)).join('')}<rect x="-800" y="330" width="2400" height="630" fill="url(#fl)"/></mask>
      ${all('class="shade" fill="#a07092" mask="url(#sh)"')}<g class="shine">${L.map(l => spot('wm', .5, l)).join('')}</g>`;
  }
  function scene(o) {
    const season = when(o.month), find = o.owned.includes(SEASON[season]) ? live(SEASON[season]) : '', on = l => items.filter(i => i.layer === l && i.id !== 'rug' && o.owned.includes(i.id)).map(i => live(i.id)).join('');
    return `<svg class="art" viewBox="${o.tall ? '20 -215 760 730' : '0 0 800 440'}" role="img" aria-label="${o.label}"><clipPath id="wc"><circle cx="150" cy="180" r="75"/></clipPath><radialGradient id="gw"><stop stop-color="#ffeeb0" stop-opacity=".8"/><stop offset="1" stop-color="#ffd76f" stop-opacity="0"/></radialGradient>${img(o.tall ? 'bg-tall' : 'bg')}<g clip-path="url(#wc)">${img('sky-' + o.sky)}${img('hills-' + season)}${drift(season)}${o.sky === 'night' ? '<rect x="70" y="200" width="160" height="60" fill="#262a63" opacity=".45"/>' : ''}</g>${img('window')}
    ${o.owned.includes('frame') ? live('frame') : ''}${o.owned.includes('rug') ? live('rug') : ''}${sun(o.sky)}${on(0)}${season === 'winter' ? '' : find}${img('nest-back')}<g transform="translate(400 368)"><g id="pet">${o.treat ? eat(o.treat, worn(o)) : pet(o.mood, worn(o))}</g></g>${img('nest')}${on(1)}${o.tall && o.owned.includes('moon') ? '<path d="M300 2V-186" stroke="#4a2a2f" stroke-width="1.5" opacity=".7"/>' : ''}${shade(o)}${on(2)}${season === 'winter' ? find : ''}</svg>`;
  }
  return { nut, pet, items, scene, woods, url, when, SEASON, WEAR };
})();
