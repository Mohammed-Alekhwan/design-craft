// Tries the end of a turn with a stand-in for the engine that notes which files it is given. node ends.mjs <skill folder>
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const root = process.argv[2], slash = p => p.replaceAll('\\', '/'), tmp = slash(fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'dc-ends-'))); console.log(tmp);
fs.mkdirSync(tmp + '/skill/scripts', { recursive: true }); fs.copyFileSync(root + '/scripts/turn', tmp + '/skill/scripts/turn');
fs.writeFileSync(tmp + '/skill/scripts/design-craft', `in=$(cat); printf '%s\\n' "$in" >> "$LOG"\ncase $in in *'"file_path":"'*bad*) printf '{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"FOUND in a bad file\\\\n\\\\nFix real issues, foot"}}' ;; esac\n`);
const home = tmp + '/home'; fs.mkdirSync(home + '/Library/x', { recursive: true }); fs.mkdirSync(home + '/.design-craft'); fs.writeFileSync(home + '/.design-craft/engine-0.1.51', '', { mode: 0o755 });
const run = (mode, event) => { const at = Date.now(), r = spawnSync('sh', [tmp + '/skill/scripts/turn', mode], { input: JSON.stringify(event), encoding: 'utf8', env: { ...process.env, TMPDIR: tmp, LOG: tmp + '/log', HOME: home, USERPROFILE: home, CLAUDE_PROJECT_DIR: '', DESIGN_CRAFT_TEST: '1' } }); return { out: r.stdout, ms: Date.now() - at }; };
const git = (d, ...a) => spawnSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
const turn = (name, cwd, work) => { fs.mkdirSync(cwd, { recursive: true }); fs.rmSync(tmp + '/log', { force: true }); const id = name.replace(/\W/g, ''); run('prompt', { session_id: id, prompt: 'hi', cwd }); spawnSync('sh', ['-c', 'sleep 1.1']); work(cwd); const r = run('end', { session_id: id, cwd, hook_event_name: 'Stop', stop_hook_active: false }); const log = fs.existsSync(tmp + '/log') ? fs.readFileSync(tmp + '/log', 'utf8') : '', got = [...log.matchAll(/"file_path":"([^"]*)"/g)].map(m => m[1].replace(tmp, '')).sort(); console.log(`${name}: ${got.join(' ') || '(none)'}${r.out ? '\n     says ' + r.out.slice(0, 700) : ''}  (${r.ms} ms)`); };
const w = (f, s = '<p>x') => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
turn('plain folder', tmp + '/plain', d => { w(d + '/index.html'); w(d + '/a b/bad ü.html'); w(d + '/node_modules/x.html'); w(d + '/dist/x.css'); w(d + '/x.min.css'); w(d + '/notes.txt'); w(d + '/.hidden/x.html'); w(d + '/s/Card.TSX'); });
const g = tmp + '/git'; fs.mkdirSync(g + '/sub', { recursive: true }); git(g, 'init', '-q'); w(g + '/old.html'); w(g + '/.gitignore', 'secret/\n'); git(g, 'add', '-A'); git(g, 'commit', '-qm', 'a');
turn('git', g, d => { w(d + '/new.html'); w(d + '/sub/ü.css'); w(d + '/secret/x.html'); });
turn('git commit', g, d => { w(d + '/done.html'); git(d, 'add', '-A'); git(d, 'commit', '-qm', 'b'); });
turn('git below', g + '/sub', d => w(d + '/inner.html'));
turn('many', tmp + '/many', d => { for (let i = 0; i < 60; i++) w(`${d}/p${i}.html`); });
turn('nothing', tmp + '/plain', () => {});
turn('home', home, d => { w(d + '/page.html'); w(d + '/Library/x/page.html'); w(d + '/a/b/c/d/deep.html'); });
fs.rmSync(tmp, { recursive: true, force: true });
