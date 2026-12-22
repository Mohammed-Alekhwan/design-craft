// design-craft styles: lets the user choose between design styles before anything is built.
//   styles [--for kind]                     lists the looks
//   styles <choice.json> [--out folder]     makes choice.html (to open) and choice.png (to show in the chat)
//   styles take <look> [choice.json]        prints the chosen look as CSS and rules
// The previews use the real words and picture. Nothing is sent anywhere; only when the words need
// letters that the bundled fonts lack, such as Arabic, the preview loads those fonts from Google Fonts.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { looks } from '../assets/looks/looks.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const kit = path.join(here, '..', 'kit', 'assets');
const files = {
  'Instrument Sans': ['fonts/instrument-sans', '400 700'], 'Public Sans': ['fonts/public-sans', '100 900'], 'Figtree': ['fonts/figtree', '300 900'],
  'Familjen Grotesk': ['fonts/familjen-grotesk', '400 700'], 'Anton': ['lettering/anton', '400'], 'Bricolage Grotesque': ['lettering/bricolage-grotesque', '200 800'],
  'Jost': ['lettering/jost', '100 900'], 'Newsreader': ['lettering/newsreader', '400'], 'Tenor Sans': ['lettering/tenor-sans', '400'], 'Anybody': ['poster/anybody', '100 900', '50% 150%'],
};
// What to ask Google Fonts for. A wrong range makes the whole family disappear.
const online = {
  'Instrument Sans': 'wght@400..700', 'Public Sans': 'wght@100..900', 'Figtree': 'wght@300..900', 'Familjen Grotesk': 'wght@400..700', 'Anton': '', 'Bricolage Grotesque': 'wght@200..800',
  'Jost': 'wght@100..900', 'Newsreader': 'wght@200..800', 'Tenor Sans': '', 'Anybody': 'wdth,wght@50..150,100..900',
  'IBM Plex Sans Arabic': 'wght@400;500;600;700', 'Lalezar': '', 'Alexandria': 'wght@100..900', 'Noto Kufi Arabic': 'wght@100..900', 'Noto Sans Arabic': 'wght@100..900', 'Amiri': 'wght@400;700',
  'Kufam': 'wght@400..900', 'Baloo Bhaijaan 2': 'wght@400..800', 'El Messiri': 'wght@400..700', 'Almarai': 'wght@400;700;800', 'Fustat': 'wght@200..800', 'Changa': 'wght@200..800',
  'Reem Kufi': 'wght@400..700', 'Mada': 'wght@200..900', 'Readex Pro': 'wght@160..700', 'Marhey': 'wght@300..700', 'Vazirmatn': 'wght@100..900',
};
const kinds = { site: 'website or landing page', shop: 'online store', place: 'café, hotel, clinic, anywhere people go', work: 'portfolio, studio, firm', software: 'app or software marketing', event: 'event, club, campaign', tool: 'app screen, dashboard, form' };
// The few words of the chooser itself. Other languages: give "ui" in the choice file.
const words = {
  en: { head: 'Which look fits?', take: 'Choose this one', done: 'Copied. Paste it into the chat.', say: 'I choose', full: 'Full size', more: 'Or mix them: tell me what you like in each.', first: 'My suggestion' },
  ar: { head: 'أي أسلوب يناسبك؟', take: 'أختار هذا', done: 'نُسخ. الصقه في المحادثة.', say: 'أختار', full: 'الحجم الكامل', more: 'أو امزج بينها: قل لي ما يعجبك في كل واحد.', first: 'اقتراحي' },
  de: { head: 'Welcher Stil passt?', take: 'Diesen nehmen', done: 'Kopiert. Im Chat einfügen.', say: 'Ich nehme', full: 'Volle Größe', more: 'Oder gemischt: Sag, was dir woran gefällt.', first: 'Mein Vorschlag' },
  fr: { head: 'Quel style vous convient ?', take: 'Choisir celui-ci', done: 'Copié. Collez-le dans la discussion.', say: 'Je choisis', full: 'Taille réelle', more: 'Ou un mélange : dites ce qui vous plaît dans chacun.', first: 'Ma suggestion' },
  es: { head: '¿Qué estilo encaja?', take: 'Elegir este', done: 'Copiado. Pégalo en el chat.', say: 'Elijo', full: 'Tamaño real', more: 'O mézclalos: dime qué te gusta de cada uno.', first: 'Mi sugerencia' },
};
const fail = t => { console.error('design-craft styles: ' + t); process.exit(2); };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- colors
const rgb = c => {
  let m = /^#([0-9a-f]{3,8})$/i.exec(String(c).trim()); if (!m || ![3, 6].includes(m[1].length)) return null;
  const h = m[1].length === 3 ? [...m[1]].map(x => x + x).join('') : m[1];
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
};
const lum = c => { const [r, g, b] = rgb(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

// A look, with the changes the choice file asks for.
function resolve(entry) {
  const want = typeof entry === 'string' ? { look: entry } : entry || {};
  const base = looks.find(l => l.id === want.look) || fail(`there is no look "${want.look}". Known: ${looks.map(l => l.id).join(', ')}`);
  const v = { ...base.v }; const notes = [];
  for (const k of ['paper', 'ink', 'accent', 'on', 'second', 'muted', 'line']) if (want[k]) { if (!rgb(want[k])) fail(`"${k}" of ${base.id} must be a hex color such as #2c6a35`); v[k] = want[k]; }
  const p = base.p.map((c, i) => { const w = want[`p${i + 1}`]; if (w && !rgb(w)) fail(`"p${i + 1}" of ${base.id} must be a hex color`); return w || c; });
  if (want.accent && !want.on || ratio(v.on, v.accent) < 4.5) v.on = [v.on, v.ink, v.paper, '#ffffff', '#101010'].sort((a, b) => ratio(b, v.accent) - ratio(a, v.accent))[0];
  if (want.paper || want.ink) { if (ratio(v.muted, v.paper) < 4.5) v.muted = v.ink; if (!want.line) v.line = v.ink; }
  if (ratio(v.ink, v.paper) < 4.5) notes.push(`${base.id}: text on the ground has only ${ratio(v.ink, v.paper).toFixed(1)}:1`);
  if (ratio(v.on, v.accent) < 4.5) notes.push(`${base.id}: the button text has only ${ratio(v.on, v.accent).toFixed(1)}:1`);
  return { ...base, v, p, title: want.name || base.name, renamed: Boolean(want.name), why: want.why || '', notes };
}

// ---------- fonts
const beyond = s => /[^\u0000-\u00ff\u2010-\u2026\u20ac\u2122\u0131\u0152\u0153\u2212]/u.test(s);
const inlineFont = f => {
  const [dir, w, stretch] = files[f]; const file = path.join(kit, dir, 'latin.woff2');
  if (!fs.existsSync(file)) return '';
  return `@font-face{font-family:"${f} Kit";src:url(data:font/woff2;base64,${fs.readFileSync(file).toString('base64')}) format("woff2");font-weight:${w};${stretch ? `font-stretch:${stretch};` : ''}font-display:block}`;
};
const link = list => `https://fonts.googleapis.com/css2?${[...new Set(list)].map(f => `family=${f.replace(/ /g, '+')}${online[f] ? ':' + online[f] : ''}`).join('&')}&display=swap`;
function type(look, arabic) {
  const a = look.arabic;
  return arabic
    ? { display: `"${a.d}","${look.d.font} Kit","Segoe UI",Tahoma,sans-serif`, text: `"${a.t}","Segoe UI",Tahoma,sans-serif`, w: a.w, scale: a.s, lh: Math.max(a.lh || 1.2, 1.02), need: [a.d, a.t], names: [a.d, a.t] }
    : { display: `"${look.d.font} Kit","${look.d.font}",system-ui,sans-serif`, text: `"${look.t.font} Kit","${look.t.font}",system-ui,sans-serif`, w: look.d.w, scale: 1, lh: look.d.lh || 1.02, need: [look.d.font, look.t.font], names: [look.d.font, look.t.font] };
}

// ---------- the picture
function picture(file, from) {
  if (!file) return null;
  const full = path.resolve(from, file); if (!fs.existsSync(full)) fail(`the picture ${file} was not found`);
  const ext = path.extname(full).slice(1).toLowerCase();
  if (ext === 'svg') {
    const svg = fs.readFileSync(full, 'utf8').replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/gi, '');
    if (/<script|\son\w+\s*=|<foreignObject|(href|src)\s*=\s*["']\s*(https?:|\/\/|javascript:)/i.test(svg)) fail('the SVG holds a script or loads something from elsewhere');
    return { svg };
  }
  const mime = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', webp: 'webp', avif: 'avif' }[ext] || fail(`use an SVG, JPG, PNG, WebP or AVIF picture, not .${ext}`);
  return { img: `<img alt="" src="data:image/${mime};base64,${fs.readFileSync(full).toString('base64')}">` };
}

// ---------- one preview page
const common = `
*{box-sizing:border-box;margin:0;padding:0}html,body{height:100%}html{-webkit-text-size-adjust:100%}
body{background:var(--paper);color:var(--ink);font:var(--tw) var(--ts)/1.5 var(--text);display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;position:relative}
header{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:22px 56px}
h1,.brand{font-family:var(--display);font-weight:var(--dw);font-stretch:var(--wdth);letter-spacing:var(--track)}
h1{min-width:0;line-height:var(--lh);text-wrap:balance;text-transform:var(--caps);font-size:60px;overflow-wrap:normal}
.brand{font-size:25px;letter-spacing:-.01em;white-space:nowrap}nav{display:flex;gap:28px}nav a{color:inherit;text-decoration:none;white-space:nowrap}
.hero{min-height:0;min-width:0}.words,.pic,.low,.act{min-width:0;min-height:0}
.pic svg,.pic img{width:100%;height:100%;display:block;object-fit:contain}.photo .pic img{object-fit:cover}
.pic.none{display:grid;place-items:center;font:var(--dw) min(34vh,300px)/1 var(--display);font-stretch:var(--wdth);color:var(--p1)}
.text{margin-top:16px}.btn{margin-top:20px}.low .text:first-child{margin-top:0}
.btn{display:inline-flex;align-items:center;gap:12px;min-height:54px;padding:0 26px;background:var(--accent);color:var(--on);text-decoration:none;font-weight:650;border-radius:var(--r)}
.items{list-style:none;display:flex;gap:40px;padding:16px 56px;overflow:hidden}.items li{flex:1;min-width:0;display:flex;justify-content:space-between;gap:14px;font-weight:600}
.items b{white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:700}
[dir=rtl] body:not(.magazine) .brand{font-family:var(--text);font-weight:700;font-size:27px;letter-spacing:0}
@media(max-width:700px){header{padding:16px 22px}nav a+a{display:none}.brand{font-size:21px}.items{padding:12px 22px;gap:20px;font-size:15px}.items li:nth-child(n+4){display:none}.items li{flex-direction:column;gap:0}.items:has(li:nth-child(3)){font-size:14px;gap:14px;line-height:1.3}}
[dir=rtl] *{letter-spacing:0!important;font-synthesis:none}
.tool .hero{display:grid;grid-template-columns:7fr 5fr;gap:28px;padding:6px 40px 32px}.tool header{padding:20px 40px}
.tool .now{background:var(--second);border-radius:calc(min(var(--r),20px)*1.4);padding:34px 38px;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:minmax(0,1fr) auto;gap:24px;color:var(--now,var(--ink))}
.tool .words{align-self:start}.tool h1{--max:74;--lines:3}.tool .text{font-size:21px;margin-top:16px;max-width:24em}.tool .pic{width:290px;height:290px;align-self:center}
.tool .act{grid-column:1/-1}.tool .btn{width:100%;justify-content:center;min-height:72px;font-size:23px;border-radius:min(var(--r),20px)}
.tool .items{flex-direction:column;gap:0;padding:0;overflow:hidden}.tool .items li{flex:none;padding:17px 2px;border-bottom:1px solid var(--line);font-size:18px}
.tool .items li b{font-weight:500}.tool .items li.trouble b{background:var(--ink);color:var(--paper);padding:0 10px;border-radius:min(var(--r),8px);font-weight:700}.tool .items li.done{color:var(--muted);text-decoration:line-through;text-decoration-thickness:1px}
.tool.workshop .now,.tool.workshop .items{border:3px solid var(--line)}.tool.workshop .items li{padding-inline:18px;border-bottom-width:3px}.tool.workshop .items{background:var(--second)}.tool.workshop .btn{border:3px solid var(--line)}
.tool.grid .now{background:var(--accent);--now:#fff;--p1:#fff}.tool.grid .btn{background:var(--ink)}
.tool.field .now{background:#fff}.tool.instrument .items{background:var(--second);border-radius:12px;padding:4px 20px}.tool.instrument .btn{box-shadow:inset 0 -5px 0 #0003}
@media(max-width:700px){.tool .hero{grid-template-columns:1fr;grid-template-rows:minmax(0,1.5fr) minmax(0,1fr);padding:0 16px 16px;gap:14px}.tool header{padding:14px 18px}.tool .now{padding:20px;gap:14px}.tool h1{--max:42}.tool .text{font-size:18px;margin-top:8px}.tool .pic{width:104px;height:104px;align-self:start}.tool .btn{min-height:62px;font-size:20px}.tool .items{display:flex;padding:0}.tool .items li{padding:12px 2px;flex-direction:row;font-size:17px}.tool .items li:nth-child(n+3){display:flex}}`;
const fit = `(()=>{const h=document.querySelector('h1'),box=document.querySelector('.hero'),pic=document.querySelector('.pic');
const go=()=>{if(pic)pic.style.height='';const c=getComputedStyle(h),max=parseFloat(c.getPropertyValue('--max'))||64,lines=+c.getPropertyValue('--lines')||3,k=parseFloat(c.getPropertyValue('--k'))||1,over=pic&&getComputedStyle(pic).position==='absolute'?parseFloat(c.getPropertyValue('--over'))||0:0,foot=pic?pic.getBoundingClientRect().bottom:0;
for(let s=max*k;s>=22;s-=2){h.style.fontSize=s+'px';const lh=parseFloat(getComputedStyle(h).lineHeight),p=getComputedStyle(h),inner=h.clientHeight-parseFloat(p.paddingTop)-parseFloat(p.paddingBottom);
const r=document.createRange();r.selectNodeContents(h);const t=r.getBoundingClientRect(),tops=[...r.getClientRects()].filter(q=>q.width>2).map(q=>(q.top+q.bottom)/2).sort((x,y)=>x-y),low=document.querySelector('.low')||document.querySelector('.act'),b=box.getBoundingClientRect(),hb=h.getBoundingClientRect(),lb=low.getBoundingClientRect();
const n=tops.reduce((c,y,i)=>c+(i&&y-tops[i-1]>lh*.5?1:0),1),last=tops[tops.length-1]+lh/2;const beside=lb.left>=hb.right-1||lb.right<=hb.left+1;
if((!over||foot-hb.bottom+s*over>=innerHeight*.38)&&h.scrollWidth<=h.clientWidth+1&&t.right<=hb.right+s*.06&&t.left>=hb.left-s*.06&&n<=lines&&(!pic||pic.offsetHeight>=innerHeight*.2||!pic.offsetHeight||document.body.classList.contains('tool'))&&(beside||hb.bottom<=lb.top+2)&&lb.bottom<=b.bottom+1&&hb.top>=b.top-1&&last<=hb.bottom+2)break}
if(over){const room=foot-h.getBoundingClientRect().bottom+parseFloat(h.style.fontSize)*over;if(room<pic.offsetHeight)pic.style.height=Math.max(room,innerHeight*.26)+'px'}};
go();document.fonts&&document.fonts.ready.then(go);addEventListener('resize',go)})()`;

export function preview(look, d, pic) {
  const all = JSON.stringify([d.title, d.brand, d.text, d.action, d.menu, d.items]);
  const arabic = /[\u0600-\u06ff]/.test(d.title || ''); const rtl = arabic || /[\u0590-\u05ff]/.test(d.title || ''); const tool = d.kind === 'tool';
  const f = type(look, arabic); const v = look.v; const p = look.p;
  const latin = [...new Set([look.d.font, look.t.font])];
  const photo = pic && pic.img; const art = pic ? pic.svg || pic.img : '';
  const picBox = pic ? `<div class="pic" aria-hidden="true"><div style="height:100%">${art}</div>${look.id === 'print' && !tool ? `<div class="again">${art}</div>` : ''}</div>` : `<div class="pic none" aria-hidden="true">${esc([...(d.brand || d.title)][0])}</div>`;
  let title = esc(d.title);
  if (look.id === 'letters' && pic && !tool) { const w = title.split(' '); w.splice(Math.max(1, Math.floor(w.length / 2)), 0, `<span class="chip">${art}</span>`); title = w.join(' '); }
  const items = (d.items || []).slice(0, tool ? 7 : 4).map(([a, b, state]) => `<li class="${esc(state || '')}"><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join('');
  const act = `<div class="act"><a class="btn" href="#">${esc(d.action)}</a></div>`, text = `<p class="text">${esc(d.text)}</p>`;
  const low = ['grid', 'boutique', 'workshop', 'magazine', 'travel', 'cinema', 'letters', 'instrument'].includes(look.id);
  const nested = low && look.id !== 'magazine' ? `<h1>${title}</h1><div class="low">${text}${act}</div>` : `<h1>${title}</h1>${text}${act}`;
  const body = tool
    ? `<section class="hero"><div class="now"><div class="words"><h1>${title}</h1>${text}</div>${pic ? picBox : ''}${act}</div><ul class="items">${items}</ul></section>`
    : `<section class="hero">${picBox}<div class="words">${nested}</div></section>${items ? `<ul class="items">${items}</ul>` : ''}`;
  return `<!doctype html><html lang="${esc(d.lang || (arabic ? 'ar' : 'en'))}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(look.title)}</title>
${beyond(all) ? `<link rel="stylesheet" href="${link(f.need).replace(/&/g, '&amp;')}">` : ''}<style>${latin.map(inlineFont).join('')}
:root{${Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(';')};--p1:${p[0]};--p2:${p[1]};--p3:${p[2]};--p4:${p[3]};--display:${f.display};--text:${f.text};--dw:${f.w};--tw:${look.t.w || 400};--ts:${look.t.size || 18}px;--wdth:${look.d.wdth || 100}%;--track:${look.d.track || 0};--caps:${look.d.caps ? 'uppercase' : 'none'};--lh:${f.lh};--k:${f.scale};--r:${look.r}}
${common}${tool ? '' : look.css}</style></head><body class="${tool ? 'tool' : 'page'} ${look.id}${photo ? ' photo' : ''}">
<header><b class="brand">${esc(d.brand)}</b><nav>${(d.menu || []).slice(0, 3).map(m => `<a href="#">${esc(m)}</a>`).join('')}</nav></header>${body}
<script>${fit}</script></body></html>`;
}

// ---------- the page with all choices
function chooser(list, d, pic) {
  const lang = (d.lang || (/[\u0600-\u06ff]/.test(d.title) ? 'ar' : 'en')).slice(0, 2); const ui = { ...(words[lang] || words.en), ...(d.ui || {}) };
  const rtl = ['ar', 'he', 'fa', 'ur'].includes(lang);
  if (lang === 'ar') list = list.map(l => ({ ...l, title: l.renamed ? l.title : l.ar, line: l.arLine }));
  const cards = list.map((l, i) => `<article><div class="see"><div class="big"><iframe title="${esc(l.title)}" tabindex="-1" loading="eager" srcdoc="${esc(preview(l, d, pic))}"></iframe></div><div class="small"><iframe title="${esc(l.title)}" tabindex="-1" srcdoc="${esc(preview(l, d, pic))}"></iframe></div></div>
<div class="tell"><h2><span>${i + 1}</span>${esc(l.title)}${i === 0 && d.suggest !== false ? `<em>${esc(ui.first)}</em>` : ''}</h2><p>${esc(l.why || (l.renamed || !['en', 'ar'].includes(lang) ? '' : l.line))}</p><div class="do"><button type="button" class="take" aria-label="${esc(`${ui.take}: ${l.title}`)}" data-say="${esc(`${ui.say} ${i + 1}: ${l.title}`)}">${esc(ui.take)}</button><button type="button" class="full" aria-label="${esc(`${ui.full}: ${l.title}`)}">${esc(ui.full)}</button></div></div></article>`).join('');
  return `<!doctype html><html lang="${esc(lang)}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(ui.head)}</title><style>
*{box-sizing:border-box;margin:0}body{font:17px/1.45 system-ui,"Segoe UI",sans-serif;background:#c9cdd1;color:#14171a;padding:28px clamp(16px,2.4vw,40px) 40px}
body>h1{font-size:30px;line-height:1.2;margin-bottom:20px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:34px 32px}
.see{display:grid;grid-template-columns:1fr 24.2%;gap:12px;direction:ltr}.big,.small{position:relative;overflow:hidden;background:#fff;box-shadow:0 1px 3px #0004}.big{aspect-ratio:1280/800}.small{aspect-ratio:390/844;align-self:start}
iframe{position:absolute;inset:0 auto auto 0;border:0;transform-origin:0 0;pointer-events:none}.big iframe{width:1280px;height:800px}.small iframe{width:390px;height:844px}
h2{font-size:22px;line-height:1.25;display:flex;align-items:center;gap:10px;flex-wrap:wrap}h2 span{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#14171a;color:#fff;font-size:18px}h2 em{font:600 14px/1 system-ui;background:#fff;border-radius:99px;padding:7px 11px}
.tell{padding-top:14px}.tell p{margin:6px 0 12px;max-width:56ch}.do{display:flex;gap:10px;flex-wrap:wrap}button{font:600 16px/1 inherit;font-family:inherit;min-height:44px;padding:0 18px;border-radius:8px;border:1px solid #14171a;background:none;color:inherit;cursor:pointer}.take{background:#14171a;color:#fff}button:focus-visible{outline:3px solid #0050d8;outline-offset:3px}
.more{margin-top:28px;font-size:18px}dialog{width:100vw;height:100vh;max-width:none;max-height:none;border:0;padding:0}dialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}.bar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:6px 16px;background:#14171a;color:#fff;font-weight:600}dialog iframe{position:static;width:100%;height:100%;pointer-events:auto}dialog button{color:#fff;border-color:#fff8;width:48px;font-size:22px;padding:0}dialog button:focus-visible{outline-color:#8ab8ff}
[role=status]{position:fixed;inset-inline:0;bottom:20px;display:grid;place-items:center;pointer-events:none}[role=status] span{background:#14171a;color:#fff;padding:14px 20px;border-radius:8px}
</style></head><body><h1>${esc(ui.head)}</h1><main>${cards}</main><p class="more">${esc(ui.more)}</p><div role="status"></div><dialog><div class="bar"><span></span><button type="button" aria-label="×">×</button></div></dialog><script>
const size=()=>document.querySelectorAll('.big,.small').forEach(b=>{b.firstElementChild.style.transform='scale('+b.clientWidth/(b.className=='big'?1280:390)+')'});size();addEventListener('resize',size);
const st=document.querySelector('[role=status]'),dlg=document.querySelector('dialog');let back;
document.querySelectorAll('.take').forEach(b=>b.onclick=async()=>{const t=b.dataset.say;let ok=true;try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove();b.focus()}st.innerHTML='<span></span>';st.firstChild.textContent=t+'. '+(ok?${JSON.stringify(ui.done)}:'');clearTimeout(st.t);st.t=setTimeout(()=>st.textContent='',6000)});
document.querySelectorAll('.full').forEach(b=>b.onclick=()=>{back=b;dlg.querySelector('iframe')?.remove();const f=document.createElement('iframe');dlg.setAttribute('aria-label',f.title=dlg.querySelector('span').textContent=b.closest('article').querySelector('iframe').title);f.srcdoc=b.closest('article').querySelector('iframe').srcdoc;dlg.append(f);dlg.showModal()});
dlg.querySelector('button').onclick=()=>dlg.close();dlg.onclose=()=>{dlg.querySelector('iframe')?.remove();back?.focus()};
</script></body></html>`;
}

// ---------- commands
const help = `design-craft styles                              the sixteen looks and an example of choice.json
design-craft styles --for <${Object.keys(kinds).join('|')}>     only those that suit it
design-craft styles choice.json --out <folder>   previews: choice.html to open, choice.png for the chat
design-craft styles take <number or look> [choice.json]   the chosen look as CSS

choice.json: brand, title and action are required; lang, text, menu, items, picture, kind (page or tool) and "suggest": false are optional.
"looks" holds two to six names, or objects with look, name, why, and any of paper, ink, accent, on, second, muted, line, p1, p2, p3, p4.`;
const shuffled = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
function show(kind) {
  if (kind && !kinds[kind]) fail(`--for takes ${Object.keys(kinds).join(', ')}`);
  const list = shuffled(looks.filter(l => !kind || l.fits.includes(kind)));
  console.log(`${list.length} looks${kind ? ` that suit ${/^[aeiou]/.test(kinds[kind]) ? 'an' : 'a'} ${kinds[kind]}` : ''}, in no order:\n`);
  for (const l of list) console.log(`  ${l.id.padEnd(11)} ${l.name} (${l.ar}). ${l.line}${kind ? '' : ` [${l.fits.join(', ')}]`}`);
  console.log(`\nPick three or four that differ in ground, letters and picture, write choice.json, then: design-craft styles choice.json
{"kind":"${kind === 'tool' ? 'tool' : 'page'}","lang":"en","brand":"","title":"the real headline","text":"one sentence","action":"button","menu":["",""],
 "items":[["name","price or note"]],"picture":"subject.svg",
 "looks":["${list[0].id}",{"look":"${list[1].id}","name":"a name from the subject","why":"one sentence for the client","accent":"#2c6a35","p1":"#7c3a14"}]}
In subject.svg paint with var(--p1) main shape, var(--p2) second, var(--p3) light parts, var(--p4) dark lines: every look recolors it. Something that has one color in life (an olive, a lemon) gets that color directly. A photo works too.
A look also takes paper, ink, on, second, muted and line. Words that belong together stay on one line with a no-break space (\\u00a0) in the title.
For a tool, "title" is the next job, "text" what to be careful about, and items are [name, note, "trouble" or "done"].`);
}
function read(file) {
  const full = path.resolve(file); if (!fs.existsSync(full)) fail(`${file} was not found`);
  let d; try { d = JSON.parse(fs.readFileSync(full, 'utf8').replace(/^\ufeff/, '')); } catch (e) { fail(`${file} is not valid JSON: ${e.message}`); }
  for (const k of ['brand', 'title', 'action']) if (!d[k]) fail(`"${k}" is missing in ${file}`);
  return [d, path.dirname(full)];
}
function make(file, out) {
  const [d, from] = read(file);
  if (!Array.isArray(d.looks) || d.looks.length < 2 || d.looks.length > 6) fail('"looks" needs two to six looks. Three or four are easiest to compare.');
  const list = d.looks.map(resolve); const pic = picture(d.picture, from); const dir = path.resolve(out || from);
  fs.mkdirSync(dir, { recursive: true }); const page = path.join(dir, 'choice.html');
  fs.writeFileSync(page, chooser(list, d, pic));
  for (const n of list.flatMap(l => l.notes)) console.log('  ! ' + n);
  const h = Math.ceil(list.length / 2) * 592 + 132;
  const r = spawnSync(process.execPath, [path.join(here, 'browser.mjs'), 'try', page, '--at', `1600x${h}`, '--out', dir, 'wait 1800', "js document.documentElement.style.scrollbarWidth='none';dispatchEvent(new Event('resize'))", 'wait 300', 'shot choice'], { encoding: 'utf8', windowsHide: true });
  const shot = /(\S[^\n]*choice[^\n]*\.(?:png|jpg))/i.exec(r.stdout || '');
  console.log(`To open and choose: ${page}`);
  let made = fs.readdirSync(dir).filter(f => /choice.*\.(png|jpg)$/i.test(f)).map(f => path.join(dir, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
  if (made && r.status === 0) { const plain = path.join(dir, 'choice.png'); if (made !== plain) fs.renameSync(made, plain); made = plain; }      // `try` puts the size into the name
  if (r.status === 0 && made) console.log(`Picture for the chat: ${made}`); else console.log(`No picture (${((r.stderr || r.stdout || '').trim().split('\n').pop() || 'no browser').slice(0, 160)}). Open the page instead.`);
  if (!pic) console.log('  ! No "picture": the previews show only letters and color. A quick drawing of the subject makes the choice much easier.');
  list.forEach((l, i) => console.log(`  ${i + 1} ${l.title} (${l.id})`));
  console.log('Look at the picture yourself first. Then show it and ask. After the answer: design-craft styles take <look> ' + file);
}
function take(id, file) {
  let d = {}, entry = id; if (file) { [d] = read(file); const n = +id; entry = (d.looks || []).find((l, i) => i + 1 === n || (l.look || l) === id || l.name === id) || id; }
  const l = resolve(entry); const arabic = /[\u0600-\u06ff]/.test(d.title || '') || d.lang === 'ar'; const f = type(l, arabic);
  const plain = s => s.replace(/"([^"]+) Kit",?/g, '');
  console.log(`/* ${l.title} (design-craft look "${l.id}"). ${l.line} */
:root {
${Object.entries(l.v).map(([k, x]) => `  --${k}: ${x};`).join('\n')}
  --display: ${plain(f.display)};
  --text: ${plain(f.text)};
  --radius: ${l.r};
  --p1: ${l.p[0]}; --p2: ${l.p[1]}; --p3: ${l.p[2]}; --p4: ${l.p[3]};  /* for drawings: main, second, light parts, dark lines */
}
h1, h2 { font-family: var(--display); font-weight: ${f.w}; line-height: ${f.lh}; letter-spacing: ${arabic ? 0 : l.d.track || 0};${l.d.wdth && !arabic ? ` font-stretch: ${l.d.wdth}%;` : ''}${l.d.caps && !arabic ? ' text-transform: uppercase;' : ''} }
/* Measured: text ${ratio(l.v.ink, l.v.paper).toFixed(1)}:1, muted ${ratio(l.v.muted, l.v.paper).toFixed(1)}:1, action ${ratio(l.v.on, l.v.accent).toFixed(1)}:1.
   Letters: ${f.names.join(' and ')}. ${link(f.names)}
   Rules of this look:
${l.rules.map(r => '   - ' + r).join('\n')}
   The preview was only a direction. Find the idea and the picture for this subject inside it. */`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = process.argv.slice(2); const opt = n => { const i = a.indexOf(n); if (i < 0) return; const v = a[i + 1]; a.splice(i, 2); return v || fail(`${n} needs a value`); };
  const kind = opt('--for'), out = opt('--out');
  if (['--help', '-h', 'help'].includes(a[0])) console.log(help); else if (!a.length) show(kind); else if (a[0] === 'take') a[1] ? take(a[1], a[2]) : fail('take which look? design-craft styles take <look> [choice.json]'); else make(a[0], out);
}
