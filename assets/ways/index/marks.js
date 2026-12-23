// Where a name is filed: "The Moonstone" under M, «الطلح» under ط. way.mjs runs this for the page, and the page itself runs it again,
// so its letters stay right when a name is added or taken out there.
Way.article = /^(the|an?|der|die|das|le|la|les|el|los|las)\s+(?=\S)|^l[’'](?=\S)/i;
Way.filed = name => name.replace(Way.article, '').replace(/^ال(?=\S{2})/, '');
// The letters at the edge, several on one mark where a letter has few names, never more than seven marks. i: the first name of a mark
// É stands under E, but Å and Ö are letters of their own in Swedish: whether an accent counts is up to the language, as in the order of the names
Way.marks = (names, locale) => {
  const { compare } = new Intl.Collator(locale, { sensitivity: 'base' }), under = s => { const c = ([...Way.filed(s).normalize().replace(/^aa/i, a => compare(a, 'å') ? a : 'Å')][0] || '').replace(/[آأإ]/, 'ا'), bare = c.normalize('NFD').replace(/\p{M}/gu, ''); return (compare(c, bare) ? c : bare).toLocaleUpperCase(locale); };
  const g = []; names.forEach((s, i) => { const l = under(s); g.at(-1)?.l === l ? g.at(-1).n++ : g.push({ l, i, n: 1 }); });
  const out = [], fair = names.length / 7; for (const x of g) { const o = out.at(-1); if (o && (out.length === 7 || Math.abs(o.n + x.n - fair) <= Math.abs(o.n - fair))) { o.to = x.l; o.n += x.n; } else out.push({ from: x.l, to: x.l, i: x.i, n: x.n }); }
  return out.map(({ from, to, i }) => ({ i, label: from === to ? from : `${from}–${to}` }));
};
