// What the client said, as the pages say it: prices, the language, the words of each way.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
export default async ({ ok, dc, tmp, root }) => {
  const { context, page, resolve } = await import(pathToFileURL(root + '/assets/ways/frame.mjs').href), clean = s => s.replace(/[\u00a0\u200e\u200f]/g, ' ');
  const about = (d, way = 'cases') => context(resolve({ look: 'quiet', way }), { brand: 'Kiln', title: 'Bread', action: 'Order', ...d }), said = (price, sum, more = {}) => clean(about({ items: [['a', price]], cases: { jobs: [{ price: sum }] }, ...more }).money(sum));
  // ---- how a price is written: only the currency beside the number, never the words around it
  const want = [['£60', 1480, '£1,480'], ['from £60', 180, '£180'], ['desde 60 €', 180, '180 €'], ['£30 per person', 180, '£180'], ['5–10 €', 180, '180 €'], ['من 7,900 ج.م', 9200, '9,200 ج.م'], ['٧٬٩٠٠ ج.م', 9200, '٩٬٢٠٠ ج.م'],
    ['US$ 60', 59.9, 'US$ 59.90'], ['60 kr', 59.5, '59.50 kr'], ['18.500 د.ك', 65, '65 د.ك'], ['18.000 د.ك', 65, '65.000 د.ك'], ['KD 7', 18.5, 'KD 18.500'], ['12.50 JD', 18.5, '18.50 JD']], wrong = want.map(([p, n, s]) => [p, said(p, n), s]).filter(([, a, b]) => a !== b);
  ok('prices keep the currency and the decimals of the client, and nothing else', !wrong.length, wrong.map(w => w.join(' | ')).join('\n'));
  const no = ['free under 18', '6 weeks', '6 to 10', '1987', 'TOP 10', 'Free'].filter(p => !about({ items: [['a', p]], cases: { jobs: [{ price: 5 }] } }).unpriced); ok('a number without a currency is no price', !no.length && !about({ items: [['a', 'free under 18'], ['b', 'from £5']], cases: { jobs: [{ price: 5 }] } }).unpriced, no.join());
  { const read = about({ items: [['a', '12 €']] }).read, kd = about({ money: '{n} KD' }).read, got = ['1,200', '1.200', '87.5', '87,5', '٨٧٫٥', '1.200,50', '0.125'].map(s => +read(s)).concat(+kd('38.500 KD')).join(); ok('typed numbers mean what people mean', got === '1200,1200,87.5,87.5,87.5,1200.5,0.125,38.5', got); }
  // ---- the language decides the direction, not a word in the headline
  { const way = d => { const { lang, rtl } = about(d); return lang + rtl; }, got = [way({ lang: 'ar', title: 'Hamra Watch Repair' }), way({ lang: 'en', title: 'Say مرحبا tonight' }), way({ title: 'Say مرحبا by the end of the evening' }), way({ title: 'Hamra', text: 'نصلح ساعتك في يوم واحد' }), way({ lang: 'he' })].join(); ok('lang decides the direction of the page, without it the letters of all words', got === 'artrue,enfalse,enfalse,artrue,hetrue', got); }
  // ---- "ui" is for all pages, the words of a way stand in its own part
  { const t = about({ ui: { first: 'Our tip', where: 'Find us' }, today: { ui: { gone: 'Missed it.' } } }, 'today').t; ok('the words of the chooser never end up on the page of a way', t('first') !== 'Our tip' && t('where') === 'Find us' && t('gone') === 'Missed it.', [t('first'), t('where'), t('gone')].join(' | ')); }
};
