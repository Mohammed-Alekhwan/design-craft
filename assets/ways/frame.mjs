// What every page of "design-craft styles" is made of: colors, letters, the first screen of a look, and the frame that a
// way (how the site works) stands in. The preview in the chooser and the starter that "styles take --to" writes are one page.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { looks } from '../looks/looks.mjs';
import { ways } from './ways.mjs';
import { town } from './hours.mjs';
import { again, alone } from './drawing.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const kit = path.join(here, '..', '..', 'kit', 'assets');
const text = f => fs.readFileSync(path.join(here, f), 'utf8').trim();
const files = {
  'Instrument Sans': ['fonts/instrument-sans', '400 700'], 'Public Sans': ['fonts/public-sans', '100 900'], 'Figtree': ['fonts/figtree', '300 900'],
  'Familjen Grotesk': ['fonts/familjen-grotesk', '400 700'], 'Anton': ['lettering/anton', '400'], 'Bricolage Grotesque': ['lettering/bricolage-grotesque', '200 800'],
  'Jost': ['lettering/jost', '100 900'], 'Newsreader': ['lettering/newsreader', '400'], 'Tenor Sans': ['lettering/tenor-sans', '400'], 'Anybody': ['poster/anybody', '100 900', '50% 150%'],
};
// Who draws the letters that a face lacks: for Cyrillic and Greek a partner with the same voice, which also has the Vietnamese ones; for every other
// script Noto, with serifs too. After each partner stands what the face can do itself, then the weight if it is another one.
const partners = {
  'Instrument Sans': ['Commissioner'], 'Public Sans': ['Commissioner', 'vi'], 'Figtree': ['Manrope'], 'Familjen Grotesk': ['Manrope', 'vi'], 'Anton': ['Sofia Sans Extra Condensed', 'vi', 800], 'Bricolage Grotesque': ['Geologica', 'vi'],
  'Jost': ['Geologica', 'Cyrl'], 'Newsreader': ['Literata', 'vi'], 'Tenor Sans': ['Commissioner', 'Cyrl'], 'Anybody': ['Roboto Flex', 'vi'],
}, noto = { Hebr: 'Hebrew', Geor: 'Georgian', Armn: 'Armenian', Jpan: 'JP', Kore: 'KR', Hans: 'SC', Hant: 'TC', Thai: 'Thai', Deva: 'Devanagari', Beng: 'Bengali', Taml: 'Tamil', Telu: 'Telugu', Knda: 'Kannada', Mlym: 'Malayalam', Gujr: 'Gujarati', Guru: 'Gurmukhi', Sinh: 'Sinhala', Khmr: 'Khmer', Laoo: 'Lao', Mymr: 'Myanmar', Ethi: 'Ethiopic' };
// What to ask Google Fonts for. A wrong range makes the whole family disappear.
const online = {
  'Commissioner': 'wght@100..900', 'Manrope': 'wght@200..800', 'Geologica': 'wght@100..900', 'Sofia Sans Extra Condensed': 'wght@1..1000', 'Literata': 'opsz,wght@7..72,200..900', 'Roboto Flex': 'opsz,wdth,wght@8..144,25..151,100..1000',
  'Instrument Sans': 'wght@400..700', 'Public Sans': 'wght@100..900', 'Figtree': 'wght@300..900', 'Familjen Grotesk': 'wght@400..700', 'Anton': '', 'Bricolage Grotesque': 'wght@200..800',
  'Jost': 'wght@100..900', 'Newsreader': 'wght@200..800', 'Tenor Sans': '', 'Anybody': 'wdth,wght@50..150,100..900',
  'IBM Plex Sans Arabic': 'wght@400;500;600;700', 'Lalezar': '', 'Alexandria': 'wght@100..900', 'Noto Kufi Arabic': 'wght@100..900', 'Noto Sans Arabic': 'wght@100..900', 'Amiri': 'wght@400;700',
  'Kufam': 'wght@400..900', 'Baloo Bhaijaan 2': 'wght@400..800', 'El Messiri': 'wght@400..700', 'Almarai': 'wght@400;700;800', 'Fustat': 'wght@200..800', 'Changa': 'wght@200..800',
  'Reem Kufi': 'wght@400..700', 'Mada': 'wght@200..900', 'Readex Pro': 'wght@160..700', 'Marhey': 'wght@300..700', 'Vazirmatn': 'wght@100..900',
};
export const fail = t => { console.error('design-craft styles: ' + t); process.exit(2); };
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const D = '\\d\\u0660-\\u0669\\u06f0-\\u06f9', phone = new RegExp(`\\u202d?(?<![${D}+.,/-]|:(?!\\+))(?:(?:\\+[${D}]{1,3}[ \\u00a0]?(?:\\(0\\)[ \\u00a0]?)?[${D}]{1,4}|(?<![${D}][ \\u00a0])\\(?0(?!0)(?:[${D}]{2,4}|[${D}](?=\\)?[ \\u00a0]/[ \\u00a0](?:[ \\u00a0-]?[${D}]){4,7}(?![ \\u00a0-]?[${D}]))|(?<![^\\s.,:;(/|][ \\u00a0]\\(?0)[${D}](?=\\)?[ \\u00a0]/[ \\u00a0](?:[ \\u00a0-]?[${D}]){8,9}(?![ \\u00a0-]?[${D}]))))\\)?[ \\u00a0]/[ \\u00a0](?!0)[${D}][${D} \\u00a0-]{3,}(?:[${D}][ \\u00a0]?[–—][ \\u00a0]?(?=[${D}]{1,4}(?![${D}]|[ \\u00a0]?[-–—:.a-zA-Z\\u0621-\\u064a]))[${D}]{0,3})?|\\+?\\(?[${D}][${D} ()\\u00a0-]{6,})[${D}](?![${D}.,:/-]*[${D}])\\u202c?`, 'g');
const latin = s => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, c => c.charCodeAt(0) & 15), bare = s => latin(s).replace(/[\u200e\u200f\u202a-\u202e]/g, '');
// what a phone calls: the 0 of +44 (0)7700 ... and +90 (0212) ... is for calls inside the country. In some countries it belongs to the number,
// and in +38 (044) or +2 (010) to the code of the country: only behind a whole code does it go
const zero = '(?!39|225|226|229|24[12]|37[89])(?:[17]|2[07]|3[0-469]|4[013-9]|5[1-8]|6[0-6]|8[1246]|9[0-58]|(?:2[1-689]|3[578]|42|5[09]|6[7-9]|8[0578]|9[679])\\d)', dial = s => bare(s).replace(new RegExp(`^(\\(?(?:\\+|00[ \u00a0]?)${zero})\\)?(?:[ \u00a0-]\\(?|\\()0([\\d \u00a0]*)\\)?`), '$1$2').replace(/[^\d+]/g, '');
// Hours behind a number are none of its digits: "0221 987654 9-17 Uhr", "050 123 4567 24h", "01632 960142 9 to 5".
// But "22-11" and "12 bis 18" may begin with the last pair of a number written in pairs: "+90 212-860-22-11", "030 12 34 56 12 bis 18 Uhr"
const HOUR = '(?:[01]?\\d|2[0-4])(?:[:.]\\d\\d)?', hours = new RegExp(`(?<=(?:\\d\\D*){7})[\\s,;(–-]+${HOUR}\\s?(?:/7|(?:h|hrs?|hours|uhr|std|horas|heures|ساعة|ساعات|صباح\\p{L}*|مساء\\p{L}*|ص|م)(?!\\p{L})|[ap]\\.?m\\.?(?=\\s*(?:$|[-–,;)]|to ))|(?:to|until|bis|a|à|às|tot|do|до|حتى|الى|إلى)\\s${HOUR}(?!\\d)|[-–]\\s?${HOUR}\\s?(?:h|uhr|ساعة|[ap]\\.?m)(?!\\p{L})|(?<=(?:\\d\\D*){11})[-–]\\s?(?!0(?!\\d))${HOUR}(?![\\d-]|\\s\\d))`, 'iu');
const cut = s => { const t = latin(s), m = hours.exec(t), pair = m && (/^-\d+-/.test(m[0]) || /^[ \u00a0-]\d\d\D/.test(m[0]) && (/[-–]\s?\d+$/.test(m[0]) ? /\D\d\d\d?$/ : /(?:to|until|bis|a|à|às|tot|do|до|حتى|الى|إلى)\s[\d:.]+$|[صم]$/i.test(m[0]) ? /\D\d\d$/ : /(?!)/).test(t.slice(0, m.index))); return m && !pair ? [s.slice(0, m.index), m[0].length] : [s, 0]; };
// (01632) 960142 begins with a bracket of its own; in "ring us (01632 960142)" it belongs to the words around. What opens behind the number is a note, "(8-17 h)", or a second number
const phones = (s, fn) => s.replace(phone, (all, i, whole) => { const [first, more] = cut(whole.slice(i)), m = all.slice(0, first.length).replace(new RegExp(`(?<=[${D})][ \\u00a0-]*)(?<!^\\u202d?(?:\\+|[0٠۰]{2} ?)[${D}]{1,3}[ \\u00a0-]*)[ \\u00a0-]*\\([^)]*$`), ''), late = all.slice(m.length), n = dial(m), own = m[0] === '(' && !m.includes(')') ? '(' : '';
  const link = n.length < 8 || n.length > 15 || /^\D?\d{4}-\d\d-\d\d/.test(m) || /\d - \d/.test(m) || more && /^\D?\d\d?[- ]\d\d?[- ](?:19|20)\d\d\D?$/.test(latin(m)) ? m : own + fn(m.slice(own.length), n), note = m.length === first.length ? more : 0; return link + late.slice(0, note) + (late.length > note ? phones(late.slice(note), fn) : ''); });
// Words of the client in which a phone number and an e-mail address become links. The link holds the number together (frame.css), so its own spaces
// may be plain ones: where not even a line has room for it, at large letters, it parts between two groups of digits and not inside one.
// What touches it stays with it: a full stop alone at the start of the next line, or a bracket left behind, is worse than a short line. (Languages without spaces: only their marks.)
// A run of letters without a link is taken whole, or each of its letters would look for one
const touch = '[^ \\t\\n<>\\u0e00-\\u109f\\u1780-\\u17ff\\u3040-\\ud7ff\\uf900-\\ufaff]', beside = new RegExp(`(${touch}*)<a href="tel:[^<]*</a>(${touch}*)|${touch}+`, 'g');
export const say = s => phones(esc(s), (m, n) => `<a href="tel:${n}" dir="ltr">${m.replace(/\u00a0/g, ' ')}</a>`).replace(/(?<![\w.+-])[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '<a href="mailto:$&" dir="ltr">$&</a>').replace(beside, (all, a, z) => a || z ? `<span class="tel">${all}</span>` : all);
const coin = '(?:[€£$¥₺₽₹₪]|zł|kr\\.?|Kč|Ft|lei|лв|[A-Z]{3}|دينار|دنانير|ريال|درهم|جنيه|ليرة|دولار|يورو|[رد]\\.\\p{L}|ج\\.م)', after = new RegExp(`(?<=[${D}]) (?=${coin}(?:[\u064b-\u0652]|ا|ات)*(?![\\p{L}\\d]))`, 'gu'), before = /(?<=[€£$¥₺₹]|(?<!\p{L})[A-Z]{3}) (?=[\d\u0660-\u0669\u06f0-\u06f9])/gu;
// The client's words, once for every place they are printed or sent. A price keeps its currency beside it at the end of a line (65 €, 12 SAR,
// £ 9, 35 دينارًا), and a French question its mark. A phone number stays on one line, and on a page from the right it keeps its
// order: 079 555 0163 would be read from the wrong end there. U+202D holds it, also with the digits ٠١٢ and in a message, where no tag can.
// After a Latin word an Arabic comma and what follows belong to the Arabic again: "Bugisu، 500 غ". File names, addresses and ids stay as they are.
function hold(x, rtl) {
  if (Array.isArray(x)) return x.map(v => hold(v, rtl)); if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [hold(k, rtl), k === 'start' && v && typeof v === 'object' || /^(show|hide|span|paint|move|draw|morph|part|id)$/.test(k) ? v : hold(v, rtl)]));
  if (typeof x !== 'string' || x[0] === '#' || /^\S*[a-z]\S*$|\.(?=\d*[a-z])[a-z\d]{3,5}$|^(tel|sms|mailto|https?):|^(rgb|hsl|hwb|(ok)?(lab|lch)|color)a?\(/i.test(x)) return x;
  const s = phones(x.replace(after, '\u00a0').replace(before, '\u00a0').replace(/ (?=[?!:;»])|(?<=«) |(?<=\d) (?=\d{3}(?!\d))/g, '\u00a0'), m => { const one = m.replace(/ /g, '\u00a0'); return rtl ? `\u202d${one}\u202c` : one; }); return rtl ? s.replace(/(?<=[a-z\u00c0-\u024f])(?=،|, ?[\d\u0660-\u0669\u06f0-\u06f9.,]+ ?[\u0621-\u064a])/gi, '\u200f') : s;
}
// The file as the pages read it. In a field for one text a number is text like the others: 2027 as a title.
// In a fact the beginning of a link, tel:+44 ..., is no part of the number; the word in "Tel: 01632 ..." stays.
export function steady(x, rtl) {
  x = structuredClone(x); for (const { takes, rows } of places(x)) for (const [o] of rows) {
    for (const k of links(takes, o)) o[k] = address(o[k], o.do); for (const k of takes) if (typeof o[k] === 'number' && single.test(k) && k !== 'price') o[k] = String(o[k]);
    if (takes.includes('facts') && Array.isArray(o.facts)) o.facts = o.facts.map(r => Array.isArray(r) ? r.map(v => typeof v === 'string' ? v.replace(/^(tel|mailto):(?=\S)/, '') : v) : r);
  }
  return hold(x, rtl);
}
// Where a button leads, as people write it: an e-mail address, a phone number and www.shop.example get in front what a link needs. A file (order.html), a path (/2027, 2027/05)
// and a place on the page (#part-2) stay. A phone number is only what can be nothing else: no address of a computer (192.168.0.10; 33.12.34.56 is a Danish number), and no place on a map.
const file = /^[^?#]*\.([xs]?html?|php|aspx?|jsp|pdf|docx?|xlsx?|pptx?|od[pst]|rtf|txt|csv|json|xml|ics|vcf|zip|7z|gz|apk|dmg|exe|epub|jpe?g|png|webp|avif|svg|gif|heic|tiff?|mp[34]|m4[av]|mov|webm|og[agv]|wav|gpx|km[lz])([?#]|$)/i, computer = /^(?!(\d\d\.){3}\d\d$)(([1-9]?\d|1\d\d|2[0-5]\d)(\.|$)){4}$/;
function address(v, does) {
  if (!['string', 'number'].includes(typeof v)) return v; const s = String(v).replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\u00a0/g, ' ').trim(), call = s.replace(/^tel: */i, ''), digits = latin(call);
  if (does !== 'map' && /^(?![1-9]\d{0,3}(\/[\d-]{1,5})+$)[\d+(][\d+ ()./-]+[\d ().-]$/.test(digits) && /\d{2}/.test(digits) && !computer.test(digits)) return does === 'write' && whatsapp(call) ? 'https://wa.me/' + whatsapp(call) : 'tel:' + dial(cut(digits)[0].replace(/(?<=(?:\d\D*){7})\s*\([^()]*\)\s*$/, ''));
  return /^[^\s@/:?#]+@[^\s@/:?#]+\.[^\s@/:?#]+(\?\S*)?$/.test(s) ? 'mailto:' + s
    : /^(\/\/)?[\p{L}\p{M}\d-]+(\.[\p{L}\p{M}\d-]+)*\.[\p{L}\p{M}]{2,}(:\d+)?([/?#]|$)/u.test(s) && !file.test(s.split('/')[0]) ? 'https://' + s.replace(/^\/\//, '') : s;
}
// What no browser opens: words, a handle (@shop), one word alone. Such a button would lead nowhere without a sound.
const opens = v => /^(tel|sms|mailto):.|^https?:\/\/\S|^(?!https?\b)[a-z][a-z\d+.-]*:\S+$|^[#/?]|^\.\.?\/|^(?!https?\/)[^\s@]+\/\S*$/i.test(v) || file.test(v);
// "lang" says how a page is written. Without it the letters of its words do, all together: an Arabic shop may well have a Latin name.
export function tongue(d) {
  const all = [d.title, d.text, d.action, d.menu, d.items, d.facts].flat(3).join(' '), many = [['en', /[a-z\u00c0-\u024f]/gi], ['ar', /[\u0600-\u06ff]/g], ['he', /[\u0590-\u05ff]/g], ['', /(?![a-z\u00c0-\u024f\u0590-\u06ff])\p{L}/giu]].map(([l, re]) => [l, (all.match(re) || []).length]).sort((a, b) => b[1] - a[1]);
  const lang = d.lang || many[0][0] || fail('"lang" is missing: these letters serve more than one language. Name it, such as "uk" or "el"'); let l; try { l = new Intl.Locale(lang).maximize(); } catch { fail(`"lang": "${lang}" is no language code such as "en" or "ar-SA"`); }
  return { lang, short: l.language, script: l.script, arabic: l.script === 'Arab', rtl: ['Arab', 'Hebr', 'Thaa', 'Syrc'].includes(l.script) };
}
// A WhatsApp number as people write it (+44 (0)7700 ..., 00966 ..., ٠٠٩٦٦ ...), in digits as wa.me wants it; '' if its country code is missing.
export const whatsapp = s => { s = bare(String(s || '')); const w = cut(s.split('?')[0])[0].replace(/(?<=(?:\d\D*){8})\([^()]*\)?\D*$/, '').replace(/[^\d+(]+/g, ' ').trim().replace(/^\(/, ''), abroad = /^(\+|0 ?0)/.test(w), n = w.replace(/^0 ?0 ?/, '+').replace(new RegExp(`^(\\+${zero})(?: \\(?|\\()0`), '$1').replace(/\D/g, ''); return n[0] !== '0' && (abroad || !/^\s*\((?![+0])/.test(s) && !/^89\d{9}$/.test(n)) && n.length > (abroad ? 7 : 10) && n.length < 16 ? n : ''; };
export const json = x => JSON.stringify(x).replace(/</g, '\\u003c');

// ---------- prices
const figures = new Function(`${text('figures.js')};return figures`)();
const NUMBER = `[${D}](?:[${D}.,٫٬'’\\s]*[${D}])?`, SIGN = `(?:[A-Z]{0,3}\\p{Sc}|(?<!\\p{L})(?:${Intl.supportedValuesOf('currency').filter(c => !/^(ALL|TOP|CUP|PEN)$/.test(c)).join('|')}|[KBJL]\\.?D|R\\.?O|D\\.?T|[SQ]\\.?R|L\\.?E|D[hH][sS]?|DHS?|TL|RM|Rs|kr\\.?|Kč|zł|Ft|lei|лв|руб\\.?|Fr|[Ee]uros?|dollars?|pounds?|(?:ر\\.\\s?[سقعي]|د\\.\\s?[إكبأتمجلع]|ج\\.\\s?[مس]|ل\\.\\s?[لس])\\.?|ر[يی]ال|درهم|دينار|جنيه|ليرة|دولار|يورو|تومان)(?!\\p{L}))`;
const priced = [new RegExp(`(${SIGN}\\.?)(\\s?)${NUMBER}`, 'u'), new RegExp(`${NUMBER}(?:[.,][–-])?(\\s?)(${SIGN})`, 'u')];
// How a price is written: only the currency beside the number counts. "from 60 €", "£30 a head" and "5 to 10 SAR" are {n} €, £{n} and {n} SAR; "6 weeks" is no price.
// The number that is the price in "2 for £12", "1 kg 9,50 €" and "5 to 10 SAR": the one beside the currency, or the first of a range
const RANGE = 'to|or|and|bis|oder|und|bzw\\.|-t[őó]l|[àaoeyиійوή]|ou|et|até|do|až|nebo|lub|tot|of|till|til|eller|och|og|до|или|або|ile|veya|تا|یا|إلى|الى|حتى|أو|لـ|سے|עד|או|és|vagy|la|sau|έως|ως|से|या|đến|hoặc|sampai|atau|s/d', DIGIT = `[${D}]`;
// one amount: a blank stands in it only before three digits, a comma or a point only between two: "£90, 5 days" is 90
const AMOUNT = `(?<!${DIGIT})${DIGIT}+(?:(?:[.,٫٬'’]|[ \u00a0\u202f](?=${DIGIT}{3}(?!${DIGIT})))${DIGIT}+)*(?!${DIGIT})`, ONE = new RegExp(AMOUNT, 'u');
const COST = new RegExp(`${SIGN}\\.?\\s?${AMOUNT}|(?:${AMOUNT}(?:[.,][–-])?(?:\\s?(?:${RANGE})\\s?|\\s?[-–—~〜ـ/,،;·|&+]\\s?(?:\\p{L}[\\p{L}\\p{M}]*[.:]*\\s){0,3}))*${AMOUNT}(?:[.,][–-])?\\s?${SIGN}(?!\\s?${DIGIT})`, 'u');
const pattern = s => { const [a, b] = priced.map(re => re.exec(s)); return a && !(b && b.index < a.index) ? `${a[1]}${a[2]}{n}` : b ? `{n}${b[1]}${b[2]}` : ''; };
// Prices have decimals when one of the amounts to calculate with has them, or when the client writes whole prices with them (38.000 KD). Where the way calculates with none, one written price
// with them is enough. Then all have two, or three in dinars, and a number that the client gave with more (£0.045) keeps its own; 0.049999999999999996 out of a program is 0.05.
function currency(d, way, data, locale) {
  const own = places(d, [way]).filter(p => p.way && p.takes.includes('price')).flatMap(p => p.rows.map(([x]) => x.price)).filter(v => typeof v === 'string'); let rows = 0; JSON.stringify(data, (k, v) => (Array.isArray(v) && typeof v[0] === 'string' && typeof v[1] === 'string' && pattern(v[1]) && rows++, v)); const said = [...(d.items || []).map(i => i[1]), ...own].map(String), sums = (way.sums?.(data) || []).filter(Number.isFinite), given = [...sums, ...d.kind === 'tool' ? [] : (d.items || []).map(i => i[1]).filter(Number.isFinite)];
  const money = (/\{n\}/.test(d.money) ? d.money : [d.money, ...(d.money ? [] : said)].map(s => pattern(s || '')).find(Boolean) || '').replace(/ /g, '\u00a0'), f = figures({ locale, money }), written = said.filter(pattern).map(f.read).filter(s => s.includes('.'));
  const cents = given.some(n => n % 1) || (sums.length ? written.some(s => !(s % 1)) : written.length) ? f.fils ? 3 : 2 : 0, most = Math.max(...given.map(n => String(+n.toFixed(6)).split('.')[1]?.length || 0));
  const four = said.filter(pattern).filter(s => /^\d{4}(\.|$)/.test(f.read(s))).map(s => new RegExp(NUMBER).exec(s)[0])[0], group = four && (new RegExp(`^[${D}]{2}`).test(four) ? 'min2' : 'always');
  return { money: money || '{n}', cents, most: most > cents ? most : undefined, group, unpriced: sums.length > 0 && !money, prices: sums.length + own.length + rows };
}

// ---------- colors
const rgb = c => {
  let m = /^#([0-9a-f]{3,8})$/i.exec(String(c).trim()); if (!m || ![3, 6].includes(m[1].length)) return null;
  const h = m[1].length === 3 ? [...m[1]].map(x => x + x).join('') : m[1];
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
};
const lum = c => { const [r, g, b] = rgb(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const mix = (a, b, t) => { const [x, y] = [rgb(a), rgb(b)]; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const enough = (bg, list, least = 4.5) => list.find(c => ratio(c, bg) >= least) || list.concat('#ffffff', '#101010').sort((a, b) => ratio(b, bg) - ratio(a, bg))[0];

// Where a thing stands in the file: page.parts[1].picture
const at = (x, k, of) => Array.isArray(x) ? `${of}[${k}]` : `${of && of + '.'}${k}`, spot = (x, v, of = '') => x === v ? of : x && typeof x === 'object' ? Object.entries(x).reduce((s, [k, q]) => s || spot(q, v, at(x, k, of)), '') : '';
const some = l => l.slice(0, 3).join(', ') + (l.length > 3 ? ` and ${l.length - 3} more` : ''), called = x => [x?.name, x?.title, x?.[0]].find(v => v && typeof v === 'string'), entry = (of, x) => of + (called(x) ? ` "${called(x)}"` : '');
// What stands in the file in another form than it is read, as sentences: a list as "picture" ended in a stack trace, and a price list of plain text in torn letters.
const states = ['trouble', 'done'], kindOf = v => Array.isArray(v) ? 'a list' : v && typeof v === 'object' ? 'an object' : typeof v === 'string' ? 'text' : typeof v === 'number' ? 'a number' : String(v), none = v => v == null || v === false || v === '', thing = v => kindOf(v) === 'an object', word = v => none(v) || ['text', 'a number'].includes(kindOf(v));
const stands = v => `, and here stands ${kindOf(v)}${typeof v === 'object' && v || typeof v === 'string' ? `: ${JSON.stringify(v).slice(0, 90)}` : ''}`;
const row = r => Array.isArray(r) && r[0] != null && word(r[0]) && word(r[1]), forms = { menu: ['"Prices" or ["Prices", "#way"]', m => m != null && word(m) || row(m)], items: ['["name", "price or note"]', row], facts: ['["Phone", "01632 960 142"]', row], looks: ['{ "look": "poster", "way": "today" }', l => l && typeof l === 'string' || thing(l)] };
const fields = ['kind', 'lang', 'brand', 'title', 'text', 'action', 'link', 'whatsapp', 'money', 'menu', 'items', 'facts', 'picture', 'hours', 'zone', 'looks', 'ui', 'example', 'suggest'];
// A key is a field at the top of the file, in an entry of "looks", and at the places that a way describes, reads: { '': 'filter items', items: 'name price *', 'blanks.*': 'label start' }.
// The star stands for names the client makes up, and so does every place without a line: there "link" may be a choice and "price" a question, and no rule goes by the name.
// One entry for each place: its fields (takes) and what stands there, each object with its spot in the file (rows). For one page only the way it shows.
function places(d, shown = ways) {
  if (!thing(d)) return []; const each = (v, real) => (Array.isArray(v) ? v.map((x, i) => [x, at(v, i, real)]) : [[v, real]]).filter(([x]) => thing(x));
  const out = [{ takes: fields, rows: [[d, '']], where: 'at the top of the file' }, { takes: known, of: 'looks', rows: each(d.looks, 'looks'), where: 'in an entry of "looks"' }];
  for (const way of shown) if (way) (function walk(v, of, real) {
    const rows = each(v, real), takes = way.reads?.[of]; if (takes != null) out.push({ way, of, rows, takes: [...takes.split(' '), 'example', ...(of ? [] : ['ui'])], where: `in "${way.id}"${of ? ` at "${of.replace(/\.\*/g, '')}"` : ''}` });
    for (const [x, real] of rows) for (const [k, q] of Object.entries(x)) if (k !== 'ui' && k !== 'model') { const any = `${of}.*`.replace(/^\./, ''); walk(q, way.reads && any in way.reads ? any : of ? `${of}.${k}` : k, at(x, k, real)); }
  })(d[way.id], '', way.id);
  return out;
}
// The fields that hold one text or number, and those that hold an address
const single = /^(brand|title|text|action|link|look|way|name|why|needs|kind|lang|whatsapp|money|zone|mark|fact|note|label|say|what|ask|act|want|leg|line|per|whole|detail|dearer|cheaper|price|color|p[1-4]|zero|one|two|few|many|other)$/;
const links = (takes, x) => ['link', 'to'].filter(k => takes.includes(k) && (k === 'link' || takes.includes('do')) && x[k] != null);
export function misfits(d) {
  if (!thing(d)) return ['the file needs the form { "brand": "", "title": "" ... }' + stands(d)]; const bad = [];
  for (const { way, of, takes, rows } of places(d)) for (const [x, real] of rows) for (const k of takes) {
    const v = x[k], here = at(x, k, real), [one, fits] = !way && forms[k] || []; if (none(v)) continue;
    if (one && !Array.isArray(v)) bad.push(`"${here}" needs a list, such as [${one.split(' or [')[0]}]${stands(v)}`); else if (one) { const off = v.flatMap((r, i) => fits(r) ? [] : i); if (off.length) bad.push(`${some(off.map(i => `${here}[${i}]`))} ${off.length > 1 ? 'need' : 'needs'} the form ${one}${stands(v[off[0]])}`); }
    // one file for one picture; true is for the stop of a route that shows the main one
    if (k === 'picture' && typeof v !== 'string' && !(way && v === true)) bad.push(`"${here}" needs one file, such as "sign.svg"${stands(v)}`);
    // a list in place of one text stops the script of a page or goes into a message as "a,b". A price may stand for each choice, "what" for each part of the day, and "ask" can be a place of its own
    if (single.test(k) && !word(v) && !(way && (way.reads[of ? `${of}.${k}` : k] != null || !Array.isArray(v) && ['price', 'what'].includes(k)))) bad.push(`"${here}" needs text${stands(v)}`);
  }
  for (const k of ['hours', 'ui', ...ways.map(w => w.id)]) if (!none(d[k]) && !thing(d[k])) bad.push(`"${k}" needs the form { ${k === 'hours' ? '"mon": ["07:00","16:00"], ' : ''}... }${stands(d[k])}`);
  return bad;
}
// A field nobody reads is told, not left out in silence: "preis" instead of "price" gave a page without a price.
export function strays(d, shown) {
  const lost = new Map(); for (const { way, of, takes, rows, where } of places(d, shown)) for (const [x, real] of rows) {
    const no = takes.includes('*') ? [] : Object.keys(x).filter(k => !takes.includes(k) && !/^[_$/#]/.test(k) && (real || !ways.some(w => w.id === k))); if (!no.length) continue;
    const s = `nothing reads ${no.map(k => `"${k}"`).join(', ')} ${where}`, l = lost.get(s) || { takes, spots: [] }; if (of) l.spots.push(entry(way ? real.slice(way.id.length + 1) : real, x)); lost.set(s, l); }
  return [...lost].map(([s, { takes, spots }]) => `${s}${spots.length ? ` (${some(spots)})` : ''}, which takes ${takes.join(', ')}`);
}
// What else a page cannot do with what stands there
export function unread(d, w, look) {
  const gaps = [], plain = [], tool = d.kind === 'tool', list = k => (look?.own?.[k] ? `${look.id}: ` : '') + k, amount = s => typeof s === 'string' && /^[\d.,٫٬\s]*\d[.,٫٬\s]*$/.test(latin(s)), bare = (l, has) => { const no = l.flatMap(([x, ok, spot]) => ok ? [] : entry(spot, x)); if (l.length - no.length > 2 && no.length) gaps.push(`${some(no)} ${no.length > 1 ? 'have' : 'has'} no ${has}, unlike the other ${l.length - no.length}`); };
  // the rows of a list with a number in quotes: beside prices one with pence is a price too. A whole number may count something, 24.12. is a day, and a list without any price may hold times, 18.30
  const priced = v => typeof v === 'number' || pattern(String(v)), loose = l => { if (d.money || l.some(([r]) => priced(r[1]))) for (const [r, real] of l) if (typeof r[1] === 'string' && /^\d{1,3}([.,٬\s]?\d{3})*[.,٫]\d\d?$/.test(latin(r[1]))) plain.push(`${real} "${r[1]}"`); };
  for (const { way, of, takes, rows } of places(d, [w])) if (of !== 'looks') {
    if (takes.includes('price')) bare(rows.map(([x, real]) => [x, !none(x.price), real]), '"price"');
    if (takes.includes('list')) loose(rows.flatMap(([x, real]) => Object.entries(thing(x.list) ? x.list : {}).flatMap(([k, l]) => [].concat(l).map((r, i) => [r, `${real}.list.${k}[${i}]`])).filter(([r]) => Array.isArray(r))));
    for (const [x, real] of rows) {
      for (const k of links(takes, x)) if ((way || !tool) && typeof x[k] === 'string' && !none(x[k]) && !opens(x[k])) gaps.push(`"${at(x, k, real)}": "${x[k]}" is no address, so nothing opens. It takes a phone number, an e-mail address, https://..., a file such as order.html, or a place on the page such as #where`);
      if (takes.includes('price') && amount(x.price)) plain.push(`${at(x, 'price', real)} "${x.price}"`);
    }
  }
  const items = (d.items || []).map((r, i) => [r, `${list('items')}[${i}]`]); if (!tool) loose(items); if (plain.length) gaps.push(`${some(plain)} ${plain.length > 1 ? 'stand' : 'stands'} there without a currency. As a number without quotes a price is written like the others`);
  if (d.kind && !['page', 'tool'].includes(d.kind)) gaps.push(`"kind": "${d.kind}" is read as "page". There are two: "page" and "tool"`);
  // The rows of the lists: a name without its price among priced ones, and what stands behind the second value. In a tool the third is the state of the work
  if (!tool) bare(items.filter(([r]) => none(r[1]) || priced(r[1])).map(([r, real]) => [r, !none(r[1]), real]), 'price');
  for (const k of tool ? ['items'] : ['items', 'facts']) { const odd = (d[k] || []).flatMap((r, i) => { const l = r.slice(2).filter((v, j) => !none(v) && !(j === 0 && (v === 'example' || v.example != null || tool && states.includes(v)))); return l.length ? `${entry(`${list(k)}[${i}]`, r)} (${l.map(v => JSON.stringify(v)).join(', ')})` : []; }); if (odd.length) gaps.push(`nothing shows what stands behind the second value of ${some(odd)}. The third is ${tool ? '"trouble" or "done", in any language, or "example"' : '"example" or nothing'}`); }
  return [...strays(d, [w]), ...gaps];
}

// A look, with the changes the choice file asks for.
const swaps = ['picture', 'title', 'text', 'action', 'link', 'menu', 'items', 'facts'], known = ['look', 'way', 'name', 'why', 'needs', ...swaps, 'paper', 'ink', 'accent', 'on', 'second', 'muted', 'line', 'surface', 'stage', 'band', 'p1', 'p2', 'p3', 'p4'];
export function resolve(entry) {
  const want = typeof entry === 'string' ? { look: entry } : entry || {};
  const base = looks.find(l => l.id === want.look) || fail(`there is no look "${want.look}". Known: ${looks.map(l => l.id).join(', ')}`);
  const way = want.way ? ways.find(w => w.id === want.way) || fail(`there is no way "${want.way}". Known: ${ways.map(w => w.id).join(', ')}`) : null;
  const v = { ...base.v }, g = { h: 1, edge: '0 solid transparent', ...base.ground }; const notes = [];
  for (const k of ['paper', 'ink', 'accent', 'on', 'second', 'muted', 'line']) if (want[k]) { if (!rgb(want[k])) fail(`"${k}" of ${base.id} must be a hex color such as #2c6a35`); v[k] = want[k]; }
  const p = base.p.map((c, i) => { const w = want[`p${i + 1}`]; if (w && !rgb(w)) fail(`"p${i + 1}" of ${base.id} must be a hex color`); return w || c; });
  if (want.paper && !want.ink && ratio(v.ink, v.paper) < 4.5) v.ink = ratio('#14171a', v.paper) > ratio('#ffffff', v.paper) ? '#14171a' : '#ffffff';   // a light ground under a dark look, or the other way round
  if (want.accent && !want.on || ratio(v.on, v.accent) < 4.5) v.on = [v.on, v.ink, v.paper, '#ffffff', '#101010'].sort((a, b) => ratio(b, v.accent) - ratio(a, v.accent))[0];
  if (want.paper || want.ink) { if (ratio(v.muted, v.paper) < 4.5) v.muted = v.ink; if (!want.line) v.line = v.ink; }
  // Dark lines (p4) have to show on the main shape (p1), or a drawing turns into one black shape. The shape gets lighter, toward the "lift" of the look.
  const flat = c => rgb(c) ? c : v[/--(\w+)/.exec(c)?.[1]] || v.ink, apart = () => ratio(flat(p[0]), flat(p[3]));
  if (want.p1 || want.p4) { if (apart() < 1.6) notes.push(`${base.id}: p1 and p4 are nearly the same color, so dark lines on the main shape of a drawing vanish`); }
  else for (let t = .05; apart() < 2.1 && t < .5; t += .05) p[0] = mix(flat(base.p[0]), base.lift || v.paper, t);
  // the panels follow a changed ground
  if (want.paper) { g.surface = lum(v.paper) < .2 ? mix(v.paper, v.ink, .1) : mix(v.paper, '#ffffff', .62); g.stage = mix(v.paper, v.ink, .09); g.band = v.ink; } else if (want.ink) g.band = v.ink;
  for (const k of ['surface', 'stage', 'band']) if (want[k]) { if (!rgb(want[k])) fail(`"${k}" of ${base.id} must be a hex color`); g[k] = want[k]; }
  if (want.paper && !want.second) v.second = g[['surface', 'stage'].find(k => base.ground[k] === v.second)] || v.second;   // where it is one of the panels, it stays one
  if (ratio(v.ink, v.paper) < 4.5) notes.push(`${base.id}: text on the ground has only ${ratio(v.ink, v.paper).toFixed(1)}:1`);
  if (ratio(v.on, v.accent) < 4.5) notes.push(`${base.id}: the button text has only ${ratio(v.on, v.accent).toFixed(1)}:1`);
  const solid = c => rgb(c) ? c : v.ink, all = [v.paper, g.surface, g.stage];
  const more = {
    surface: g.surface, 'on-surface': enough(g.surface, [v.ink, v.paper]), stage: g.stage, 'on-stage': enough(g.stage, [v.ink, v.paper]), band: g.band, 'on-band': enough(g.band, [v.paper, v.ink]),
    soft: all.every(c => ratio(v.muted, c) >= 4.5) ? v.muted : v.ink,                                    // quieter text that can be read on paper, surface and stage
    mark: all.every(c => ratio(v.accent, c) >= 3) ? v.accent : v.ink,                                    // the accent where it has to be seen as a line or a shape
    link: all.every(c => ratio(v.accent, c) >= 4.5) ? v.accent : v.ink,
    rule: all.every(c => ratio(solid(v.line), c) >= 3) ? solid(v.line) : all.every(c => ratio(v.muted, c) >= 3) ? v.muted : v.ink,      // edges of controls
    edge: g.edge, rs: g.rs, h: g.h,
    behind: [0, 1, 3].every(i => ratio(flat(p[i]), v.paper) >= 1.5) ? 'transparent' : g.stage,             // behind a drawing on the paper, where one of its shapes or its dark lines would vanish
  };
  const own = Object.fromEntries(swaps.filter(k => want[k]).map(k => [k, want[k]]));   // what this choice shows instead of the common picture and words
  return { ...base, v, p, more, way, own, title: want.name || base.name, renamed: Boolean(want.name), why: want.why || '', needs: want.needs || '', notes };
}

// ---------- letters
// The room that words take, in Latin letters: a Chinese, Japanese or Korean one is twice as wide.
const room = s => s.length + (s.match(/[\u1100-\u11ff\u2e80-\ua4cf\uac00-\ud7af\uf900-\ufaff\ufe30-\uff60]/g) || []).length;
export const beyond = s => /[^\u0000-\u00ff\u2010-\u2026\u20ac\u2122\u0131\u0152\u0153\u2212]/u.test(s);
const face = (f, src) => { const [, w, stretch] = files[f]; return `@font-face{font-family:"${f} Kit";src:url(${src}) format("woff2");font-weight:${w};${stretch ? `font-stretch:${stretch};` : ''}font-display:${src.startsWith('data:') ? 'block' : 'swap'}}`; };
const fontFile = f => path.join(kit, files[f][0], 'latin.woff2');
const inlineFont = f => fs.existsSync(fontFile(f)) ? face(f, `data:font/woff2;base64,${fs.readFileSync(fontFile(f)).toString('base64')}`) : '';
export const link = list => `https://fonts.googleapis.com/css2?${[...new Set(list)].map(f => `family=${f.replace(/ /g, '+')}${online[f] === '' ? '' : ':' + (online[f] || 'wght@200..900')}`).join('&')}&display=swap`;
const stack = (f, own) => `${f === own ? '' : `"${f}",`}"${own} Kit","${own}",system-ui,sans-serif`;
export function type(look, arabic, words = '') {
  const a = look.arabic, { short, script } = tongue(words), want = short === 'vi' ? short : script, own = partners[look.d.font], pair = [look.d.font, look.t.font].map(f => want === 'Latn' || want === partners[f][1] ? f : noto[want] ? `Noto ${f === 'Newsreader' && want !== 'Mymr' ? 'Serif' : 'Sans'} ${noto[want]}` : partners[f][0]), other = pair[0] !== look.d.font, marks = /[\u0300-\u0328]/.test(JSON.stringify(words).normalize('NFD')), vowels = (words.title || '').match(/[\u064b-\u0652]/g)?.length > 2;      // accents, and written vowels, need room between tight lines
  return arabic
    ? { display: `"${a.d}","${look.d.font} Kit","Segoe UI",Tahoma,sans-serif`, text: `"${a.t}","Segoe UI",Tahoma,sans-serif`, w: a.w, scale: a.s, lh: +(a.lh + (vowels ? .25 : 0)).toFixed(2), track: 0, names: [a.d, a.t] }
    : { display: stack(pair[0], look.d.font), text: stack(pair[1], look.t.font), w: other && own[2] || look.d.w, scale: 1, lh: Math.max(look.d.lh || 1.02, marks ? look.d.caps ? 1.16 : 1.04 : 0, want === 'vi' ? look.d.caps ? 1.3 : 1.14 : 0, !noto[want] ? 0 : /^(Hebr|Geor|Armn|Jpan|Kore|Han.)$/.test(want) ? 1.15 : 1.36), track: noto[want] ? 0 : look.d.track || 0, names: pair };
}

// Letters from outside never hold up the page: it shows at once, and changes its letters when they arrive.
const sheets = url => ['media="print" onload="this.media=\'all\'"', ''].map(x => `<link rel="stylesheet" href="${url.replace(/&/g, '&amp;')}" ${x}>`).join('<noscript>') + '</noscript>';

// ---------- the picture
const foreign = /<script|<[a-z](?:"[^"]*"|'[^']*'|[^"'>])*?(?<=[\s"'/])on\w+\s*=|<(foreignObject|iframe|object|embed)\b|(href|src)\s*=\s*["']?\s*(https?:|\/\/|javascript:)|@import|url\(\s*["']?\s*(https?:|\/\/)/i;
// A drawing without a viewBox cannot get smaller, it is cut off: its own size says where it ends
const unit = { '': 1, px: 1, pt: 4 / 3, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4 }, boxed = tag => { const [w, h] = ['width', 'height'].map(k => { const m = new RegExp(`\\s${k}="\\s*([\\d.]+)([a-z]*)\\s*"`).exec(tag); return m && unit[m[2]] ? +(m[1] * unit[m[2]]).toFixed(2) : 0; }); return w && h ? tag.replace(/^<svg\b/, `<svg viewBox="0 0 ${w} ${h}"`) : tag; };
// d: what the client wrote, so that a fault can say where in it the picture stands
export function picture(file, from, d) {
  if (!file) return null; const where = d && spot(d, file); if (typeof file !== 'string') fail(`"${where || 'picture'}" needs one file, such as "sign.svg"${stands(file)}`);
  const of = where ? ` (${where})` : '';
  if (/^[a-z]{2,}:\/\//i.test(file)) {      // a photo that already stands in the client's shop or site
    let at; try { at = new URL(file); } catch {} if (at?.protocol !== 'https:') fail(`a picture from the web needs its full https:// address, not ${file}${of}`);
    if (/\.svg$/i.test(at.pathname)) fail(`a drawing has to be a file here, so that a look can recolor it: save ${file} beside the choice file${of}`);
    return { img: `<img alt="" src="${esc(at.href)}">`, file: at.href, web: at.host };
  }
  const full = path.resolve(from, file); if (!fs.existsSync(full)) fail(`the picture ${file} was not found${of}. A photo in the client's shop or site can stay there: give its https:// address`);
  const ext = path.extname(full).slice(1).toLowerCase();
  if (ext === 'svg') {
    const svg = fs.readFileSync(full, 'utf8').replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/gi, '').replace(/<[a-z][^<>]*>/gi, t => t.replace(/="[^"]*"|=\s*'([^'"]*)'/g, (m, v) => v == null ? m : `="${v}"`)).replace(/^(?:\s*<!--[\s\S]*?-->)+/, '').trim().replace(/^<svg\b(?![^>]*\sviewBox=)[^>]*>/, boxed);
    if (foreign.test(svg)) fail(`the SVG ${file} holds a script or loads something from elsewhere${of}`);
    return { svg, file: full };
  }
  const mime = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', webp: 'webp', avif: 'avif' }[ext] || fail(`use an SVG, JPG, PNG, WebP or AVIF picture, not ${file}${of}`);
  return { img: `<img alt="" src="data:image/${mime};base64,${fs.readFileSync(full).toString('base64')}">`, file: full };
}

// ---------- the first screen of a look
// A printer leaves out a dark ground, and the pale letters of such a look would stand on white: on paper the ground is the ink
const paper = look => lum(look.v.ink) < lum(look.v.paper) ? '' : `\n@media print{:root{--paper:#fff;--ink:${look.v.paper};--stage:color-mix(in srgb,var(--ink) 9%,#fff)${['soft', 'muted', 'line', 'mark', 'link', 'rule'].map(k => `;--${k}:var(--ink)`).join('')}}}`;
const tokens = (look, f) => `:root{${Object.entries({ ...look.v, ...look.more }).map(([k, x]) => `--${k}:${x}`).join(';')};--p1:${look.p[0]};--p2:${look.p[1]};--p3:${look.p[2]};--p4:${look.p[3]};--display:${f.display};--text:${f.text};--dw:${f.w};--tw:${look.t.w || 400};--ts:${(look.t.size || 18) / 16}rem;--wdth:${look.d.wdth || 100}%;--track:${f.track};--caps:${look.d.caps ? 'uppercase' : 'none'};--lh:${f.lh};--k:${f.scale};--r:${look.r}}${paper(look)}`;
export const common = `
*{box-sizing:border-box;margin:0;padding:0}html{-webkit-text-size-adjust:100%}html:lang(ja){word-break:auto-phrase}html:lang(ja) p:not(.d){word-break:normal}
body{background:var(--paper);color:var(--ink);font:var(--tw) var(--ts)/1.5 var(--text)}:lang(ko){word-break:keep-all}
.sheet{min-height:100vh;min-height:100svh;display:grid;grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:minmax(0,1fr);overflow:hidden;position:relative}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 24px;padding:22px 56px;position:relative;z-index:3}
.sheet h1,.brand{font-family:var(--display);font-weight:var(--dw);font-stretch:var(--wdth);letter-spacing:var(--track)}
.sheet h1{min-width:0;line-height:var(--lh);text-wrap:balance;text-transform:var(--caps);font-size:clamp(2rem,9vw,60px);overflow-wrap:normal}
.brand{font-size:25px;letter-spacing:-.01em;line-height:1.16;padding-block:.17em;min-width:0;text-wrap:balance;overflow-wrap:break-word}header nav{display:flex;flex-wrap:wrap;gap:4px 28px}header nav a{color:inherit;text-decoration:none;white-space:nowrap}
.hero{min-height:0;min-width:0}.words,.pic,.low,.act{min-width:0;min-height:0}
.pic>div{contain:size}.pic svg,.pic img{width:100%;height:100%;display:block;object-fit:contain}.photo .pic img{object-fit:cover}
.pic.none{display:grid;place-items:center;font:var(--dw) min(34vh,300px)/1 var(--display);font-stretch:var(--wdth);color:var(--p1)}
.text{margin-top:16px}.btn{margin-top:20px}.low .text:first-child{margin-top:0}
.btn{display:inline-flex;align-items:center;gap:12px;min-height:54px;padding:8px 26px;line-height:1.3;background:var(--accent);color:var(--on);text-decoration:none;font-weight:650;border-radius:var(--r)}
.items{list-style:none;display:flex;flex-wrap:wrap;gap:12px 40px;padding:16px 56px;overflow:hidden}.items li{flex:1;min-width:min-content;max-width:100%;display:flex;flex-wrap:wrap;place-content:space-between;gap:0 14px;font-weight:600}.items span{flex:1 1 auto;width:min-content;word-break:keep-all}
.items b{font-variant-numeric:tabular-nums;font-weight:700}
[dir=rtl] .brand{line-height:1.4;padding-block:.05em}[dir=rtl] .sheet:not(.magazine) .brand,[dir=rtl] .tool .brand{font-family:var(--text);font-weight:700;font-size:27px;letter-spacing:0}
@media(max-height:480px){.pic{min-height:38vh}}
@media(max-width:900px){.items li{flex-basis:clamp(0px,(var(--row,0)*.5em + 11em - 100%)*99,36%)}}
@media(max-width:700px){header{padding:16px 22px}header nav a+a{display:none}.brand{font-size:21px}.items{padding:12px 22px;gap:10px 20px;font-size:15px}.items li{flex-direction:column}.items span{flex:none;width:auto}.items:where(:has(li:nth-child(3))){font-size:14px;gap:10px 14px;line-height:1.3}}
.ex{display:inline-block;font:500 clamp(13px,.72em,16px)/1.35 var(--text);letter-spacing:0;text-transform:none;border:1px solid;border-radius:4px;padding:0 .35em;vertical-align:middle}.ex[hidden]{display:none}
[dir=rtl] *{letter-spacing:0!important;font-synthesis:none}`;
const toolCss = `
.tool .hero{display:grid;grid-template-columns:7fr 5fr;gap:28px;padding:6px 40px 32px}.tool header{padding:20px 40px}
.tool .now{background:var(--second);border-radius:calc(min(var(--r),20px)*1.4);padding:34px 38px;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:minmax(0,1fr) auto;gap:24px;color:var(--now,var(--ink))}
.tool .words{align-self:start}.tool h1{--max:74;--lines:3}.tool .text{font-size:21px;margin-top:16px;max-width:24em}.tool .pic{width:290px;height:290px;align-self:center}
.tool .act{grid-column:1/-1}.tool .btn{width:100%;justify-content:center;min-height:72px;font-size:23px;border-radius:min(var(--r),20px)}
.tool .items{flex-flow:column;gap:0;padding:0;overflow:hidden}.tool .items li{flex:none;padding:17px 2px;border-bottom:1px solid var(--line);font-size:18px}
.tool .items li b{font-weight:500}.tool .items li.trouble b{align-self:start;background:var(--ink);color:var(--paper);padding:0 10px;border-radius:min(var(--r),8px);font-weight:700}.tool .items li.done{color:var(--muted);text-decoration:line-through;text-decoration-thickness:1px}
.tool.workshop .now,.tool.workshop .items{border:3px solid var(--line)}.tool.workshop .items li{padding-inline:18px;border-bottom-width:3px}.tool.workshop .items{background:var(--second)}.tool.workshop .btn{border:3px solid var(--line)}
.tool.grid .now{background:var(--accent);--now:#fff;--p1:#fff}.tool.grid .btn{background:var(--ink)}
.tool.field .now{background:#fff}.tool.instrument .items{background:var(--second);border-radius:12px;padding:4px 20px}.tool.instrument .btn{box-shadow:inset 0 -5px 0 #0003}
@media(max-width:700px){.tool .hero{grid-template-columns:1fr;grid-template-rows:minmax(0,1.5fr) minmax(0,1fr);padding:0 16px 16px;gap:14px}.tool header{padding:14px 18px}.tool .now{padding:20px;gap:14px}.tool h1{--max:42}.tool .text{font-size:18px;margin-top:8px}.tool .pic{width:104px;height:104px;align-self:start}.tool .btn{min-height:62px;font-size:20px}.tool .items{display:flex;padding:0}.tool .items li{padding:12px 2px;flex-flow:row;min-width:0;font-size:17px}.tool .items span{flex:0 1 auto;min-width:0;overflow-wrap:break-word}.tool .items b{flex:none;max-width:45%;text-align:end;overflow-wrap:break-word}.tool .items li:nth-child(n+3){display:flex}}`;
// Sets the headline as large as the first screen allows, but never smaller than the headings below it, unless a word would be torn.
// Where nothing fits, as on a phone held sideways, the size counts that leaves the least over, and the first screen grows.
// It runs before the first paint, again when letters have come (Safari never sends "loadingdone", see base.js), and when the width changes.
export const fit = `(()=>{const $=q=>document.querySelector(q),h=$('.sheet h1'),sheet=$('.sheet'),box=$('.hero'),pic=$('.hero .pic'),px=(e,k)=>parseFloat(getComputedStyle(e)[k])||0;let was=0;
const go=()=>{sheet.style.height='100svh';if(pic)pic.style.height='';h.style.cssText='font-size:calc(var(--h)*var(--k)*clamp(1.8rem,1.2rem + 2.3vw,3.1rem))';const c=getComputedStyle(h),v=k=>parseFloat(c.getPropertyValue(k))||0,over=pic&&getComputedStyle(pic).position==='absolute'?v('--over'):0,foot=pic?pic.getBoundingClientRect().bottom:0,max=(v('--max')||64)*(v('--k')||1),least=Math.min(px(h,'fontSize'),max),low=$('.hero .low')||$('.hero .act'),lines=v('--lines')||3;
const seek=()=>{let best=0,miss=1e9;for(let s=max;s>=16;s-=2){if(s<least&&best)break;h.style.fontSize=s+'px';sheet.style.height='';const all=sheet.offsetHeight;sheet.style.height='100svh';
const lh=px(h,'lineHeight'),r=document.createRange();r.selectNodeContents(h);const t=r.getBoundingClientRect(),hb=h.getBoundingClientRect();if(t.right>hb.right-px(h,'paddingRight')+s*.06||t.left<hb.left+px(h,'paddingLeft')-s*.06)continue;
const tops=[...r.getClientRects()].filter(q=>q.width>2).map(q=>(q.top+q.bottom)/2).sort((x,y)=>x-y),b=box.getBoundingClientRect(),lb=low.getBoundingClientRect(),n=tops.reduce((c,y,i)=>c+(i&&y-tops[i-1]>lh*.5?1:0),1),beside=lb.left>=hb.right-1||lb.right<=hb.left+1;
const m=[all-sheet.offsetHeight-1,over?innerHeight*.38-foot+hb.bottom-s*over:0,(n-lines)*lh,pic&&pic.offsetHeight&&!sheet.classList.contains('tool')?innerHeight*.2-pic.offsetHeight:0,beside?0:hb.bottom-lb.top+10,lb.bottom-b.bottom-1,b.top-hb.top-1,tops[tops.length-1]+lh/2-hb.bottom-2].reduce((x,y)=>x+Math.max(0,y),0);if(m<miss-1){miss=m;best=s}if(!m)break}return best};
let best=seek();if(best<least){h.style.maxWidth='none';best=seek()}if(!best){h.style.overflowWrap='break-word';h.style.hyphens='auto'}h.style.fontSize=(best||16)+'px';
if(over){const room=foot-h.getBoundingClientRect().bottom+(best||16)*over;if(room<pic.offsetHeight)pic.style.height=Math.max(room,innerHeight*.26)+'px'}
h.style.fontSize=(best||16)/px(document.documentElement,'fontSize')+'rem';sheet.style.height='';was=innerWidth};
go();const f=document.fonts,again=()=>f.ready.then(go);if(f){again();f.addEventListener('loading',again)}addEventListener('resize',()=>{if(innerWidth!==was)go()})})()`;

// The composition of the look: header, headline, picture, action, prices.
function first(look, d, pic, tool, o) {
  const photo = pic && pic.img; const art = pic ? pic.svg || pic.img : '';
  const picBox = pic ? `<div class="pic" aria-hidden="true"><div style="height:100%">${art}</div>${look.id === 'print' && !tool ? `<div class="again">${art}</div>` : ''}</div>` : `<div class="pic none" aria-hidden="true">${esc([...(d.brand || d.title)][0])}</div>`;
  let title = esc(d.title);
  if (look.id === 'letters' && pic && !tool) { const w = title.split(' '); w.splice(Math.max(1, Math.floor(w.length / 2)), 0, `<span class="chip" aria-hidden="true">${art}</span>`); title = w.join(' '); }
  const items = (d.items || []).slice(0, tool ? 7 : 4).map(r => `<li class="${tool && states.includes(r[2]) ? r[2] : ''}"><span>${esc(r[0])}${o.tag(r, tool ? '' : r[1])}</span><b>${esc(r[1])}</b></li>`.replace(' class=""', '')).join('');
  // four prices that would not fit beside each other stand two and two
  const row = d.items?.length > 3 ? ` style="--row:${room(d.items.slice(0, 4).map(r => r[0] + r[1]).join(''))}"` : '';
  const act = `<div class="act"><a class="btn" href="${esc(o.go)}">${esc(d.action)}</a></div>`, line = `<p class="text">${esc(d.text)}</p>`;
  const low = ['grid', 'boutique', 'workshop', 'magazine', 'travel', 'cinema', 'letters', 'instrument'].includes(look.id);
  const nested = low && look.id !== 'magazine' ? `<h1>${title}</h1><div class="low">${line}${act}</div>` : `<h1>${title}</h1>${line}${act}`;
  return `<div class="sheet ${tool ? 'tool' : 'page'} ${look.id}${photo ? ' photo' : ''}">
${top(d, o)}${tool
    ? `<section class="hero"><div class="now"><div class="words"><h1>${title}</h1>${line}</div>${pic ? picBox : ''}${act}</div><ul class="items">${items}</ul></section>`
    : `<section class="hero">${picBox}<div class="words">${nested}</div></section>${items ? `<ul class="items"${row}>${items}</ul>` : ''}`}
</div>`;
}
// In a tool every line may be a figure: there "example" at the top of the file stands once, beside the name
const top = (d, o) => `<header><b class="brand">${esc(d.brand)}${d.kind === 'tool' && d.example ? o.tag() : ''}</b><nav>${(d.menu || []).slice(0, 3).map((m, i) => `<a href="${esc(o.menu?.[i] || '#')}">${esc([].concat(m)[0])}</a>`).join('')}</nav></header>`;
// The words of a text or of a piece of HTML, to compare: small letters, no marks, 42.95 as one word
const fold = s => ` ${String(s).replace(/<(script|style|svg|title)\b[\s\S]*?<\/\1>|<[^>]*>|&\w+;/g, ' ').normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').toLowerCase().replace(/(?<=\d)[.,٫٬](?=\d)/g, '_').split(/[^\p{L}\p{N}_]+/u).filter(Boolean).join(' ')} `;
// A menu entry leads to the part whose heading has its words. Otherwise the first one leads to the way, every other one to the contact part,
// unless it names its place: ["Prices", "#part-2"]. A word for prices finds a part whose heading speaks of them in other words (What it costs), then the list
// below the way; that as the first one only where the way itself has none (own).
const costs = /(?:^| )(?:prices?|pricelist|pricing|costs?|rates|fees|tariffs?|preise?|preisliste|kosten|kostet|tarife?s?|gebuhren|prix|cout(?:s|e|ent)?|precios?|tarifas?|costos?|costes?|cuestan?|(?:ال)?(?:سعر|اسعار|اثمان|تكلف|تكاليف)\S*) /;
function menu(d, html, where, note, own) {
  const parts = [...html.replace(/<svg[\s\S]*?<\/svg>/g, '').split(/<(?=(?:article|section|div|li|dl)\b[^>]*?\sid=")/).slice(1).map(s => ['#' + /\sid="([^"]+)"/.exec(s)[1], fold(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/.exec(s)?.[1] || '')]), ['#where', where.map(fold).join('|')]];
  const list = (d.menu || []).slice(0, 3).map((m, i) => { const [name, place] = [].concat(m), to = address(place), here = to === '#where' || to && html.includes(` id="${to.slice(1)}"`); if (to && to[0] !== '#' && opens(to) || here) return [name, to]; if (to) note(`the menu names ${to} for "${name}", which this page does not have`); return [name, parts.find(p => p[1].includes(fold(name)))?.[0] || costs.test(fold(name)) && (parts.find(p => !['#way', '#where'].includes(p[0]) && costs.test(p[1]))?.[0] || (i || !own) && html.includes(' id="also"') && '#also') || (i ? '#where' : '#way')]; });
  const same = list.filter(([, to]) => list.filter(q => q[1] === to).length > 1); if (same.length) note(`the menu entries ${same.map(q => `"${q[0]}"`).join(' and ')} lead to the same place, ${same[0][1]}. An entry names its place like this: ["${same[0][0]}", "${parts.find(p => !list.some(q => q[1] === p[0]))?.[0] || '#way'}"]. This page has ${parts.slice(0, 7).map(([id, h]) => id + (h.trim() && id !== '#where' ? ` (${h.trim()})` : '')).join(', ')}${parts.length > 7 ? ' ... #where' : ''}`);
  return list.map(q => q[1]);
}

// ---------- one page: a look, and the way the site works
// A word may be a list of its forms: the first is shown, all of them are understood (today/days.js).
export const says = {
  en: { where: 'Where and when', also: 'Also', order: 'Your request', copy: 'Copy the text', copied: 'Copied', example: 'Example', open: 'Open until {t}', opens: 'Closed. Opens {d} at {t}', today: 'today', tomorrow: 'tomorrow', always: 'Open day and night', to: '{a} to {b}', and: ', ', closed: 'closed' },
  ar: { where: 'المكان والوقت', also: 'وأيضًا', order: 'طلبك', copy: 'انسخ النص', copied: 'نُسخ', example: 'مثال', open: 'مفتوح حتى {t}', opens: 'مغلق الآن. نفتح {d} الساعة {t}', today: 'اليوم', tomorrow: 'غدًا', always: 'مفتوح ليلًا ونهارًا', to: '{a} إلى {b}', and: '، ثم ', closed: ['مغلق', 'مغلقة', 'مغلقون', 'مغلقين', 'مقفل', 'مقفلة'] },
  de: { where: 'Wo und wann', also: 'Außerdem', order: 'Ihre Anfrage', copy: 'Text kopieren', copied: 'Kopiert', example: 'Beispiel', open: 'Geöffnet bis {t}', opens: 'Geschlossen. Öffnet {d} um {t}', today: 'heute', tomorrow: 'morgen', always: 'Tag und Nacht geöffnet', to: '{a} bis {b}', and: ', ', closed: 'geschlossen' },
  fr: { where: 'Où et quand', also: 'Et aussi', order: 'Votre demande', copy: 'Copier le texte', copied: 'Copié', example: 'Exemple', open: 'Ouvert jusqu’à {t}', opens: 'Fermé. Ouvre {d} à {t}', today: 'aujourd’hui', tomorrow: 'demain', always: 'Ouvert jour et nuit', to: '{a} à {b}', and: ', ', closed: ['fermé', 'fermée', 'fermés', 'fermées'] },
  es: { where: 'Dónde y cuándo', also: 'También', order: 'Su solicitud', copy: 'Copiar el texto', copied: 'Copiado', example: 'Ejemplo', open: 'Abierto hasta las {t}', opens: 'Cerrado. Abre {d} a las {t}', today: 'hoy', tomorrow: 'mañana', always: 'Abierto día y noche', to: '{a} a {b}', and: ', ', closed: ['cerrado', 'cerrada', 'cerrados', 'cerradas'] },
};
// The data at the end of a page, one thing a line and the hours one day a line: that is where a person changes them.
const lines = x => `{\n${Object.entries(x).filter(([, v]) => v !== undefined).map(([k, v]) => `${json(k)}: ${k === 'hours' ? lines(v) : json(v)}`).join(',\n')}\n}`;
const change = {
  en: 'The opening hours, for a weekday, a date, every year or a period. null is closed, four times are a day with a break:',
  ar: 'أوقات الدوام: ليوم من الأسبوع، أو لتاريخ، أو لكل سنة، أو لفترة. null تعني مغلق، وأربعة أوقات تعني يومًا فيه استراحة:',
  de: 'Die Öffnungszeiten, für einen Wochentag, ein Datum, jedes Jahr oder eine Zeitspanne. null ist geschlossen, vier Zeiten sind ein Tag mit Pause:',
  fr: 'Les horaires, pour un jour de la semaine, une date, chaque année ou une période. null veut dire fermé, quatre heures un jour avec une pause :',
  es: 'El horario, para un día de la semana, una fecha, cada año o un período. null es cerrado, cuatro horas son un día con descanso:',
}, sample = `null    ["07:00","16:00"]    ["12:30","16:00","18:30","00:30"]
"12-25": null    "2026-12-24": ["07:00","12:00"]    "2027-02-08 to 2027-03-09": ["20:30","01:30"]`;
// The look's own header and button, for a first screen that belongs to the way.
const manner = look => look.css.replace(/@media[\s\S]*$/, '').split('}').map(r => r.split('{')).filter(r => r.length === 2).map(([sel, body]) => [sel.split(',').map(s => s.trim()).filter(s => /^\.page (header|\.brand|nav|\.btn)/.test(s)).map(s => s.replace('.page', '.desk').replace('.desk nav', '.desk header nav')).join(','), body.trim().replace(/font-size:(\d+)px/, (m, px) => px < 40 ? `font-size:${px / 16}rem` : `font-size:clamp(26px,3.6vw + 12px,${px}px)`)]).filter(r => r[0]).map(([s, b]) => `${s}{${b}}`).join('\n');

export function context(look, d) {
  const all = JSON.stringify({ ...d, whatsapp: 0 }), { lang, short, arabic, rtl } = tongue(d);
  // the client's words for the page stand in "ui", those of a way in its own part: "today": { "ui": {...} }
  const w = look.way || ways[0], { ui, ...mine } = d[w.id] || {}, words = hold({ ...says.en, ...says[short], ...d.ui, ...w.words?.en, ...w.words?.[short], ...ui });
  // "example": true, on one thing, on the way's part or at the top: the word stands beside the figure. marked: where it came from, so that the tool can name one that did nothing
  const data = d.example && mine.example == null ? { ...mine, example: true } : mine, marked = new Set(), tag = (x, text = '0') => { const own = Array.isArray(x) ? x[2] === 'example' || x[2]?.example : x?.example; if (!own && (own === false && !Array.isArray(x) || !data.example || !/[\d\u0660-\u0669\u06f0-\u06f9]/.test(text))) return ''; if (own) marked.add(x).add(x[2]); if (data.example) marked.add(data); return ` <small class="ex">${esc(words.example)}</small>`; };
  const locale = `${lang}-u-ca-gregory-nu-${/[\u0660-\u0669]/.test(all) ? 'arab' : /[\u06f0-\u06f9]/.test(all) ? 'arabext' : 'latn'}`, { unpriced, prices, ...price } = currency(d, w, data, locale), info = { locale, ...price, words }, own = figures(info);
  return { d, look, way: w, data, tag, marked, whatsapp: whatsapp(d.whatsapp), arabic, rtl, lang, short, words, town: town({ locale, hours: d.hours, zone: d.zone }, own.t), esc,
    // a price that is only shown: a number is written like the others on the page, words stay as the client wrote them. Its numbers belong into "sums", or the page does not know whether prices have decimals
    asPrice: v => typeof v === 'number' ? own.money(v) : v, cost: v => /^\D*(\d+)\s?€\s?(\d\d)(?!\d)\D*$/.exec(v)?.slice(1).join('.') ?? ONE.exec(COST.exec(v)?.[0])?.[0] ?? v, amounts: v => (String(v).match(new RegExp(ONE, 'gu')) || []).length, call: s => { const all = String(s); let n = '', got = ''; phones(all, (m, x) => { if (!n) { n = x; got = m; } return m; }); const i = all.indexOf(got), part = /\d[^\p{L}\d:,;]*$/u.test(latin(all.slice(0, i))) || /^\s?[–—-]\s?\d{1,4}(?!\d)/.test(latin(all.slice(i + got.length))); return n && !part ? n : dial(cut(all)[0]); }, say, json, ratio, room,
    // words, numbers and prices as the script writes them later: t('open', { t: '9' }), number(30), amount(18.5), money(18.5), read("18,50")
    info, locale, unpriced, prices, ...own };
}

// Is it on the page? A name counts only with its value close by, in the smallest element that has the name and a price: "repair" and "15" somewhere
// in the text are not the price of a repair, nor is the price of the job in the next row.
const finder = (html, money) => {
  const open = [], parts = [], own = money === '{n}' ? null : new RegExp(money.split('{n}').map(s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join(NUMBER)); let all = '';
  const part = a => { const s = all.slice(a); parts.push({ a, b: all.length, s: fold(s), price: Boolean(pattern(s) || own?.test(s)) }); };
  for (const [text, end, tag] of html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ').matchAll(/<(\/?)([a-z]\w*)[^>]*>|[^<]+/g)) if (!tag) all += text; else { all += ' '; if (!end) open.push([tag, all.length]); else { const k = open.findLastIndex(o => o[0] === tag); if (k >= 0) { part(open[k][1]); open.length = k; } } }
  part(0);
  return (name, value) => {
    const n = fold(name), v = value == null || value === '' ? ' ' : fold(value), other = [];
    for (const p of parts) { if (!p.s.includes(n) || other.some(q => q.a >= p.a && q.b <= p.b)) continue; for (let i = p.s.indexOf(n); i >= 0; i = p.s.indexOf(n, i + 1)) if (p.s.slice(Math.max(0, i - 200), i + n.length + 200).includes(v)) return true; if (p.price) other.push(p); }
    return false;
  };
};

// A drawing in groups holds before and after, or every step or choice, at once. Wherever it stands as a whole, it shows the one state that the way
// with these groups calls its main one, also on a page beside it. A group that several ways name belongs to the way of this page, then to the first;
// with "but" that way gets its own groups as they are drawn. A way that shows another drawing has no say here: a door may have the id of its sheet of paper.
// The part of a way that nobody shows may be unfinished: then nothing happens.
const whole = (look, d, pic, but) => { if (!pic?.svg) return pic; const shared = look.shared ?? d.picture, uses = w => { const all = (d.looks || []).filter(l => l.way === w.id); return w === look.way || (all.length ? all : [{}]).some(l => (l.picture || shared) === d.picture); };
  let { svg } = pic, named = ''; for (const w of new Set([look.way, ...ways])) if (d[w?.id] && (w.main || w === look.way) && uses(w)) { if (w.main && w !== but) try { svg = w.main(d[w.id], svg, named); } catch { } named += JSON.stringify(d[w.id]); } return { ...pic, svg }; };

export function page(look, d, pic, o = {}) {
  const tool = d.kind === 'tool', c = context(look, d), w = look.way && !tool ? look.way : null, cash = c.info.money !== '{n}', f = type(look, c.arabic, d), latin = [...new Set([look.d.font, look.t.font])], split = o.files, out = {}, notes = [], note = s => notes.push(s), seen = whole(look, d, pic), mine = whole(look, d, pic, w); unread(d, w, look).forEach(note);
  // a price in "items" may be a number: it is written like the others
  const bare = tool ? [] : (d.items || []).filter(r => typeof r[1] === 'number'); if (bare.length) if (cash) { note(`${some(bare.map(r => `${entry(at(d.items, d.items.indexOf(r), 'items'), r)}: ${c.asPrice(r[1])}`))} ${bare.length > 1 ? 'are numbers, written as prices' : 'is a number, written as a price'}. What is no price stands in quotes: ["Rooms", "12"]`); d = { ...d, items: d.items.map(r => bare.includes(r) ? [r[0], c.asPrice(r[1]), ...r.slice(2)] : r) }; } else note(`${some(bare.map(r => entry(at(d.items, d.items.indexOf(r), 'items'), r)))} ${bare.length > 1 ? 'stand' : 'stands'} there without a currency: "money": "£{n}" says how a price is written`);
  // The button does what it says: the client's own link stays, then WhatsApp, then what the way knows, and otherwise it leads to the contact part
  const chat = c.whatsapp && `https://wa.me/${c.whatsapp}`, go = w ? d.link || chat || w.act?.(c) || '#where' : '#', head = (style, late = '') => `<!doctype html>\n<html lang="${esc(c.lang)}" dir="${c.rtl ? 'rtl' : 'ltr'}"${o.three ? ` data-three-file="${esc(o.three)}"` : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(split ? `${d.brand}: ${d.title}` : look.title)}</title>${split && d.text ? `<meta name="description" content="${esc(d.text)}">` : ''}
${beyond(JSON.stringify(d)) ? sheets(link(f.names)) : ''}${style}${late}</head><body>`;
  if (!w) { const css = `${latin.map(inlineFont).join('')}\n${tokens(look, f)}\n${common}${tool ? toolCss : look.css}`; if (d.items?.length > 7) note(`the first screen shows seven of the "items", not ${d.items.slice(7).map(r => `"${r[0]}"`).join(', ')}`); return { notes, html: `${head(`<style>${css}</style>`)}\n${first(look, d, seen, tool, { go, tag: c.tag })}\n<script>${fit}</script></body></html>` }; }
  // more pictures of the client: load("bowl.jpg") gives the HTML for it. In a starter they become files of their own.
  // Two files called 1.jpg in two folders stay two. told(bytes) may add what the way wants to know of a photo that is a file here.
  const kept = new Map(), keepAs = file => { if (!kept.has(file)) { const ext = path.extname(file), base = path.basename(file, ext).replace(/[^\w.-]+/g, '-').replace(/^-+(?=.)|(?<=.)-+$/g, '').replace(/^-$/, '') || 'picture', used = new Set([...kept.values()].map(s => s.toLowerCase())); let k = 1, name; do name = `pictures/${base}${k > 1 ? `-${k}` : ''}${ext}`; while (k++ && used.has(name.toLowerCase())); kept.set(file, name); } return kept.get(file); };
  let n = 0; const load = (file, told = () => '') => { const p = picture(file, o.from || '.', { [w.id]: c.data }); if (p.svg) { const by = `p${++n}-`; return again(alone(p.svg, by), by); } if (!p.web) p.img = p.img.replace('alt=""', () => 'alt=""' + told(fs.readFileSync(p.file)));
    if (!split && p.web) return p.img;      // in a preview at once, so that one that is gone is named
    if (!split || p.web) return p.img.replace('alt=""', 'alt="" loading="lazy" decoding="async"'); const name = keepAs(p.file); out[name] = fs.readFileSync(p.file); return p.img.replace('alt=""', 'alt="" loading="lazy" decoding="async"').replace(/src="[^"]*"/, () => `src="${name}"`); };
  // note("...") tells the one who runs the tool what this page cannot do as asked; save(name, body, what it is) adds a file to the starter
  const saved = [], save = (name, body, what) => { if (split) { out[name] = body; saved.push(`${name.padEnd(12)} ${what}`); } };
  const own = { ...c, pic: mine, load, note, save, art: mine ? mine.svg || mine.img : '', still: o.still, go, btn: (label = d.action, more = '', to = go) => `<a class="btn" href="${esc(to)}"${more}>${esc(label)}</a>` };
  const middle = w.html(own), whats = f => /whats|واتس/i.test(f[0]), facts = [...(d.facts || []), ...(chat && !(d.facts || []).some(whats) ? [[c.arabic ? 'واتساب' : 'WhatsApp', [d.whatsapp, '+' + c.whatsapp].find(x => /^[\s\u202d(]*(\+|[0\u0660\u06f0]{2})/.test(x) && say(x).includes('tel:'))]] : [])], keep = middle.includes(' data-order') ? ' data-order' : '';
  // a number for WhatsApp opens the chat; it and an e-mail address take along what the visitor put together
  const tailed = (n, own) => n.startsWith(own) && n.length - own.length < 5, main = m => c.whatsapp && (/^(\+|00)/.test(m[1]) ? whatsapp(m[2]) === c.whatsapp || tailed(m[1].replace(/^(\+|00)/, ''), c.whatsapp) : m[1].length > 6 && (c.whatsapp.endsWith(m[1].replace(/^(?:0|[18](?=\d{10}$))/, '')) || [1, 2, 3].some(k => tailed(m[1].replace(/^0/, ''), c.whatsapp.slice(k)))));
  const told = f => { const s = say(f[1]).replace(/href="mailto:[^"]*"/, '$&' + keep), all = whats(f) ? [...s.matchAll(/href="tel:([^"]*)"[^>]*>([^<]*)/g)] : [], one = all.find(main), other = !one && (all.length < 2 || /^\P{L}*(?:whats\s?app|واتس\p{L}*)\P{L}*$/iu.test(f[0])) && all.find(m => (!c.whatsapp || /^(\+|00)/.test(m[1]) || m[1].length === c.whatsapp.length && m[1].slice(0, 2) === c.whatsapp.slice(0, 2)) && whatsapp(m[2])), to = one ? c.whatsapp : other && whatsapp(other[2]); return to ? s.replace((one || other)[0], m => m.replace(/href="[^"]*"/, `href="https://wa.me/${to}"${keep}`)) : s; };
  // Is it on the page? On a page with a list for every day only if each of these lists has it: the visitor sees one of them.
  const cards = (c.data.cards || []).map(q => Object.values(q.list || {}).flat()).filter(l => l.length).map(l => finder(l.map(r => `<p>${esc([].concat(r).slice(0, 2).map(c.asPrice).join(' '))}</p>`).join(''), c.info.money)), still = finder(cards.length ? middle.replace(/<pre>[\s\S]*?<\/pre>/, ' ') : middle, c.info.money), shows = (name, value) => still(name, value) || cards.length > 0 && cards.every(has => has(name, value));
  // Everything the client gave has a place. Items the way does not use follow it as a plain list; a first screen shows four.
  // "example" in the way's own part speaks of its own figures, not of these. A way without a contact part has no such place, there the tool names them.
  // An item whose price and subject the way already has (w.same) would stand there twice.
  const same = (w.same?.(c.data) || []).map(([n, s]) => [fold(c.money(n)), fold(s)]), twice = r => same.some(([v, s]) => v === fold(r[1]) && fold(r[0]).split(' ').some(x => x.length > 4 && s.includes(` ${x} `)));
  const rest = (d.items || []).filter(r => !shows(r[0], r[1])), left = rest.filter(r => !twice(r)), more = w.alone ? [] : left.filter(r => !w.first || d.items.indexOf(r) > 3);
  // a dish of Wednesday stands under "Also" on the other days too. Whether it is to be had then, only the client knows
  { const lists = (c.data.cards || []).map(q => [String(q.for).trim(), Object.values(q.list || {}).flat().map(r => fold([].concat(r)[0]))]).filter(l => l[1].length), daily = lists.filter(l => /^every$/i.test(l[0])).flatMap(l => l[1]);
    if (daily.length) for (const r of more) { const x = fold(r[0]), on = lists.filter(l => l[1].includes(x)).map(l => l[0]); if (on.length && !daily.some(y => y.includes(x))) note(`"${w.id}": "${r[0]}" stands in "items", so the page offers it below the list of every day, but only the list for ${on.join(', ')} has it. If the other days do not have it, take it out of "items"`); } }
  const also = more.length ? `<section class="also" id="also"><h2>${esc(c.t('also'))}</h2><dl>${more.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}${w.first || d.example || r[2] ? c.tag(r, r[1]) : ''}</dd></div>`).join('')}</dl></section>\n` : '', o1 = { go, tag: c.tag, menu: menu(d, middle + also, [c.t('where'), ...facts.map(f => f[0])], w.alone ? () => {} : note, c.prices > 2) };
  { const quote = a => a.map(s => `"${s}"`).join(', '), part = pic?.svg ? /\s(?:d|points)="[^"]{12,}"/.exec(pic.svg)?.[0] : /src="[^"]{0,400}/.exec(pic?.img)?.[0], gone = [
    ...(w.alone ? [quote([...left, ...(d.facts || []).filter(f => !shows(f[1]))].map(r => r[0]))] : []), (d.menu || []).length > (w.alone ? 0 : 3) ? `the menu words ${quote(d.menu.slice(w.alone ? 0 : 3).map(m => [].concat(m)[0]))}` : '', d.hours && !w.hours && (split || !(d.looks || []).some(l => ways.find(x => x.id === l.way)?.hours)) ? '"hours" (people read them in "facts")' : '', part && !o.three && !middle.includes(part) && !w.first ? 'the picture' : ''].filter(Boolean);
    if (gone.length) note(`"${w.id}" does not show ${gone.join('; ')}`); if (left.length < rest.length) note(`"${w.id}" leaves ${quote(rest.filter(twice).map(r => r[0]))} out of the price list below it: it already shows the same at the same price`); }
  const css = [split ? latin.map(n => { if (!fs.existsSync(fontFile(n))) return ''; const name = path.basename(path.dirname(fontFile(n))); out[`fonts/${name}.woff2`] = fs.readFileSync(fontFile(n)); const ofl = path.join(path.dirname(fontFile(n)), 'OFL.txt'); if (fs.existsSync(ofl)) out[`fonts/${name}-OFL.txt`] = fs.readFileSync(ofl); return face(n, `fonts/${name}.woff2`); }).join('\n') : latin.map(inlineFont).join(''),
    tokens(look, f), common, w.first ? look.css : manner(look), text('frame.css') + (!w.first && look.ground?.desk ? '\n' + look.ground.desk : ''), ...(w.styles || []).map(s => fs.readFileSync(path.join(kit, s), 'utf8')), text(`${w.id}/way.css`)].join('\n');
  const js = [text('figures.js'), text('base.js'), text('town.js'), ...(w.scripts || []).map(text), text(`${w.id}/way.js`)].join('\n\n');
  const info = { ...c.info, preview: !split || undefined, hours: d.hours, zone: d.zone, data: w.keep ? w.keep(c.data) : c.data };
  const list = facts.length ? `<dl>${facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${told(f)}${c.tag(f, '')}</dd></div>`).join('')}</dl>` : '', send = go[0] === '#' ? '' : `<p class="end">${own.btn(d.action, keep)}</p>`;
  // a way that stands alone has nothing around it: what is added to the page later shows by itself
  const body = `<main>
${w.first ? first(look, d, seen, false, o1) + `\n<script>${fit}</script>\n${middle}` : `<div class="desk ${look.id}">\n${w.alone ? '' : top(d, o1) + '\n'}${middle}\n</div>`}
${w.alone ? '</main>' : `${also}<section class="where" id="where">${list || send ? `<h2>${esc(c.t('where'))}</h2>` : ''}
<div class="order" hidden><h3>${esc(c.t('order'))}</h3><p></p><button type="button">${esc(c.t('copy'))}</button></div>
${list}${send}</section>
</main>
<footer><b class="brand">${esc(d.brand)}</b></footer>`}
${split && d.hours ? `<!-- ${change[c.short] || change.en}\n${sample} -->\n` : ''}<script type="application/json" id="way-info">${lines(info)}</script>`;
  for (const to of new Set([d.link, ...[...JSON.stringify(c.data).matchAll(/"(?:link|to)":"(#[^"]*)"/g)].map(m => m[1])])) if (to?.[0] === '#' && !body.includes(` id="${to.slice(1)}"`)) note(`a button leads to ${to}, which this page does not have`);
  if (d.whatsapp && !chat) note(`"whatsapp": "${d.whatsapp}" lacks the country code, so nothing leads there. Write it like +44 7700 900123`);
  { const lost = []; (function seek(x, at) { if (!x || typeof x !== 'object') return; if (x.example === true && !c.marked.has(x)) lost.push(x === c.data && d[w.id]?.example == null ? 'the top of the file' : at); for (const [k, v] of Object.entries(x)) if (k !== 'model') seek(v, Array.isArray(x) ? `${at}[${k}]` : `${at}.${k}`); })(c.data, w.id); if (lost.length) note(`"example": true marks nothing at ${lost.slice(0, 3).join(', ')}${lost.length > 3 ? ' ...' : ''}: put it on the thing that has the figure, see --way ${w.id}`); }
  // a way with a button of its own has no place for the client's word until there is somewhere to go
  const label = body.includes(`>${esc(d.action)}</a>`) ? '' : /<a class="btn"[^>]*>([^<]*)/.exec(body)?.[1], leads = `"${label || d.action}" ${go === '#where' ? `only leads to the contact part, for want of a "link" or a "whatsapp" number${list ? '' : ', and that part is empty: "facts" gives no phone and no address'}${list && !/href="(?:tel|mailto|https?):/.test(list) ? ', and nothing there can be pressed to call or write: no phone number, WhatsApp or e-mail was recognized in "facts"' : ''}` : 'opens ' + (go.startsWith('https://wa.me/') ? 'WhatsApp +' + go.slice(14) : go)}${label ? `; until then no button says "${d.action}"` : ''}`;
  const marked = c.marked.size ? c.t('example') : '';
  if (!split) return { notes, leads, html: `${head(`<style>${css}</style>`)}\n${body}\n<script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>` };
  Object.assign(out, { 'style.css': css.trim() + '\n', 'way.js': js + '\n', 'index.html': `${head('<link rel="stylesheet" href="style.css"><script>/* Safari: later scripts wait for the stylesheets */</script><script src="way.js" defer blocking="render"></script>')}\n${body}\n</body></html>\n` });
  const reached = w.alone ? [] : [...list.matchAll(/href="(?:(tel:)|https:\/\/wa\.me\/)([^"]*)"/g)].map(m => m[1] ? 'calls ' + m[2] : 'WhatsApp +' + m[2]);
  return { notes, leads, reached, marked, saved, html: out['index.html'], files: out };
}
