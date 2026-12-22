/* ink.js: turns a drawing, a solid.js picture or a photo into print. Part of design-craft (Apache-2.0).
   Paste the parts you use into the page. No dependencies.

   await ink(canvas, source, { style: 'engrave', ink: '#1d2a5b', gap: 6 })

   canvas   needs a CSS width and height. Call again after a resize.
   source   an inline <svg> with a viewBox, an <img> from the same site, or a canvas. Transparent areas stay empty.
            An SVG is read alone: page CSS and <use> links to other SVGs are lost.
   style    'engrave'  lines that swell in the shadows and bend with the form
            'halftone' dots on a turned grid
            'dither'   square pixels, two tones
   gap      line or dot spacing in CSS px (dither: pixel size)
   fit      'contain' shows the whole source, 'cover' fills the canvas and crops
   angle    in degrees; cross: true adds a second set of lines in the darkest areas (engrave)
   invert   true when light ink sits on a dark ground, so the lights carry the ink
   contrast 1 is neutral; higher gives cleaner lights and fuller darks
   To ship a still picture, run it once and save canvas.toDataURL('image/webp').            */
async function ink(canvas, source, o = {}) {
  const { style = 'engrave', ink: color = '#111', paper = null, gap = 6, fit = 'contain', angle = style === 'halftone' ? 22 : 12, contrast = 1.15, cross = true, bend = 1, invert = false, ...odd } = o;
  const bad = !source ? 'the source is empty. solid() and scene() give null without WebGL2' : Object.keys(odd)[0] ? 'there is no option called ' + Object.keys(odd).join(', ') : /^(engrave|halftone|dither)$/.test(style) ? '' : 'there is no style called ' + style;
  if (bad) console.error('ink: ' + bad); if (!source) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), W = canvas.width = Math.round((canvas.clientWidth || 600) * dpr), H = canvas.height = Math.round((canvas.clientHeight || 600) * dpr);

  // Read the source as tone: 0 is bare paper, 1 is full ink.
  const off = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = off.getContext('2d', { willReadFrequently: true });
  let img = source;
  if (source instanceof SVGElement) {
    const copy = source.cloneNode(true), box = source.viewBox.baseVal, big = Math.max(W, H) / Math.max(box.width, box.height); copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', box.width * big); copy.setAttribute('height', box.height * big); ['style', 'hidden', 'class'].forEach(a => copy.removeAttribute(a));
    img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy)); await img.decode();
  } else if (source.decode) await source.decode();
  const iw = img.naturalWidth || img.width || W, ih = img.naturalHeight || img.height || H, s = Math[fit === 'cover' ? 'max' : 'min'](W / iw, H / ih);
  c.imageSmoothingQuality = 'high'; c.drawImage(img, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
  const data = c.getImageData(0, 0, W, H), px = data.data, ink = new Float32Array(W * H);
  for (let i = 0, k = 0; i < px.length; i += 4, k++) {
    const light = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
    ink[k] = Math.min(1, Math.max(0, ((invert ? light : 1 - light) - 0.5) * contrast + 0.5)) * px[i + 3] / 255;
    px[i + 3] = Math.min(255, px[i + 3] * 4); // kept as a mask, so lines and dots end at the outline
  }
  c.putImageData(data, 0, 0);
  const tone = (x, y) => (x |= 0, y |= 0, x < 0 || y < 0 || x >= W || y >= H ? 0 : ink[y * W + x]);

  const g = canvas.getContext('2d'), step = gap * dpr, reach = Math.hypot(W, H) / 2; g.fillStyle = color;
  if (style === 'dither') {
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], p = Math.max(1, Math.round(step));
    for (let y = 0, j = 0; y < H; y += p, j++) for (let x = 0, i = 0; x < W; x += p, i++)
      if (tone(x + p / 2, y + p / 2) > (B[(j % 4) * 4 + (i % 4)] + 0.5) / 16) g.fillRect(x, y, p, p);
  } else if (style === 'halftone') {
    const a = angle * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
    for (let u = -reach; u < reach; u += step) for (let v = -reach; v < reach; v += step) {
      const x = W / 2 + ux * u - uy * v, y = H / 2 + uy * u + ux * v, d = tone(x, y); if (d < 0.04) continue;
      g.beginPath(); g.arc(x, y, step * 0.72 * Math.sqrt(d), 0, 7); g.fill();
    }
  } else {
    const lines = (deg, from) => {
      const a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), at = (t, n) => [W / 2 + ux * t - uy * n, H / 2 + uy * t + ux * n];
      for (let n = -reach; n < reach; n += step) {
        let top = [], bottom = []; const flush = () => { if (top.length > 2) { g.beginPath(); top.concat(bottom.reverse()).forEach(q => g.lineTo(...q)); g.fill(); } top = []; bottom = []; };
        for (let t = -reach; t < reach; t += 1.5 * dpr) {
          const d = tone(...at(t, n)), k = from ? (d - from) / (1 - from) : d; if (k < 0.05) { flush(); continue; }
          const shift = bend * step * 0.9 * (d - 0.5), half = Math.max(0.35 * dpr, step * 0.47 * Math.pow(k, 0.85));
          top.push(at(t, n + shift - half)); bottom.push(at(t, n + shift + half));
        }
        flush();
      }
    };
    lines(angle, 0); if (cross) lines(angle + 62, 0.62);
  }
  if (style !== 'dither') { g.globalCompositeOperation = 'destination-in'; g.drawImage(off, 0, 0); }
  if (paper) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = paper; g.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = 'source-over'; return canvas;
}
