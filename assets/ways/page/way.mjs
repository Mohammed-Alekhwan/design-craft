// The clear page: everything a customer asks, in order. Never a lesser choice.
export default {
  id: 'page', name: { en: 'The clear page', ar: 'الصفحة الواضحة', de: 'Die klare Seite', fr: 'La page claire', es: 'La página clara' }, first: true, scripts: [],
  line: {
    en: 'Everything a customer asks, answered in order on one page: what it is, what it costs, why you, how to reach you.',
    ar: 'كل ما يسأل عنه الزبون، بترتيبه وفي صفحة واحدة: ما هو، وكم سعره، ولماذا أنتم، وكيف يصل إليكم.',
    de: 'Alles, was Kunden fragen, der Reihe nach auf einer Seite beantwortet: was es ist, was es kostet, warum Sie, wie man Sie erreicht.',
    fr: 'Tout ce qu’un client demande, dans l’ordre et sur une seule page : ce que c’est, ce que ça coûte, pourquoi vous, comment vous joindre.',
    es: 'Todo lo que pregunta un cliente, respondido en orden y en una sola página: qué es, cuánto cuesta, por qué este negocio, cómo contactar.',
  },
  answers: 'Can I trust you? And every question that is answered in one sentence.', fits: ['site', 'shop', 'place', 'work', 'software', 'event'],
  needs: 'nothing special', not: ['the visitor’s real question is a number, a choice among many, or what is on today: then another way answers faster'],
  asks: {
    en: 'Prices or a range, and two or three true reasons to choose you.',
    ar: 'الأسعار أو مدى السعر، وسببان أو ثلاثة حقيقية لاختياركم.',
    de: 'Preise oder eine Spanne, dazu zwei oder drei wahre Gründe, sich für Sie zu entscheiden.',
    fr: 'Des prix ou une fourchette, et deux ou trois vraies raisons de vous choisir.',
    es: 'Precios o un margen, y dos o tres razones verdaderas para elegir su negocio.',
  },
  cost: 'The least of all: quick to read, nothing to keep up, works the same everywhere.',
  looks: ['any'], phone: 'The same page in one column.',
  without: 'Complete without a script, without movement, by keyboard and for listeners.',
  words: { en: {}, ar: {}, de: {}, fr: {}, es: {} },
  data: `"page": { "parts": [ { "title": "a question or an answer", "text": "one to three sentences", "list": [["name", "price or note"]], "picture": "oven.jpg" } ] }
  Two to four parts. Each has a text, a list or one picture, or more than one of these. For the menu they are #part-1, #part-2 ...: "menu": [["Prices", "#part-1"], "Find us"].
  All its words stand in index.html, nowhere else. "hours" are not used here: write them into "facts".`,
  reads: { '': 'parts', parts: 'title text list picture' },
  check(x) {
    const bad = [], P = [].concat(x.parts || []), word = v => typeof v === 'string' || typeof v === 'number', row = r => word(r) || Array.isArray(r) && word(r[0]) && (r[1] == null || word(r[1])) && ([undefined, null, false, '', 'example'].includes(r[2]) || typeof r[2].example === 'boolean') && r.length < 4;
    if (!(P.length > 1 && P.every(p => p.title && (p.text || p.list?.length || p.picture)))) bad.push('"page" needs "parts": two to four, each with a title and a text, a list or a picture');
    for (const [i, p] of P.entries()) { const odd = !p.list ? [] : Array.isArray(p.list) ? p.list.filter(r => !row(r)) : [p.list];
      if (odd.length) bad.push(`"page": "list" of part ${i + 1} cannot show ${JSON.stringify(odd[0])}. A row is ["name", "price or note"], or a text alone`); if (p.picture && typeof p.picture !== 'string') bad.push(`"page": "picture" of part ${i + 1} takes one file, here stands ${JSON.stringify(p.picture)}`); }
    return bad;
  },
  keep: () => undefined,
  html({ data, look, esc, say, load, tag, note, number }) {
    // a number alone says no currency: it is written in the numerals of the page, and the tool asks what it is
    const value = r => typeof r[1] !== 'number' ? r[1] || '' : (note(`"page": ${r[1]} beside "${r[0]}" stands there without a currency. A price in a list is written as people read it, in quotes: "£47.50"`), number(r[1], { useGrouping: 'min2' }));
    return `<section class="way plain" id="way" data-way="page">${data.parts.map((p, i) => `
<article id="part-${i + 1}"><h2>${esc(p.title)}</h2><div>${p.text ? `<p>${say(p.text)}${p.list ? '' : tag(p, p.text)}</p>` : ''}${p.list ? `<ul>${p.list.map(r => [].concat(r)).map(r => [r, value(r)]).map(([r, v]) => `<li><span>${say(r[0])}${tag(r[2] ? r : p, v)}</span>${v ? `<b>${say(v)}</b>` : ''}</li>`).join('')}</ul>` : ''}${p.picture ? `<figure${look.more.behind !== 'transparent' && /\.svg$/i.test(p.picture) ? ' class="plate"' : ''}>${load(p.picture)}</figure>` : ''}</div></article>`).join('')}
</section>`;
  },
};
