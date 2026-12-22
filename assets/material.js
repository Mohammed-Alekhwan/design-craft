/* material.js: one live WebGL surface with safe behavior. Part of design-craft (Apache-2.0).
   Paste it into the page with the one pattern you use.

   const stop = material(canvas, PATTERNS.silk, { colors: ['#0b4a5e', 'var(--sea)', '#f3f8f4'], speed: 0.4 })

   - Size the canvas in CSS and give it a background in the first color, for the time before the shader is ready.
   - Reduced motion or speed 0 draws one still frame. It pauses when not visible, and lowers its resolution when frames are slow.
   - Pass sharp: true for contour, ribbed and weave. The soft ones stay below full resolution so phones stay cool.
   - Colors are read once. After a theme change, call stop() and start again. */
function material(canvas, body, { colors = ['#111', '#666', '#eee'], speed = 0.5, scale = 1, grain = 0.03, sharp = false, ...odd } = {}) {
  if (!body || Object.keys(odd)[0]) console.error('material: there is no ' + (body ? 'option called ' + Object.keys(odd).join(', ') : 'such pattern')); if (!body) return () => {};
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return () => {};
  const rgb = v => { canvas.style.color = v; const c = new OffscreenCanvas(1, 1).getContext('2d'); c.fillStyle = getComputedStyle(canvas).color; canvas.style.color = ''; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map(n => n / 255); };
  const palette = [0, 1, 2].map(i => rgb(colors[i] ?? colors.at(-1)));
  const vert = '#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0, 1); }', frag = `#version 300 es
precision highp float; out vec4 o; uniform vec2 size, point; uniform float time, zoom, grain, dens; uniform vec3 a, b, c;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float knot(vec2 i, vec2 f){ float h = hash(i) * 6.2832; return dot(vec2(cos(h), sin(h)), f); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.), e = vec2(1, 0); return .5 + .85 * mix(mix(knot(i, f), knot(i+e, f-e), u.x), mix(knot(i+e.yx, f-e.yx), knot(i+1., f-1.), u.x), u.y); }
float fbm(vec2 p){ float v = 0., k = .5; for (int i = 0; i < 5; i++) { v += k * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; k *= .5; } return v; }
vec3 ramp(float t){ t = clamp(t, 0., 1.); return t < .5 ? mix(a, b, smoothstep(0., .5, t)) : mix(b, c, smoothstep(.5, 1., t)); }
#line 1 1
${body}
void main(){ vec2 p = (gl_FragCoord.xy - .5 * size) / min(size.x, size.y) * zoom; o = vec4(paint(p, time) + (hash(gl_FragCoord.xy + fract(time)) - .5) * grain, 1.); }`;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let u, frame = 0, clock = 12, last = 0, pace = 16, quality = 1, seen = true, dead = false, mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5;
  const setup = () => {
    const prog = gl.createProgram(), later = gl.getExtension('KHR_parallel_shader_compile');  // compiling must not freeze the page
    [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]].forEach(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); });
    gl.linkProgram(prog);
    (function ready() {
      if (dead || gl.isContextLost()) return;
      if (later && !gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR)) return setTimeout(ready, 16);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return console.error('material: the pattern has a mistake. ' + gl.getAttachedShaders(prog).map(s => gl.getShaderInfoLog(s)).join('').split('\n')[0].replace(/ERROR: \d+:(\d+):/, 'Line $1:'));
      gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      u = n => gl.getUniformLocation(prog, n); palette.forEach((v, i) => gl.uniform3fv(u('abc'[i]), v)); gl.uniform1f(u('zoom'), scale * 2); gl.uniform1f(u('grain'), grain);
      resize(); go();
    })();
  };
  const moving = () => u && speed && seen && !dead && !document.hidden && !calm.matches;
  const draw = () => { gl.uniform1f(u('time'), clock); gl.uniform2f(u('point'), mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const resize = () => {
    if (!u) return; const w = canvas.clientWidth, h = canvas.clientHeight, k = quality * Math.min(sharp ? Math.min(devicePixelRatio, 2) : 1, Math.sqrt((sharp ? 2.4e6 : 7e5) / Math.max(1, w * h)));
    canvas.width = Math.max(1, Math.round(w * k)); canvas.height = Math.max(1, Math.round(h * k)); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u('size'), canvas.width, canvas.height); gl.uniform1f(u('dens'), k); draw();
  };
  const loop = now => {
    frame = 0; if (!moving()) return; frame = requestAnimationFrame(loop); const ms = now - last; if (ms < 12) return;  // 120 Hz screens get 60
    last = now; clock += Math.min(50, ms) / 1000 * speed; mx += (tx - mx) * 0.06; my += (ty - my) * 0.06; pace += (Math.min(100, ms) - pace) * 0.05;
    if (pace > 26 && quality > 0.5) { quality *= 0.75; pace = 16; resize(); } else draw();
  };
  const go = () => { if (!frame && moving()) { last = performance.now(); frame = requestAnimationFrame(loop); } };
  const move = e => { const r = canvas.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = 1 - (e.clientY - r.top) / r.height; };
  const lost = e => { e.preventDefault(); u = null; }, io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }), ro = new ResizeObserver(resize);
  const wire = f => { document[f]('visibilitychange', go); calm[f]('change', go); if (body.includes('point')) window[f]('pointermove', move); canvas[f]('webglcontextlost', lost); canvas[f]('webglcontextrestored', setup); };
  io.observe(canvas); ro.observe(canvas); wire('addEventListener'); setup();
  return () => {
    dead = true; cancelAnimationFrame(frame); io.disconnect(); ro.disconnect(); wire('removeEventListener');
    setTimeout(() => { if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext(); });  // still on the page: it can start again
  };
}

/* Each pattern is a paint(p, t) function. p is 0 in the center, `point` is the pointer from 0 to 1, `dens` is pixels per CSS pixel. */
const PATTERNS = {
  // Folded cloth
  silk: `float cloth(vec2 q, float t){ q += .9 * vec2(noise(q * .45 + t * .05), noise(q * .4 + 9. - t * .04)); return noise(vec2(q.x * 1.5, q.y * .3)) * 1.1 + noise(vec2(q.x * 3.1 + q.y * .5, q.y * .45 + 4.)) * .38 + noise(q * vec2(6., .9)) * .07; }
vec3 paint(vec2 p, float t){ vec2 q = mat2(.8, -.6, .6, .8) * p, e = vec2(.012, 0.); float h = cloth(q, t); vec3 n = normalize(vec3((h - vec2(cloth(q + e, t), cloth(q + e.yx, t))) / e.x, 1.1));
    float d = dot(n, normalize(vec3(-.55, .35, .75))), s = pow(max(0., dot(n, normalize(vec3(-.3, .2, 1.)))), 24.); return ramp(.04 + .6 * max(0., d) * (.55 + .6 * h) + .5 * s * h); }`,
  // Light on a pool floor
  water: `float net(vec2 q, float t){ q += .55 * vec2(noise(q * 1.1 + t * .3), noise(q * 1.1 + 7. - t * .25)); float a1 = abs(noise(q * 1.6 + t * .2) - .5), a2 = abs(noise(q * 1.6 + vec2(31., 17.) - t * .22) - .5);
    return pow(clamp(1. - 2.6 * min(a1, a2), 0., 1.), 5.); }
vec3 paint(vec2 p, float t){ float v = net(p * 1.6, t) * .75 + net(p * 2.5 + 4., t * 1.2) * .35; return ramp(.3 + .16 * noise(p * .7 + t * .05) + v * .62); }`,
  // Height lines of a terrain
  contour: `vec3 paint(vec2 p, float t){ vec2 q = p * .9 + vec2(t * .03, 0.); q += .35 * noise(q * 1.3 + 5.); float h = (noise(q) * .7 + noise(q * 2.1 + 3.) * .24 + noise(q * 4.3) * .06) * 16., d = abs(fract(h) - .5) / fwidth(h) / dens;
    bool major = mod(floor(h), 5.) < 1.; float w = major ? .8 : .4, line = 1. - smoothstep(w, w + 1. / dens, d); return mix(mix(a, b, .16 * floor(h) / 16.), major ? c : b, line); }`,
  // Ink spreading in water
  ink: `vec3 paint(vec2 p, float t){ p *= .75; vec2 q = vec2(fbm(p + t * .06), fbm(p + vec2(5.2, 1.3) - t * .05)); vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * .04), fbm(p + 3.2 * q + vec2(8.3, 2.8)));
    float f = fbm(p + 3. * r); return ramp((f - .27) * 1.7 + .5 * (q.y - .5)); }`,
  // Ribbed glass, with a glow that follows the pointer
  ribbed: `vec3 paint(vec2 p, float t){ float r = fract(p.x * 8.) - .5; vec2 s = p + vec2(r * r * r * 1.2 + r * .1, 0.), m = mix(vec2(.5 * sin(t * .5), .4 * cos(t * .4)), (point - .5) * size / min(size.x, size.y) * zoom, .35);
    return ramp(1.05 - distance(s, m) * .62 + .16 * (noise(s * 2.2 + t * .3) - .5) - .16 * abs(r)); }`,
  // Woven twill, still: use speed 0
  weave: `vec3 paint(vec2 p, float t){ vec2 g = p * 20., id = floor(g), f = g - id; float k = mod(id.x + id.y, 4.); bool up = k < 2.; float w = (up ? f.x : f.y) - .5, s = (up ? k + f.y : k - 2. + f.x) * .5;
    float body = sqrt(max(0., 1. - 3.6 * w * w)) * (.45 + .55 * sin(3.1416 * s)), fiber = noise(up ? vec2(g.x * 9., g.y * .6) : vec2(g.x * .6, g.y * 9.)); return ramp(body * (up ? .82 : .5) * (.7 + .6 * fiber) + .12 * (noise(p) - .5)); }`,
};
