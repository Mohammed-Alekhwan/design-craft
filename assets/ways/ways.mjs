// How a site can work. A way goes together with any look (../looks/looks.mjs): the look brings color, letters and picture,
// the way decides what the visitor does. Each way: way.mjs (what it is, for whom, what it needs, its HTML), way.css, way.js.
import fs from 'node:fs';
const order = ['page', 'answer', 'cases', 'guide', 'today', 'screen', 'index', 'story', 'route', 'object', 'build', 'inside'];
// (while they are being built: one that is missing or broken is left out with a word about it)
export const ways = (await Promise.all(order.map(id => fs.existsSync(new URL(`./${id}/way.mjs`, import.meta.url)) ? import(`./${id}/way.mjs`).then(m => m.default, e => { console.error(`way ${id}: ${e.message}`); return null; }) : null))).filter(Boolean);
