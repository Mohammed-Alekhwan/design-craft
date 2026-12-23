// node tests/starters.mjs <folder> [way...]: writes the starter page of every example, English and Arabic, each in a look that suits it.
// Then look at them, or open them all in another browser: node tests/browsers.mjs firefox pictures $(find <folder> -name index.html)
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { ways } from '../assets/ways/ways.mjs';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), [to, ...only] = process.argv.slice(2), slash = p => p.replaceAll('\\', '/');
// the choice file of an example, with its own folder, its model and one or two looks
export function example(w, lang, looks = [w.looks[0] === 'any' ? 'friendly' : w.looks[lang === 'ar' ? Math.min(1, w.looks.length - 1) : 0]]) {
  const from = path.join(root, 'assets/ways', w.id, 'example'), d = JSON.parse(fs.readFileSync(path.join(from, lang + '.json'), 'utf8'));
  for (const k of Object.keys(d)) if (typeof d[k]?.model === 'string') d[k].model = slash(path.resolve(from, d[k].model));
  d.looks = looks.map(look => ({ look, way: w.id })); return { from, d };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!to) { console.error('Usage: node tests/starters.mjs <folder> [way...]'); process.exit(2); } let bad = 0;
  for (const w of ways) if (!only.length || only.includes(w.id)) for (const lang of ['en', 'ar']) { const { from, d } = example(w, lang), work = path.join(to, '.' + w.id + lang); fs.cpSync(from, work, { recursive: true }); fs.writeFileSync(path.join(work, 'choice.json'), JSON.stringify(d));
    const r = spawnSync(process.execPath, [path.join(root, 'scripts/styles.mjs'), 'take', '1', path.join(work, 'choice.json'), '--to', path.join(to, `${w.id}-${lang}`)], { encoding: 'utf8' }); fs.rmSync(work, { recursive: true, force: true }); if (r.status) { bad++; console.error(`${w.id} ${lang}: ${r.stderr}`); } else console.log(`${w.id}-${lang}: ${d.looks[0].look}`); }
  process.exitCode = bad ? 1 : 0;
}
