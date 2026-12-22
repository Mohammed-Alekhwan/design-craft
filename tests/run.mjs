// node tests/run.mjs [--record]: runs the tools and hooks of this folder as Claude Code would. Works on Windows, macOS and Linux.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(here), windows = process.platform === 'win32', slash = p => p.replaceAll('\\', '/');
const tmp = slash(fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'dc-test-'))), record = process.argv.includes('--record'); let bad = 0, n = 0;
const ok = (name, good, detail = '') => { n++; if (!good) bad++; console.log(`${good ? 'ok  ' : 'FAIL'} ${name}${good || !detail ? '' : '\n' + String(detail).trim().slice(0, 1500).replace(/^/gm, '       | ')}`); };
const env = { ...process.env, DESIGN_CRAFT_REMINDER: '1' };
const dc = (args, cwd = tmp) => { const at = Date.now(), r = spawnSync('sh', [slash(root) + '/scripts/design-craft', ...args], { cwd, env, encoding: 'utf8', timeout: 180e3 }); return { code: r.status, out: (r.stdout || '').replace(/\r\n/g, '\n'), err: r.stderr || '', all: `code ${r.status} ${r.error || ''}\n${r.stdout}\n${r.stderr}`, ms: Date.now() - at }; };
const has = f => fs.existsSync(path.join(tmp, f)) && fs.statSync(path.join(tmp, f)).size > 0;
console.log(`${process.platform} ${os.release()}, Node ${process.version}, ${spawnSync('sh', ['-c', 'awk --version 2>/dev/null | head -1 || echo awk'], { encoding: 'utf8' }).stdout.trim() || 'awk without a version'}\n`);

// ---- colors: the same answer on every system
const colors = [['palette', '150'], ['palette', '#b3402a', '--dark'], ['palette', '265', '--drenched'], ['palette', '30', '--white', '--chroma', '0.12'], ['contrast', '#ffffff', '#2f7d4f', 'oklch(0.3 0.05 150)', 'hsl(40 60% 90%)', 'rgb(120 120 120)', '#fff']];
const told = colors.map(c => `$ ${c.join(' ')}\n${dc(c).out}`).join('\n'), file = path.join(here, 'colors.txt');
if (record) fs.writeFileSync(file, told);
{ const want = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n'), got = told.split('\n'), i = want.findIndex((l, i) => l !== got[i]); ok('palette and contrast give the recorded values', i < 0 && got.length === want.length, `line ${i + 1}\nwant ${want[i]}\ngot  ${got[i]}`); }
{ const r = dc(['contrast', '#fff']); ok('contrast explains a missing color', r.code === 2 && /Usage/.test(r.err), r.all); }
{ const r = dc(['help']); ok('help', r.code === 0 && /walk <page>/.test(r.out), r.all); }
{ const a = dc(['spark', '--seed', '7']), b = dc(['spark', '--seed', '7']); ok('spark draws, and repeats a draw', a.code === 0 && a.out.length > 100 && a.out === b.out, a.all); }

// ---- the parts that need Windows say so
for (const c of [['detect', 'file://' + slash(here) + '/page.html'], ['hooks', 'status'], ['live']]) if (!windows) { const r = dc(c); ok(`${c[0]} says that it needs Windows`, r.code !== 0 && /only runs on Windows/.test(r.err), r.all); }

// ---- styles and kit
{ const r = dc(['styles', '--for', 'shop']); ok('styles lists looks', r.code === 0 && /poster/i.test(r.out), r.all); }
fs.writeFileSync(tmp + '/apple.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="110" r="70" fill="var(--p1)"/><path d="M100 50q10-30 30-30" stroke="var(--p4)" stroke-width="8" fill="none"/></svg>');
fs.writeFileSync(tmp + '/choice.json', JSON.stringify({ kind: 'page', lang: 'en', brand: 'Test bakery', title: 'Bread for tomorrow', text: 'Order tonight.', action: 'Order', menu: ['Bread', 'Find us'], items: [['Rye', '4 €'], ['Wheat', '3 €']], picture: 'apple.svg', looks: ['poster', 'quiet', 'workshop'] }));
{ const r = dc(['styles', 'choice.json', '--out', 'looks']); ok('styles draws previews and one picture', r.code === 0 && has('looks/choice.html') && has('looks/choice.png'), r.all); }
{ const r = dc(['styles', 'take', '2', 'choice.json']); ok('styles take prints CSS', r.code === 0 && /--/.test(r.out), r.all); }
{ const r = dc(['kit', 'find', 'a street map']); ok('kit find', r.code === 0 && /fx-map/.test(r.out), r.all); }
{ const r = dc(['kit', 'show', 'component:fx-map']); ok('kit show', r.code === 0 && r.out.length > 100, r.all); }
{ const r = dc(['kit', 'take', 'component:fx-map', '--to', 'taken']); ok('kit take copies files', r.code === 0 && fs.existsSync(tmp + '/taken') && fs.readdirSync(tmp + '/taken').length > 0, r.all); }
{ const r = dc(['kit', 'icons', 'truck', 'whatsapp', '--to', 'icons']); ok('kit icons', r.code === 0 && fs.existsSync(tmp + '/icons') && fs.readdirSync(tmp + '/icons').length >= 2, r.all); }
{ const r = dc(['kit', 'chart', '--preset', 'bars', '--values', '12,18,9', '--labels', 'Mon,Tue,Wed', '--format', 'svg']); ok('kit chart', r.code === 0, r.all); }
{ const r = dc(['kit', 'share', slash(here) + '/page.html', '--to', 'share', '--letter', 'B']); ok('kit share draws a link picture and an icon', r.code === 0 && has('share/share.png') && has('share/icon.png'), r.all); }
{ const r = dc(['kit', 'gradient-css', '--help']); ok('kit tools open', r.code === 0 && r.out.length > 50, r.all); }
{ fs.copyFileSync(here + '/page.html', tmp + '/page.html'); const r = dc(['kit', 'look', 'page.html', '--quick', '--name', 'first']); ok('kit look photographs a page', /overview\.jpg|look/.test(r.out) && has('.taste-skill/look/first/report.json'), r.all); }

// ---- using a page
{ const r = dc(['try', slash(here) + '/page.html', '--at', '390x844,1440x900', '--now', '2027-02-20T19:30', '--zone', 'Europe/London', '--out', 'shots', 'see Saturday 20 February', 'click Add a loaf', 'click Add a loaf', 'see 2 loaves', 'type Your name = Zoë', 'press Enter', 'see Thank you, Zoë', 'text 1.6', 'shot big', 'sheet all', 'click Text 555 0142']);
  ok('try uses a page at two sizes', r.code === 0 && has('shots/390-big.png') && has('shots/1440-all.png') && /would open: sms:/.test(r.out), r.all); }
{ const r = dc(['try', slash(here) + '/page.html', 'see Something that is not there']); ok('try fails when something is missing', r.code !== 0, r.all); }
{ const r = dc(['walk', slash(here) + '/page.html']); ok('walk finds nothing on a sound page', r.code === 0 && !/^ +LOOK/m.test(r.out), r.all); }
{ const r = dc(['walk', slash(here) + '/safari.html']); ok('walk finds what only Safari shows', ['before the stylesheets have arrived', 'wider than its column in Safari', 'only 23 px high in Safari', 'only 31 px high on an iPhone'].every(w => r.out.includes(w)), r.all); }
{ const r = dc(['walk', slash(here) + '/moving.html']); ok('walk sees the page a visitor gets, with its motion', ['too close to the end of t" stays invisible', '"Appears when scrolled to" is invisible until', 'px out of its button'].every(w => r.out.includes(w)), r.all); }
{ const r = dc(['walk', slash(here) + '/words.html', '--at', '390x844']), l = r.out.split('\n').filter(x => x.includes('is read as')); ok('walk names words that a screen reader runs together', l.length === 6 && ['"aboveeach"', '"Besideanother"', '"moreabout"', '"linestogether"', '"MayPaid"', '"SmallFree"'].every(w => l.some(x => x.includes(w))), r.all); }
{ const r = dc(['walk', slash(here) + '/scenes.html']), l = r.out.split('\n').filter(x => x.includes('is switched off')); ok('walk finds words that are switched off while someone is elsewhere', l.length >= 3 && ['h2 "The second words"', 'a "A link in the scene"'].every(w => l.some(x => x.includes(w))) && !l.some(x => /Always here|Book now|Closed panel/.test(x)), r.all); }
{ const r = dc(['try', slash(here) + '/moving.html', '--at', '900x600', '--out', slash(tmp), 'see Appears when scrolled to', 'js scrollY', 'scroll Appears when scrolled to', 'shot-full long']); ok('try reaches a part that fades in on the way', !/FAIL/.test(r.out) && /appears once it is scrolled to/.test(r.out) && /js scrollY\s+-> 0/.test(r.out) && /holds still here/.test(r.out), r.all); }
{ const r = dc(['walk', slash(here) + '/faults.html']); ok('walk finds the faults of a bad page', ['focus is visible', 'mouse-only', 'sideways'].every(w => new RegExp(`LOOK[^\\n]*${w}`).test(r.out)), r.all); }

// ---- hooks, called the way Claude Code calls them
const fire = (mode, event, more = {}) => { const at = Date.now(), r = spawnSync('sh', [slash(root) + '/scripts/turn', mode], { input: event === undefined ? '' : JSON.stringify(event), encoding: 'utf8', env: { ...env, TMPDIR: tmp, ...more }, timeout: 60e3 }); let said = ''; try { said = r.stdout.trim() ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : ''; } catch { said = mode === 'start' ? r.stdout : 'NOT JSON ' + r.stdout; } return { said, code: r.status, err: r.stderr, ms: Date.now() - at }; };
let s = 0; const ask = (prompt, id = 'test-' + ++s) => fire('prompt', { session_id: id, hook_event_name: 'UserPromptSubmit', prompt });
{ const r = fire('start'); ok('hook: the reminder at the start of a session', /design-craft/.test(r.said) && r.code === 0, JSON.stringify(r)); }
for (const p of ['build me a website for my bakery', 'The dropdown feels slow', 'line one\nlanding page please', 'say "hello"\non the login page', 'صمم لي موقع لمتجر عطور']) { const r = ask(p); ok('hook: reminds at   ' + p.replace(/\n/g, ' / '), /design-craft/.test(r.said), JSON.stringify(r)); }
for (const p of ['fix the failing test in parser.py', 'what is the capital of France?', 'اكتب لي رسالة للعميل']) { const r = ask(p); ok('hook: is silent at ' + p, !r.said && !r.err, JSON.stringify(r)); }
{ let c = 0; for (let i = 0; i < 5; i++) if (ask('change the button', 'often').said) c++; ok('hook: at most three reminders in one session', c === 3, c); }
{ fire('loaded', { session_id: 'loaded', tool_name: 'Skill', tool_input: { skill: 'design-craft' } }); ok('hook: silent once the skill is loaded', !ask('change the button', 'loaded').said); }
{ const r = fire('agent', { session_id: 'helper', agent_id: 'a1', agent_type: 'general-purpose', hook_event_name: 'SubagentStart' }); ok('hook: a helper agent is told', /design-craft/.test(r.said), JSON.stringify(r)); }
{ const page = tmp + '/page.html', r = fire('edit', { session_id: 'edit', cwd: tmp, hook_event_name: 'PostToolUse', tool_name: 'Write', tool_use_id: 't1', tool_input: { file_path: page, content: 'x' }, tool_response: { success: true } }); ok('hook: an edit without the skill gets a note', /not loaded/.test(r.said), JSON.stringify(r)); }
{ const r = fire('end', { session_id: 'edit', cwd: tmp, hook_event_name: 'Stop' }); ok('hook: the end of a turn is quiet and quick', r.code === 0 && !/NOT JSON/.test(r.said) && r.ms < 20e3, JSON.stringify(r)); }

fs.rmSync(tmp, { recursive: true, force: true }); console.log(`\n${bad ? `${bad} of ${n} FAILED` : `all ${n} passed`}`); process.exitCode = bad ? 1 : 0;
