// The rules of the slip: what a choice costs, what does not go together, and what it does to the drawing. way.mjs runs this same file for
// the page as it is sent, and for the pairs that show the drawing whole. picks: { length: '180', wood: 'oak' }
Way.slip = x => {
  const start = { ...Object.fromEntries(x.choices.map(c => [c.id, c.options[0].id])), ...x.start }, option = (c, picks) => c.options.find(o => o.id === picks[c.id]) || c.options[0];
  const costs = (c, picks) => { const { price } = option(c, picks); return +(typeof price === 'object' ? price[picks[c.by]] : price) || 0; };
  const sum = picks => x.choices.reduce((n, c) => n + costs(c, picks), 0) + (x.always || []).reduce((n, a) => n + (+a[1] || 0), 0), more = (picks, next) => +(sum(next) - sum(picks)).toFixed(3);
  const against = picks => (x.never || []).filter(r => r.of.every(q => { const [c, o] = q.split('.'); return picks[c] === o; }));
  // of a choice the groups of its other options are hidden; colors are laid over the drawing
  const dress = picks => {
    const groups = {}, colors = {}, now = x.choices.map(c => [c, option(c, picks)]); for (const [, o] of now) for (const id of o.show || []) groups[id] = 'display:inline';
    for (const [c, o] of now) for (const id of [...(o.hide || []), ...c.options.flatMap(q => q.show || []).filter(id => !o.show?.includes(id))]) groups[id] = 'display:none';
    for (const [, o] of now) for (const [k, v] of Object.entries(o.paint || {})) if (k[0] === '#') groups[k] = `${groups[k] || ''};--dye:${v}`; else colors[k] = v; return { groups, colors };
  };
  // The ids stand alone, because inside <use> a rule with the names of what is outside does not hold; a choice wins over what the drawing says of itself.
  const paint = picks => { const { groups, colors } = dress(picks); const css = (at, list) => `${at}{${list.map(s => `${s}!important`).join(';')}}`; return css('.build .draw svg', Object.entries(colors).map(c => c.join(':'))) + Object.entries(groups).map(([id, own]) => css(`[id=${JSON.stringify(id.slice(1))}]`, own.split(';').filter(Boolean))).join(''); };
  return { start, option, costs, sum, more, against, dress, paint };
};
