// design-craft styles: lets the user choose how a new site looks and how it works, before anything is built.
//   styles [--for kind]                         lists the ways a site can work, and the looks
//   styles --way <id>                           one way: what it needs, what it costs, its part of choice.json
//   styles <choice.json> [--out folder]         makes choice.html (to open) and choice.png (to show in the chat)
//   styles take <n> [choice.json] [--to folder] prints the chosen look as CSS and rules; with --to, writes the preview as files
// The previews use the real words and picture. They load typefaces from Google Fonts when the words need letters that the
// bundled fonts lack, such as Arabic, and GSAP from cdn.jsdelivr.net when a scroll story is played, and photos the choice file names by their https:// address. Nothing else leaves.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { looks } from '../assets/looks/looks.mjs';
import { ways } from '../assets/ways/ways.mjs';
import { context, esc, fail, json, link, misfits, strays, page, picture, ratio, resolve, says, steady, tongue, type } from '../assets/ways/frame.mjs';
import { faults, how } from '../assets/ways/hours.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..');
const kinds = { site: 'website or landing page', shop: 'online store', place: 'café, hotel, clinic, anywhere people go', work: 'portfolio, studio, firm', software: 'app or software marketing', event: 'event, club, campaign', tool: 'app screen, dashboard, form' };
// The few words of the chooser itself. For other languages untold() asks for them.
const words = {
  en: { head: 'Which look fits?', headWay: 'Which one fits you?', take: 'Choose this one', done: 'Copied. Paste it into the chat.', say: 'I choose', full: 'Full size', try: 'Try it', play: 'See how it works', needs: 'What I need from you', more: 'Or mix them: tell me what you like in each.', moreWay: 'You can mix: how one works, with the look of another.', first: 'My suggestion' },
  ar: { head: 'أي أسلوب يناسبك؟', headWay: 'أيّها يناسبك؟', take: 'أختار هذا', done: 'نُسخ. الصقه في المحادثة.', say: 'أختار', full: 'الحجم الكامل', try: 'جرّبه', play: 'شاهد كيف يعمل', needs: 'ما أحتاجه منك', more: 'أو امزج بينها: قل لي ما يعجبك في كل واحد.', moreWay: 'يمكنك المزج: طريقة عمل أحدها مع شكل الآخر.', first: 'اقتراحي' },
  de: { head: 'Welcher Stil passt?', headWay: 'Was passt zu Ihnen?', take: 'Diesen nehmen', done: 'Kopiert. Im Chat einfügen.', say: 'Ich nehme', full: 'Volle Größe', try: 'Ausprobieren', play: 'So funktioniert es', needs: 'Was ich von Ihnen brauche', more: 'Oder gemischt: Sagen Sie, was Ihnen an jedem gefällt.', moreWay: 'Mischen geht: die Art des einen mit dem Aussehen des anderen.', first: 'Mein Vorschlag' },
  fr: { head: 'Quel style vous convient ?', headWay: 'Lequel vous convient ?', take: 'Choisir celui-ci', done: 'Copié. Collez-le dans la discussion.', say: 'Je choisis', full: 'Taille réelle', try: 'L’essayer', play: 'Voir comment ça marche', needs: 'Ce qu’il me faut de vous', more: 'Ou un mélange : dites ce qui vous plaît dans chacun.', moreWay: 'On peut mélanger : le fonctionnement de l’un avec l’allure de l’autre.', first: 'Ma suggestion' },
  es: { head: '¿Qué estilo encaja?', headWay: '¿Cuál encaja mejor?', take: 'Elegir este', done: 'Copiado. Ya se puede pegar en el chat.', say: 'Elijo', full: 'Tamaño real', try: 'Probarlo', play: 'Ver cómo funciona', needs: 'Lo que necesito', more: 'O una mezcla: basta decir qué gusta de cada uno.', moreWay: 'Se puede mezclar: el funcionamiento de uno con el aspecto de otro.', first: 'Mi sugerencia' },
};

export { ratio };
export const preview = (look, d, pic) => page({ ...look, more: look.more || resolve(look.id).more }, d, pic).html;

// Every word of the chooser, the frame and the ways that is still English in the client's language, ready to paste into choice.json.
// The words of a way stand in its own part: two ways may call different things "more" or "line".
function untold(list, d, chooser) {
  const lang = tongue(d).short, ui = d.ui || {}, used = [...new Set(list.map(l => l.way).filter(Boolean))], some = {}, apart = {}, gap = (en, known, own, to = some) => { for (const [k, v] of Object.entries(en)) if (!known?.[k] && !own?.[k]) to[k] = v; return to; };
  if (chooser) { const no = used.length ? ['head', 'full', 'more'] : ['headWay', 'try', 'play', 'needs', 'moreWay']; gap(Object.fromEntries(Object.entries(words.en).filter(([k]) => !no.includes(k))), words[lang], ui); }
  if (used.length) gap(says.en, says[lang], ui);
  for (const w of used) { if (chooser && !w.name[lang]) gap({ [`name-${w.id}`]: w.name.en, [`line-${w.id}`]: w.line.en, ...(list.every(l => l.way !== w || l.needs) ? {} : { [`needs-${w.id}`]: w.asks.en }) }, null, ui); const own = gap(w.words.en, w.words[lang], d[w.id]?.ui, {}); if (Object.keys(own).length) apart[w.id] = { ui: own }; }
  const gaps = { ...(Object.keys(some).length && { ui: some }), ...apart }; if (Object.keys(gaps).length) console.log(`  ! Still in English (${lang}). Translate these and add them to the choice file; the "ui" of a way goes inside the part that is already there, such as "answer": { "say": ..., "ui": ... }:\n  ${JSON.stringify(gaps, null, 1).replace(/\n\s*/g, ' ').slice(2, -2)}`);
  const bare = chooser && !['en', 'ar'].includes(lang) ? list.filter(l => !l.renamed).map(l => l.title) : []; if (bare.length) console.log(`  ! The client reads the English name ${bare.map(n => `"${n}"`).join(', ')}: give each entry of "looks" a "name" and a "why" in their language.`);
  const lost = Object.keys(ui).filter(k => !(k in words.en || k in says.en || ways.some(w => new RegExp(`^(name|line|needs)-${w.id}$`).test(k)))); if (lost.length) console.log(`  ! "ui" holds ${lost.join(', ')}, which nothing reads. The words of a way stand in its own part: "${used[0]?.id || 'story'}": {"ui": {...}}`);
}

// The rules handed over with a page. What moves inside a way is the way's own affair: the look rules the rest
const manners = l => l.rules.map(r => '   - ' + (l.way && l.way.id !== 'page' ? r.replace(/^Movement:/, 'Movement outside the way:') : r)).join('\n');
// What a page could not do as the choice file asks, each thing once
const tells = pages => { for (const n of new Set(pages.flatMap(p => p.notes))) console.log('  ! ' + n); };

// ---------- the page with all choices
const three = ids => { const out = path.join(os.tmpdir(), `design-craft-3d-${process.pid}.js`); const r = spawnSync(process.execPath, [path.join(root, 'kit/tools/pack.mjs'), out, ...ids.map(i => 'three:' + i)], { encoding: 'utf8', windowsHide: true }); if (r.status) fail('the 3D part could not be packed: ' + r.stderr); const s = fs.readFileSync(out, 'utf8'); fs.unlinkSync(out); return s; };
// A slow computer without a graphics card needs up to half a minute for a 3D picture, and the still is what its visitors always see: wait for it
const browser = (file, size, out, steps) => spawnSync(process.execPath, [path.join(here, 'browser.mjs'), 'try', file, '--at', size, '--out', out, ...steps], { encoding: 'utf8', windowsHide: true, env: { ...process.env, DESIGN_CRAFT_PATIENCE: Math.max(+process.env.DESIGN_CRAFT_PATIENCE || 0, 90000) } });
const data = (dir, f, mime) => { const p = path.join(dir, f); return fs.existsSync(p) ? `data:image/${mime};base64,${fs.readFileSync(p).toString('base64')}` : ''; };
// Whether this client's page really holds a 3D part: some ways work with a drawing as well.
const solid3 = (l, from) => l.solid ??= Boolean(l.way?.three) && page(l, l.says, l.pic, { from, three: 'three.js' }).html.includes('data-three=');
// The moments of a way, photographed in the hidden browser, and the still picture of a 3D thing.
function moments(l, d, pic, from, work, lib) {
  const file = path.join(work, 'view.html'), solid = Boolean(lib); if (lib) fs.writeFileSync(path.join(work, 'three.js'), lib);
  fs.writeFileSync(file, page(l, d, pic, { from, three: solid ? 'three.js' : '' }).html);
  const one = k => [`js await Way.show(${k})`, 'wait 450', `save m${k}.jpg`];
  const r = browser(file, '1280x800', work, ["js document.documentElement.style.scrollbarWidth='none'", 'wait 300', ...(solid ? ['js await Way.show(0)', 'wait 200', "save still.webp = document.querySelector('.three-canvas') ? document.querySelector('.three').__three.snapshot('image/webp', .86, undefined, 1.5) : ''"] : []), ...one(1), ...one(2), ...one(3)]);
  const bad = (r.stdout || '').split('\n').filter(x => /FAIL|error/i.test(x)).map(x => x.trim()); const got = [1, 2, 3].map(k => data(work, `m${k}.jpg`, 'jpeg'));
  return { still: data(work, 'still.webp', 'webp'), shots: got.every(Boolean) ? got : [], bad };
}
// a "screen" without hours or a date has nothing to show by itself: then no moments and no button promise it
const plays = l => l.way && l.way.plays?.(l.says) !== false;
function chooser(list, d, from, views, lib) {
  const { short: lang, rtl } = tongue(d), ui = steady({ ...(words[lang] || words.en), ...d.ui }), any = list.some(l => l.way);
  const known = ['en', 'ar'].includes(lang), stop = { ja: '。', zh: '。', hi: '।' }[lang] || '.', colon = lang === 'fr' ? '\u00a0:' : stop === '。' ? '：' : ':';
  if (lang === 'ar') list = list.map(l => ({ ...l, title: l.renamed ? l.title : l.ar, line: l.arLine }));
  const pages = list.map((l, i) => page(l, l.says, l.pic, { from, still: views[i].still, three: solid3(l, from) ? 'parent' : '' }).html);
  const cards = list.map((l, i) => {
    const w = l.way, way = w && (ui[`name-${w.id}`] || w.name[lang] || ''), how = w && (ui[`line-${w.id}`] || w.line[lang] || ''), asks = w && (l.needs || ui[`needs-${w.id}`] || w.asks[lang] || '');
    return `<article data-n="${i}"><div class="see"><div class="big"><iframe title="${esc(l.title)}" tabindex="-1"></iframe></div><div class="small"><iframe title="${esc(l.title)}" tabindex="-1"${w?.first && w.id !== 'page' ? ' data-show="2"' : ''}></iframe></div>${any ? `<div class="strip">${views[i].shots.map(s => `<img alt="" src="${s}">`).join('')}</div>` : ''}</div>
<div class="tell"><h2><span>${i + 1}</span>${esc(l.title)}${i === 0 && d.suggest !== false ? `<em>${esc(ui.first)}</em>` : ''}</h2>${way || how ? `<p>${way ? `<b>${esc(way + stop)}</b> ` : ''}${esc(how)}</p>` : ''}<p>${esc(l.why || (l.renamed || w || !known ? '' : l.line))}</p>${asks ? `<p class="asks"><b>${esc(ui.needs + colon)}</b> ${esc(asks)}</p>` : ''}
<div class="do"><button type="button" class="take" aria-label="${esc(`${ui.take}: ${l.title}`)}" data-say="${esc(`${ui.say} ${i + 1}${colon} ${l.title}${way ? ` (${way})` : ''}`)}">${esc(ui.take)}</button><button type="button" class="full" aria-label="${esc(`${any ? ui.try : ui.full}: ${l.title}`)}">${esc(any ? ui.try : ui.full)}</button>${plays(l) ? `<button type="button" class="play" aria-label="${esc(`${ui.play}: ${l.title}`)}">${esc(ui.play)}</button>` : ''}</div></div></article>`; }).join('');
  const head = any ? ui.headWay : ui.head;
  return `<!doctype html><html lang="${esc(lang)}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(head)}</title><style>
*{box-sizing:border-box;margin:0}body{font:17px/1.45 system-ui,"Segoe UI",sans-serif;background:#c9cdd1;color:#14171a;padding:28px clamp(16px,2.4vw,40px) 40px}:lang(ko){word-break:keep-all}
body>h1{font-size:30px;line-height:1.2;margin-bottom:20px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:34px 32px}
.see{display:grid;grid-template-columns:1fr 24.2%;gap:12px;direction:ltr}.big,.small{position:relative;overflow:hidden;background:#fff;box-shadow:0 1px 3px #0004}.big{aspect-ratio:1280/800}.small{aspect-ratio:390/844;align-self:start}
.strip{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;grid-column:1/-1}.strip:empty{display:none}.strip img{width:100%;aspect-ratio:1280/800;display:block;object-fit:cover;box-shadow:0 1px 3px #0004}
@media(min-width:1180px){.ways main{grid-template-columns:minmax(0,1fr);gap:30px}.ways article{display:grid;grid-template-columns:minmax(0,1017fr) minmax(0,480fr);gap:26px}.ways .see{grid-template-columns:620fr 179fr 194fr;align-items:start}.ways .strip{grid-template-columns:1fr;grid-column:3}.ways .tell{padding-top:0}}
iframe{position:absolute;inset:0 auto auto 0;border:0;transform-origin:0 0;pointer-events:none}.big iframe{width:1280px;height:800px}.small iframe{width:390px;height:844px}
h2{font-size:22px;line-height:1.25;display:flex;align-items:center;gap:10px;flex-wrap:wrap}h2 span{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#14171a;color:#fff;font-size:18px}h2 span::after,h2 em::before{content:"\\a0";position:absolute}h2 em{font:600 14px/1 system-ui;background:#fff;border-radius:99px;padding:7px 11px}
.tell{padding-top:14px}.tell p{margin:6px 0;max-width:62ch}.tell p:empty{display:none}.do{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}button{font:600 16px/1 inherit;font-family:inherit;min-height:44px;padding:0 18px;border-radius:8px;border:1px solid #14171a;background:none;color:inherit;cursor:pointer}.take{background:#14171a;color:#fff}button:focus-visible{outline:3px solid #0050d8;outline-offset:3px}
.more{margin-top:28px;font-size:18px}dialog{width:100vw;height:100vh;max-width:none;max-height:none;border:0;padding:0}dialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}.bar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:6px 16px;background:#14171a;color:#fff;font-weight:600}dialog iframe{position:static;width:100%;height:100%;pointer-events:auto}dialog button{color:#fff;border-color:#fff8;width:48px;font-size:22px;padding:0}dialog button:focus-visible{outline-color:#8ab8ff}
[role=status]{position:fixed;inset-inline:0;bottom:20px;display:grid;place-items:center;pointer-events:none}[role=status] span{background:#14171a;color:#fff;padding:14px 20px;border-radius:8px}
</style></head><body${any ? ' class="ways"' : ''}><h1>${esc(head)}</h1><main>${cards}</main><p class="more">${esc(any ? ui.moreWay : ui.more)}</p><div role="status"></div><dialog><div class="bar"><span></span><button type="button" aria-label="×">×</button></div></dialog>${lib ? `<script type="text/plain" id="three-file">${lib.replace(/<\/script/gi, '<\\/script')}</script>` : ''}<script>
const pages=${json(pages)},rest=p=>p.replace('<html ','<html data-rest ');
// a way that begins under the look's own first screen shows itself on the phone: the large picture is then that of any clear page in this look
document.querySelectorAll('article').forEach(a=>a.querySelectorAll('iframe').forEach(f=>{const k=f.dataset.show;if(k)f.onload=()=>f.contentWindow.Way?.show?.(+k);f.srcdoc=rest(pages[a.dataset.n])}));
const size=()=>document.querySelectorAll('.big,.small').forEach(b=>{b.firstElementChild.style.transform='scale('+b.clientWidth/(b.className=='big'?1280:390)+')'});size();addEventListener('resize',size);
const st=document.querySelector('[role=status]'),dlg=document.querySelector('dialog');let back,live=null,turn=0;
document.querySelectorAll('.take').forEach(b=>b.onclick=async()=>{const t=b.dataset.say;let ok=true;try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove();b.focus()}st.innerHTML='<span></span>';st.firstChild.textContent=t+'. '+(ok?${json(ui.done)}:'');clearTimeout(st.t);st.t=setTimeout(()=>st.textContent='',6000)});
// only one of them is awake at a time: the card that plays, or the one at full size
const sleep=()=>{turn++;if(live){live.srcdoc=rest(pages[live.closest('article').dataset.n]);live=null}};
document.querySelectorAll('.play').forEach(b=>b.onclick=()=>{sleep();const a=b.closest('article'),f=live=a.querySelector('.big iframe'),me=turn;f.onload=async()=>{f.onload=null;const w=f.contentWindow.Way;if(!w)return;await w.ready;await w.play(()=>me!==turn);if(me===turn)sleep()};f.srcdoc=pages[a.dataset.n];a.querySelector('.big').scrollIntoView({block:'nearest'})});
new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting&&live&&e.target.contains(live))sleep()})).observe(document.querySelector('article'));
document.querySelectorAll('.full').forEach(b=>b.onclick=()=>{sleep();back=b;dlg.querySelector('iframe')?.remove();const a=b.closest('article'),f=document.createElement('iframe');dlg.setAttribute('aria-label',f.title=dlg.querySelector('span').textContent=a.querySelector('iframe').title);f.srcdoc=pages[a.dataset.n];dlg.append(f);dlg.showModal()});
dlg.querySelector('button').onclick=()=>dlg.close();dlg.onclose=()=>{dlg.querySelector('iframe')?.remove();back?.focus()};
</script></body></html>`;
}

// ---------- commands
const fields = `The button opens "link" (tel:, mailto:, https:), otherwise "whatsapp" (with the country code: "+44 7700 900123"), otherwise it only leads to the contact part. What the visitor put together goes along into WhatsApp or the e-mail, and stands in the contact part to be copied.
"example": true puts the word "example" beside figures the client has not confirmed: at the top of the file beside all, in a way's own part beside all of that way, in a single part, step, item, job or name only there. In a row of "items", "facts" or "list" it is the third value: ["name", "£12", "example"].
"menu": up to three words. One leads to the part that has it in its heading; otherwise the first leads to the way, every other one to the contact part. Any other place is named: ["Prices", "#part-2"]. The "items" a way has no use for follow it as a price list, #also; a word for prices leads there.`;
const help = `design-craft styles                              the ways a site can work, the looks, and an example of choice.json
design-craft styles --for <${Object.keys(kinds).join('|')}>     only those that suit it
design-craft styles --way <way>                  one way: what it needs from the client, what it costs, its part of choice.json
design-craft styles choice.json --out <folder>   previews: choice.html to open, choice.png for the chat
design-craft styles take <number or look> [choice.json]                the chosen look as CSS
design-craft styles take <number or look> choice.json --to <folder>    the preview as files: look, way, words, picture, script

choice.json: brand, title and action are required; lang, text, menu, items, money ("£{n}": how a price is written, if "items" do not show it), facts, picture, kind (page or tool), link, whatsapp, example, hours, zone and "suggest": false are optional.
${fields}
"looks" holds two to six names, or objects with look, way, name, why, needs, their own picture, title, text, action, link, menu, items or facts, and any of paper, ink, accent, on, second, muted, line, surface, stage, band, p1, p2, p3, p4.
A way takes its own part of the file under its name: "story": {...}. Without any "way" only looks are shown.
${how}
"lang": en, ar, de, fr and es have all words. For any other, the run prints what is missing as "ui": {...}; translate it and put it into the file. "ui" also replaces single words.`;
const shuffled = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
function show(kind) {
  if (kind && !kinds[kind]) fail(`--for takes ${Object.keys(kinds).join(', ')}`);
  const suit = kind ? ` that suit ${/^[aeiou]/.test(kinds[kind]) ? 'an' : 'a'} ${kinds[kind]}` : '', list = shuffled(looks.filter(l => !kind || l.fits.includes(kind))), some = ways.filter(w => !kind || w.fits.includes(kind));
  if (kind !== 'tool') {
    console.log(`HOW IT WORKS: ${some.length} ways${suit}. Take one only if what it needs is true for this client.\n`);
    for (const w of some) console.log(`  ${w.id.padEnd(8)}${w.name.en}. ${w.line.en}\n          answers: ${w.answers}  needs: ${w.needs}.`);
    console.log(`\nMore about one, and what to write for it: design-craft styles --way ${some[1]?.id || 'story'}\n`);
  }
  console.log(`HOW IT LOOKS: ${list.length} looks${suit}, in no order:\n`);
  for (const l of list) console.log(`  ${l.id.padEnd(11)} ${l.line}${kind ? '' : ` [${l.fits.join(', ')}]`}`);
  const tool = kind === 'tool', way = some[1]?.id || 'story';
  console.log(`\nPick three or four ${tool ? 'that differ in' : 'pairs that differ in what the visitor does, and in'} ground, letters and picture. ${tool ? '' : 'One is the clear page. '}Write choice.json, then: design-craft styles choice.json
${tool ? `{"kind":"tool","lang":"en","brand":"","title":"the next job","text":"what to be careful about","action":"button","menu":["",""],
 "items":[["name","note","trouble"],["name","note","done"]],"picture":"subject.svg",` : `{"lang":"en","brand":"","title":"the real headline","text":"one sentence","action":"button","whatsapp":"","menu":["",""],
 "items":[["name","price or note"]],"facts":[["Open","Tue to Sat, 8 to 14"],["Closed","Mondays"],["Phone",""],["Address",""]],"picture":"subject.svg",`}
 "looks":[{"look":"${list[0].id}"${tool ? '' : `,"way":"${way}"`},"name":"a name from the subject","why":"one sentence for the client"},{"look":"${list[1].id}"${tool ? '' : ',"way":"page"'},"picture":"sign.svg","accent":"#2c6a35","p1":"#7c3a14"}]${tool ? '' : `,\n "${way}":{ see --way ${way} }`}}
In subject.svg paint with var(--p1) main shape, var(--p2) second, var(--p3) light parts, var(--p4) dark lines: every look recolors it. What has one color in life (an olive, a lemon) gets that color directly. A photo works too.${tool ? '\nThe third value of an item is its state, "trouble" or "done" in any language, or "example". "example": true at the top of the file puts the word once beside the name.' : ''}
An entry of "looks" may bring its own picture, title, text and more instead of the shared ones, and the colors paper, ink, on, second, muted and line. Words that belong together stay on one line with a no-break space (\\u00a0) in the title.${tool ? '' : '\n' + fields}`);
}
function about(id) {
  const w = ways.find(x => x.id === id) || fail(`there is no way "${id}". Known: ${ways.map(x => x.id).join(', ')}`);
  console.log(`${w.id}: ${w.name.en}
  ${w.line.en}
  Answers: ${w.answers}
  Suits: ${w.fits.join(', ')}. Looks that go well: ${w.looks.join(', ')}
  Needs: ${w.needs}
  Ask the client for: ${w.asks.en}
  Not when:
${w.not.map(x => '    - ' + x).join('\n')}
  Costs: ${w.cost}

  In choice.json:
  ${w.hours ? how + '\n  ' : ''}${w.sums ? 'Prices to calculate with are numbers: 118.5. How they are written comes from the first price in "items", or from "money": "£{n}"; with one half pound all have pence, and dinars have three decimals.\n  ' : ''}${w.data}`);
}
// what is missing may stand there under another name: "horario"
const unused = d => strays(d).map(s => '\n  ! ' + s).join('');
function read(file) {
  const full = path.resolve(file); if (!fs.existsSync(full)) fail(`${file} was not found`);
  let d; try { d = JSON.parse(fs.readFileSync(full, 'utf8').replace(/^\ufeff/, '')); } catch (e) { fail(`${file} is not valid JSON: ${e.message}`); }
  const odd = misfits(d); if (odd.length) fail(`${file} has something in a form that cannot be read:\n${odd.map(b => '  - ' + b).join('\n')}${unused(d)}`); for (const k of ['brand', 'title', 'action']) if (!d[k]) fail(`"${k}" is missing in ${file}${unused(d)}`);
  for (const k of Object.keys(d)) if (d[k] === null || d[k] === '') delete d[k];      // left open in the file: as if it were not there
  d = steady(d, tongue(d).rtl);
  const from = path.dirname(full);
  for (const w of ways) { const x = d[w.id]; if (typeof x?.model !== 'string') continue; const f = path.resolve(from, x.model); if (!fs.existsSync(f)) fail(`the model ${x.model} was not found`); try { x.model = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { fail(`${x.model} is not valid JSON: ${e.message}`); } }
  return [d, from];
}
// The faults of one choice, as sentences. A way that stumbles over its part of the file ends in one too: what stands there in another form than in
// the example of the way, such as text where a list belongs.
function unlike(w, x) {
  const kind = v => Array.isArray(v) ? 'a list' : v && typeof v === 'object' ? 'an object { ... }' : v == null ? 'nothing' : 'text or a number', known = {}, out = [];
  const go = (v, of, real, see) => { see(v, of, real); if (v && typeof v === 'object') for (const [k, q] of Object.entries(v)) if (k !== 'model') go(q, Array.isArray(v) ? of + '[]' : `${of}.${k}`, Array.isArray(v) ? `${real}[${k}]` : `${real}.${k}`, see); };
  for (const lang of ['en', 'ar']) go(JSON.parse(fs.readFileSync(path.join(root, 'assets/ways', w.id, 'example', lang + '.json'), 'utf8'))[w.id], w.id, '', (v, of) => (known[of] ||= new Set()).add(kind(v)));
  go(x, w.id, w.id, (v, of, real) => { const takes = (v != null || of.endsWith(']')) && known[of]; if (takes && !takes.has(kind(v))) out.push(`"${real}" needs ${[...takes].join(' or ')}, and here stands ${kind(v)}${v == null ? '' : `: ${JSON.stringify(v).slice(0, 80)}`}`); }); return out.slice(0, 5);
}
function wrong(l, from, known) {
  const w = l.way, x = l.says[w.id];
  try {
    const c = context(l, l.says), bad = w.check(x || {}, { ...c, pic: l.pic, from }).map(b => l.pic ? b.replace(/(there is no [^"]+ in the picture)\b( \(SVG\))?/, (m, no) => `${no} ${path.basename(l.pic.file)}`) : b); if (c.unpriced) bad.push(`"money" is missing: how "${w.id}" writes a price, such as "£{n}" or "{n} SAR"`);
    if (!bad.length && page(l, l.says, l.pic, { from }).html.includes('[object Object]')) throw new TypeError('an object stands where text belongs'); return bad;
  } catch (e) { if (!(e instanceof Error)) throw e; const name = e instanceof SyntaxError && /id="([^"]*)"/.exec(e.message)?.[1]; if (name) return [`"${w.id}": #${name} is no name for a part of the picture. It takes letters, digits and "-"`]; const odd = unlike(w, x); return odd.length || known ? odd : [`"${w.id}" holds something in another form than its example (${e.message})`]; }
}
// What a way still lacks. A preview with a hole in it would sell something that cannot be built.
function lacks(list, from) {
  const bad = new Set(faults(list[0].says)), see = new Set(); for (const l of list) if (l.way) for (const b of wrong(l, from, bad.size)) { bad.add(b); see.add(l.way.id); }
  if (bad.size) fail(`not yet:\n${[...bad].map(b => '  - ' + b).join('\n')}${unused(list[0].says)}${[...see].map(w => `\nWhat to write: design-craft styles --way ${w}`).join('')}`);
}
// The way of an entry of "looks": without one it is the clear page, and a tool has none.
const paired = (entry, way) => { const e = typeof entry === 'string' ? { look: entry } : entry; return { ...e, way: way && (e.way || 'page') }; };
// A choice with its own picture and words where it names them, and the common ones for the rest.
const dressed = (l, d, from) => { const own = { ...d, ...l.own }; return { ...l, says: own, shared: d.picture || '', pic: picture(own.picture, from, d) }; };
function make(file, out) {
  const [d, from] = read(file);
  if (!Array.isArray(d.looks) || d.looks.length < 2 || d.looks.length > 6) fail('"looks" needs two to six looks. Three or four are easiest to compare.');
  const tool = d.kind === 'tool', any = !tool && d.looks.some(l => l.way), list = d.looks.map(l => resolve(paired(l, any))).map(l => dressed(l, d, from)), dir = path.resolve(out || from);
  lacks(list, from); fs.mkdirSync(dir, { recursive: true }); const file1 = path.join(dir, 'choice.html');
  const solid = [...new Set(list.flatMap(l => solid3(l, from) ? l.way.three : []))], lib = solid.length ? three(solid) : '';
  const views = list.map(l => { if (!l.way) return { shots: [], bad: [] }; const work = fs.mkdtempSync(path.join(os.tmpdir(), 'design-craft-view-')); const v = moments(l, l.says, l.pic, from, work, solid3(l, from) ? lib : ''); fs.rmSync(work, { recursive: true, force: true }); return plays(l) ? v : { ...v, shots: [] }; });
  fs.writeFileSync(file1, chooser(list, d, from, views, lib));
  tells(list);
  views.forEach((v, i) => { for (const b of v.bad) console.log(`  ! ${i + 1} ${list[i].title}: ${b}`); });
  untold(list, d, true); const pages = list.map(l => page(l, l.says, l.pic, { from, three: solid3(l, from) ? 'parent' : '' })); tells(pages);
  const r = browser(file1, '1600x1200', dir, ['wait 1800', "js document.documentElement.style.scrollbarWidth='none';dispatchEvent(new Event('resize'))", 'wait 300', 'save choice.png']);
  console.log(`To open and choose: ${file1}`);
  const made = path.join(dir, 'choice.png'), lost = [...new Set((r.stdout || '').split('\n').filter(l => /(did not load|still loading).*https:/.test(l)).map(l => l.trim()))]; for (const l of lost.slice(0, 4)) console.log(`  ! ${l}`); if (lost.length > 4) console.log(`  ! and ${lost.length - 4} more`);
  if ((r.status === 0 || lost.length) && fs.existsSync(made)) console.log(`Picture for the chat: ${made}`); else console.log(`No picture (${((r.stderr || r.stdout || '').trim().split('\n').pop() || 'no browser').slice(0, 160)}). Open the page instead.`);
  if (!list.some(l => l.pic)) console.log('  ! No "picture": the previews show only letters and color. A quick drawing of the subject makes the choice much easier.');
  else if (!tool && list.length > 2 && new Set(list.map(l => solid3(l, from) ? l.way.id : l.pic?.file)).size < 2) console.log('  ! All of them show the same picture, so they look alike to the client. Give one or two their own ("picture" beside "look"): the tool, the sign, the hands, the place.');
  if (!tool && !(d.facts || []).length) console.log('  ! No "facts": phone, hours, the closed day. By these a client sees that the page is theirs.');
  list.forEach((l, i) => console.log(`  ${i + 1} ${l.title} (${l.id}${l.way ? `, ${l.way.id}` : ''})${pages[i].leads ? `. The button ${pages[i].leads}` : ''}`));
  console.log('Look at the picture yourself first. Then show it and ask. After the answer: design-craft styles take <number> ' + file + (any ? ' --to <folder>' : ''));
}
function take(id, file, to) {
  if (!file && (to || +id)) fail(`which choice file? design-craft styles take ${id} choice.json${to ? ' --to <folder>' : ''}`);
  let d = {}, from = '.', entry = id; if (file) { [d, from] = read(file); const n = +id, all = d.looks || []; entry = all.find((l, i) => i + 1 === n || (l.look || l) === id || l.name === id) || (n ? fail(`"looks" in ${file} has ${all.length} entries, there is no number ${id}`) : id); }
  if (to && d.kind === 'tool') fail('a tool has no starter page: take the look without --to, and build the screen as references/product-ui.md says');
  const l = resolve(to ? paired(entry, true) : entry), { arabic } = tongue(d), f = type(l, arabic, d);
  if (to) return start(l, d, from, path.resolve(to), file);
  const plain = s => s.replace(/"([^"]+) Kit",?/g, '');
  console.log(`/* ${l.title} (design-craft look "${l.id}"). ${l.line} */
:root {
${Object.entries(l.v).map(([k, x]) => `  --${k}: ${x};`).join('\n')}
  --display: ${plain(f.display)};
  --text: ${plain(f.text)};
  --radius: ${l.r};
  --p1: ${l.p[0]}; --p2: ${l.p[1]}; --p3: ${l.p[2]}; --p4: ${l.p[3]};  /* for drawings: main, second, light parts, dark lines */
}
h1, h2 { font-family: var(--display); font-weight: ${f.w}; line-height: ${f.lh}; letter-spacing: ${f.track};${l.d.wdth && !arabic ? ` font-stretch: ${l.d.wdth}%;` : ''}${l.d.caps && !arabic ? ' text-transform: uppercase;' : ''} }
/* Measured: text ${ratio(l.v.ink, l.v.paper).toFixed(1)}:1, muted ${ratio(l.v.muted, l.v.paper).toFixed(1)}:1, action ${ratio(l.v.on, l.v.accent).toFixed(1)}:1.
   Letters: ${[...new Set(f.names)].join(' and ')}. ${link(f.names)}
   Rules of this look:
${manners(l)}
   The preview was only a direction. Find the idea and the picture for this subject inside it. */${l.way ? `\n/* How it works: "${l.way.name.en}". The preview as files, with its rule and its frame: design-craft styles take ${id} ${file} --to <folder> */` : ''}`);
}
// The preview they chose, as files that can be read and changed.
function start(l, d, from, to, file) {
  if (fs.existsSync(to) && fs.readdirSync(to).some(f => ['index.html', 'style.css', 'way.js'].includes(f))) fail(`${to} already holds a page. Give an empty folder, then move over what you need.`);
  l = dressed(l, d, from); d = l.says; const w = l.way, pic = l.pic; lacks([l], from); fs.mkdirSync(to, { recursive: true }); let still = '';
  const solid = solid3(l, from);
  if (solid) {
    const lib = three(w.three), work = fs.mkdtempSync(path.join(os.tmpdir(), 'design-craft-view-')); fs.writeFileSync(path.join(to, 'three.js'), lib); fs.writeFileSync(path.join(to, 'three-LICENSE.txt'), ['kit/assets/three/vendor/LICENSE', 'licenses/taste-skill-MIT.txt'].map(f => fs.readFileSync(path.join(root, f), 'utf8').trim() + '\n').join('\n')); const v = moments(l, d, pic, from, work, lib);
    if (v.still) { fs.copyFileSync(path.join(work, 'still.webp'), path.join(to, 'still.webp')); still = 'still.webp'; } else console.log(`  ! No still picture (no browser?). Without WebGL the visitor sees ${pic ? 'the picture from the file' : 'an empty ground, because the file names no picture either'}: run this again where a browser starts.`); fs.rmSync(work, { recursive: true, force: true });
  }
  const photo = pic?.img && !pic.web && `picture${path.extname(pic.file).toLowerCase()}`; if (photo) fs.copyFileSync(pic.file, path.join(to, photo));
  const made = page(l, d, photo ? { ...pic, img: `<img alt="" src="${photo}">` } : pic, { files: true, from, still, three: solid ? 'three.js' : '' }), { files } = made;
  if (still && !files['index.html'].includes(still)) { fs.rmSync(path.join(to, still)); still = ''; }
  for (const [name, body] of Object.entries(files)) { const p = path.join(to, name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); }
  untold([l], d); tells([l, made]);
  console.log(`${path.join(to, 'index.html')}: "${l.title}" (${l.id}) with "${w.name.en}" (${w.id}). It opens by double click. The button ${made.leads}.${made.reached.length ? ` In the contact part: ${made.reached.join(', ')}. Compare them with the client's` : ''}
  index.html   the words, complete without a script
  style.css    the look, the frame, then the way
  way.js       what moves and answers${solid ? '\n  three.js     three.js and the 3D part, loaded when the picture comes into sight. three-LICENSE.txt stays beside it' : ''}${still ? '\n  still.webp   what stands there until then, and without WebGL. When the model changes, take the page again into a new folder' : ''}${made.saved.map(s => '\n  ' + s).join('')}
  Keep: on a phone, ${w.phone.charAt(0).toLowerCase() + w.phone.slice(1)}
  Keep: ${w.without}
  This is the preview as files, not the finished page. Design the first screen before you grow it (references/styles.md, "After the choice"): the thing
  itself carries the choices, a newcomer reads what it is before being asked anything, choices lie open, the button names what is still missing.
  Rules of this look:
${manners(l)}
  Still open: what the client has to give. ${w.asks.en} Where each of them goes: references/ways.md.${made.marked ? ` And the figures that carry the word "${made.marked}": confirm them, then take the word out.` : ''}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = process.argv.slice(2); const opt = n => { const i = a.indexOf(n); if (i < 0) return; const v = a[i + 1]; a.splice(i, 2); return v || fail(`${n} needs a value`); };
  const kind = opt('--for'), way = opt('--way'), out = opt('--out'), to = opt('--to');
  if (['--help', '-h', 'help'].includes(a[0])) console.log(help); else if (way) about(way); else if (!a.length || a[0] === '--ways') show(kind); else if (a[0] === 'take') a[1] ? take(a[1], a[2], to) : fail('take which one? design-craft styles take <number> choice.json --to <folder>'); else make(a[0], out);
}
