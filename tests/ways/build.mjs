// Build yours: the sum on the slip is the sum that is sent.
import fs from 'node:fs';
export default async ({ ok, tmp, twice }) => {
  const d = JSON.parse(fs.readFileSync(`${tmp}/build-en/choice.json`, 'utf8')); delete d.money; d.items = [['For children', 'free under 12'], ['A coat of oil', 'from £12.50']];
  for (const o of d.build.choices[0].options) o.price += .2; d.build.always = [['Delivery', 4.45]]; fs.writeFileSync(`${tmp}/build-en/pence.json`, JSON.stringify(d));
  const made = await twice(['styles', 'take', '1', `${tmp}/build-en/pence.json`, '--to', 'start/build-pence']), html = made.code ? '' : fs.readFileSync(`${tmp}/start/build-pence/index.html`, 'utf8');
  ok('build: prices have their pence on the page itself, and £ comes from the price', /"money": "£\{n\}",\n"cents": 2/.test(html) && /<b class="sum">4\.45<\/b>/.test(html), made.all);
  const r = await twice(['try', `${tmp}/start/build-pence/index.html`, '--at', '390x844', '--out', 'pence', `js const sum = document.querySelector('.total b').textContent, box = document.querySelector('.order p').textContent, rows = [...document.querySelectorAll('.sum')].map(b => Math.round(b.textContent.replace(/[^\\d.−]/g, '').replace('−', '-') * 100) || 0).reduce((a, b) => a + b, 0); [sum, /^£[\\d,]+\\.\\d\\d$/.test(sum) && box.includes(sum), rows === Math.round(sum.replace(/[^\\d.]/g, '') * 100)].join(' ')`]);
  ok('build: rows, total and request agree to the penny', /-> "£[\d,]+\.65 true true"/.test(r.out), r.all);
};
