#!/usr/bin/env node
/* Takes ONE part out of the kit as a piece that fits into any page. No browser, no packages.
   node take.mjs <kit/assets folder> sections/sec-faq-chat-bubble-pairs.html --out <folder>
     --bg --ink --accent --on-accent   colours of the page, as values or var(--x)
     --display --text                  its two font families      --weight 600   weight of the headings
     --width 1200px --gutter 32px      its content width and side margin           --header 0px  height of a fixed header
     --same                            keep the colours of the demo (to compare)
     --motion                          also bring the kit's scroll motion, written into the piece (+65 kB). Without it every part
                                       stands complete and still. Rails with arrow buttons get it anyway: they need it
   Writes <name>.html (one <style>, one <div class="kit-<part>">, one <script> if needed) and copies the photographs to img/.
   Paste the piece where the section belongs, after the page's own stylesheets are linked in <head>. */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {parse,scope,split} from './css.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const [A,part,...rest]=process.argv.slice(2);const o={};for(let i=0;i<rest.length;i++)if(rest[i].startsWith('--')){const k=rest[i].slice(2);o[k]=rest[i+1]&&!rest[i+1].startsWith('--')?rest[++i]:true}
if(!part){console.log(fs.readFileSync(fileURLToPath(import.meta.url),'utf8').split('*/')[0]);process.exit(1)}
const file=path.join(A,part),name=path.basename(part,'.html'),out=o.out||'.';const H=fs.readFileSync(file,'utf8');
const motion=o.motion||/data-pan-(prev|next)/.test(H);
const base=JSON.parse(fs.readFileSync(path.join(here,'base.json'),'utf8'));
// ---- the markup: the element that carries the part's name
const src=H.replace(/<!--[\s\S]*?-->/g,'');
const m=src.match(/<(section|header|footer|div|article)\b[^>]*\bdata-(?:pattern|part|own)="[^"]*"[^>]*>/)||src.match(/<(section)\b[^>]*class="[^"]*hero[^"]*"[^>]*>/);if(!m)throw Error('no part found in '+file);
const cut=(from,tag)=>{const re=new RegExp(`<(/?)${tag}\\b[^>]*>`,'g');re.lastIndex=from;let d=0,x;while((x=re.exec(src))){d+=x[1]?-1:1;if(!d)return src.slice(from,re.lastIndex)}throw Error('not closed')};
let html=cut(m.index,m[1]);const brand=(m[0].match(/\bbrand-(sw|place|product|service|studio|game)\b/)||[])[0],bodyBrand=((src.match(/<body[^>]*>/)||[''])[0].match(/\bbrand-(sw|place|product|service|studio|game)\b/)||[])[0];if(o.same&&bodyBrand)html='<div class="'+bodyBrand+' ground-base">\n'+html+'\n</div>';if(brand&&!o.same)html=html.replace(new RegExp(`\\s*${brand}\\s*`),' ').replace(/class="\s+/,'class="');
// ---- the css: only the shared rules this part uses, then its own
const blocks=re=>[...src.matchAll(re)].map(x=>x);
const own=blocks(/<style\b[^>]*>([\s\S]*?)<\/style>/g).map(x=>x[1]).join('\n');
const ownRules=parse(own).filter(r=>r.body!==null&&!/demo-(hero|next)/.test(r.sel)).map(r=>({at:r.at,sel:/^@/.test(r.sel)?r.sel:scope(r.sel),body:r.body,own:true}));
const linked=f=>H.includes(f.split('/').pop())||!/<link/.test(H);      // a part without its own <link>s (assets/own) leans on all of them
const htmlTag=(H.match(/<html\b[^>]*>/)||[''])[0],js0=blocks(/<script\b[^>]*>([\s\S]*?)<\/script>/g).map(x=>x[1]).join(' ');
const words=new Set((html+' '+htmlTag+' '+js0).match(/[\w-]+/g));
const occurs=s=>{let t=s;for(let i=0;i<4;i++)t=t.replace(/:not\((?:[^()]|\([^()]*\))*\)/g,'');t=t.replace(/:(is|where)\((?:[^()]|\([^()]*\))*\)/g,'');const n=[...t.matchAll(/[.#]([\w-]+)|\[([\w-]+)/g)].map(x=>x[1]||x[2]);const e=[...t.matchAll(/(?:^|[\s>+~])([a-z][a-z0-9]*)/g)].map(x=>x[1]).filter(x=>!/^(html|body|main)$/.test(x));return n.every(x=>words.has(x))&&e.every(x=>words.has(x))};
const known=base.used[part.replace(/\\/g,'/')];const sheets=[...H.matchAll(/<link\b[^>]*href="([^"]+\.css)"/g)].map(x=>x[1]).filter(h=>!/^https?:/.test(h)).map(h=>path.relative(A,path.join(path.dirname(file),h)).replace(/\\/g,'/'));
const inBase=new Set(base.rules.map(r=>r.f));const late=(known?sheets.filter(f=>!inBase.has(f)):/<link/.test(H)?sheets:['system.css','ui/cards.css','motion/motion.css','layout/layout.css']).filter(f=>fs.existsSync(path.join(A,f)));
const read=late.flatMap(f=>parse(fs.readFileSync(path.join(A,f),'utf8')).filter(r=>r.body!==null).map(r=>({...r,f})).filter(r=>!(/m-live|m-enter/.test(r.sel)&&!motion)).map(r=>{if(/^@/.test(r.sel))return r;const k=split(r.sel).filter(occurs);return k.length?{f:r.f,at:r.at,sel:scope(k.join(', ')),body:r.body}:null}).filter(Boolean));
const idx=new Set(known||[]);
let rules=[...(known?base.rules:[]).filter((r,i)=>(motion&&r.f==='motion/motion.css')||(idx.has(i)&&!r.live&&linked(r.f))||/^@/.test(r.sel)).filter(r=>r.f!=='sections/sections.css'||r.sel.includes('[data-pattern]')||((brand||bodyBrand)&&r.sel.includes(brand||bodyBrand))),...read];
const px=t=>t.replace(/(?<![\w.-])(\d*\.?\d+)rem\b/g,(x,n)=>+(n*16).toFixed(3)+'px');       // the page may have its own size on <html>
rules=[...rules,...ownRules].map(r=>({...r,body:px(r.body)}));
if(!o.same)rules=rules.filter(r=>!(r.f==='sections/sections.css'&&/^& \.brand-\w+$/.test(r.sel)));       // the demo's palette and fonts stay behind
const decl=b=>split(b,';').filter(Boolean);
if(!o.same)rules=rules.map(r=>r.sel==='&'&&/--p-bg:/.test(r.body)?{...r,body:decl(r.body).filter(d=>!/^--(p-|font-display|font-text|display-)/.test(d)).join('; ')}:r);
// tokens nobody reads go
for(;;){const all=rules.map(r=>r.sel+r.body).join(' ')+html+src.match(/<script[\s\S]*/)?.[0];let n=0;const usedVar=new Set([...all.matchAll(/var\(\s*(--[\w-]+)/g)].map(x=>x[1]));for(const x of all.matchAll(/getPropertyValue\(['"](--[\w-]+)/g))usedVar.add(x[1]);
 rules=rules.map(r=>{if(r.own||!/--/.test(r.body)||/[{}]/.test(r.body))return r;const d=decl(r.body),k=d.filter(x=>!/^--/.test(x)||usedVar.has(x.split(':')[0].trim()));if(k.length!==d.length){n++;return{...r,body:k.join('; ')}}return r}).filter(r=>r.body.trim());if(!n)break}
const text=rules.map(r=>r.body).join(' ');
const names=rules.filter(r=>/^@keyframes/.test(r.sel)).map(r=>r.sel.split(/\s+/)[1]).filter(k=>new RegExp(`animation[^;}]*\\b${k}\\b`).test(text));
rules=rules.filter(r=>!/^@keyframes/.test(r.sel)||names.includes(r.sel.split(/\s+/)[1])).filter(r=>!/^@property/.test(r.sel)||text.includes(r.sel.split(/\s+/)[1]));
const ren=b=>b.replace(/animation(-name)?\s*:[^;}]*/g,d=>names.reduce((s,k)=>s.replace(new RegExp(`(^|[\\s:,])${k}(?=$|[\\s,;])`,'g'),`$1kit-${k}`),d));
let css='',open='';const top=[];
for(const r of rules){if(/^@(keyframes|property)/.test(r.sel)){top.push(r.sel.replace(/^@keyframes\s+/,'@keyframes kit-')+' { '+r.body+' }');continue}
 const at=r.at.join('§');if(at!==open){if(open!=='')css+='}'.repeat(open.split('§').length)+'\n';if(at)css+=r.at.map(a=>a+' {').join(' ')+'\n';open=at}
 css+=`:is(.kit,#kit) { ${split(r.sel).map(s=>s).join(', ')} { ${ren(r.body)} } }\n`}
if(open)css+='}'.repeat(open.split('§').length)+'\n';
css=css.replace(/ \} \}\n:is\(\.kit,#kit\) \{ /g,' }\n  ').replace(/:is\(\.kit,#kit\) \{ /g,':is(.kit,#kit) {\n  ').replace(/ \} \}\n/g,' }\n}\n');
const shield=':is(.kit,#kit) {   /* nothing the page says about h2, a, img, .btn ... comes in */\n  & :where(:not(svg, svg *, img, video, canvas, picture, source, iframe)), & ::before, & ::after { all: revert; }\n  & :where(img, video, canvas, picture, svg) { margin: 0; padding: 0; border: 0; border-radius: 0; box-shadow: none; filter: none; opacity: 1; }\n  & { letter-spacing: normal; word-spacing: normal; text-transform: none; text-align: start; text-indent: 0; font-style: normal; }\n  & :where(pre, code) { direction: ltr; unicode-bidi: isolate; } & :where(pre) { text-align: left; }\n}\n';
const given=[],v=(k,d)=>o[k]?`\u0001${given.push(o[k])-1}\u0001`:d;const pal=o.same?'':`:is(.kit,#kit) {   /* the page's own colours and fonts */
  --p-bg: ${v('bg','#fff')}; --p-ink: ${v('ink','#111')}; --p-accent: ${v('accent','#0a3bd1')}; --p-accent-ink: ${v('on-accent','#fff')};
  --p-surface: color-mix(in oklab, var(--p-bg) 93%, var(--p-ink)); --p-muted: color-mix(in oklab, var(--p-ink) 72%, var(--p-bg));
  --p-action: var(--p-accent); --p-action-ink: var(--p-accent-ink);
  --p-inv-bg: var(--p-ink); --p-inv-ink: var(--p-bg); --p-inv-surface: color-mix(in oklab, var(--p-ink) 90%, var(--p-bg)); --p-inv-muted: color-mix(in oklab, var(--p-bg) 72%, var(--p-ink));
  --p-inv-accent: color-mix(in oklab, var(--p-accent) 45%, var(--p-bg)); --p-inv-accent-ink: var(--p-ink); --p-inv-action: var(--p-bg); --p-inv-action-ink: var(--p-ink);
  --font-display: ${v('display','inherit')}; --font-text: ${v('text','inherit')}; --display-weight: ${v('weight','500')}; --display-tracking: ${v('tracking','-.015em')};${o.width?`\n  --container: ${v('width')};`:''}${o.gutter?`\n  --gut: ${v('gutter')};`:''}${o.header?`\n  --nav: ${v('header')};`:''}
}\n`;
// ---- the behaviour: the part's own script, and the kit's tabs, hours and form checks written into it
const scripts=blocks(/<script\b([^>]*)>([\s\S]*?)<\/script>/g).filter(x=>!/motion\/motion\.js|nav\.js/.test(x[1])&&(x[2].trim()||/system\.js/.test(x[1])));
let js='';const S=()=>fs.readFileSync(path.join(A,'system.js'),'utf8');const fn=(t,a,b)=>t.slice(t.indexOf(a),t.indexOf(b));
const inKit=t=>t.replace(/document\.querySelectorAll\('/g,"document.querySelectorAll('.kit ").replace(/document\.querySelector\('/g,"document.querySelector('.kit ");
const hasTabs=/role="tablist"/.test(html)&&scripts.some(x=>/system\.js/.test(x[1])),hasHours=/data-open-now|class="[^"]*\bhours\b/.test(html)&&/data-tz/.test(html),hasForm=/class="[^"]*\bform\b/.test(html)&&/<form/.test(html);
if(hasTabs)js+="const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;\n"+inKit(fn(S(),'function tabs() {','/* every FAQ answer open'))+'tabs();\n';
if(hasHours)js+=inKit(fn(S(),"const DAYS = ['sun'",'/* ------------------------------------------------------------------ forms'))+'hours();\n';
if(hasForm)js+=inKit(fs.readFileSync(path.join(A,'motion/parts/form-states/forms.js'),'utf8').replace(/export (default )?/g,''))+'forms();\n';
for(const x of scripts){let t=x[2].replace(/^\s*import .*?;.*$/gm,'').replace(/^\s*forms\(\);\s*$/m,'').trim();if(t)js+=`{\n${t}\n}\n`}
if(motion)js+='{\n'+inKit(fs.readFileSync(path.join(A,'motion/motion.js'),'utf8').replace(/^export default .*$/gm,'').replace(/^export const refresh.*$/gm,'').replace(/^export /gm,''))+'\n}\n';
if(/data-part="nav-/.test(html))js+=fs.readFileSync(path.join(A,'parts/nav.js'),'utf8');
js=js.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'').replace(/\n{2,}/g,'\n');
// ---- the photographs
fs.mkdirSync(path.join(out,'img'),{recursive:true});const pics=new Set();
const pic=t=>t.replace(/(?<=["'(\s,])(?:\.\.\/|\.\/)*[\w-]+\/[\w./-]*?\.(?:webp|jpe?g|png|svg|avif|mp4|webm)/g,p=>{const f=path.join(path.dirname(file),p);if(!fs.existsSync(f))return p;pics.add(path.basename(f));fs.copyFileSync(f,path.join(out,'img',path.basename(f)));return 'img/'+path.basename(f)});
const attrs=(H.match(/<html\b([^>]*)>/)||[,''])[1].replace(/\s*(lang|data-motion|class|dir)(="[^"]*")?/g,'').trim();
const W='kit-'+name.replace(/^sec-/,''),own1=t=>t.replace(/\.kit(?![\w-])/g,'.'+W).replace(/#kit(?![\w-])/g,'#kit');      // a wrapper of its own, so that several pieces on one page do not mix
// every token of the kit gets a k- in front: --ink of the page and --ink of the kit are two things
const toks=new Set([...(css+pal+html+js+top.join(' ')).matchAll(/(?<![\w-])--([a-zA-Z][\w-]*)(?=\s*[:,)'"`])/g)].map(x=>x[1]));
const k=t=>t.replace(/(?<![\w-])--([a-zA-Z][\w-]*)/g,(m,n)=>toks.has(n)?'--k-'+n:m),kj=t=>t.replace(/(['"`]|var\(\s*|[;{]\s*)--([a-zA-Z][\w-]*)(?=\s*[:,)'"`$])/g,(m,a,n)=>a+'--k-'+n);
const back=t=>t.replace(/\u0001(\d+)\u0001/g,(m,i)=>given[i]);
// design-craft: these parts fix things to the left or right; written as start and end they also hold in Arabic and Hebrew. Left to right nothing changes.
if(/^(hero-bleed-foot-left|hero-stepped-type|footer-ground-blocks|sec-gallery-full-screen-slideshow-counter|sec-pricing-plan-glyph-cards-yearly-switch)$/.test(name)){
  const side={left:'start',right:'end'};
  css=css.replace(/([^{};]+)\{([^{}]*)\}/g,(m,sel,d)=>/switch|arrow::|::before/.test(sel)&&!/stepped/.test(sel)?m:sel+'{'+d.replace(/(^|[;\s])(left|right)(\s*:)/g,(x,a,w,c)=>a+'inset-inline-'+side[w]+c).replace(/\b(margin|padding|border)-(left|right)\b/g,(x,p,w)=>p+'-inline-'+side[w]).replace(/(text-align\s*:\s*)(left|right)\b/g,(x,p,w)=>p+side[w]).replace(/linear-gradient\(to right/g,'linear-gradient(var(--flow, 90deg)')+'}');
  css+=':is(.kit,#kit):dir(rtl) { --flow: 270deg; }\n';
}
const piece=`<!-- ${name}, from taste-skill (MIT) -->\n<style>\n${k(top.join('\n'))}${top.length?'\n':''}${back(k(own1(shield+pic(css)+pal)))}${/data-part="nav-/.test(html)?`:is(.${W}, #kit) { display: contents; overflow: visible; }   /* so that a sticky bar can stick to the page */\n`:''}</style>\n<div class="${W}"${attrs?' '+attrs:''}>\n${pic(html).replace(/style="[^"]*"|var\([^)]*\)/g,k)}\n</div>\n${js?`<script type="module">\n${kj(own1(pic(js)))}</script>\n`:''}`;
fs.writeFileSync(path.join(out,name+'.html'),piece);
if(!o.quiet)console.log(`${path.join(out,name+'.html')}  ${(piece.length/1024).toFixed(1)} kB  ${rules.length} rules  ${pics.size} pictures${js?'  with script':''}`);
