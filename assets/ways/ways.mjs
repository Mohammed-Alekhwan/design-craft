// How a site can work. A way goes together with any look (../looks/looks.mjs): the look brings color, letters and picture,
// the way decides what the visitor does. Each way: way.mjs (what it is, for whom, what it needs, its HTML), way.css, way.js.
import page from './page/way.mjs';
import answer from './answer/way.mjs';
import cases from './cases/way.mjs';
import guide from './guide/way.mjs';
import today from './today/way.mjs';
import screen from './screen/way.mjs';
import index from './index/way.mjs';
import story from './story/way.mjs';
import route from './route/way.mjs';
import object from './object/way.mjs';
import build from './build/way.mjs';
import set from './set/way.mjs';
import inside from './inside/way.mjs';
export const ways = [page, answer, cases, guide, today, screen, index, story, route, object, build, set, inside];
