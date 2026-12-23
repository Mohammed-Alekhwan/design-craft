// Where a name is filed: "The Moonstone" under M, «الطلح» under ط. way.mjs runs this for the page, and the page itself runs it again,
// so its letters stay right when a name is added or taken out there.
Way.article = /^(the|an?|der|die|das|le|la|les|el|los|las)\s+(?=\S)|^l[’'](?=\S)/i;
Way.filed = name => name.replace(Way.article, '').replace(/^ال(?=\S{2})/, '');
// The letters at the edge, several on one mark where a letter has few names, never more than seven marks. i: the first name of a mark
Way.marks = names => {
  const plain = c => c.normalize('NFD').replace(/[\u0300-\u036f\u0653-\u0655]/g, '').toUpperCase(), g = []; names.forEach((s, i) => { const l = plain([...Way.filed(s)][0] || ''); g.at(-1)?.l === l ? g.at(-1).n++ : g.push({ l, i, n: 1 }); });
  const out = [], fair = names.length / 7; for (const x of g) { const o = out.at(-1); if (o && (out.length === 7 || Math.abs(o.n + x.n - fair) <= Math.abs(o.n - fair))) { o.to = x.l; o.n += x.n; } else out.push({ from: x.l, to: x.l, i: x.i, n: x.n }); }
  return out.map(({ from, to, i }) => ({ i, label: from === to ? from : `${from}–${to}` }));
};
