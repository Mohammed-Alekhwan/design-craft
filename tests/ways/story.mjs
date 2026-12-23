// One picture that changes: what a step says happens in the picture and is taken back again, and no picture shows two steps at once.
import fs from 'node:fs';
export default async ({ ok, tmp, twice }) => {
  const d = JSON.parse(fs.readFileSync(`${tmp}/story-en/choice.json`, 'utf8')), s = d.story.steps, look = d.looks[0].look, svg = fs.readFileSync(`${tmp}/story-en/${d.picture}`, 'utf8');
  fs.writeFileSync(`${tmp}/story-en/shapes.svg`, svg.replace(/<\/svg>\s*$/, '<path id="line" d="M20 20h90" stroke="#000" stroke-width="4"/><g id="round"><circle cx="350" cy="350" r="20" fill="#c00000"/></g><path id="star" d="M330 330h40l-20 40z" fill="#008000"/><g id="old"><path d="M10 10h9"/><path d="M10 20h9"/></g><g id="new"><path d="M10 30h9"/><path d="M10 40h9"/></g></svg>'));
  d.picture = 'shapes.svg'; s[1].draw = [...(s[1].draw || []), '#line']; s[2].morph = { '#round': '#star', '#old': '#new' }; s[3].move['#bowl'] = { c: '#0000ff' }; s[2].title = 'Dichtheitsprüfungen mit Regenwasserbefüllung';
  d.looks = [{ look, way: 'story' }, { look, way: 'page' }]; d.page = { parts: [1, 2, 3].map(n => ({ title: `Question ${n}`, text: 'An answer.' })) }; fs.writeFileSync(`${tmp}/story-en/shapes.json`, JSON.stringify(d));
  const made = await twice(['styles', 'take', '1', `${tmp}/story-en/shapes.json`, '--to', 'start/story-shapes']), clear = await twice(['styles', 'take', '2', `${tmp}/story-en/shapes.json`, '--to', 'start/story-clear']);
  const [html, page] = ['shapes', 'clear'].map(n => made.code || clear.code ? '' : fs.readFileSync(`${tmp}/start/story-${n}/index.html`, 'utf8')), off = ['beans', 'arrow', 'cut', 'powder', 'round', 'old'], whole = h => { const first = h.split('class="hero"')[1]?.split('</svg>')[0] || ''; return off.every(id => new RegExp(`<defs><\\w+ id="${id}"`).test(first)) && !/<defs><g id="(heap|new)"/.test(first) && /id="drawer" style="[^"]*translate\(0px,34px\) scale\(1\.12\)/.test(first); };
  ok('story: the first screen, also of the clear page beside it, shows the picture as the last step leaves it', whole(html) && whole(page), made.all + clear.all);
  const still = [1, 2, 3, 4].map(k => ['line', 'round', 'star', 'old', 'new'].map(id => new RegExp(`id="s${k}-${id}"[^>]*opacity:0`).test(html) ? 0 : 1).join('')).join(' '); ok('story: the still pictures show one shape of a morph, and a line only from its step on', still === '01010 11010 10101 10101', still);
  // the same with GSAP (or without a network) and with reduced motion: from the last step back to the first
  const see = "js ['drawer', 'bowl', 'round', 'star', 'line', 'new'].map(i => { const e = document.querySelector('#live-' + i), c = getComputedStyle(e), t = c.transform; return (/^matrix\\(1\\.12/.test(t) ? 'big' : '') + (c.fill === 'rgb(0, 0, 255)' ? 'blue' : '') + Math.round(c.opacity); }).join(' ')", go = k => [`click .stage nav a >> ${k}`, 'wait 1500', see];
  for (const more of [[], ['--reduced']]) {
    const r = await twice(['try', `${tmp}/start/story-shapes/index.html`, '--at', '1024x768', ...more, '--out', 'story', 'js await Way.ready', ...go(4), ...go(1), "js document.documentElement.scrollWidth <= document.documentElement.clientWidth ? 'fits' : 'too wide'"]), said = [...r.out.matchAll(/-> "([^"]*)"/g)].map(m => m[1]);
    ok(`story: every group that a step names changes, and goes back${more.length ? ', without motion too' : ''}; long names fit`, /^big1 blue1 (1 0|0 1) 1 1$/.test(said[0]) && said[1] === '1 1 1 0 0 0' && said[2] === 'fits', r.all);
  }
};
