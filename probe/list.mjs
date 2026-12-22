const box = s => `[...document.querySelectorAll('${s}')].slice(0, 7).map(e => { const b = e.getBoundingClientRect(); return e.localName + ' ' + [b.left, b.top, b.width, b.height].map(Math.round) + ' op ' + getComputedStyle(e).opacity + ' tr ' + getComputedStyle(e).translate; }).join('\\n')`;
const S = 'kit/assets/sections/', gl = `(() => { const g = document.createElement('canvas').getContext('webgl2'); return g ? [g.getParameter(g.VERSION), g.getExtension('EXT_color_buffer_float') ? 'float' : 'no float', g.getExtension('OES_texture_float_linear') ? 'linear' : 'no linear', g.getExtension('EXT_color_buffer_half_float') ? 'half' : 'no half', (g.getExtension('WEBGL_debug_renderer_info') && g.getParameter(37446))].join(', ') : 'no webgl2'; })()`;
export default [
  { page: S + 'sec-events-photo-grid-status-tags.html', js: box('.shows, .shows li:nth-child(-n+2), .shows li:first-child :is(a, figure, img, h3)') },
  { page: S + 'sec-events-photo-grid-status-tags.html', name: 'same-without-motion', before: `addEventListener('DOMContentLoaded', () => document.querySelectorAll('script').forEach(s => s.remove()))`, js: box('.shows, .shows li:nth-child(-n+2), .shows li:first-child :is(a, figure, img, h3)') },
  { page: S + 'sec-journal-topic-rows.html', js: box('main li, main article, main a, main figure') },
  { page: S + 'sec-journal-topic-rows.html', wait: 6000, name: 'topic-rows-after-6s', js: box('main li, main article, main a, main figure') },
  { page: S + 'sec-team-one-shape-photo-grid.html', js: box('main ul, main li, main figure, main img') },
  { page: 'kit/assets/layout/hero-horizontal-reel.html', js: `document.querySelectorAll('[data-reel] > *').length + ' ' + document.querySelector('main').innerHTML.length` },
  { page: 'kit/assets/objects/print-cup/demo.html', wait: 5000, js: gl },
  { page: 'kit/assets/exemplars/contour/index.html', wait: 6000, js: box('h1, h1 *, .hero p, header') },
  { page: S + 'sec-menu-offer-rows-open-as-they-pass.html', js: `scrollY + ' ' + ${box('main li, main article, main details')}` },
  { page: 'kit/assets/effects/lab.html', wait: 9000, js: gl },
  { page: 'kit/assets/scenes/object-lowered-onto-the-last-line/demo.html', js: '1' },
];
