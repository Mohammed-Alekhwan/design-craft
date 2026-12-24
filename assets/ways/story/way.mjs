// One picture that changes while the page is read.
import fs from 'node:fs'; import path from 'node:path';
import { again, dress, dye, group, named, settled, styled } from '../drawing.mjs';
const css = p => { const t = [p.x || p.y ? `translate(${p.x || 0}px,${p.y || 0}px)` : '', p.r ? `rotate(${p.r}deg)` : '', p.s != null && p.s !== 1 ? `scale(${p.s})` : ''].filter(Boolean).join(' '); return [t && `transform:${t}`, p.o != null && p.o !== 1 && `opacity:${p.o}`, p.c && `--dye:${p.c}`].filter(Boolean).join(';'); };
// What stands in the picture at each step. A drawn line and the new shape of a morph come with their step, and the old shape goes. Every group that
// any step names has its place in every state, also before its first change: otherwise the moving picture could not change it, nor bring it back.
const comes = s => [...(s.show || []), ...(s.draw || []), ...Object.values(s.morph || {})], goes = s => [...(s.hide || []), ...Object.keys(s.morph || {})];
const states = steps => {
  const now = {}; for (const s of steps) { for (const id of goes(s)) now[id] ??= {}; for (const id of comes(s)) now[id] ??= { o: 0 }; } for (const s of steps) for (const id of Object.keys(s.move || {})) now[id] ??= {};
  return steps.map(s => { for (const id of goes(s)) now[id].o = 0; for (const id of comes(s)) now[id].o = 1; for (const [id, p] of Object.entries(s.move || {})) Object.assign(now[id], p); return structuredClone(now); });
};
const dyed = (svg, steps) => dye(svg, steps.flatMap(s => Object.entries(s.move || {})).filter(([, p]) => p.c).map(([id]) => id));
// The drawing stands on the page once, in step 1. Every group that changes takes its place, its strength and its color from the step around it: --t-, --o- and --c-
// with the name of the group. The other steps show the same drawing with values of their own, so a change in the drawing is a change in every step.
const name = id => id.slice(1).replace(/[^\w-]/g, '-');
const values = p => Object.entries({ t: css({ ...p, o: null, c: '' }).replace('transform:', ''), o: p.o != null && p.o !== 1 ? p.o : '', c: p.c || '' }).filter(([, v]) => v !== '');
function stills(svg, st, views) {
  let s = again(svg, 's1-');
  for (const id of Object.keys(st[0])) {
    const used = new Set(st.flatMap(x => values(x[id]).map(([k]) => k))), n = name(id), own = / opacity="([^"]+)"/.exec(group(svg, id).tag)?.[1] || 1;
    s = styled(s, 's1-' + id.slice(1), [used.has('t') && `transform-box:fill-box;transform-origin:center;transform:var(--t-${n},none)`, used.has('o') && `opacity:var(--o-${n},${own})`, used.has('c') && `--dye:var(--c-${n})`].filter(Boolean).join(';'), ` data-moves="${n}"`);
  }
  const [, tag, inside] = /(<svg\b[^>]*>)([\s\S]*)<\/svg>/.exec(s);
  return st.map((x, k) => {
    const now = Object.entries(x).flatMap(([id, p]) => values(p).map(([key, v]) => `--${key}-${name(id)}:${v}`)).join(';');
    let root = k ? tag.replace(/\sid="[^"]*"/, '') : tag; if (views[k]) root = root.replace(/viewBox="[^"]*"/, `viewBox="${views[k].join(' ')}"`); if (now) root = dress(root, now);
    return `${root}${k ? '<use href="#story-drawing"/>' : `<g id="story-drawing">${inside}</g>`}</svg>`;
  });
}

export default {
  id: 'story', name: { en: 'One picture that changes', ar: 'صورة تتغيّر مع القراءة', de: 'Ein Bild, das sich verändert', fr: 'Une image qui change', es: 'Una imagen que cambia' }, first: true, scripts: ['steps.js'],
  line: {
    en: 'One picture stays in view and changes step by step while people read, so they see how it is made or what will happen.',
    ar: 'صورة واحدة تبقى أمام الزائر وتتغيّر خطوة بعد خطوة كلما قرأ، فيرى كيف يُصنع الشيء أو ماذا سيحدث.',
    de: 'Ein Bild bleibt stehen und verändert sich beim Lesen Schritt für Schritt. So sieht man, wie etwas entsteht oder was geschehen wird.',
    fr: 'Une image reste en vue et change pas à pas pendant la lecture : on voit comment c’est fait, ou ce qui va se passer.',
    es: 'Una imagen permanece a la vista y cambia paso a paso durante la lectura: así se ve cómo se hace algo o qué va a ocurrir.',
  },
  answers: 'How is it made? What will happen to me?', fits: ['site', 'shop', 'place', 'work', 'software'],
  needs: 'one thing that changes in three or more true stages',
  not: ['a list of benefits: nothing changes', 'visitors in a hurry, such as a plumber’s or a pharmacy’s', 'as a chart: without real numbers and their source'],
  asks: {
    en: 'The three to five true steps, with a time or a figure for each.',
    ar: 'الخطوات الحقيقية من ثلاث إلى خمس، مع وقت أو رقم لكل خطوة.',
    de: 'Die drei bis fünf wirklichen Schritte, jeder mit einer Zeit oder einer Zahl.',
    fr: 'Les trois à cinq vraies étapes, avec une durée ou un chiffre pour chacune.',
    es: 'Los tres a cinco pasos reales, con un tiempo o una cifra en cada uno.',
  },
  cost: 'One drawing in named groups, then its states. When the process changes, the drawing changes. Script 10 KB, GSAP 27 KB more over the network.',
  looks: ['workshop', 'cutout', 'field', 'print', 'magazine', 'instrument', 'friendly', 'poster'],
  phone: 'The picture stays in the upper part and the text passes below it. Low screens get one picture for each step.',
  without: 'No script: every step with its own picture. Reduced motion: the picture changes without moving. Keyboard: the marks beside the picture are links. Listeners hear a numbered list whose words say everything.',
  words: { en: { steps: 'The steps' }, ar: { steps: 'الخطوات' }, de: { steps: 'Die Schritte' }, fr: { steps: 'Les étapes' }, es: { steps: 'Los pasos' } },
  data: `"story": { "steps": [ { "title": "two to four words", "text": "20 to 45 words", "fact": "6 h",
   "show": ["#lid"], "hide": ["#steam"], "move": { "#cup": { "x": 40, "y": -20, "r": 15, "s": 1.2, "o": 1, "c": "#6b3f1d" } }, "draw": ["#line"], "morph": { "#bud": "#open" }, "view": [120, 80, 160, 160] } ] }
  Ids are groups in the picture (SVG). What a step first shows is hidden before it. Every first screen shows the picture as the last step leaves it. move: x and y in units of the drawing, r turns, s sizes, o fades, c colors the shapes painted like the first one in the group; it stays until a later step changes it.
  draw: a line is drawn. morph: one shape becomes another; groups of several shapes fade. view: the part of the drawing in sight. A moving group has no "transform" of its own. Photos instead: give every step its "picture".`,
  reads: { '': 'steps', steps: 'title text fact show hide move draw morph view picture', 'steps.move.*': 'x y r s o c' },
  check(x, { pic, from }) {
    const bad = [], s = [].concat(x.steps || []); if (s.length < 3) bad.push('"story" needs "steps", three to six of them'); if (s.length > 6) bad.push('"story" has more than six steps: people stop reading'); for (const [i, q] of s.entries()) { if (!q.title) bad.push(`"story": step ${i + 1} has no "title"`); if (q.picture && typeof q.picture !== 'string') bad.push(`"story": "picture" of step ${i + 1} takes one file, here stands ${JSON.stringify(q.picture)}`); }
    for (const [i, q] of s.entries()) { for (const k of ['show', 'hide', 'draw']) if (q[k] && !Array.isArray(q[k])) bad.push(`"story": "${k}" of step ${i + 1} is a list: ["#lid"], not ${JSON.stringify(q[k])}`); if (q.view && !(Array.isArray(q.view) && q.view.length === 4 && !q.view.some(isNaN))) bad.push(`"story": "view" of step ${i + 1} needs four numbers: [x, y, width, height]`);
      for (const [id, p] of Object.entries(q.move || {})) for (const k of ['x', 'y', 'r', 's', 'o']) if (p?.[k] != null && isNaN(p[k])) bad.push(`"story": "${k}" of ${id} in step ${i + 1} is a number without a unit: 40, not ${JSON.stringify(p[k])}`); }
    if (bad.length) return bad;
    if (s.some(q => q.picture)) { if (!s.every(q => q.picture)) bad.push('"story": either every step has its own "picture", or none has'); for (const q of s) if (typeof q.picture === 'string' && from && !/^[a-z]{2,}:\/\//i.test(q.picture) && !fs.existsSync(path.resolve(from, q.picture))) bad.push(`"story": the picture ${q.picture} was not found`); return bad; } if (!pic?.svg) { bad.push('"story" needs a "picture" as SVG with named groups, or a "picture" for every step'); return bad; }
    for (const id of Object.keys(states(s)[0] || {})) { const m = id[0] === '#' && new RegExp(`<[^>]*\\bid="${named(id)}"[^>]*>`).exec(pic.svg); if (!m) bad.push(`"story": there is no ${id} in the picture${id[0] === '#' ? '' : `. A group is named with its #: "#${id}"`}`); else if (/\btransform=/.test(m[0])) bad.push(`"story": ${id} has a transform of its own; put it into a group and move the group`); }
    for (const [i, q] of s.entries()) if (i && !['show', 'hide', 'move', 'draw', 'morph', 'view', 'picture'].some(k => q[k])) bad.push(`"story": nothing changes in step ${i + 1}`);
    return bad;
  },
  // the picture as the last step leaves it
  main(x, svg, named) { const end = states(x.steps).at(-1), ids = Object.keys(end), off = ids.filter(id => end[id].o === 0); return settled(dyed(svg, x.steps), ids, { off, css: Object.fromEntries(ids.filter(id => !off.includes(id) && css(end[id])).map(id => [id, `transform-box:fill-box;transform-origin:center;${css(end[id])}`])) }, named); },
  html({ data, esc, pic, t, d, btn, load, tag, room, note }) {
    const s = data.steps, st = states(s), svg = pic?.svg && dyed(pic.svg, s), long = Math.max(...s.flatMap(q => String(q.title).split(/[\s-]+/)).map(w => room(w) > w.length ? Math.min(room(w), 18) : w.length)), views = s.map((q, i) => s.slice(0, i + 1).filter(q => q.view).at(-1)?.view), drawn = svg && !s.some(q => q.picture) ? stills(svg, st, views) : [];      // the column of the names is as wide as their longest word; a long Japanese one can be parted
    const see = (q, i) => q.picture ? load(q.picture) : drawn[i], mute = s.flatMap((q, i) => q.text ? [] : i + 1); if (mute.length) note(`"story": step ${mute.join(', ')} has no "text", so only the title stands beside the picture`);
    return `<section class="way story" id="way" data-way="story" style="--long:${long}">
<div class="stage"><div class="now" aria-hidden="true"></div><nav aria-label="${esc(t('steps'))}"><ol>${s.map((q, i) => `<li><a href="#step-${i + 1}" aria-label="${i + 1}. ${esc(q.title)}"><b>${i + 1}</b><span>${esc(q.title)}</span></a></li>`).join('')}</ol></nav></div>
<ol class="steps">${s.map((q, i) => `
<li id="step-${i + 1}"><figure>${see(q, i)}</figure><div><h2>${esc(q.title)}</h2>${q.fact ? `<p class="fact d">${esc(q.fact)}${tag(q, q.fact)}</p>` : ''}${q.text ? `<p>${esc(q.text)}</p>` : ''}${i === s.length - 1 ? `<p class="go">${btn()}</p>` : ''}</div></li>`).join('')}
</ol></section>`;
  },
};
