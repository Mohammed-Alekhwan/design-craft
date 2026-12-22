const A = 'kit/assets/';
export default [
  { page: A + 'objects/print-cup/demo.html', wait: 9000, js: `document.querySelector('.pd-stage').clientHeight + ' ' + [...document.querySelectorAll('canvas')].map(c => c.width + 'x' + c.height).join(' ')` },
  { page: A + 'objects/print-lamp/demo.html', wait: 9000 },
  { page: A + 'objects/print-globe/demo.html', wait: 9000 },
  { page: A + 'sections/sec-journal-topic-rows.html', wait: 3000, js: `[...document.querySelectorAll('.item-row')].map(u => u.className + ' ' + [...u.children].map(l => getComputedStyle(l).opacity)).join(' | ')` },
  { page: A + 'layout/hero-horizontal-reel.html', wait: 2500, js: `document.querySelector('.rl-now')?.textContent + ' ' + document.querySelector('.rl-cap')?.textContent.trim()` },
  { page: A + 'sections/sec-menu-offer-rows-open-as-they-pass.html', wait: 2500, js: `[...document.querySelectorAll('.svc')].map(s => s.className).join(' | ')` },
  { page: A + 'sections/sec-events-photo-grid-status-tags.html', wait: 1500 },
  { page: A + 'sections/sec-team-one-shape-photo-grid.html', wait: 1500 },
  { page: 'tests/page.html', size: [390, 800], wait: 800, js: `document.querySelector('select').offsetHeight` },
  { page: 'tests/safari.html', size: [390, 800], wait: 800, js: `document.querySelector('select').offsetHeight + ' ' + document.querySelector('.photo').offsetWidth + ' in ' + document.querySelector('.photo').parentElement.offsetWidth + ', script saw ' + document.querySelector('.boats').dataset.height` },
];
