/*
  parts-model/piece.js - the client's own thing in three.js, built from a list of simple parts: turn it by hand, take
  it apart, change its parts and colors. Part of design-craft (Apache-2.0).

  The list has the format of object:product-render (units, angle, materials, parts with type, at / from + to, axis, rot,
  mat, name). "at" is the middle of a part, height included: a box 10 high that stands on the ground has y 5. Only "turned"
  starts at its foot, because its points count from there. This piece reads some more things, which product-render does not know:

    "pieces":  [{ "id": "shade", "name": "Shade", "apart": [0, 0.2, 0], "yaw": -40 }]
               what a visitor calls a part. Every entry of "parts" says which piece it belongs to: "piece": "shade".
               apart: where it goes when the thing is opened, in the list's units. They leave in the order of the list.
               yaw: from which side it is seen best when it is chosen (degrees; optional).
    "choices": [{ "id": "top", "options": [{ "id": "oak", "mat": { "top": "oak" }, "hide": ["glass top"], "scale": { "top": [1.4, 1, 1] } }] }]
               what can be changed: mat gives a named material another one, hide takes away parts or pieces by name,
               scale stretches a piece about the middle of the thing. The first option is the one shown at the start.
               grow: [40, 0, 10] makes the whole thing 40 longer, 0 higher and 10 deeper, in the list's units, and keeps every
               thickness: what stands right and left of the middle moves out, only what crosses the middle becomes longer.
               Rods, balls, wheels and all that is round about a lying axis stay round; a round top gets longer.
               The picture leaves room for the largest size, so a longer table is longer on the screen as well.
    "core":    [24, 0, 12]  half the size of the zone around the middle that grow leaves alone: a drawer, a square post.
    "pool":    0 to 1, how dark the soft shadow right under it is: 1 for a thing with a full base, 0.25 for one on legs.
    types "turned" { points: [[radius, height], ...], from the foot up }, "outline" { points: [[x, y], ...], depth, round }
               and "label" { text, size: [w, h], ink } besides the types of product-render.
    material "glass" (clear, tinted by its color).

  "blend", "motion", "scenes", "views" and "colors" of product-render are not read here.

  Host:   <div class="three" data-three="parts-model" data-three-poster="poster.webp"><script type="application/json" data-model>{...}</script></div>
  Hand:   sideways drag turns it, up and down still scrolls the page.
  Events: the host fires "three:ready" with { api }.
  api:    turn(yaw, now), open(0..1, now), choose(pieceId | null), set(choiceId, optionId, now),
          points() -> { id: { x, y, seen } } in px of the host: the middle of each piece or, where that is covered or in the
          air, the nearest spot of it that can be seen. Glass covers nothing. seen: false when all of it is hidden.
          points(false): only the middles. Finding out what is covered takes up to 60 ms, so ask for it only while it shows,
          fit({ fill, room }): after the layout changed; room is the share of the host's width it may take, however it is turned,
          measure(side) -> { x: [a, b], y: [a, b], z: [a, b] }: where a dimension line for length, height and depth starts and ends (px),
          on the side one looks at; the height stands left of the thing (-1) or right of it (1),
          state() -> { yaw, open, piece, choices }, now() -> { yaw, open } while it glides. Under reduced motion everything jumps.
  It draws only when something changes. Cost: about 10 to 40 draw calls, one 1024 shadow picture, no textures but wood and cloth.
*/
const RAD = Math.PI / 180;

// What each type cannot do without: a number, or a list of so many numbers ("size.3"); "points" is a list of such lists, a bar is a choice.
// After the plus stands what it may have as well, and in EVERY what all of them may have.
const TYPES = {
  tube: 'from.3 to.3 r + r2 cap round', beam: 'from.3 to.3 w d + round', box: 'size.3 + round', panel: 'size.3 + round', cylinder: 'r h + r2 round', disc: 'r h + r2 round', sphere: 'r', ellipsoid: 'size.3', torus: 'R r', joint: 'r w + capMat',
  wheel: 'r + tyre rim hub style spokes spokeR rimMat hubMat', shade: 'from.3 to.3 r1 r2 + t bulge innerMat', seat: 'size.3 + style', basket: 'size.3 + style wire pitch rimMat', arc: 'R r|size.2 + a0 a1', spring: 'from.3 to.3 R r + turns',
  path: 'points.3 r + smooth', turned: 'points.2 + sharp', outline: 'points.2 depth + round', label: 'text size.2 + ink',
}, EVERY = 'type piece name mat at rot axis from to';
// The materials every model has, without naming them itself
const NAMED = {
  accent: { kind: 'paint', color: 'accent' }, paint: { kind: 'paint', color: 'accent' }, white: { kind: 'paint', color: '#f2f1ec' }, black: { kind: 'paint', color: '#1b1c1e' }, graphite: { kind: 'paint', color: '#3b3e42', finish: 'satin' },
  alloy: { kind: 'metal', color: '#c4c7ca' }, aluminium: { kind: 'metal', color: '#d2d5d8' }, chrome: { kind: 'chrome', color: '#e4e6e8' }, steel: { kind: 'steel', color: '#8c9196' }, rubber: { kind: 'rubber', color: '#232426' }, plastic: { kind: 'plastic', color: '#e8e6df' },
  wood: { kind: 'wood', color: '#b98d5d' }, oak: { kind: 'wood', color: '#c39a68' }, walnut: { kind: 'wood', color: '#6d4a32' }, fabric: { kind: 'fabric', color: '#8b8f94' }, leather: { kind: 'leather', color: '#7a4b2e' }, light: { kind: 'light', color: '#fff0d2' }, glass: { kind: 'glass', color: '#dfeae6' },
};
const numbers = (v, n) => n ? Array.isArray(v) && v.length >= n && v.slice(0, n).every(Number.isFinite) : Number.isFinite(v), known = `There are: ${Object.keys(TYPES).join(', ')}`;
// one part that cannot be built, as a sentence, or ''
const lack = (part, i) => {
  const p = Object(part), who = [p.name && `"${p.name}"`, p.piece && `piece "${p.piece}"`, TYPES[p.type] && p.type].filter(Boolean).join(', '), at = `part ${i + 1} of the model${who && ` (${who})`}`; if (!TYPES[p.type]) return `${at} has ${p.type ? `the type "${p.type}", which does not exist` : 'no "type"'}. ${known}`;
  const has = w => { const [k, n] = w.split('.'), v = p[k]; return k === 'text' ? v != null : k === 'points' ? Array.isArray(v) && v.length > 1 && v.every(q => numbers(q, +n)) : numbers(v, +n); }, said = w => { const [k, n] = w.split('.'); return `"${k}"${k === 'text' ? '' : k === 'points' ? ` as a list of ${n > 2 ? '[x, y, z]' : '[x, y]'}` : n ? ` as ${n} numbers` : ' as a number'}`; };
  const no = [...new Set([...TYPES[p.type].split(' + ')[0].split(' '), ...['at.3', 'rot.3', 'from.3', 'to.3'].filter(w => p[w.split('.')[0]] != null)])].filter(w => !w.split('|').some(has)).map(w => w.split('|').map(said).join(' or ')); if (p.axis != null && !/^[xyz]$/.test(p.axis) && !numbers(p.axis, 3)) no.push('"axis" as "x", "y", "z" or 3 numbers');
  return no.length ? `${at} needs ${no.join(', ')}` : '';
};
// All that a list of parts lacks. "design-craft styles" stops with it; on a page the part is left out with a warning, and the rest of the thing stands.
export function lacks(model) {
  const out = model.parts.map(lack).filter(Boolean), objects = v => Array.isArray(v) && v.every(x => x && typeof x === 'object'), all = k => { const v = model[k] ?? []; if (objects(v)) return v; out.push(`"${k}" of the model is a list of { "id": ... }`); return []; };
  const pieces = all('pieces'), ids = pieces.map(p => p.id || p.name); if (ids.length) model.parts.forEach((p, i) => { if (p?.piece && !ids.includes(p.piece)) out.push(`part ${i + 1} of the model belongs to "${p.piece}", which is none of its "pieces"`); });
  for (const p of pieces) if (p.apart != null && !numbers(p.apart, 3)) out.push(`the piece "${p.id || p.name}" of the model needs "apart" as 3 numbers`);
  // a material without a surface turns out in the accent color, unless every option of a choice gives it one; an option that names nothing changes nothing
  const names = new Set([...ids, ...model.parts.map(p => p?.name)]), choices = all('choices'), worn = model.parts.map(Object).flatMap(p => [p.mat, p.capMat, p.rimMat, p.hubMat, p.innerMat]), there = m => typeof m !== 'string' || m[0] === '#' || m in NAMED || m in Object(model.materials);
  const lost = new Set(worn.filter(m => !there(m) && !choices.some(c => objects(c.options) && c.options.length && c.options.every(o => m in Object(o.mat)))));
  for (const c of choices) if (!objects(c.options) || !c.options.length) out.push(`the choice "${c.id}" of the model has no list of "options"`); else for (const o of c.options) {
    const at = `"${c.id}.${o.id}" of the model`, { hide, grow, mat, scale } = o; if (mat != null && (typeof mat !== 'object' || Array.isArray(mat))) out.push(`${at} needs "mat" as { "a material": "another one" }`); else for (const [k, v] of Object.entries(mat || {})) { if (!there(k) && !worn.includes(k)) lost.add(k); if (!there(v)) lost.add(v); }
    if (hide != null && !Array.isArray(hide)) out.push(`${at} needs "hide" as a list of names`); else for (const n of hide || []) if (!names.has(n)) out.push(`${at} hides "${n}", but no part and no piece has that name`);
    if (grow != null && !numbers(grow, 3)) out.push(`${at} needs "grow" as 3 numbers`); for (const [k, v] of Object.entries(scale || {})) if (!ids.includes(k) || !numbers(v, 3)) out.push(`${at} needs "scale" as { "a piece": [1.4, 1, 1] }`);
  }
  if (lost.size) out.push(`the model has no material ${[...lost].map(m => `"${m}"`).join(', ')}. Name it in "materials": { "board": { "kind": "wood", "color": "#c99f69" } }, or take one that is there: ${Object.keys(NAMED).join(', ')}`);
  const kinds = new Set(Object.values(NAMED).map(m => m.kind)); for (const [k, m] of Object.entries(Object(model.materials))) if (m?.kind && !kinds.has(m.kind)) out.push(`the material "${k}" of the model has the kind "${m.kind}", which does not exist. There are: ${[...kinds].join(', ')}`);
  const first = out.findIndex(s => s.endsWith(known)); return out.map((s, i) => i > first ? s.replace(` ${known}`, '') : s);
}
// The fields that nothing reads, such as "att" instead of "at", one sentence for each kind of slip: the thing is built without them.
export function idle(model) {
  const lost = new Map(), look = (x, which, takes, type = '') => {
    const no = Object.keys(x && typeof x === 'object' ? x : {}).filter(k => !takes.includes(k) && !/^[_$/#]/.test(k)), of = ` of the model${type}, which takes ${takes.join(', ')}`, key = no + of;
    if (no.length) lost.set(key, { of, no, all: [...lost.get(key)?.all || [], which] });
  };
  model.parts.forEach((p, i) => look(p, `part ${i + 1}`, [...new Set(`${EVERY} ${TYPES[p.type].replace(/\.\d| \+/g, '')}`.split(/[ |]/))], ` (${p.type})`));
  for (const p of model.pieces || []) look(p, `piece "${p.id || p.name}"`, ['id', 'name', 'apart', 'yaw']); for (const [k, m] of Object.entries(Object(model.materials))) look(m, `material "${k}"`, ['kind', 'color', 'finish', 'glow', 'grain', 'scale']);
  return [...lost.values()].map(({ of, no, all }) => `nothing reads ${no.map(k => `"${k}"`).join(', ')} in ${all.slice(0, 3).join(', ')}${all.length > 3 ? ` and ${all.length - 3} more` : ''}${of}`);
}

export default {
  id: 'parts-model', posterAt: 0, byHand: true,
  params: {
    model: { default: null }, fill: { default: 0.8, min: 0.3, max: 1 }, room: { default: 1, min: 0.1, max: 1 }, shift: { default: 0, min: -0.4, max: 0.4 }, lift: { default: 0, min: -0.3, max: 0.3 },
    pitch: { default: 14, min: -10, max: 60 }, yaw: { default: null }, open: { default: 0, min: 0, max: 1 }, sway: { default: 0, min: 0, max: 40 },
  },
  async mount(ctx) {
    const { THREE, scene, renderer, opts, palette, kit, el } = ctx, bin = new Set(), keep = x => { bin.add(x); return x; };
    const inline = el.querySelector(':scope > script[data-model]');
    const spec = opts.model || (inline ? JSON.parse(inline.textContent) : null); if (!spec || !Array.isArray(spec.parts)) throw new Error('parts-model: no list of parts');
    const root = new THREE.Group(), spin = new THREE.Group(); scene.add(spin); spin.add(root);

    // ---------- light: a studio around it, one lamp that throws a shadow
    scene.environment = keep(kit.studioEnv(ctx, { ground: palette.bg, warmth: 0.2 })); scene.environmentIntensity = 0.92;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    const lamp = new THREE.DirectionalLight(0xfff4e6, 1.7); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 5; lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.012;
    scene.add(lamp, lamp.target);

    // ---------- materials
    const named = { ...NAMED, ...spec.materials };
    const color = c => !c || c === 'accent' ? palette.accent : c === 'ink' ? palette.ink : c === 'ground' ? palette.bg : c;
    const pictures = {};
    // one small drawn picture per kind of surface, gray, laid over the color: wood with rings along x, cloth with threads, leather with grain
    const surface = kind => pictures[kind] ??= (() => {
      const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n), noise = kit.noise2(kind === 'wood' ? 5 : 9), r = kit.rng(3);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n, wrap = (a, b, sx, sy) => { const k = kit.smooth(0.8, 1, a), m = kit.smooth(0.8, 1, b), f = (p, q) => noise.fbm(p * sx, q * sy, 3); return (f(a, b) * (1 - k) + f(a - 1, b) * k) * (1 - m) + (f(a, b - 1) * (1 - k) + f(a - 1, b - 1) * k) * m; };
        let q = 1;
        if (kind === 'wood') { const w = wrap(u, v, 1.6, 9), rings = Math.sin((v * 7 + w * 1.7) * Math.PI * 2); q = 0.86 + 0.09 * rings + 0.1 * w - (r() < 0.05 ? 0.1 : 0); }
        if (kind === 'fabric') q = 0.78 + 0.22 * Math.abs(Math.sin(x / n * Math.PI * 32)) * ((x >> 3) + (y >> 3) & 1 ? 1 : 0.6) + 0.06 * (r() - 0.5);
        if (kind === 'leather') q = 0.88 + 0.3 * wrap(u, v, 14, 14);
        const i = (y * n + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = kit.clamp(q) * 255; d.data[i + 3] = 255;
      }
      g.putImageData(d, 0, 0); const t = keep(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
    })();
    const define = m => typeof m === 'string' ? named[m] || { kind: 'paint', color: m.startsWith('#') ? m : 'accent' } : m || named.paint;
    const KIND = {   // roughness, metalness and what else makes the surface
      paint: f => ({ roughness: f === 'gloss' ? 0.28 : f === 'matte' ? 0.85 : 0.5, metalness: 0, clearcoat: f === 'gloss' ? 0.7 : 0, clearcoatRoughness: 0.18 }),
      metal: () => ({ roughness: 0.34, metalness: 1 }), chrome: () => ({ roughness: 0.09, metalness: 1 }), steel: () => ({ roughness: 0.42, metalness: 1 }), rubber: () => ({ roughness: 0.92, metalness: 0 }),
      plastic: f => ({ roughness: f === 'gloss' ? 0.25 : 0.55, metalness: 0 }), wood: () => ({ roughness: 0.66, metalness: 0 }), fabric: () => ({ roughness: 1, metalness: 0, sheen: 0.4, sheenRoughness: 0.7 }), leather: () => ({ roughness: 0.6, metalness: 0 }),
      light: () => ({ roughness: 0.6, metalness: 0 }), glass: () => ({ roughness: 0.06, metalness: 0, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }),
    };
    const dress = (mat, m) => {
      const d = define(m), kind = KIND[d.kind] ? d.kind : 'paint', c = new THREE.Color(color(d.color));
      Object.assign(mat, { clearcoat: 0, sheen: 0, transparent: false, opacity: 1, depthWrite: true, side: THREE.FrontSide }, KIND[kind](d.finish)); mat.userData.color = c; mat.color.copy(c);
      const picture = ['wood', 'fabric', 'leather'].includes(kind) ? surface(kind) : null; mat.map = picture; mat.bumpMap = kind === 'wood' ? null : picture; mat.bumpScale = 0.6; mat.userData.repeat = kind === 'wood' ? 1.6 / (d.scale || 1) : 9;
      mat.emissive.copy(kind === 'light' ? c : new THREE.Color(0)); mat.emissiveIntensity = kind === 'light' ? 1.1 : 0; if (d.glow) { mat.emissive.copy(c); mat.emissiveIntensity = d.glow * 0.5; }
      if (mat.color && kind === 'chrome') mat.envMapIntensity = 1.2; mat.needsUpdate = true; return mat;
    };

    // ---------- shapes, each around its own middle, long side along y
    const V3 = a => new THREE.Vector3(...a), arcTo = (P, cx, cy, r, a, b, n = 6) => { for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * RAD; P.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    const round = (points, seg = 56) => new THREE.LatheGeometry(points.map(p => new THREE.Vector2(Math.max(0, p[0]), p[1])), seg);
    const barrel = (r1, r2, h, e = 0) => { const k = Math.min(e, h / 2 - 1e-6, r1 - 1e-6, r2 - 1e-6), P = [[0, -h / 2]]; if (k > 0) { arcTo(P, r1 - k, -h / 2 + k, k, -90, 0); arcTo(P, r2 - k, h / 2 - k, k, 0, 90); } else P.push([r1, -h / 2], [r1, -h / 2], [r2, h / 2], [r2, h / 2]); P.push([0, h / 2]); return crisp(P, k > 0); };
    // a lathe with sharp edges: every point twice where the direction turns hard
    const crisp = (P, soft) => { if (soft) return round(P); const g = []; for (let i = 1; i < P.length; i++) if (P[i][0] !== P[i - 1][0] || P[i][1] !== P[i - 1][1]) g.push(round([P[i - 1], P[i]])); return merge(g.map(x => ({ g: x })), true); };
    const block = ([w, h, d], r = 0) => {
      r = Math.min(r, w / 2, h / 2, d / 2); const n = r > 0 ? 5 : 1, g = new THREE.BoxGeometry(w, h, d, n * 2 - 1 || 1, n * 2 - 1 || 1, n * 2 - 1 || 1); if (!r) return g;
      const p = g.attributes.position, m = g.attributes.normal, v = new THREE.Vector3(), q = new THREE.Vector3(), half = [w / 2, h / 2, d / 2], steps = n * 2 - 1;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);      // the outer rows of the grid go to the start of the rounding, the rest stays flat
        const u = [v.x, v.y, v.z].map((x, a) => { const s = Math.round((x / half[a] + 1) / 2 * steps), t = s < n ? s / (n - 1) - 1 : (s - n) / (n - 1); return s < n ? [-(half[a] - r), t] : [half[a] - r, t]; });
        q.set(...u.map(x => x[1])); const flat = Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)); if (flat > 0) q.normalize(); p.setXYZ(i, u[0][0] + q.x * r, u[1][0] + q.y * r, u[2][0] + q.z * r); m.setXYZ(i, q.x, q.y, q.z); }
      return g;
    };
    const tube = (P, r, smooth = true, closed = false) => { const c = smooth && P.length > 2 ? new THREE.CatmullRomCurve3(P.map(V3), closed) : (() => { const k = new THREE.CurvePath(); for (let i = 1; i < P.length; i++) k.add(new THREE.LineCurve3(V3(P[i - 1]), V3(P[i]))); return k; })(); return new THREE.TubeGeometry(c, Math.max(24, P.length * 8), r, 12, closed); };
    const put = (g, at = [0, 0, 0], turn = [0, 0, 0]) => g.applyMatrix4(new THREE.Matrix4().compose(V3(at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn.map(a => a * RAD))), new THREE.Vector3(1, 1, 1)));
    function merge(list, raw) {      // several shapes of one material become one: one draw call
      const P = [], N = [], U = [], I = []; let base = 0;
      for (const { g } of list) { const a = g.attributes, idx = g.index; for (let i = 0; i < a.position.count; i++) { P.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); U.push(a.uv ? a.uv.getX(i) : 0, a.uv ? a.uv.getY(i) : 0); }
        if (idx) for (let i = 0; i < idx.count; i++) I.push(idx.getX(i) + base); else for (let i = 0; i < a.position.count; i++) I.push(i + base); base += a.position.count; g.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return raw ? g : keep(g);
    }
    // surfaces are laid on in real size, from the side each face looks to
    const lay = (g, k, along) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v * k), a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)); const [s, t] = a > b && a > c ? [z, y] : b > c ? [x, z] : [x, y]; along === 'y' ? u.setXY(i, t, s) : u.setXY(i, s, t); } u.needsUpdate = true; };

    const SHAPES = {
      tube: (p, L) => p.cap === 'round' ? [[barrel(p.r, p.r2 ?? p.r, L + (p.r + (p.r2 ?? p.r)), Math.min(p.r, p.r2 ?? p.r) * 0.98)]] : [[barrel(p.r, p.r2 ?? p.r, L, p.round || 0)]],
      beam: (p, L) => [[block([p.w, L, p.d], p.round || 0)]], box: p => [[block(p.size, p.round ?? Math.min(...p.size) * 0.06)]], panel: p => [[block(p.size, p.round ?? Math.min(...p.size) * 0.45)]],
      cylinder: p => [[barrel(p.r, p.r2 ?? p.r, p.h, p.round ?? Math.min(p.r, p.h) * 0.06)]], disc: p => [[barrel(p.r, p.r2 ?? p.r, p.h, p.round ?? Math.min(p.r, p.h) * 0.1)]],
      sphere: p => [[new THREE.SphereGeometry(p.r, 40, 28)]], ellipsoid: p => [[new THREE.SphereGeometry(0.5, 40, 28).scale(...p.size)]], torus: p => [[new THREE.TorusGeometry(p.R, p.r, 18, 72).rotateX(Math.PI / 2)]],
      joint: p => [[barrel(p.r, p.r, p.w * 0.8, p.r * 0.1)], [merge([-1, 1].map(s => ({ g: put(barrel(p.r * 0.82, p.r * 0.82, p.w * 0.12, p.r * 0.05), [0, s * p.w * 0.45, 0]) })), true), p.capMat || p.mat]],
      wheel: p => { const [tw, th] = p.tyre || [p.r * 0.1, p.r * 0.1], rr = p.r - (th || tw), [rd, rw] = p.rim || [p.r * 0.06, p.r * 0.08], [hr, hl] = p.hub || [p.r * 0.08, p.r * 0.3], out = [[new THREE.TorusGeometry(p.r - tw / 2, tw / 2, 14, 90).rotateX(Math.PI / 2), 'rubber'], [round([[rr - rd, -rw / 2], [rr, -rw / 2], [rr, rw / 2], [rr - rd, rw / 2], [rr - rd, -rw / 2]], 90), p.rimMat || 'alloy'], [barrel(hr, hr, hl, hr * 0.2), p.hubMat || 'alloy']];
        if (p.style === 'solid' || p.style === 'disc') out.push([barrel(rr, rr, rw * 0.6, rw * 0.1), p.mat || 'alloy']); else out.push([merge(Array.from({ length: p.spokes || 24 }, (_, i) => { const a = i / (p.spokes || 24) * 360, side = i % 2 ? 1 : -1, len = rr - hr; return { g: put(put(new THREE.CylinderGeometry(p.spokeR || p.r * 0.004, p.spokeR || p.r * 0.004, len, 5), [0, hr + len / 2, 0]), [0, side * hl * 0.2, 0], [90, 0, 0]).rotateY(a * RAD) }; }), true), 'steel']); return out; },
      shade: (p, L) => { const t = p.t || Math.max(p.r1, p.r2) * 0.03, b = (p.bulge || 0) * (p.r2 - p.r1) * 0.5, side = o => Array.from({ length: 15 }, (_, i) => { const k = i / 14; return [p.r1 + (p.r2 - p.r1) * k + Math.sin(k * Math.PI) * b - o, L * (k - 0.5)]; }), top = [[0, -L / 2], [p.r1, -L / 2]]; return [[merge([{ g: round(side(0)) }, { g: round(top) }], true)], [round([...side(t).reverse(), [0, -L / 2 + t]]), p.innerMat || p.mat], [round([[p.r2, L / 2], [p.r2 - t, L / 2]]), p.mat]]; },
      seat: p => { const [l, h, w] = p.size; if (p.style !== 'saddle') return [[block([l, h, w], h * 0.42)]]; const g = block([l, h, w], h * 0.45), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = kit.smooth(-0.1, 0.5, a.getX(i) / l); a.setZ(i, a.getZ(i) * (1 - 0.72 * k)); } g.computeVertexNormals(); return [[g]]; },
      basket: p => { const [w, h, d] = p.size, t = p.wire || Math.min(w, d) * 0.012, bars = []; if (p.style === 'solid') { const k = Math.min(w, d) * 0.04; for (const [s, at] of [[[w, k, d], [0, -h / 2, 0]], [[k, h, d], [-w / 2, 0, 0]], [[k, h, d], [w / 2, 0, 0]], [[w, h, k], [0, 0, -d / 2]], [[w, h, k], [0, 0, d / 2]]]) bars.push({ g: put(block(s, k * 0.3), at) }); return [[merge(bars, true)]]; }
        const step = p.pitch || h / 5, slat = p.style === 'slats', q = slat ? step * 0.34 : t; for (let y = -h / 2 + q; y <= h / 2; y += step) for (const s of [-1, 1]) { bars.push({ g: put(block([w, q * 2, slat ? t * 2 : q], q * 0.2), [0, y, s * d / 2]) }, { g: put(block([slat ? t * 2 : q, q * 2, d], q * 0.2), [s * w / 2, y, 0]) }); }
        bars.push({ g: put(block([w, t, d], 0), [0, -h / 2, 0]) }); const rim = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [a * w / 2, h / 2, b * d / 2]); return [[merge(bars, true)], [tube(rim, t * 1.8, false), p.rimMat || p.mat]]; },
      arc: p => { const a = (p.a0 || 0) * RAD, b = (p.a1 ?? 180) * RAD; if (!p.size) return [[new THREE.TorusGeometry(p.R, p.r, 14, 64, b - a).rotateZ(a)]]; const s = new THREE.Shape(), [rad, ax] = p.size; s.absarc(0, 0, p.R + rad / 2, a, b, false); s.absarc(0, 0, p.R - rad / 2, b, a, true); return [[new THREE.ExtrudeGeometry(s, { depth: ax, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -ax / 2)]]; },
      spring: (p, L) => { const n = p.turns || 10; class Coil extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = t * n * Math.PI * 2; return o.set(Math.cos(a) * p.R, (t - 0.5) * L, Math.sin(a) * p.R); } } return [[new THREE.TubeGeometry(new Coil(), n * 18, p.r, 7)]]; },
      path: p => [[tube(p.points, p.r, p.smooth !== false)]], turned: p => [[p.sharp ? crisp(p.points) : new THREE.LatheGeometry(new THREE.SplineCurve(p.points.map(q => new THREE.Vector2(...q))).getPoints(p.points.length * 10).map(v => new THREE.Vector2(Math.max(0, v.x), v.y)), 72)]],
      outline: p => { const s = new THREE.Shape(p.points.map(q => new THREE.Vector2(...q))), d = p.depth, e = Math.min(p.round || 0, d / 2); return [[new THREE.ExtrudeGeometry(s, { depth: d - e * 2, bevelEnabled: e > 0, bevelSize: e, bevelThickness: e, bevelOffset: -e, bevelSegments: 3 }).translate(0, 0, -d / 2 + e)]]; },
      label: p => [[new THREE.PlaneGeometry(...p.size), { label: p.text, ink: p.ink }]],
    };

    // ---------- the parts, sorted into pieces
    const pieces = (spec.pieces?.length ? spec.pieces : [{ id: 'all' }]).map(p => ({ ...p, id: p.id || p.name })), byId = Object.fromEntries(pieces.map(p => [p.id, p]));
    for (const p of pieces) { p.group = new THREE.Group(); p.off = new THREE.Vector3(); p.dim = 0; p.mats = []; p.away = V3(p.apart || [0, 0, 0]); p.stretch = new THREE.Vector3(1, 1, 1); root.add(p.group); }
    const meshes = [], AX = { x: [0, 0, -90], y: [0, 0, 0], z: [90, 0, 0] };
    for (const [i, part] of spec.parts.entries()) {
      const no = lack(part, i), make = SHAPES[part.type]; if (no) { console.warn(`parts-model: ${no}`); continue; }
      const piece = byId[part.piece] || pieces[0], a = part.from && V3(part.from), b = part.to && V3(part.to), L = a && b ? a.distanceTo(b) : 0, m = new THREE.Matrix4();
      if (a && b) m.compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()), new THREE.Vector3(1, 1, 1));
      else { const q = new THREE.Quaternion(), axis = part.axis ?? (['wheel', 'joint'].includes(part.type) ? 'z' : 'y'); if (part.rot) q.setFromEuler(new THREE.Euler(...part.rot.map(d => d * RAD))); if (Array.isArray(axis)) q.multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(axis).normalize())); else q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...AX[axis].map(d => d * RAD)))); m.compose(V3(part.at || [0, 0, 0]), q, new THREE.Vector3(1, 1, 1)); }
      for (const [g, mat] of make(part, L)) { g.applyMatrix4(m); meshes.push({ g, m, piece, part, mat: mat || part.mat || 'paint' }); }
    }
    // one mesh for each piece, part name that can be hidden, and material
    const hidden = new Set((spec.choices || []).flatMap(c => c.options.flatMap(o => o.hide || []))), sets = new Map();
    for (const x of meshes) { const key = [x.piece.id, hidden.has(x.part.name) ? x.part.name : '', x.mat.label ? 'label' + sets.size : typeof x.mat === 'string' ? x.mat : JSON.stringify(x.mat)].join('|'); if (!sets.has(key)) sets.set(key, []); sets.get(key).push(x); }
    const all = [];
    for (const list of sets.values()) {
      const { piece, part, mat } = list[0], material = keep(new THREE.MeshPhysicalMaterial()); material.userData.name = typeof mat === 'string' ? mat : '';
      if (mat.label) { const t = keep(kit.labelTexture(ctx, { w: 1024, h: Math.round(1024 * part.size[1] / part.size[0]), ground: 'rgba(0,0,0,0)', ink: color(mat.ink || 'ink'), draw: (g, w, h) => { const f = kit.pageFont(el), size = h * 0.7; g.font = `${f.weight} ${size}px ${f.family}`; const k = Math.min(1, w * 0.96 / g.measureText(mat.label).width); g.font = `${f.weight} ${size * k}px ${f.family}`; g.clearRect(0, 0, w, h); g.fillText(mat.label, w / 2, h / 2); } })); dress(material, 'white'); material.map = t; material.transparent = true; material.color.set('#fff'); material.userData.color = new THREE.Color('#fff'); material.userData.plain = true; }
      else dress(material, mat);
      const g = merge(list), mesh = new THREE.Mesh(g, material); mesh.name = hidden.has(part.name) ? part.name : ''; mesh.castShadow = !material.transparent; mesh.receiveShadow = !mat.label; piece.group.add(mesh); piece.mats.push(material); all.push({ mesh, material, piece, g, list });
    }
    const grain = x => { if (!x.material.userData.plain) lay(x.g, x.material.userData.repeat / size, define(x.material.userData.now || x.material.userData.name).grain); }, paint = () => all.forEach(grain);

    // ---------- size: the largest side is 1, it stands on the floor
    const box = new THREE.Box3().setFromObject(root), dims = box.getSize(new THREE.Vector3()), size = Math.max(dims.x, dims.y, dims.z) || 1, mid = box.getCenter(new THREE.Vector3());
    // sizes: every point right of the middle moves right, every point left of it left; the surface is laid on again, so its grain does not stretch
    const most = [0, 0, 0], grown = [0, 0, 0], core = [0, dims.y / 2, 0].map((c, i) => (spec.core?.[i] || c) + 1e-4), center = [mid.x, box.min.y, mid.z], sizes = (spec.choices || []).filter(c => c.options.some(o => o.grow));
    for (const c of sizes) for (let i = 0; i < 3; i++) most[i] += Math.max(0, ...c.options.map(o => o.grow?.[i] || 0));
    // what is round goes with its axis (a rod) or with its middle (a wheel), or it would be pulled into an oval
    const about = ({ part: { type }, m }, p) => { const e = m.elements, c = [e[12], e[13], e[14]], u = [e[4], e[5], e[6]], lies = Math.abs(u[1]) < 0.7; if (['wheel', 'joint', 'sphere'].includes(type) || lies && ['disc', 'torus'].includes(type)) return c; if (!['tube', 'spring'].includes(type) && !(lies && type === 'cylinder')) return p; const k = p.reduce((a, v, i) => a + (v - c[i]) * u[i], 0); return c.map((v, i) => v + u[i] * k); };
    if (sizes.length) for (const x of all) { const p = x.base = Float32Array.from(x.g.attributes.position.array); let i = 0; x.about = Float32Array.from(x.list.flatMap(s => Array.from({ length: s.g.attributes.position.count }, () => about(s, [p[i++], p[i++], p[i++]])).flat())); }
    const push = (v, i, to) => { const d = v - center[i]; return i === 1 ? (d > core[1] ? v + to[1] : v) : Math.abs(d) > core[i] ? v + Math.sign(d) * to[i] / 2 : v; };
    const stretch = to => { to.forEach((v, i) => { grown[i] = v; }); for (const x of all) { const p = x.g.attributes.position, a = p.array; for (let i = 0; i < a.length; i++) a[i] = x.base[i] + push(x.about[i], i % 3, to) - x.about[i]; p.needsUpdate = true; x.g.computeBoundingSphere(); x.g.boundingBox = null; grain(x); } };
    root.scale.setScalar(1 / size); root.position.set(-mid.x / size, -box.min.y / size, -mid.z / size); spin.updateMatrixWorld(true); paint();
    // r: how far it reaches when it turns. w: how far to the side, taken apart only from where people look at it, or the pieces that come forward would make it small
    const shut = { h: (dims.y + most[1]) / size, r: Math.hypot(dims.x + most[0], dims.z + most[2]) / 2 / size, low: 0 }, far = new THREE.Box3(), views = [opts.yaw ?? spec.angle ?? -32, ...pieces.map(p => p.yaw).filter(Number.isFinite)].map(a => a * RAD); shut.w = shut.r; let aside = shut.w;
    for (const p of pieces) { const b = new THREE.Box3().setFromObject(p.group); b.translate(p.away.clone().divideScalar(size)); far.union(b); for (const a of views) for (const x of [b.min.x, b.max.x]) for (const z of [b.min.z, b.max.z]) aside = Math.max(aside, Math.abs(x * Math.cos(a) + z * Math.sin(a))); p.mid = new THREE.Box3().setFromObject(p.group).getCenter(new THREE.Vector3()); }
    const wideOpen = { h: Math.max(shut.h, far.max.y - Math.min(0, far.min.y)), r: Math.max(shut.r, Math.hypot(Math.max(Math.abs(far.min.x), Math.abs(far.max.x)), Math.max(Math.abs(far.min.z), Math.abs(far.max.z))) + Math.hypot(most[0], most[2]) / 2 / size), low: Math.min(0, far.min.y), w: aside };
    const floor = new THREE.Mesh(keep(new THREE.PlaneGeometry(8, 8)), keep(new THREE.ShadowMaterial({ opacity: kit.isDark(palette.bg) ? 0.5 : 0.2 }))); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const pool = kit.contactShadow(ctx, { size: shut.r * 3.4, opacity: 0.42, squash: Math.max(0.35, dims.z / Math.max(dims.x, 1e-6)), core: 0.3 }); spin.add(pool); keep(pool.geometry); keep(pool.material); if (pool.material.map) keep(pool.material.map); pool.position.y = 0.002;
    const reach = Math.max(wideOpen.h, wideOpen.r * 2) * 0.75; Object.assign(lamp.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: 9 }); lamp.position.set(-1.7, 3.1, 2.2); lamp.target.position.set(0, shut.h / 2, 0);

    // ---------- what it is doing, and what it is on the way to
    const start = opts.yaw ?? spec.angle ?? -32, now = { yaw: start, pitch: opts.pitch, open: opts.open, focus: 0 }, goal = { ...now }, grow = [0, 0, 0]; let chosen = null, spinV = 0, held = false, dirty = true, shade = true, touched = false;
    const picks = {}, choices = spec.choices || [];
    const camera = ctx.camera = new THREE.PerspectiveCamera(24, 1, 0.05, 60), jump = ctx.reduced || ctx.still, eyes = new THREE.Vector3();
    const place = () => {
      const n = pieces.length;
      pieces.forEach((p, i) => { const lag = n > 1 ? 0.5 : 0, k = kit.ease.inOut(kit.clamp((now.open * (1 + lag) - lag * i / Math.max(1, n - 1)))), out = chosen === p.id ? 0.16 * (p.lift = kit.lerp(p.lift || 0, 1, 0.2)) : (p.lift = 0); p.off.copy(p.away).multiplyScalar(k + (now.open > 0.05 ? 0 : 0)); if (out && p.away.lengthSq() && now.open > 0.5) p.off.addScaledVector(p.away.clone().normalize(), out * size * 0.35); p.group.position.copy(p.off); p.group.scale.copy(p.stretch); });
      spin.rotation.y = now.yaw * RAD;
      const h = kit.lerp(shut.h, wideOpen.h, now.open), r = kit.lerp(shut.r, wideOpen.r, now.open), low = kit.lerp(0, wideOpen.low, now.open), t = Math.tan(camera.fov * RAD / 2), pitch = now.pitch * RAD;
      const tall = h * Math.cos(pitch) + 2 * r * Math.sin(Math.abs(pitch)), across = 2 * t * Math.max(0.2, camera.aspect * (1 - Math.abs(opts.shift) * 1.2)), d = Math.max(tall / (2 * t * opts.fill), 2 * r / across / Math.min(0.96, opts.fill * 1.08), 2 * kit.lerp(shut.w, wideOpen.w, now.open) / across / opts.room) + r * 0.5;
      eyes.set(0, low + h / 2, 0); camera.position.set(0, eyes.y + Math.sin(pitch) * d, Math.cos(pitch) * d); camera.lookAt(eyes);
      if (opts.shift || opts.lift) camera.setViewOffset(ctx.w, ctx.h, -opts.shift * ctx.w, opts.lift * ctx.h, ctx.w, ctx.h); camera.updateProjectionMatrix();
      floor.position.y = 0; pool.visible = true; if (sizes.length) pool.scale.set((dims.x + grown[0]) / dims.x, (dims.z + grown[2]) / Math.max(dims.z, 1e-6), 1); pool.material.opacity = 0.42 * (spec.pool ?? 1) * (1 - now.open * 0.55);
    };
    const light = () => { const soft = new THREE.Color(palette.bg); for (const p of pieces) { const k = p.dim; for (const m of p.mats) { m.color.copy(m.userData.color).lerp(soft, k * 0.62); } } };
    const go = () => { dirty = true; if (ctx.still || jump) { Object.assign(now, goal); if (grow.some((v, i) => v !== grown[i])) stretch(grow); for (const p of pieces) p.dim = chosen && chosen !== p.id && now.open > 0.05 ? 1 : 0; shade = true; } ctx.redraw(); };

    // ---------- the hand: sideways turns, up and down belongs to the page
    let from = null; const surfaceEl = el; surfaceEl.style.touchAction = 'pan-y'; surfaceEl.style.cursor = 'grab';
    const down = e => { if (e.button || e.target.closest('a, button, input, select, textarea')) return; from = { x: e.clientX, yaw: goal.yaw, id: e.pointerId }; held = touched = true; spinV = 0; surfaceEl.setPointerCapture?.(e.pointerId); surfaceEl.style.cursor = 'grabbing'; };
    const move = e => { if (!from || e.pointerId !== from.id) return; const x = (e.clientX - from.x) / Math.max(280, el.clientWidth) * 330, was = goal.yaw; goal.yaw = from.yaw + x; spinV = goal.yaw - was; now.yaw = goal.yaw; go(); };
    const up = () => { if (!from) return; from = null; held = false; surfaceEl.style.cursor = 'grab'; if (!jump) goal.yaw += kit.clamp(spinV * 9, -120, 120); go(); el.dispatchEvent(new CustomEvent('model:turn', { detail: api.state() })); };
    surfaceEl.addEventListener('pointerdown', down); surfaceEl.addEventListener('pointermove', move); surfaceEl.addEventListener('pointerup', up); surfaceEl.addEventListener('pointercancel', up);

    // what a line from the outside may point at: spots all over the surface of each piece, more where it is large
    const ray = new THREE.Raycaster(), v = new THREE.Vector3(), corner = (x, i, to = new THREE.Vector3()) => to.fromBufferAttribute(x.g.attributes.position, x.g.index.getX(i));
    const spots = () => { const r = kit.rng(11), [a, b, c] = [0, 0, 0].map(() => new THREE.Vector3()); for (const p of pieces) { const own = all.filter(x => x.piece === p), sum = []; let whole = 0; p.spots = [];
      for (const x of own) for (let i = 0; i < x.g.index.count; i += 3) { corner(x, i, a); corner(x, i + 1, b).sub(a); corner(x, i + 2, c).sub(a); whole += b.cross(c).length(); sum.push([whole, x, i]); }
      for (let k = 0, j = 0; k < 40 && whole; k++) { while (j < sum.length - 1 && sum[j][0] < whole * (k + r()) / 40) j++; const s = r(), t = r() * (1 - s); p.spots.push([sum[j][1], sum[j][2], s, t]); } } };
    const spot = ([x, i, s, t]) => { const a = corner(x, i), b = corner(x, i + 1).sub(a), c = corner(x, i + 2).sub(a); return a.addScaledVector(b, s).addScaledVector(c, t).applyMatrix4(x.mesh.matrixWorld).project(camera); };
    const front = q => { ray.setFromCamera({ x: q.x, y: q.y }, camera); return ray.intersectObjects(all.filter(x => x.mesh.visible).map(x => x.mesh), false).map(h => all.find(x => x.mesh === h.object)); };
    const shows = (p, q) => front(q).find(x => x.piece === p || !x.material.transparent)?.piece === p;
    const middle = p => [0, 1, 2].map(i => { const m = [p.mid.x + mid.x / size, p.mid.y + box.min.y / size, p.mid.z + mid.z / size][i] * size; return (push(m, i, grown) - m) / size; });
    const api = {
      turn(yaw, at) { touched = true; goal.yaw = yaw; if (at) now.yaw = yaw; go(); },
      open(k, at) { goal.open = kit.clamp(k); if (at) now.open = goal.open; shade = true; go(); },
      choose(id) { chosen = byId[id] ? id : null; touched = true; const p = byId[chosen]; if (p && p.yaw != null) { const near = Math.round((now.yaw - p.yaw) / 360) * 360; goal.yaw = p.yaw + near; } go(); },
      set(choice, option, at) {
        const c = choices.find(x => x.id === choice), o = c && c.options.find(x => x.id === option); if (!o) return false; picks[choice] = option;
        const mats = {}, gone = new Set(); grow.fill(0); for (const p of pieces) p.stretch.set(1, 1, 1);
        for (const x of choices) { const q = x.options.find(y => y.id === picks[x.id]) || x.options[0]; Object.assign(mats, q.mat); (q.grow || []).forEach((v, i) => { grow[i] += v; }); (q.hide || []).forEach(h => gone.add(h)); for (const [id, s] of Object.entries(q.scale || {})) byId[id]?.stretch.multiply(V3(s)); }
        for (const x of all) { x.mesh.visible = !gone.has(x.mesh.name || '\n') && !gone.has(x.piece.id); const m = mats[x.material.userData.name]; if ((m || '') !== (x.material.userData.now || '')) { x.material.userData.now = m; dress(x.material, m || x.material.userData.name); grain(x); } }
        if (at && grow.some((v, i) => v !== grown[i])) stretch(grow); light(); shade = true; go(); return true;
      },
      points(look = true) {
        const out = {}; camera.updateMatrixWorld(); spin.updateMatrixWorld(true); if (look && !pieces[0].spots) spots();
        for (const p of pieces) {
          const m = v.copy(p.mid).addScaledVector(p.off, 1 / size).add(new THREE.Vector3(...middle(p))).applyAxisAngle(new THREE.Vector3(0, 1, 0), now.yaw * RAD).project(camera).clone(); let q = m, seen = look && shows(p, m);
          // the spot it had is kept as long as it shows, so that nothing jumps about while the thing glides
          if (look && !seen) { const far = s => Math.hypot((s.x - m.x) * camera.aspect, s.y - m.y); if (p.last && shows(p, q = spot(p.last))) seen = true; else { const hit = p.spots.map(s => [s, spot(s)]).sort((a, b) => far(a[1]) - far(b[1])).find(s => shows(p, s[1])); seen = Boolean(hit); [p.last, q] = hit || [null, m]; } } else p.last = null;
          out[p.id] = { x: (q.x / 2 + 0.5) * ctx.w, y: (0.5 - q.y / 2) * ctx.h, seen };
        }
        return out;
      },
      fit({ fill = opts.fill, room = opts.room }) { room = kit.clamp(room, 0.1, 1); if (fill === opts.fill && room === opts.room) return; Object.assign(opts, { fill, room }); dirty = true; ctx.redraw(); },
      measure(side = -1) {
        const b = new THREE.Box3(), c = Math.cos(now.yaw * RAD) >= 0, s = Math.sin(now.yaw * RAD) <= 0, gap = size * 0.06; camera.updateMatrixWorld(); spin.updateMatrixWorld(true);
        for (const x of all) if (x.mesh.visible) { if (!x.g.boundingBox) x.g.computeBoundingBox(); b.union(x.g.boundingBox); }
        const at = (x, y, z) => { v.set(x, y, z).applyMatrix4(root.matrixWorld).project(camera); return { x: (v.x / 2 + 0.5) * ctx.w, y: (0.5 - v.y / 2) * ctx.h }; }, pair = (p, q) => p.x <= q.x ? [p, q] : [q, p];
        const { min, max } = b, z = c ? max.z + gap : min.z - gap, x = s ? max.x + gap : min.x - gap, k = gap * 0.7, edge = [[min.x - k, min.z - k], [max.x + k, min.z - k], [min.x - k, max.z + k], [max.x + k, max.z + k]].sort((p, q) => (at(q[0], min.y, q[1]).x - at(p[0], min.y, p[1]).x) * side)[0];
        return { x: pair(at(min.x, min.y, z), at(max.x, min.y, z)), y: [at(edge[0], max.y, edge[1]), at(edge[0], min.y, edge[1])], z: pair(at(x, min.y, min.z), at(x, min.y, max.z)) };
      },
      state: () => ({ yaw: Math.round(goal.yaw), open: goal.open, piece: chosen, choices: { ...picks } }), now: () => ({ yaw: now.yaw, open: now.open }),
      resize() { dirty = true; },
      frame(t, dt, still) {
        const k = still || jump ? 1 : 1 - Math.exp(-dt * 6);
        if (opts.sway && !touched && !still && !ctx.reduced) { goal.yaw = start + Math.sin(t * 0.55) * opts.sway; }
        const before = [now.yaw, now.open, now.pitch]; now.yaw += (goal.yaw - now.yaw) * (held ? 1 : k); now.open += (goal.open - now.open) * k; now.pitch += (goal.pitch - now.pitch) * k;
        let fading = 0; for (const p of pieces) { const want = chosen && chosen !== p.id && goal.open > 0.05 ? 1 : 0; const d = (want - p.dim) * k; p.dim += d; fading = Math.max(fading, Math.abs(d)); }
        let growing = false; if (grow.some((v, i) => v !== grown[i])) { growing = true; const g = still || jump ? 1 : 1 - Math.exp(-dt * 11); stretch(grown.map((v, i) => Math.abs(grow[i] - v) < size * 0.0008 ? grow[i] : v + (grow[i] - v) * g)); }
        const moved = growing || Math.abs(now.yaw - before[0]) > 0.004 || Math.abs(now.open - before[1]) > 0.0002 || fading > 0.002 || (byId[chosen]?.lift ?? 1) < 0.98 && now.open > 0.5;
        if (!moved && !dirty && !still) return false;
        dirty = false; place(); light(); renderer.shadowMap.needsUpdate = true; shade = false;
        el.dispatchEvent(new CustomEvent('model:move')); return true;
      },
      destroy() { surfaceEl.removeEventListener('pointerdown', down); surfaceEl.removeEventListener('pointermove', move); surfaceEl.removeEventListener('pointerup', up); surfaceEl.removeEventListener('pointercancel', up); surfaceEl.style.touchAction = surfaceEl.style.cursor = ''; bin.forEach(x => x.dispose?.()); lamp.shadow.map?.dispose(); lamp.dispose(); },
    };
    for (const c of choices) picks[c.id] = c.options[0].id; if (choices[0]) api.set(choices[0].id, choices[0].options[0].id, true);
    place(); return api;
  },
};
