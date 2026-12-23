// What Claude reads about the choice, and what the tool hands over with a page
import fs from 'node:fs'; import path from 'node:path';
import { looks } from '../../assets/looks/looks.mjs'; import { context, link, page, resolve, type } from '../../assets/ways/frame.mjs';
export default async ({ ok, dc, tmp, root, ways }) => {
  // every link between the guides arrives, also at its heading
  const files = ['SKILL.md', 'README.md', 'NOTICE.md', 'docs/results.md', ...fs.readdirSync(root + '/references').filter(f => f.endsWith('.md')).map(f => 'references/' + f)], read = f => fs.readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '');
  const names = f => new Set(read(f).split('\n').filter(l => /^#+ /.test(l)).map(l => l.replace(/^#+ /, '').toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-')));
  const dead = files.flatMap(f => [...read(path.join(root, f)).matchAll(/\]\((?!https?:|mailto:)([^)#\s]*)(?:#([^)\s]+))?\)/g)].filter(([, to, at]) => { const t = to ? path.join(root, path.dirname(f), to) : path.join(root, f); return !fs.existsSync(t) || at && !names(t).has(at); }).map(m => `${f}: ${m[0]}`));
  ok('every link between the guides arrives', !dead.length, dead.join('\n'));
  // a client can ask for any way: the table that leads to them knows all
  const table = read(root + '/references/styles.md').split('## Which way fits')[1].split('\n').filter(l => l[0] === '|').join(), rows = read(root + '/references/ways.md'), gone = ways.filter(w => !table.includes(`\`${w.id}\``) || !rows.includes(`| \`${w.id}\` |`)).map(w => w.id);
  ok('both guides name every way', !gone.length, gone.join());

  // one look for all: the phone shows what is different. And the look does not forbid what the way does
  const from = path.join(root, 'assets/ways/story/example'), dir = tmp + '/alike', d = JSON.parse(fs.readFileSync(from + '/en.json', 'utf8')); fs.cpSync(from, dir, { recursive: true }); d.looks = ['page', 'story'].map(way => ({ look: 'magazine', way, name: way })); d.page = { parts: [{ title: 'Price', text: 'Three pounds.' }, { title: 'Why', text: 'It is warm.' }] };
  fs.writeFileSync(dir + '/choice.json', JSON.stringify(d)); const r = dc(['styles', 'alike/choice.json', '--out', 'alike/out']), tops = "js [...document.querySelectorAll('.small iframe')].map(f => f.contentWindow.scrollY > 300 ? 'inside' : 'top').join()", t = dc(['try', dir + '/out/choice.html', '--at', '1440x900', 'wait 1500', tops]);
  ok('with one look for all, the phone picture of a story shows the story', /"top,inside"/.test(t.out), r.all + t.all);
  const take = n => dc(['styles', 'take', n, 'alike/choice.json', '--to', 'alike/' + n]).out;
  ok('the rules of a look leave the movement to the way', /Movement outside the way: /.test(take('2')) && /   - Movement: /.test(take('1')));
  // in every look and direction the menu can be pressed on all of its area, and the list of a tool stays a list: one line a row, the state no higher than its words
  { const words = { en: ['Bread by nine', 'Order', 'Prices', 'Find us', 'Rye loaf', 'sold out'], ar: ['خبز قبل التاسعة', 'اطلب', 'الأسعار', 'موقعنا', 'رغيف بر', 'نفد'] }, svg = { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="var(--p1)"/></svg>', file: 'a.svg' }, boxes = [];
    for (const { id } of looks) for (const lang of ['en', 'ar']) { const [title, action, a, b, item, state] = words[lang], d = { lang, brand: 'Kiln', title, text: title, action, menu: [a, b], items: [[item, '4 €'], [`${item}: 20 ${title}`, state, 'trouble'], [item, '3 €']], page: { parts: [] } };
      for (const [w, h] of [[844, 390], [1024, 768], [1440, 900]]) boxes.push([`${id} ${lang} ${w}`, w, h, page(resolve({ look: id, way: 'page' }), d, svg).html]); if (looks.find(l => l.id === id).fits.includes('tool')) boxes.push([`tool ${id} ${lang}`, 1280, 800, page(resolve(id), { ...d, kind: 'tool' }, svg).html]); }
    fs.writeFileSync(tmp + '/menus.html', `<!doctype html><meta charset="utf-8"><title>Menus</title><body>${boxes.map(([name, w, h, html]) => `<iframe title="${name}" width="${w}" height="${h}" srcdoc="${html.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></iframe>`).join('')}`);
    const r = dc(['try', tmp + '/menus.html', '--at', '1440x900', 'wait 2500', `js [...document.querySelectorAll('iframe')].flatMap(f => { const d = f.contentDocument, links = [...d.querySelectorAll('nav a')].filter(a => a.offsetWidth), part = [.1, .3, .5, .7, .9], open = links.filter(a => { const q = a.getBoundingClientRect(); return part.every(x => part.every(y => d.elementFromPoint(q.left + q.width * x, q.top + q.height * y) === a)); }).length, rows = [...d.querySelectorAll('.tool .items li')].map(l => l.offsetHeight), state = d.querySelector('.trouble b')?.offsetHeight || 0; return links.length && open === links.length && Math.max(0, ...rows) - Math.min(...rows) < 9 && state < 40 ? [] : f.title + ': ' + open + ' of ' + links.length + ', rows ' + rows + ', state ' + state; }).join(' | ') || 'all'`]);
    ok('the menu can be pressed in every look, and a tool lists one line a row', /"all"/.test(r.out), r.all); }

  // letters the look's own faces lack come from a partner, all of a page from the same one; a brand's ground reaches the panels; a date that ends with a stop ends the sentence
  const of = (look, lang) => type(resolve(look), false, { lang }).names.join(), faces = [of('magazine', 'uk'), of('poster', 'el'), of('travel', 'uk'), of('travel', 'el'), of('friendly', 'vi'), of('magazine', 'vi'), of('magazine', 'th'), of('night', 'ja'), of('magazine', 'pl')].join(' | '), odd = looks.filter(l => ['uk', 'el', 'th'].some(lang => /undefined/.test(link(type(l, false, { lang }).names)))).map(l => l.id);
  ok('every alphabet has letters in every look', faces === 'Literata,Literata | Sofia Sans Extra Condensed,Commissioner | Jost,Jost | Geologica,Geologica | Manrope,Manrope | Newsreader,Newsreader | Noto Serif Thai,Noto Serif Thai | Noto Sans JP,Noto Sans JP | Newsreader,Newsreader' && !odd.length, faces + odd);
  const teal = resolve({ look: 'night', paper: '#0b3c49' }), date = context(resolve({ look: 'quiet', way: 'answer' }), { lang: 'uk', brand: 'А', title: 'Б', action: 'В' }).t('asof', { d: '1 грудня 2026 р.' });
  ok('a brand color as ground leaves no stain of the look, and no sentence ends twice', teal.v.second === teal.more.surface && resolve('night').v.second !== teal.v.second && resolve({ look: 'night', paper: '#0b3c49', second: '#112233' }).v.second === '#112233' && /[^.]\.$/.test(date), teal.v.second + ' ' + date);
};
