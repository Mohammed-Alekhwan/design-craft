const S = 'kit/assets/sections/', O = 'kit/assets/objects/';
export default [
  { page: 'probe/p/late.html', js: 'JSON.stringify(r)' },
  { page: 'probe/p/ratio.html', js: 'go()' },
  ...['print-cup', 'print-lamp', 'print-phone', 'product-turntable'].map(o => ({ page: O + o + '/demo.html', wait: 9000, js: `[...document.querySelectorAll('canvas')].map(c => c.width + 'x' + c.height + ' ' + c.className + ' ' + getComputedStyle(c).opacity).join(' | ')` })),
];
