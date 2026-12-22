// what a script with defer finds: 0 when the stylesheet has not arrived yet
const box = document.querySelector('.box'), seen = { 'box is 300 px high, the script saw': box.offsetHeight }; window.report = seen;
new IntersectionObserver(([e]) => { seen['when it came into view'] = e.target.offsetHeight; }).observe(box); addEventListener('load', () => { seen['after loading'] = box.offsetHeight; setTimeout(() => { seen.done = true; }, 500); });
