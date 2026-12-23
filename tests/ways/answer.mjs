// The answer first: dinars keep their three decimals, a typed number means what people mean.
import fs from 'node:fs';
export default async ({ ok, tmp, twice }) => {
  const d = JSON.parse(fs.readFileSync(`${tmp}/answer-en/choice.json`, 'utf8')); delete d.money; delete d.answer.spread; delete d.answer.round; d.items = [['A van for a day', '38.500 KD']]; d.answer.base[1] = 18.5; d.answer.blanks.boxes = { label: 'Boxes', count: [0, 500], start: 20, each: .25, forms: { one: '{n} box', other: '{n} boxes' } }; d.answer.say = d.answer.say.replace('{stairs}', '{stairs} and {boxes}');
  fs.writeFileSync(`${tmp}/answer-en/dinar.json`, JSON.stringify(d)); const made = await twice(['styles', 'take', '1', `${tmp}/answer-en/dinar.json`, '--to', 'start/answer-dinar']);
  ok('answer: amounts have three decimals in dinars', !made.code && /"money": "\{n\}\u00a0KD",\n"cents": 3/.test(fs.readFileSync(`${tmp}/start/answer-dinar/index.html`, 'utf8')), made.all);
  const now = "js [document.querySelector('.told .sum').textContent, document.querySelector('input[aria-label=Boxes]').value].join(' ')", r = await twice(['try', `${tmp}/start/answer-dinar/index.html`, '--at', '1440x900', '--out', 'dinar', now, 'type Boxes = 87.5', 'press Tab', 'wait 900', now]), sums = [...r.out.matchAll(/-> "(\d+\.\d{3})\u00a0KD (\d+)"/g)];
  ok('answer: 87.5 typed is 88, not 875, and the sum follows', sums.length === 2 && sums[1][2] === '88' && (sums[1][1] - sums[0][1]).toFixed(3) === '17.000', r.all);
};
