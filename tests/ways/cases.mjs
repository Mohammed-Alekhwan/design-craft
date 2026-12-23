// Jobs like yours: the three moments of the preview show three jobs, and prices keep their cents.
import fs from 'node:fs';
export default async ({ ok, tmp, twice }) => {
  const d = JSON.parse(fs.readFileSync(`${tmp}/cases-en/choice.json`, 'utf8')); delete d.money; d.items = [['A small job', 'desde 60 €']]; d.cases.jobs.forEach(j => { j.price += .9; }); fs.writeFileSync(`${tmp}/cases-en/cents.json`, JSON.stringify(d));
  const made = await twice(['styles', 'take', '1', `${tmp}/cases-en/cents.json`, '--to', 'start/cases-cents']); const r = await twice(['try', `${tmp}/start/cases-cents/index.html`, '--at', '1440x900', '--out', 'cents', "js const seen = [1, 2, 3].map(k => (Way.show(k), document.querySelector('.on h2').textContent)); [new Set(seen).size, document.querySelector('.on .price').textContent, document.querySelector('output').textContent].join(' | ')"]);
  ok('cases: three moments show three jobs; a finished job has its price, the wish is whole', !made.code && /-> "3 \| [^"|]*\.90\u00a0€[^"|]* \| [\d,]+\u00a0€"/.test(r.out), made.all + r.all);
};
