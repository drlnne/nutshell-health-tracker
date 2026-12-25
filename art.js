// The burrow, assembled from paintings in img/ (made by paint/art.py). Scene space is 800 x 440.
const ART = (() => {
  const B = { 'squirrel-awake': [-112, -242, 288, 272], 'squirrel-drowsy': [-112, -242, 288, 272], 'squirrel-sleep': [-112, -242, 288, 272], 'nest-back': [244, 318, 324, 134], nest: [244, 318, 324, 134], window: [50, 80, 214, 214], bg: [-800, 0, 2400, 940],
    lights: [0, 16, 800, 96], tea: [536, 264, 164, 140], fern: [4, 236, 176, 168], rug: [148, 358, 504, 86], quilt: [264, 340, 272, 110], shelf: [562, 134, 210, 104], lamp: [590, 200, 264, 256], record: [158, 252, 118, 140], moon: [240, 0, 124, 158], snail: [524, 358, 120, 80] };
  const url = n => `img/${n}.webp`, img = n => { const [x, y, w, h] = B[n] || [74, 104, 152, 152]; return `<image href="${url(n)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`; };
  const nut = `<img src="${url('nut')}" alt="" width="24" height="24">`, pet = mood => `<g class="br">${img('squirrel-' + mood)}</g>`;
  // layer: 0 behind the nest, 1 in front of it, 2 glowing, so it stays bright when the room dims
  const items = [['rug', 'Round rug', 25, 0], ['lights', 'String lights', 10, 2], ['tea', 'Tea for two', 15, 0], ['fern', 'Potted fern', 20, 0], ['quilt', 'Patchwork quilt', 30, 1], ['shelf', 'Bookshelf', 40, 0], ['lamp', 'Mushroom lamp', 50, 2], ['record', 'Record player', 60, 0], ['moon', 'Moon mobile', 75, 2], ['snail', 'Snail flatmate', 100, 1]].map(([id, name, cost, layer]) => ({ id, name, cost, layer }));
  const when = m => [11, 0, 1].includes(m) ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';
  // the woods for walks: two painted strips that scroll forever while #scene has the class `go`; found hazelnuts are added to #found
  const woods = o => `<div class="woods" role="img" aria-label="${o.label}">${['far', 'near'].map(l => `<div class="ly ${l}" style="background-image:url(${url(`woods-${l}-${when(o.month)}`)})"></div>`).join('')}<div class="run"><img class="r1" src="${url('squirrel-run1')}" alt=""><img class="r2" src="${url('squirrel-run2')}" alt=""></div><img class="sit br" src="${url('squirrel-awake')}" alt=""><i class="dim ${o.sky}"></i><div id="found"></div></div>`;
  function scene(o) {
    const season = when(o.month), on = l => items.filter(i => i.layer === l && o.owned.includes(i.id)).map(i => img(i.id)).join('');
    return `<svg class="art" viewBox="0 0 800 440" role="img" aria-label="${o.label}"><clipPath id="wc"><circle cx="150" cy="180" r="75"/></clipPath>${img('bg')}<g clip-path="url(#wc)">${img('sky-' + o.sky)}${img('hills-' + season)}${o.sky === 'night' ? '<rect x="70" y="200" width="160" height="60" fill="#262a63" opacity=".45"/>' : ''}</g>${img('window')}
    ${on(0)}${img('nest-back')}<g transform="translate(400 368)">${pet(o.mood)}</g>${img('nest')}${on(1)}<rect class="dim ${o.sky}" x="-800" width="2400" height="940"/>${on(2)}</svg>`;
  }
  return { nut, pet, items, scene, woods, url };
})();
