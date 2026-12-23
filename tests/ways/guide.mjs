// A few questions, one answer: no way through the questions ends empty or against the first answer, and the list in the page is enough for a new name.
import fs from 'node:fs';
const all = `const x = Way.info.data, told = { ways: 0, empty: 0, against: 0 }, go = a => { const r = Way.sift(x, a); if (r.next) { r.next.answers.forEach((w, i) => go({ ...a, [r.next.id]: i })); return; } told.ways++; if (!r.left.length) told.empty++;
  for (const q of x.ask) if (a[q.id] != null) q.answers.forEach((w, i) => { if (Way.sift(x, { ...a, [q.id]: i }).all[0].miss.includes(x.ask[0])) told.against++; }); }; go({}); (told.ways > 20) + ' ' + told.empty + ' ' + told.against`;
export default async ({ ok, tmp, twice }) => {
  ok('guide: the script that measures waits for the stylesheet, in Safari too', /style\.css"><script>\/\*[^<]*<\/script><script src="way\.js"/.test(fs.readFileSync(`${tmp}/start/guide-en/index.html`, 'utf8')));
  for (const lang of ['en', 'ar']) { const r = await twice(['try', `${tmp}/start/guide-${lang}/index.html`, '--at', '390x844', '--out', 'guide', `js ${all}`]); ok(`guide: every way through the questions of the example fits somebody (${lang})`, /-> "true 0 0"/.test(r.out), r.all); }

  // somebody writes one entry into the list and nothing else: a long name, without a price
  const page = `${tmp}/start/guide-own`; fs.cpSync(`${tmp}/start/guide-en`, page, { recursive: true }); const html = fs.readFileSync(`${page}/index.html`, 'utf8'), li = '<li id="usuba" data-for="cut: veg; board: small"><div class="part"></div><div><h3><a href="#usuba">Hand-forged Usuba with walnut handle</a></h3><p>Carbon steel.</p></div></li>';
  fs.writeFileSync(`${page}/index.html`, html.replace(/<li id="nakiri"[\s\S]*?<\/li>/, li));
  const own = await twice(['try', `${page}/index.html`, '--at', '390x844', '--out', 'guide', "js const names = Way.$$('.names a').map(a => a.textContent); [names.length, names.some(n => /Usuba/.test(n)), names.includes('Nakiri'), document.querySelector('.all .n').textContent].join(' ')",
    "js Way.$$('.names a').find(a => /Usuba/.test(a.textContent)).click(); const a = document.querySelector('.names a'), size = e => parseFloat(getComputedStyle(e).fontSize); [size(a) >= 28 && Way.$$('.first :is(h1,p,b,li)').every(e => e === a.parentElement || size(e) <= size(a)), a.getBoundingClientRect().right <= innerWidth, document.body.textContent.includes('Hand-forged Usuba with walnut handle.'), /\\(\\)/.test(document.body.textContent)].join(' ')",
    "js Way.$$('.all h3 span').filter(e => e.getBoundingClientRect().right > innerWidth).length + ' cut'"]);
  ok('guide: one entry in the list is enough for the wall, the count and the questions', /-> "14 true false 14"/.test(own.out) && !/error/i.test(own.out), own.all);
  ok('guide: a long name is the largest on a phone, and without a price the request has no empty brackets', /-> "true true true false"/.test(own.out), own.all);
  ok('guide: every price of the list stays on the screen of a phone', /-> "0 cut"/.test(own.out), own.all);

  const tap = "const b = document.querySelector('.answers button'), r = b.getBoundingClientRect(), tap = () => document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))";
  const quick = await twice(['try', `${tmp}/start/guide-en/index.html`, '--at', '390x844', '--out', 'guide', `js ${tap}; tap(); tap(); Object.keys(history.state.guide.a).length + ' answered'`, 'wait 300', 'click Smaller', 'click Washed', 'click Up to', "js const go = document.querySelector('.ask .btn').getBoundingClientRect(); [document.querySelector('.names').textContent, document.querySelector('.price').textContent, go.bottom <= innerHeight, Way.$$('.out .no').length === Way.$$('.out li').length].join(' ')"]);
  ok('guide: the second tap of a quick finger is no answer', /-> "1 answered"/.test(quick.out), quick.all); ok('guide: the answer stands there with its price and button, and only what does not fit is struck out', /-> "Nakiri £89 true true"/.test(quick.out), quick.all);
};
