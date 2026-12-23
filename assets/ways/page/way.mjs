// The clear page: everything a customer asks, in order. Never a lesser choice.
export default {
  id: 'page', name: 'The clear page', ar: 'الصفحة الواضحة', first: true, scripts: [],
  line: 'Everything a customer asks, answered in order on one page: what it is, what it costs, why you, how to reach you.',
  arLine: 'كل ما يسأل عنه الزبون، بترتيبه وفي صفحة واحدة: ما هو، وكم سعره، ولماذا أنتم، وكيف يصل إليكم.',
  answers: 'Can I trust you? And every question that is answered in one sentence.', fits: ['site', 'shop', 'place', 'work', 'software', 'event'],
  needs: 'nothing special', not: ['the visitor’s real question is a number, a choice among many, or what is on today: then another way answers faster'],
  asks: { en: 'Prices or a range, and two or three true reasons to choose you.', ar: 'الأسعار أو مدى السعر، وسببان أو ثلاثة حقيقية لاختياركم.' },
  cost: 'The least of all: quick to read, nothing to keep up, works the same everywhere.',
  looks: ['any'], phone: 'The same page in one column.',
  without: 'Complete without a script, without movement, by keyboard and for listeners.', parts: ['section'],
  words: { en: {}, ar: {}, de: {}, fr: {}, es: {} },
  data: `"page": { "parts": [ { "title": "a question or an answer", "text": "one to three sentences", "list": [["name", "price or note"]], "picture": "oven.jpg" } ] }
  Two to four parts. Each has a text, a list, a picture of its own, or several of them.`,
  check: x => (x.parts || []).length > 1 && x.parts.every(p => p.title && (p.text || p.list || p.picture)) ? [] : ['"page" needs "parts": two to four, each with a title and a text or a list. The clear page is shown with the same care as the others'],
  html: ({ data, esc, load }) => `<section class="way plain" id="way" data-way="page">${data.parts.map((p, i) => `
<article id="part-${i + 1}"><h2>${esc(p.title)}</h2><div>${p.text ? `<p>${esc(p.text)}</p>` : ''}${p.list ? `<ul>${p.list.map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join('')}</ul>` : ''}${p.picture ? `<figure>${load(p.picture)}</figure>` : ''}</div></article>`).join('')}
</section>`,
};
