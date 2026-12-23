/*
  paper-stage/piece.js - a paper theatre in three.js: a drawing of the page (SVG) is cut into its layers, they stand one
  behind the other like a cut-out stage, and the camera glides from one named place to the next. Part of design-craft (Apache-2.0).

  Host:   <div class="three" data-three="paper-stage" data-three-stage="none" data-three-opts='{ "layers": [...], "stops": [...] }'><svg viewBox="...">...</svg></div>
          The drawing stays in the page: without WebGL it is the picture. Give it preserveAspectRatio="xMidYMid slice" and the size of the
          host: then the stage takes its place without a jump, because from the front both look the same. Hide it under .three-live.
  "layers": [{ "id": "#front", "depth": 0 }, { "id": "#desk", "depth": 180 }, ...]
          groups of the drawing from front to back; depth in units of the drawing. What belongs to no layer goes to the last one.
          "lit": true  this layer has its own light and takes no shadow: the street behind a window.
          Each layer reaches down to the lower edge or stands on a strip of floor of its own, as in a paper theatre.
  "stops":  [{ "at": [x, y], "zoom": 1.8 }]      in units of the drawing. The layer a stop belongs to is the first one that is painted there ("depth" overrules it).
  "view":   [x, y, width, height]                the part of the drawing on the stage; default: its viewBox. What touches the edge is continued beyond it.
  "light":  [1, 1]                               which way the shadows fall: right and down. "shadow" 0..0.8, "edge": the thickness of the paper in units.

  Colors: whatever the page says at this moment (var(), color-mix(), currentColor). Words in the drawing get a system typeface: draw them as outlines.
  Events: "three:ready" with { api } when all pictures are on the stage, "stage:move" with every new picture.
  api:    go(index | { x, y, zoom } | -1 for the whole stage, now), lean(-1..1, -1..1), state() -> { stop, x, y, zoom, moving },
          points() -> [{ x, y, seen }] of the stops in px of the host, refresh() after the colors or the drawing changed.
  Camera: at a stop it stands on the straight line from the first place to the thing. So what can be seen from the front is never covered later.
  It draws only when something changes. Cost: one draw call and one picture for each layer, shadows are painted into the pictures once.
*/
export default {
  id: 'paper-stage', posterAt: 0, byHand: true,
  params: { layers: { default: null }, stops: { default: null }, view: { default: null }, light: { default: null }, svg: { default: 'svg' }, shadow: { default: 0.42, min: 0, max: 0.8 }, edge: { default: 0.6, min: 0, max: 4 }, grain: { default: 0.035, min: 0, max: 0.2 }, distance: { default: 1.9, min: 1, max: 6 } },
  async mount(ctx) {
    const { THREE, scene, renderer, opts, kit, el } = ctx, art = el.querySelector(opts.svg), layers = opts.layers || [], stops = opts.stops || [];
    if (!art || layers.length < 2) throw new Error('paper-stage: it needs an <svg> in the host and two or more layers');
    const box = opts.view || (art.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number), [bx, by, bw, bh] = box, cx = bx + bw / 2, cy = by + bh / 2, light = opts.light || [1, 1]; if (!(bw > 0 && bh > 0)) throw new Error('paper-stage: the drawing has no viewBox');
    const D = bh * opts.distance, set = layers.map(l => ({ id: l.id, lit: l.lit, depth: +l.depth || 0, s: (D + (+l.depth || 0)) / D })), last = set[set.length - 1];
    const paper = (w, h, read) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext('2d', { willReadFrequently: Boolean(read) })]; };

    // ---------- one layer as a picture: a copy of the drawing with only this group in it, the page's colors written into it
    function sheet(id, w, h) {
      const copy = art.cloneNode(true); for (const l of set) if (l.id !== id) copy.querySelector(l.id)?.remove();
      if (id !== last.id) for (const n of [...copy.children]) if (!n.matches(id) && !n.querySelector(id) && !/^(defs|style|title|desc|linearGradient|radialGradient|pattern|clipPath|mask|filter|symbol)$/.test(n.localName)) n.remove();
      const cs = getComputedStyle(art), text = new XMLSerializer().serializeToString(copy), names = new Set([...text.matchAll(/var\(\s*(--[\w-]+)/g)].map(m => m[1]));
      copy.removeAttribute('class'); copy.setAttribute('style', `color:${cs.color};${[...names].map(n => [n, cs.getPropertyValue(n).trim()]).filter(x => x[1]).map(x => x.join(':')).join(';')}`);
      copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('viewBox', box.join(' ')); copy.setAttribute('preserveAspectRatio', 'none'); copy.setAttribute('width', w); copy.setAttribute('height', h);
      return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`paper-stage: the layer ${id} is not valid SVG`)); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy)); });
    }

    // ---------- the layers: drawn, with the shadows of everything in front of them, and with the edge of cut paper
    const grain = (() => { const [c, g] = paper(128, 128), d = g.createImageData(128, 128), r = kit.rng(5); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = r() < 0.5 ? 0 : 255; d.data[i + 3] = r() * 255 * opts.grain; } g.putImageData(d, 0, 0); return c; })();
    let sharp = 0;
    async function refresh() {
      const near = Math.max(1, ...stops.map(s => s.zoom || 1)), want = Math.max(ctx.w / bw, ctx.h / bh, el.clientWidth / bw, el.clientHeight / bh) * renderer.getPixelRatio() * Math.min(near, 2), most = Math.min(renderer.capabilities.maxTextureSize, 4096) / Math.max(bw, bh);
      const q = sharp = Math.min(want, most, Math.sqrt(4.4e6 / (bw * bh))), W = Math.round(bw * q), H = Math.round(bh * q), f = Math.min(1, 1.2 / q), w = Math.round(W * f), h = Math.round(H * f), m = w / bw;      // m: small pictures for shadows and for asking what is painted where
      const pictures = await Promise.all(set.map(l => sheet(l.id, W, H)));
      set.forEach((l, i) => { const [c, g] = paper(w, h, true); g.drawImage(pictures[i], 0, 0, w, h); l.small = c; const a = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0; l.solid = (x, y) => a[(Math.min(h - 1, Math.max(0, Math.round((y - by) * m))) * w + Math.min(w - 1, Math.max(0, Math.round((x - bx) * m)))) * 4 + 3] > 120;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } l.part = x1 < x0 ? [0, 0, 1, 1] : [Math.max(0, x0 - 2), Math.max(0, y0 - 2), Math.min(w, x1 + 3), Math.min(h, y1 + 3)]; });
      const [rim, r] = paper(1, 1);
      set.forEach((l, i) => {
        const [x0, y0, x1, y1] = l.part.map(v => v / f), [c, g] = paper(x1 - x0, y1 - y0), at = [-x0, -y0]; g.drawImage(pictures[i], ...at, W, H); g.globalCompositeOperation = 'source-atop';
        if (i && opts.shadow && !l.lit) {      // small canvas, far away from its own shadow: only the shadow falls into the picture
          const [s, t] = paper(w, h), off = w + 200; for (const o of set.slice(0, i)) { const gap = l.depth - o.depth; t.shadowColor = `rgba(16,12,10,${opts.shadow / (1 + gap / (bh * 0.7))})`; t.shadowBlur = (bh * 0.012 + gap * 0.085) * m; t.shadowOffsetX = off + light[0] * gap * 0.07 * m; t.shadowOffsetY = light[1] * gap * 0.085 * m; t.drawImage(o.small, -off, 0); }
          g.drawImage(s, ...at, W, H);
        }
        const e = opts.edge * q; if (e > 0.3) for (const [k, tint] of [[1, 'rgba(255,255,255,.42)'], [-1, 'rgba(0,0,0,.2)']]) { rim.width = c.width; rim.height = c.height; r.drawImage(pictures[i], ...at, W, H); r.globalCompositeOperation = 'source-in'; r.fillStyle = tint; r.fillRect(0, 0, c.width, c.height); r.globalCompositeOperation = 'destination-out'; r.drawImage(pictures[i], at[0] + k * e * light[0], at[1] + k * e * light[1], W, H);
          const b = e + 1.5; if (x0 <= 0) r.clearRect(0, 0, b, c.height); if (x1 >= W - 1) r.clearRect(c.width - b, 0, b, c.height); if (y0 <= 0) r.clearRect(0, 0, c.width, b); if (y1 >= H - 1) r.clearRect(0, c.height - b, c.width, b); g.drawImage(rim, 0, 0); }      // the paper is not cut where the drawing ends
        if (opts.grain) { g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 2, c.width, c.height - 4); }
        l.map?.dispose(); const p = l.map = new THREE.CanvasTexture(c); p.colorSpace = THREE.NoColorSpace; p.premultiplyAlpha = true; p.anisotropy = 8; p.wrapS = THREE.MirroredRepeatWrapping; p.onUpdate = () => { c.width = c.height = 1; };      // the graphics card has it now
        // the plane. Where the drawing touches the edge of the stage it goes on, mirrored to the sides, its last line up and down: a leaning camera never sees the end of a wall
        const far = Math.max(bw, bh), [px0, py0, px1, py1] = l.part, u = v => v / m, L = px0 <= 0 ? far : 0, R = px1 >= w ? far : 0, T = py0 <= 0 ? far : 0, B = py1 >= h ? far : 0, X = [bx + u(px0) - L, bx + u(px1) + R], Y = [by + u(py0) - T, by + u(py1) + B], uw = u(px1 - px0), uh = u(py1 - py0);
        const geo = new THREE.BufferGeometry(), P = [], U = []; for (const [a, b] of [[0, 1], [1, 1], [0, 0], [1, 0]]) { P.push((X[a] - cx) * l.s, (cy - Y[b]) * l.s, -l.depth); U.push(a ? 1 + R / uw : -L / uw, b ? -B / uh : 1 + T / uh); }
        geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex([0, 1, 2, 2, 1, 3]);
        if (!l.mesh) { l.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { map: { value: p } }, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, toneMapped: false,
          vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D map; varying vec2 v; void main() { gl_FragColor = texture2D(map, v); }' })); l.mesh.frustumCulled = false; l.mesh.renderOrder = set.length - i; scene.add(l.mesh); }
        else { l.mesh.geometry.dispose(); l.mesh.geometry = geo; l.mesh.material.uniforms.map.value = p; }
        renderer.initTexture(p);
      });
      dirty = true;
    }

    // ---------- the camera. A place is the point it stands on, and where it looks (turned sideways, up)
    const camera = ctx.camera = new THREE.PerspectiveCamera(30, 1, 4, D * 8), jump = () => ctx.reduced || ctx.still, scale = () => Math.max(ctx.w / bw, ctx.h / bh);
    const depthAt = s => s.depth ?? (set.find(l => l.solid(s.at ? s.at[0] : s.x, s.at ? s.at[1] : s.y)) || last).depth;
    const whole = { x: 0, y: 0, z: D, yaw: 0, pitch: 0, r: D * 1.25 };
    function place(s) {
      if (!s) return whole; const z = s.zoom || 1.8, d = depthAt(s), k = (D + d) / D, w = ctx.w / scale() / z / 2, h = ctx.h / scale() / z / 2, [ax, ay] = s.at || [s.x, s.y];
      const mx = kit.clamp(ax, bx + w, Math.max(bx + w, bx + bw - w)), my = kit.clamp(ay, by + h, Math.max(by + h, by + bh - h)), t = [(mx - cx) * k, (cy - my) * k, -d - D], far = Math.hypot(...t), r = (D + d) / z, q = 1 - r / far;
      return { x: t[0] * q, y: t[1] * q, z: D + t[2] * q, yaw: Math.atan2(t[0], -t[2]), pitch: Math.atan2(t[1], Math.hypot(t[0], t[2])), r };
    }
    let now = { ...whole }, move = null, stop = -1, free = null, dirty = true; const tilt = { x: 0, y: 0, tx: 0, ty: 0 }, v = new THREE.Vector3(), goal = () => free || stops[stop] || null;
    const step = (a, b, t) => { const o = {}, up = Math.min(D * 0.12, Math.hypot(a.x - b.x, a.y - b.y) * 0.3) * Math.sin(Math.PI * t); for (const k in b) o[k] = a[k] + (b[k] - a[k]) * t; o.z += up; return o; };
    const fit = () => { camera.fov = 2 * Math.atan(ctx.h / scale() / 2 / D) * 180 / Math.PI; camera.aspect = ctx.w / ctx.h; camera.updateProjectionMatrix(); if (!move) now = { ...place(goal()) }; dirty = true; };
    await refresh();

    return {
      go(to, at) { free = to && typeof to === 'object' ? to : null; stop = free || stops[to] === undefined ? -1 : to; const b = place(goal()); if (at || jump()) { now = { ...b }; move = null; } else move = { a: { ...now }, b, t: performance.now() }; dirty = true; ctx.redraw(); },
      lean(x, y) { if (ctx.reduced) return; tilt.tx = kit.clamp(x, -1, 1); tilt.ty = kit.clamp(y, -1, 1); },
      state() { const g = goal(); return { stop, x: g ? g.at?.[0] ?? g.x : cx, y: g ? g.at?.[1] ?? g.y : cy, zoom: g ? g.zoom || 1.8 : 1, moving: Boolean(move) }; },
      points() { camera.updateMatrixWorld(); return stops.map(s => { const d = depthAt(s), k = (D + d) / D; v.set((s.at[0] - cx) * k, (cy - s.at[1]) * k, -d).project(camera); const x = (v.x / 2 + 0.5) * ctx.w, y = (0.5 - v.y / 2) * ctx.h; return { x, y, seen: v.z < 1 && x > 0 && x < ctx.w && y > 0 && y < ctx.h }; }); },
      async refresh() { await refresh(); ctx.redraw(); },
      resize() { fit(); if (Math.max(ctx.w / bw, ctx.h / bh) * renderer.getPixelRatio() > sharp * 1.15 && sharp < Math.sqrt(4.3e6 / (bw * bh))) refresh().then(() => ctx.redraw()); },
      frame(t, dt, still) {
        if (move) { const k = still ? 1 : kit.clamp((performance.now() - move.t) / 700); now = step(move.a, move.b, kit.ease.inOut(k)); if (k >= 1) { now = { ...move.b }; move = null; } dirty = true; }
        const k = 1 - Math.exp(-dt * 7), x = tilt.x + (tilt.tx - tilt.x) * k, y = tilt.y + (tilt.ty - tilt.y) * k; if (Math.abs(x - tilt.x) + Math.abs(y - tilt.y) > 2e-4) { tilt.x = x; tilt.y = y; dirty = true; }
        if (!dirty && !still) return false; dirty = false;
        const sx = tilt.x * bh * 0.07 * now.r / D, sy = tilt.y * bh * 0.04 * now.r / D;      // leaning goes round the thing in the middle, so it stays there
        camera.position.set(now.x + sx, now.y + sy, now.z); camera.rotation.set(now.pitch - Math.atan(sy / now.r), -now.yaw + Math.atan(sx / now.r), 0, 'YXZ');
        el.dispatchEvent(new CustomEvent('stage:move')); return true;
      },
      destroy() { for (const l of set) { l.map?.dispose(); l.mesh?.geometry.dispose(); l.mesh?.material.dispose(); l.small = null; } },
    };
  },
};
