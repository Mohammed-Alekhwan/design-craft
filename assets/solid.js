/* solid.js: a still picture of an object, built from its measurements. Part of design-craft (Apache-2.0).
   No dependencies and no loop: it draws once, then gives the GPU back. Read this comment; the code below needs no changes.

   const pic = solid(box, 'add(jar(p), #2a6283, .7);', { width: 40, look: [0, 9, 0], turned: { jar: [[8, 0], [10, 5], [5, 13]] } })

   box      an element with a CSS size. The picture replaces its content. Without WebGL2 solid returns null and the content stays.
            Pass [1600, 1200] instead to get the canvas back without placing it.
   shape    code that adds parts at the point p, in centimeters: x right, y up, z toward the viewer, table at y = 0. Write 2. not 2
     add(distance, #color, gloss)     gloss 0 chalk, .3 wood, .7 glaze, 1 metal
     ball(p, r)   box(p, vec3(w, h, d), corner)   ring(p, R, r) stands upright, ring(p.xzy, R, r) lies flat
     rod(p, a, b, ra, rb)   bend(p, a, control, b, ra, rb) is a curved rod; r is the radius at each end
     p - vec3(x, y, z) moves a part, turn(p, deg) spins it (right side goes back), tilt(p, deg) leans it to the right
     vec3(abs(p.x), p.yz) mirrors a part. Twelve in a circle, from one built at the back: turn(p, -30. * round(degrees(atan(p.x, -p.z)) / 30.))
     Flatten by scaling p, then divide by the largest factor: ball(p * vec3(1, 3, 1), 6.) / 3.
     if (!ground) add(...) gives a part that throws no shadow on the table
     melt(a, b, k) joins softly, max(a, -b) cuts b out of a, noise(p) runs -1 to 1
   turned   round forms: { name: [[radius, height], ...] } from the foot up. Hollow: go on over the lip and down the inside.
            Open at the bottom, like a lampshade: start with the inside. Use as name(p)
   outline  flat forms: { name: [[x, y], ...] }, closed by itself. Use as name(p, thickness, rounding),
            or lying down, 1 cm above the table: name(vec3(p.x, -p.z, p.y - 1.), thickness, rounding)
            Points are joined by a smooth curve; write a point twice to keep a corner.
   frames   24 draws a sheet of 24 pictures, 6 to a row, while at runs from 0 to 1. Use at in the shape code.
            A point with several places, [x, y, x2, y2, x3, y3], moves through them. Returns the canvas; save it as an image.
   lines    { gap: .4, along: [1, 0, 0], ink: '#1c1a35', fill: true } engraves it: lines run around the form, one every .4 cm
            along that direction, thicker in the dark. fill: false leaves out the flat colors. Keep gloss under .7: metal turns into rope
   width    centimeters across the picture (visible height = width x box height / box width)
   table    false leaves out the table and its shadow, for a thing seen floating or placed over a photo
   look, from, light   the point in the center, the direction of the camera, the direction of the lamp
   flat     true draws without perspective, so near and far parts keep one scale: for plans (from: [0, 1, 0] looks straight down)
            and for things compared by size. Several to one scale: keep width / width of the box equal.

   The first draw blocks the page for 1 to 6 seconds while the GPU code compiles, so ship the result as an image file:
   pic.toDataURL('image/webp', .9). The background is transparent. ink() takes the canvas as its source.          */
function solid(box, shape, o = {}) {
  const { width = 40, look = [0, 8, 0], from = [.3, .3, 1], light = [-.8, 1, .55], turned = {}, outline = {}, table = true, flat = false, frames = 0, columns = 6, lines = null, at = 0, maxPixels = 2.4e6, ...odd } = o;
  const [w, h] = Array.isArray(box) ? box : [box.clientWidth, box.clientHeight], k = Math.min(Array.isArray(box) ? 1 : window.devicePixelRatio || 1, 2, Math.sqrt(maxPixels / (w * h)));
  if (Object.keys(odd)[0]) console.error('solid: there is no option called ' + Object.keys(odd).join(', '));
  if (!(w * h)) { console.error('solid: give it an element with a CSS width and height, or [1600, 1200]'); return null; }
  const make = () => Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
  const work = make(), out = make(), gl = work.getContext('webgl2', { premultipliedAlpha: false }); if (!gl || gl.isContextLost()) return null;

  // Each curve becomes a small table of distances, so the shader reads it once instead of testing every segment.
  // A point with more than one place, [x, y, x2, y2, ...], moves through them as at runs from 0 to 1.
  const times = frames ? Array.from({ length: frames }, (_, i) => i / (frames - 1 || 1)) : [at], N = 256;
  const place = (p, t) => { const n = p.length / 2 - 1, i = Math.max(0, Math.min(n - 1, Math.floor(t * n))) * 2, f = n ? t * n - i / 2 : 0; return n ? [p[i] + (p[i + 2] - p[i]) * f, p[i + 1] + (p[i + 3] - p[i + 1]) * f] : p; };
  const curve = (P, round) => {
    const at = i => round ? P[Math.max(0, Math.min(P.length - 1, i))] : P[(i + P.length) % P.length], Q = round ? [[0, P[0][1]]] : [];
    for (let i = 0; i < P.length - round; i++) if (at(i)[0] !== at(i + 1)[0] || at(i)[1] !== at(i + 1)[1]) for (let t = 0; t < .99; t += 1 / 24) Q.push([0, 1].map(m => { const [a, b, c, d] = [at(i - 1)[m], at(i)[m], at(i + 1)[m], at(i + 2)[m]]; return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - a - 3 * c + d))); }));
    if (round) Q.push(P.at(-1), [0, P.at(-1)[1]]);
    return Q;
  };
  const maps = [...Object.entries(turned).map(e => [...e, 1]), ...Object.entries(outline).map(e => [...e, 0])].map(([name, points, round], unit) => {
    const poses = (points.some(p => p.length > 2) ? times : times.slice(0, 1)).map(t => curve(points.map(p => place(p, t)), round));
    const xs = poses.flatMap(Q => Q.map(q => q[0])), ys = poses.flatMap(Q => Q.map(q => q[1])), pad = (Math.max(...ys) - Math.min(...ys)) * .04, x0 = round ? 0 : Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, sx = Math.max(...xs) + pad - x0, sy = Math.max(...ys) + pad - y0;
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const pose = i => { if (!poses[i]) return; const Q = poses[i], T = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = x0 + sx * i / (N - 1), y = y0 + sy * j / (N - 1); let d = 1e9, inside = false;
      for (let a = 0, b = Q.length - 1; a < Q.length; b = a++) { const [ax, ay] = Q[a], ex = Q[b][0] - ax, ey = Q[b][1] - ay, u = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)));
        if (!(round && ax === 0 && Q[b][0] === 0)) d = Math.min(d, Math.hypot(x - ax - ex * u, y - ay - ey * u)); if (ay > y !== Q[b][1] > y && x < ax + ex * (y - ay) / ey) inside = !inside; }
      T[j * N + i] = inside ? -d : d;
    }
    gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, N, N, 0, gl.RED, gl.FLOAT, T); };
    const f = v => v.toFixed(4), read = q => `chart(${name}_, ${q}, vec2(${f(x0)}, ${f(y0)}), vec2(${f(sx)}, ${f(sy)}))`;
    return [name, `uniform sampler2D ${name}_; ` + (round ? `float ${name}(vec3 p) { return ${read('vec2(length(p.xz), p.y)')}; }`
      : `float ${name}(vec3 p, float thick, float r) { vec2 q = vec2(${read('p.xy')}, abs(p.z) - thick / 2.) + r; return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - r; }`), pose];
  });
  const rgb = c => { if (!/^#([\da-f]{3}){1,2}$/i.test(c)) throw Error('solid: write the color as #1c1a35, not ' + c); return (c.length < 5 ? c.replace(/\w/g, '$&$&') : c).match(/\w\w/g).map(x => parseInt(x, 16) / 255); };
  const color = shape.replace(/#([\da-f]{3}){1,2}\b/gi, c => `vec3(${rgb(c).map(v => v.toFixed(3))})`);
  const frag = `#version 300 es
precision highp float; precision highp sampler2D; uniform int one; uniform vec2 size; uniform float W; uniform vec3 look, from, light; out vec4 o; vec3 tint; float gloss, near; bool ground = false, wide = false; uniform int bare; uniform float at; uniform vec4 cut; uniform vec4 pen;
float ramp(float a, float b, float x) { x = clamp((x - a) / (b - a), 0., 1.); return x * x * (3. - 2. * x); }                          // works in both directions, unlike the built-in one
#define smoothstep ramp
float chart(sampler2D m, vec2 q, vec2 a, vec2 s) { vec2 c = clamp(q, a, a + s), k = (c - a) / s * (255. / 256.) + .5 / 256., u = vec2(1, 0) / 256.; float d = texture(m, k).r, e = length(q - c); if (e < s.y * .001) return d; if (!wide) return length(vec2(d, e));
  k = clamp(k, 1.5 / 256., 254.5 / 256.); return length(q - c + d * normalize(vec2(texture(m, k + u).r - texture(m, k - u).r, texture(m, k + u.yx).r - texture(m, k - u.yx).r) / s + 1e-6)); }                 // outside the table: a safe guess for walking, a close one for soft shade
float ball(vec3 p, float r) { return length(p) - r; }
float box(vec3 p, vec3 s, float r) { p = abs(p) - s / 2. + r; return length(max(p, 0.)) + min(max(p.x, max(p.y, p.z)), 0.) - r; }
float rod(vec3 p, vec3 a, vec3 b, float r, float s) { p -= a; b -= a; float h = clamp(dot(p, b) / dot(b, b), 0., 1.); return length(p - b * h) - mix(r, s, h); }
float bend(vec3 p, vec3 a, vec3 b, vec3 c, float r, float s) { vec3 u = b - a, v = a - 2. * b + c, q; float d = 1e9, t = 0.;
  for (int i = 0; i < 9 * one; i++) { float x = float(i) / 8.; q = a + x * (2. * u + x * v) - p; if (dot(q, q) < d) { d = dot(q, q); t = x; } }
  for (int i = 0; i < 3 * one; i++) { vec3 e = 2. * (u + t * v); q = a + t * (2. * u + t * v) - p; t = clamp(t - dot(q, e) / dot(e, e), 0., 1.); } return length(a + t * (2. * u + t * v) - p) - mix(r, s, t); }
float ring(vec3 p, float R, float r) { return length(vec2(length(p.xy) - R, p.z)) - r; }
float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k / 4.; }
vec3 turn(vec3 p, float a) { a = radians(a); return vec3(p.x * cos(a) - p.z * sin(a), p.y, p.x * sin(a) + p.z * cos(a)); }
vec3 tilt(vec3 p, float a) { a = radians(a); return vec3(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a), p.z); }
float hash(vec3 p) { p = fract(p * vec3(.1031, .103, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); vec2 e = vec2(0, 1);
  return 2. * mix(mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y), mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + 1.), f.x), f.y), f.z) - 1.; }
void add(float d, vec3 c, float g) { if (d < near) { near = d; tint = c; gloss = g; } }
${maps.map(m => m[1]).join('\n')}
float hatch(float v, float dark, float px) { float d = abs(fract(v / cut.w) - .5) * 2., e = 1.5 * px / cut.w; return smoothstep(1. - dark - e, 1. - dark + e, d); }
float form(vec3 p) { near = 1e9;
#line 1 1
${color}
  return near; }
void main() {
  vec3 L = normalize(light), B = normalize(from), R = abs(B.y) > .9999 ? vec3(1., 0., 0.) : normalize(vec3(B.z, 0., -B.x)), U = cross(B, R), eye = look + B * W * 3.2, sum = vec3(0.); float S = W / size.x, cover = 0.;
  for (int k = 0; k < 4 * one; k++) { ground = false;
    vec2 q = (gl_FragCoord.xy + vec2(k % 2, k / 2) * .5 - .25 - size / 2.) * S; vec3 D = ${flat ? '-B' : 'normalize(look + R * q.x + U * q.y - eye)'}, n = vec3(0.);${flat ? ' eye = look + B * W * 3.2 + R * q.x + U * q.y;' : ''} float t = W * 1.8, h = 1.;
    for (int i = 0; i < ${frames ? 320 : 160} * one && t < W * 5.; i++) { h = form(eye + D * t); if (h < S * .03) break; t += h * ${frames ? '.45' : '.9'}; }
    bool hit = h < S * 2.; vec3 p = eye + D * (hit ? t : -eye.y / D.y), c = tint * tint; float g = gloss, s = 1., a = 0., far = length(p.xz - look.xz) / W;
    if (!hit && (bare == 1 || D.y > 0. || far > 1.4)) continue; ground = !hit;
    if (hit) for (int i = 0; i < 4 * one; i++) { vec3 e = i == 0 ? vec3(1, -1, -1) : i == 1 ? vec3(-1, -1, 1) : i == 2 ? vec3(-1, 1, -1) : vec3(1); n += e * form(p + e * W * .003); } else n.y = 1.;
    n = normalize(n); t = W * .008 * (.6 + hash(vec3(gl_FragCoord.xy, k)));
    for (int i = 0; i < 64 * one && t < W * 1.2; i++) { h = form(p + n * W * .003 + L * t); s = min(s, .5 + 5. * h / t); if (s < .35) break; t += clamp(h * .7, W * .006, W * .08) * (.7 + .6 * hash(vec3(gl_FragCoord.xy, i * 4 + k))); } s = smoothstep(.35, 1., s);   // .5 is the edge: a thin wall must block as a thick one does
    wide = true; for (float i = 1.; i < 6. * float(one); i++) { h = W * .005 * i * i; a += (1. - smoothstep(0., h, form(p + n * h))) / i; } wide = false; a = max(.1, 1. - a * .55);
    if (!hit) { vec2 edge = gl_FragCoord.xy / size; a = min(.8, (1. - s) * .42 + (1. - a) * .5) * smoothstep(1.4, .9, far) * smoothstep(0., .16, min(min(edge.x, 1. - edge.x), min(edge.y, 1. - edge.y))); if (cut.w > 0.) { a = max(0., a - .1); a = hatch(p.z + p.x * .12, a, S) * step(.02, a); sum += pen.rgb * a; } else sum += vec3(.07, .06, .09) * a; cover += a; continue; }
    vec3 r = reflect(D, n); float z = max(0., dot(n, normalize(L - D))), rim = pow(1. - max(0., -dot(n, D)), 3.);
    vec3 matte = c * (1.35 * pow(max(0., dot(n, L) * .85 + .15), 1.5) * s * vec3(1, .97, .92) + a * (.2 + .16 * n.y + .3 * rim) * vec3(.85, .93, 1)) + min(g, 1.) * (s * (pow(z, 90.) + .12 * pow(z, 9.)) + a * rim * .12);
    vec3 metal = c * a * (.07 + .75 * smoothstep(-.1, .75, r.y) + .35 * smoothstep(.1, -.7, r.y) + (.4 + s) * smoothstep(.72, .9, dot(r, L)) + .5 * rim);
    vec3 col = sqrt(1. - exp(-1.4 * (g < 1. ? matte : metal)));
    if (cut.w > 0.) { float dark = clamp(1.25 - 1.45 * dot(col, vec3(.3, .59, .11)) / max(.25, dot(sqrt(c), vec3(.3, .59, .11))), .04, .92), edge = pow(1. - max(0., -dot(n, D)), 6.); a = max(hatch(dot(p, cut.xyz), dark, S), step(.55, edge)); sum += mix(sqrt(c), pen.rgb, a) * (pen.a > 0. ? 1. : a); cover += pen.a > 0. ? 1. : a; continue; }
    sum += col; cover++;
  }
  o = vec4(sum / max(cover, 1e-4), cover / 4.);
}`;
  const pr = gl.createProgram(); [[gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }'], [gl.FRAGMENT_SHADER, frag]].forEach(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { const [, own, n, why] = gl.getShaderInfoLog(s).match(/(\d+):(\d+): (.*)/) || [, 0, 0, gl.getShaderInfoLog(s)]; throw Error(`solid: ${why.trim()}. ${+own ? `Line ${n} of the shape: ${(shape.split('\n')[n - 1] || 'its end, is a ; missing?').trim()}. Is every name right, and has every number a point (2. not 2)?` : 'Give the shape in turned or outline another name'}`); } });
  gl.linkProgram(pr); gl.useProgram(pr); const u = n => gl.getUniformLocation(pr, n);
  gl.uniform1i(u('one'), 1); gl.uniform1i(u('bare'), table ? 0 : 1); gl.uniform1f(u('W'), width); gl.uniform2f(u('size'), work.width, work.height); gl.uniform3fv(u('look'), look); gl.uniform3fv(u('from'), from); gl.uniform3fv(u('light'), light); maps.forEach(([n], i) => gl.uniform1i(u(n + '_'), i));
  if (lines) { const { gap = .4, along = [1, 0, 0], ink = '#111111', fill = true } = lines; gl.uniform4f(u('cut'), ...along, gap); gl.uniform4f(u('pen'), ...rgb(ink), fill ? 1 : 0); }
  gl.viewport(0, 0, work.width, work.height); gl.enable(gl.SCISSOR_TEST);
  const draw = v => { gl.uniform1f(u('at'), v); for (let y = 0; y < work.height; y += 96) { gl.scissor(0, y, work.width, 96); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush(); } }; // in strips, so a slow GPU is not cut off
  if (frames) Object.assign(out, { width: work.width * columns, height: work.height * Math.ceil(frames / columns) });
  const ink = out.getContext('2d'); for (let i = 0; i < times.length; i++) { maps.forEach(m => m[2](i)); draw(times[i]); ink.drawImage(work, i % columns * work.width, Math.floor(i / columns) * work.height); } if (gl.isContextLost()) return null; gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (box.replaceChildren && !frames) { out.style.cssText = 'display:block;width:100%;height:100%'; box.replaceChildren(out); }
  return out;
}
