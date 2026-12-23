// The clear page: what a repair must not lose again. Every file here gets the helpers of run.mjs; tmp/start/<way>-<en|ar> holds the finished examples.
import fs from 'node:fs';
export default async ({ ok, tmp }) => {
  ok('page: the price list stands in the page itself', /<b>/.test(fs.readFileSync(`${tmp}/start/page-en/index.html`, 'utf8')));
};
