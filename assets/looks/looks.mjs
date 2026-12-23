// The looks that "design-craft styles" offers. One entry is one look with its own colors,
// type, composition and rules. The picture is drawn with --p1 (main shape), --p2 (second
// shape), --p3 (light parts) and --p4 (dark lines); every look sets them for its own ground.
// ground = the areas below the first screen: surface (panels), stage (behind a picture or a 3D thing), band (one strong
// strip), rs (their corners), edge (their outline), h (how large this face may be set against the others).
// d = display face, t = text face, ar = the Arabic partners. w = weight, s = size against Latin.
export const looks = [
{
  id: 'quiet', name: 'Quiet', ar: 'هادئ',
  line: 'White, a lot of room, one small precise picture, one color for the action.',
  arLine: 'أبيض ومساحة واسعة وصورة واحدة دقيقة ولون واحد للزر.',
  fits: ['site', 'shop', 'place', 'work', 'software', 'tool'],
  v: { paper: '#ffffff', ink: '#15181b', accent: '#1746d1', on: '#ffffff', second: '#dfe6ee', muted: '#5a626b', line: '#dde1e5' },
  p: ['var(--ink)', 'var(--accent)', '#ffffff', 'var(--ink)'], lift: '#7ea6f5',
  d: { font: 'Instrument Sans', w: 500, track: '-.025em' }, t: { font: 'Instrument Sans' },
  arabic: { d: 'IBM Plex Sans Arabic', w: 500, s: .92, lh: 1.34, t: 'IBM Plex Sans Arabic' }, r: '10px',
  css: `
.page .hero{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:end;padding:0 72px 64px}
.page .pic{order:2;align-self:center;justify-self:center;width:min(78%,420px);aspect-ratio:1}
.page h1{--max:72;--lines:3;max-width:10.5em}
.page .text{font-size:19px;max-width:24em}
.page .items li{border-top:1px solid var(--line);padding-top:14px}
@media(max-width:700px){.page .items li{padding-top:6px}.page .hero{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:20px;padding:0 24px 24px}.page .pic{order:0;height:100%;width:70%;aspect-ratio:auto}.page h1{--max:42}}`,
  ground: { surface: '#f3f6f8', stage: '#e6ecf2', band: '#15181b', rs: '14px' },
  rules: ['One size jump: large headline, then 17 px text. Nothing in between.', 'Space separates; lines only in lists.', 'The accent belongs to the action and the current choice, nowhere else.', 'Pictures small, exact, on the bare ground, no frames.', 'Movement: none, or 150 ms where something answers a touch.'],
},
{
  id: 'poster', name: 'Poster', ar: 'ملصق',
  line: 'One loud color from edge to edge and a headline as tall as the screen allows.',
  arLine: 'لون قوي من الحافة إلى الحافة وعنوان بأكبر حجم تسمح به الشاشة.',
  fits: ['site', 'event', 'shop', 'place'],
  v: { paper: '#ffd21f', ink: '#14110a', accent: '#14110a', on: '#ffd21f', second: '#ffffff', muted: '#4a4110', line: '#14110a' },
  p: ['#e2331f', 'var(--ink)', '#ffffff', 'var(--ink)'],
  d: { font: 'Anton', w: 400, caps: 1, lh: .96, track: '-.005em' }, t: { font: 'Public Sans', w: 500 },
  arabic: { d: 'Lalezar', w: 400, s: 1.05, lh: 1.26, t: 'Alexandria' }, r: '0px',
  css: `
.page .hero{position:relative;padding:0 48px 28px;display:grid;grid-template-columns:1fr 300px;align-items:end}
.page .words{display:contents}
.page h1{--max:260;--lines:2;--over:.2;grid-column:1/-1;align-self:start;position:relative;z-index:0}
.page .pic{position:absolute;inset-inline-end:300px;bottom:0;width:min(36%,64vw - 348px);height:52%;z-index:1}
.page .text{grid-column:1;margin:0;max-width:min(23em,34vw);font-size:20px;font-weight:600;z-index:2}
.page .act{grid-column:2;justify-self:end;z-index:2}
.page .btn{min-height:68px;padding:8px 32px;margin:0;font-size:22px}
.page .items{background:var(--ink);color:var(--paper);padding-block:18px}
@media(max-width:1000px) and (min-height:600px){.page .hero{grid-template-rows:auto minmax(0,1fr) auto}.page .pic{position:static;grid-area:2/1/3/3;width:100%;height:100%;padding:16px 0}}
@media(max-width:700px){.page .hero{padding:0 20px 20px;grid-template-columns:1fr;gap:14px;grid-template-rows:auto minmax(0,1fr) auto}.page h1{--max:124;--lines:3}.page .pic{position:static;width:100%;height:100%;padding:0;grid-area:2/1}.page .text{grid-row:3;font-size:17px;max-width:none}.page .act{grid-column:1;justify-self:stretch}.page .btn{width:100%;justify-content:center}}`,
  ground: { surface: '#ffffff', stage: '#ffe27a', band: '#14110a', rs: '0px', h: 1.62 },
  rules: ['The ground is the brand color on the first screen; below it, black or white bands.', 'The headline fills the width. Cut words until it does.', 'The picture overlaps the letters once, on purpose.', 'No rounded corners, no shadows, no grays.', 'Movement: one hard cut or slide, under 250 ms.'],
},
{
  id: 'grid', name: 'Grid', ar: 'شبكة',
  line: 'Strict columns, heavy plain letters, a single signal color. Everything lines up.',
  arLine: 'أعمدة منضبطة وحروف ثقيلة ولون إشارة واحد. كل شيء على خط واحد.',
  fits: ['site', 'work', 'software', 'event', 'tool'],
  v: { paper: '#f4f5f4', ink: '#0d0d0d', accent: '#e4002b', on: '#ffffff', second: '#d6d9d8', muted: '#555a59', line: '#0d0d0d' },
  p: ['#ffffff', '#0d0d0d', '#e4002b', '#0d0d0d'],
  d: { font: 'Public Sans', w: 800, track: '-.045em', lh: .94 }, t: { font: 'Public Sans', w: 500 },
  arabic: { d: 'Noto Kufi Arabic', w: 800, s: .82, lh: 1.45, t: 'Noto Sans Arabic' }, r: '0px',
  css: `
.sheet.page header{display:grid;grid-template-columns:repeat(12,1fr);gap:16px;padding:24px 40px;align-items:start}
.page .brand{grid-column:span 6}.sheet.page nav{grid-column:span 6;gap:0 20px}.sheet.page nav a{flex:1}
.page .hero{display:grid;grid-template-columns:repeat(12,1fr);gap:16px;padding:0 40px 32px}
.page .words{grid-column:1/7;display:flex;flex-direction:column;justify-content:space-between;gap:12px;grid-row:1}
.page h1{--max:112;--lines:4;margin-inline-start:-.05em}
.page .pic{grid-column:7/13;grid-row:1;background:var(--accent);margin-inline-end:-40px;padding:48px}
.page .text{max-width:19em}.page .act{margin-top:20px}
.page .low{display:grid;grid-template-columns:1fr;gap:0}
.page .items{border-top:3px solid var(--line)}
@media(max-width:700px){.sheet.page header{padding:18px 20px;display:flex;justify-content:space-between}.sheet.page nav{display:none}.page .hero{padding:0 20px 20px;grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.page .words,.page .pic{grid-column:1;grid-row:auto}.page .pic{margin-inline:-20px;padding:24px;order:2}.page h1{--max:64}.page .words{gap:16px;justify-content:start}}`,
  ground: { surface: '#ffffff', stage: '#d6d9d8', band: '#c80026', rs: '0px', h: 1.1 },
  rules: ['Twelve columns; every edge sits on one. Let two or three sizes do all the work.', 'Heavy and tight for headlines, medium for text. No italics.', 'The signal color fills one whole area, never bits.', 'Pictures cut out or in plain rectangles that touch the edge.', 'Movement: things slide along the grid, never fade upward.'],
},
{
  id: 'magazine', name: 'Magazine', ar: 'مجلة',
  line: 'A large name at the top, a lead picture and a story told in a real reading face.',
  arLine: 'اسم كبير في الأعلى وصورة رئيسية وحكاية بخط مريح للقراءة.',
  fits: ['site', 'work', 'place', 'shop'],
  v: { paper: '#ffffff', ink: '#1a1718', accent: '#8c1230', on: '#ffffff', second: '#e9e4e6', muted: '#625a5d', line: '#1a1718' },
  p: ['var(--accent)', '#d99aa8', '#ffffff', 'var(--ink)'],
  d: { font: 'Newsreader', w: 400, track: '-.02em', lh: 1.0 }, t: { font: 'Newsreader', w: 400, size: 20 },
  arabic: { d: 'Amiri', w: 700, s: .95, lh: 1.5, t: 'Amiri' }, r: '0px',
  css: `
.page header{align-items:baseline;padding:18px 56px 12px;border-bottom:1px solid var(--line)}.sheet.page header{flex-wrap:nowrap}
.page .brand{font-size:clamp(36px,3.8vw,52px);line-height:1.1;letter-spacing:-.03em}.sheet.page .brand{text-align:center}.sheet.page nav{flex:1 0 0;min-width:max-content;justify-content:end}
.sheet.page header::before{content:"";flex:1 0 0}
.page .hero{display:grid;grid-template-columns:7fr 5fr;gap:48px;padding:28px 56px}
.page .pic{background:var(--second);padding:36px}
.page .words{align-self:center}
.page h1{--max:78;--lines:4}
.page .text{font-size:22px;line-height:1.45;margin-top:20px}
.page .btn{background:none;color:var(--accent);padding:0;min-height:44px;font-size:21px;text-decoration:underline;text-underline-offset:.22em;text-decoration-thickness:2px;font-weight:500}
.page .items{border-top:1px solid var(--line);margin-inline:56px;padding-inline:0}
@media(max-width:900px){.sheet.page header{flex-direction:column;align-items:center}.sheet.page header::before{display:none}.sheet.page nav{flex:none;min-width:0;justify-content:center}}
@media(max-width:700px){.page header{padding:14px 20px 10px}.sheet.page nav{display:none}.page .hero{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;padding:16px 20px;gap:18px}.page .pic{padding:20px}.page h1{--max:46}.page .text{font-size:19px;margin-top:10px}.page .items{margin-inline:20px}}
@media(min-width:701px) and (max-height:480px){.page .hero{grid-template-columns:2fr 3fr;padding-block:12px}.page .pic{padding:16px}.page .text{font-size:18px;margin-top:10px}.page .btn{margin-top:8px}}`,
  ground: { surface: '#f6f3f4', stage: '#e9e4e6', band: '#1a1718', rs: '0px', h: 1.08, edge: '1px solid var(--line)' },
  rules: ['The name is a masthead: large, centered, on every page.', 'Text in the reading face at 20 px, 60 to 70 characters a line.', 'One lead picture, then smaller ones with a caption that adds a fact.', 'Links are underlined words; at most one filled button per page.', 'Movement: none while reading.'],
},
{
  id: 'workshop', name: 'Workshop', ar: 'ورشة',
  line: 'Thick lines, plain boxes fitted together like a shipping label. Honest and direct.',
  arLine: 'خطوط سميكة وصناديق متلاصقة مثل ملصق الشحن. صريح ومباشر.',
  fits: ['site', 'shop', 'event', 'work', 'tool'],
  v: { paper: '#dbe4e6', ink: '#0a0a0a', accent: '#ffe333', on: '#0a0a0a', second: '#ffffff', muted: '#3c4648', line: '#0a0a0a' },
  p: ['#0a0a0a', '#f26b1d', '#ffffff', '#0a0a0a'],
  d: { font: 'Familjen Grotesk', w: 700, track: '-.04em', lh: .95 }, t: { font: 'Familjen Grotesk', w: 500 },
  arabic: { d: 'Kufam', w: 800, s: .86, lh: 1.34, t: 'IBM Plex Sans Arabic' }, r: '0px',
  css: `
.page{padding:20px}
.page header{border:3px solid var(--line);padding:14px 22px;background:var(--second)}
.page nav a{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.2em}
.page .hero{display:grid;grid-template-columns:7fr 5fr;grid-template-rows:minmax(0,1fr) auto}
.page .words{display:contents}
.page h1{--max:124;--lines:4;border:3px solid var(--line);border-top:0;padding:22px 24px;height:100%;background:var(--paper)}
.page .pic{border:3px solid var(--line);border-top:0;border-inline-start:0;background:var(--second);padding:30px;grid-column:2;grid-row:1}
.page .low{grid-column:1/-1;display:grid;grid-template-columns:7fr 5fr}
.page .text{border:3px solid var(--line);border-top:0;padding:18px 24px;margin:0;font-size:20px;background:var(--second)}
.page .act{display:grid;border:3px solid var(--line);border-top:0;border-inline-start:0}
.page .btn{font-size:26px;font-weight:700;margin:0;justify-content:space-between;min-height:84px;height:100%}
.page .items{border:3px solid var(--line);border-top:0;background:var(--line);padding:0;gap:3px}
.page .items li{padding:14px 24px;background:var(--second)}
@media(max-width:700px){.page{padding:10px}.page nav{display:none}.page .hero{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto}.page .pic{grid-column:1;grid-row:2;border-inline-start:3px solid var(--line);padding:16px}.page h1{--max:62;height:auto;padding:14px 16px}.page .low{grid-template-columns:1fr}.page .act{border-inline-start:3px solid var(--line)}.page .text{padding:14px 16px;font-size:18px}.page .btn{min-height:64px;font-size:22px}.page .items li{padding:10px 12px}}`,
  ground: { surface: '#ffffff', stage: '#ffffff', band: '#ffe333', rs: '0px', edge: '3px solid var(--line)',
    desk: '.desk header{border:0;background:none;padding-bottom:36px}.desk header::after{content:"";position:absolute;inset:0 0 14px;border:3px solid var(--line);background:var(--second);z-index:-1}@media(max-width:700px){.desk header{padding-bottom:28px}}' },
  rules: ['Boxes share their 3 px lines; no gaps, no shadows, no rounding.', 'Links look like links: underlined, always.', 'The action is a whole yellow box, not a small button.', 'Say it plainly: prices, sizes, days, in the open.', 'Movement: a box inverts its colors at once.'],
},
{
  id: 'toybox', name: 'Toy box', ar: 'صندوق ألعاب',
  line: 'Flat bright shapes, round letters, a picture that seems about to roll away.',
  arLine: 'أشكال زاهية وحروف مستديرة وصورة كأنها على وشك أن تتدحرج.',
  fits: ['site', 'shop', 'event', 'place'],
  v: { paper: '#a9dcf5', ink: '#1b1a4a', accent: '#ff4f79', on: '#1b1a4a', second: '#ffc72e', muted: '#33447a', line: '#1b1a4a' },
  p: ['#ff4f79', '#ffffff', '#ffffff', 'var(--ink)'],
  d: { font: 'Bricolage Grotesque', w: 800, track: '-.045em', lh: .92 }, t: { font: 'Figtree', w: 600 },
  arabic: { d: 'Baloo Bhaijaan 2', w: 800, s: 1, lh: 1.42, t: 'Baloo Bhaijaan 2' }, r: '999px',
  css: `
.page::before{content:"";position:absolute;inset-inline-end:-60px;bottom:-110px;width:760px;height:760px;border-radius:50%;background:var(--second)}
.page::after{content:"";position:absolute;inset-inline-start:44%;top:64px;width:120px;height:120px;background:#3ec28f;border-radius:30px;rotate:18deg}
.page .hero,.page .items{position:relative;z-index:1}
.page .hero{display:grid;grid-template-columns:6fr 6fr;padding:0 56px 20px;align-items:center}
.page h1{--max:128;--lines:4}
.page .pic{order:2;height:88%;rotate:6deg;padding-inline-start:40px}
.page .text{font-size:21px;max-width:20em;margin-top:20px}
.page .btn{min-height:66px;padding:8px 34px;font-size:21px;font-weight:800;margin-top:26px}
.page .items{gap:14px;padding-block:6px 26px}.page .items li{background:#fff;border-radius:24px;padding:12px 22px}
@media(max-width:700px){.page::before{width:480px;height:480px;bottom:60px;inset-inline-end:-120px}.page::after{width:64px;height:64px;top:300px;inset-inline-start:-14px}.page .hero{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);padding:0 22px 14px}.page .pic{height:100%;padding:0}.page h1{--max:68;--lines:4}.page .text{font-size:18px;margin-top:12px}.page .btn{margin-top:16px;min-height:58px}.page .items li{border-radius:18px;padding:8px 16px}}`,
  ground: { surface: '#ffffff', stage: '#ffd964', band: '#1b1a4a', rs: '28px', h: 1.05 },
  rules: ['Three flat shapes per screen, cut by the edges. No gradients, no shadows.', 'Big round controls that a thumb cannot miss.', 'The picture tilts a little; text never does.', 'Four colors, one of them always the ink.', 'Movement: a small squash when pressed, a bounce once, then still.'],
},
{
  id: 'boutique', name: 'Boutique', ar: 'بوتيك',
  line: 'Deep color, fine letters and one object with the room of a shop window to itself.',
  arLine: 'لون عميق وحروف رفيعة وقطعة واحدة لها واجهة العرض كاملة.',
  fits: ['shop', 'place', 'site'],
  v: { paper: '#12342c', ink: '#f2ede0', accent: '#e0b96a', on: '#12342c', second: '#1c4a3f', muted: '#b9c6bb', line: '#4d6f63' },
  p: ['var(--accent)', '#8fb3a3', '#f2ede0', '#0a211b'],
  d: { font: 'Tenor Sans', w: 400, track: '-.015em', lh: 1.08 }, t: { font: 'Figtree', w: 400 },
  arabic: { d: 'El Messiri', w: 500, s: .95, lh: 1.29, t: 'Almarai' }, r: '0px',
  css: `
.page header{padding:28px 56px}
.page .brand{font-size:27px}
.page .hero{display:grid;grid-template-columns:1fr 380px 1fr;gap:48px;padding:0 56px 32px}
.page .words{display:contents}
.page h1{--max:66;--lines:5;grid-column:1;grid-row:1;align-self:end}
.page .pic{grid-column:2;grid-row:1;background:var(--second);padding:44px 30px;display:grid;align-items:center}
.page .low{grid-column:3;grid-row:1;align-self:end;max-width:17em}
.page .text{color:var(--ink);line-height:1.6}
.page .btn{margin-top:24px;min-height:54px}
.page .items{border-top:1px solid var(--line);margin-inline:56px;padding-inline:0}.page .items b{font-weight:400;color:var(--accent)}
@media(max-width:1100px){.page .hero{grid-template:minmax(0,1fr) auto/3fr 2fr;gap:18px 40px}.page .pic{grid-area:1/2/3}.page .low{grid-area:2/1;max-width:none}}
@media(max-width:700px){.page header{padding:20px 24px}.page nav{display:none}.page .hero{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto;gap:18px;padding:0 24px 20px}.page h1,.page .pic,.page .low{grid-column:1;grid-row:auto;max-width:none}.page .pic{order:-1;padding:26px}.page h1{--max:44}.page .btn{width:100%;justify-content:center;margin-top:16px}.page .items{margin-inline:24px}}`,
  ground: { surface: '#1c4a3f', stage: '#1c4a3f', band: '#f2ede0', rs: '0px', h: .94 },
  rules: ['One object per view, generous empty ground, no grids of offers on the first screen.', 'The fine face only from 28 px up; text in the plain one.', 'Metal color for the action and prices only.', 'Never more than two weights. No capitals with wide spacing.', 'Movement: slow, 500 ms, opacity and a few pixels.'],
},
{
  id: 'night', name: 'Night', ar: 'ليلي',
  line: 'Near black with one warm lamp. What matters is lit, the rest waits in the dark.',
  arLine: 'شبه أسود مع مصباح دافئ واحد. المهم مضاء والباقي ينتظر.',
  fits: ['place', 'event', 'software', 'tool', 'site'],
  v: { paper: '#0d1015', ink: '#f1f3f5', accent: '#ffb545', on: '#0d1015', second: '#1a1f28', muted: '#a3abb8', line: '#2c3440' },
  p: ['var(--accent)', '#d9772b', '#fff2d8', '#4d3f2c'],
  d: { font: 'Anybody', w: 560, wdth: 116, track: '-.03em', lh: 1.02 }, t: { font: 'Instrument Sans', w: 400 },
  arabic: { d: 'Alexandria', w: 500, s: .82, lh: 1.5, t: 'IBM Plex Sans Arabic' }, r: '6px',
  css: `
.page .hero{display:grid;grid-template-columns:1fr 1fr;padding:0 56px 40px;align-items:end}
.page .pic{position:absolute;inset-inline-end:0;top:0;width:58%;height:calc(100% - 92px);padding-block:80px 40px;padding-inline:calc(8% + 20px) 44px;background:radial-gradient(circle at 50% 56%,color-mix(in srgb,var(--accent) 18%,var(--paper)) 0,color-mix(in srgb,var(--accent) 5%,var(--paper)) 38%,transparent 68%)}
.page .words{position:relative;z-index:1}
.page h1{--max:84;--lines:4}
.page .text{color:var(--muted);font-size:19px;max-width:21em;margin-top:20px}
.page .btn{margin-top:26px}
.page .items{background:var(--second);position:relative;z-index:1}
@media(max-width:700px){.page .hero{grid-template:minmax(0,1fr) auto/minmax(0,1fr);padding:0 22px 22px}.page .pic{position:static;width:auto;height:100%;padding:0 18px 14px}.page h1{--max:46}.page .text{margin-top:12px;font-size:17px}.page .btn{margin-top:18px;width:100%;justify-content:center}}`,
  ground: { surface: '#1a1f28', stage: '#191713', band: '#ffb545', rs: '10px', h: .84 },
  rules: ['One light source per screen; the picture is lit by it, text is not glowing.', 'Three depths of dark, no lines around cards.', 'The lamp color marks the action and what is live. Nothing else is colored.', 'Text at least 15 px; thin weights disappear on black.', 'Movement: things light up, 200 ms.'],
},
{
  id: 'field', name: 'Field', ar: 'حقل',
  line: 'Leaf, soil and sky in flat layers. Soft edges without looking sweet.',
  arLine: 'أوراق وتراب وسماء في طبقات مسطحة. ناعم من غير مبالغة.',
  fits: ['place', 'site', 'shop', 'tool'],
  v: { paper: '#e4eeda', ink: '#1d2b17', accent: '#2c6a35', on: '#ffffff', second: '#f0b429', muted: '#4a5c40', line: '#b9ccaa' },
  p: ['var(--ink)', '#f0b429', '#ffffff', '#1d2b17'], lift: '#b8d070',
  d: { font: 'Figtree', w: 800, track: '-.04em', lh: .98 }, t: { font: 'Figtree', w: 500 },
  arabic: { d: 'Fustat', w: 800, s: .95, lh: 1.36, t: 'Almarai' }, r: '16px',
  css: `
.page::before,.page .hero::after{content:"";position:absolute;inset-inline:-10%;border-radius:50% 50% 0 0/100% 100% 0 0}
.page::before{height:min(380px,58vh);bottom:40px;background:#a9c98a;inset-inline-start:25%}
/* the dark hill rises from the row of prices: with little room no higher than the button, so that the text above it stays on light ground */
.page .hero::after{height:clamp(64px,100vh - 39rem,160px);bottom:-1px;background:var(--accent);z-index:-1}
.page .hero,.page .items{position:relative;z-index:1}
.page .hero{display:grid;grid-template-columns:7fr 5fr;padding:8px 56px 0}
.page h1{--max:92;--lines:3}
.page .text{font-size:20px;max-width:22em;margin-top:18px}
.page .btn{margin-top:24px;background:var(--ink)}
.page .pic{align-self:end;height:92%;order:2}
.page .items{color:#fff;background:var(--accent);padding-block:22px 26px}.page .items b{color:#ffdc85}
@media(max-width:700px){.page::before{height:330px;bottom:70px}.page .hero{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);padding:0 22px}.page .pic{height:100%}.page h1{--max:52}.page .text{font-size:18px;margin-top:12px}.page .btn{margin-top:16px}}`,
  ground: { surface: '#ffffff', stage: '#c6dcae', band: '#2c6a35', rs: '22px' },
  rules: ['Flat layers of land behind everything; content stands on them.', 'Colors from outdoors at the client\'s place, in their season.', 'Corners at 16 px, larger only for pictures.', 'No leaf icons and no brown paper.', 'Movement: layers drift a few pixels apart while scrolling, off when motion is reduced.'],
},
{
  id: 'print', name: 'Two inks', ar: 'حبران',
  line: 'Printed in two colors that overlap, with the small shifts of a real press.',
  arLine: 'طباعة بلونين يتداخلان مع انزياح بسيط كما في المطابع.',
  fits: ['event', 'site', 'shop', 'work'],
  v: { paper: '#f3f4f1', ink: '#0a3fae', accent: '#ff5db1', on: '#0b1f55', second: '#ff5db1', muted: '#2c55b0', line: '#0a3fae' },
  p: ['var(--ink)', 'var(--accent)', '#f3f4f1', 'var(--ink)'],
  d: { font: 'Bricolage Grotesque', w: 800, wdth: 75, track: '-.05em', lh: .9 }, t: { font: 'Familjen Grotesk', w: 600 },
  arabic: { d: 'Changa', w: 800, s: .98, lh: 1.42, t: 'Changa' }, r: '0px',
  css: `
.page .hero{display:grid;grid-template-columns:1fr 1fr;padding:0 48px 24px;align-items:end}
.page .pic{position:absolute;inset-inline-end:28px;top:66px;width:45%;height:calc(100% - 180px);isolation:isolate}
.page .pic::before{content:"";position:absolute;inset:4% 6% 2% 10%;border-radius:50%;background:radial-gradient(circle,var(--accent) 42%,transparent 44%) 0 0/11px 11px;opacity:.9;z-index:-1}
.page .pic>*{mix-blend-mode:multiply}
.page .pic>.again{position:absolute;inset:0;translate:10px 7px;opacity:.55}
@media print{.page .pic::before,.page .pic>.again{display:none}}
.page .words{position:relative;z-index:1;mix-blend-mode:multiply;grid-column:1/-1;max-width:53%}
.page h1{--max:172;--lines:4}
.page .text{font-size:20px;max-width:20em;margin-top:18px}
.page .btn{margin-top:20px;min-height:60px;font-weight:700;font-size:20px}
.page .items{border-top:4px solid var(--line)}
@media(max-width:700px){.page .hero{grid-template:minmax(0,1fr) auto/minmax(0,1fr);padding:0 20px 18px}.page .pic{position:relative;inset:auto;width:80%;height:calc(100% + 18px);justify-self:end;margin-inline-end:-30px}.page .words{max-width:none}.page h1{--max:84;--lines:3}.page .text{margin-top:10px;font-size:18px}.page .btn{margin-top:14px}}`,
  ground: { surface: '#ffffff', stage: '#ffd3ea', band: '#0a3fae', rs: '0px', h: 1.06, edge: '3px solid var(--line)' },
  rules: ['Two inks and the paper. A third color appears only where they overlap.', 'Pictures as flat shapes or coarse dots, one ink shifted by a few pixels.', 'Letters large enough to lose detail. Small text in the dark ink only.', 'No gradients, no gray.', 'Movement: one ink slides into place, once.'],
},
{
  id: 'instrument', name: 'Instrument', ar: 'أداة قياس',
  line: 'The face of a good measuring device: light gray, exact marks, one orange key.',
  arLine: 'وجه جهاز قياس جيد: رمادي فاتح وعلامات دقيقة ومفتاح برتقالي واحد.',
  fits: ['software', 'shop', 'tool', 'site'],
  v: { paper: '#d8dcda', ink: '#191d1e', accent: '#ff6a13', on: '#191d1e', second: '#eef0ef', muted: '#4a5254', line: '#a3aaa8' },
  p: ['var(--ink)', 'var(--accent)', '#ffffff', '#191d1e'], lift: '#9fc3cc',
  d: { font: 'Familjen Grotesk', w: 500, track: '-.035em', lh: 1 }, t: { font: 'Familjen Grotesk', w: 500 },
  arabic: { d: 'IBM Plex Sans Arabic', w: 600, s: .92, lh: 1.36, t: 'IBM Plex Sans Arabic' }, r: '8px',
  css: `
.page .hero{display:grid;grid-template-columns:5fr 7fr;gap:32px;padding:0 40px 24px}
.page .words{display:flex;flex-direction:column;justify-content:space-between}
.page h1{--max:84;--lines:4}
.page .pic{order:2;background:var(--second);border-radius:14px;padding:44px 48px;position:relative}
.page .pic::before,.page .pic::after{content:"";position:absolute;background:repeating-linear-gradient(90deg,var(--ink) 0 2px,transparent 2px 16px)}
.page .pic::before{inset-inline:24px;bottom:0;height:12px}
.page .pic::after{inset-block:24px;inset-inline-start:0;width:12px;background:repeating-linear-gradient(0deg,var(--ink) 0 2px,transparent 2px 16px)}
.page .text{max-width:20em}
.page .btn{margin-top:18px;min-height:60px;box-shadow:inset 0 -4px 0 #0003,0 2px 3px #0003}
.page .items{margin:0 40px 32px;padding:0;gap:1px;background:var(--line);border-radius:14px}
.page .items li{padding:14px 24px;background:var(--second)}
@media(max-width:700px){.page .hero{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);padding:0 18px 16px;gap:16px}.page .words{gap:12px}.page h1{--max:44}.page .btn{margin-top:14px}.page .pic{padding:26px 30px}.page .items{margin:0 18px 18px}.page .items li{padding:8px 14px}}`,
  ground: { surface: '#eef0ef', stage: '#eef0ef', band: '#191d1e', rs: '14px' },
  rules: ['Marks and scales only where something is measured, with its real unit.', 'Controls look like keys: they sit, and go down 1 px when pressed.', 'Orange for the one key to press.', 'Figures large and aligned; words plain and short.', 'Movement: needles and sliders answer at once and stop exactly.'],
},
{
  id: 'travel', name: 'Travel poster', ar: 'ملصق سياحي',
  line: 'Bands of flat color, a sun, round capital letters. The 1960s without the dust.',
  arLine: 'شرائط من الألوان وشمس وحروف واثقة، بروح ملصقات السفر القديمة.',
  fits: ['place', 'event', 'site', 'shop'],
  v: { paper: '#fbe7c2', ink: '#173b45', accent: '#c93a22', on: '#ffffff', second: '#f2a03d', muted: '#3c5a60', line: '#173b45' },
  p: ['#173b45', '#ffffff', '#fbe7c2', '#173b45'], lift: '#5fd0e6',
  d: { font: 'Jost', w: 700, caps: 1, track: '-.015em', lh: .95 }, t: { font: 'Jost', w: 500 },
  arabic: { d: 'El Messiri', w: 700, s: 1, lh: 1.3, t: 'Mada' }, r: '999px',
  css: `
.page{background:var(--second)}
.page::before{content:"";position:absolute;inset-inline-start:50%;top:44px;translate:-50% 0;width:620px;height:620px;border-radius:50%;background:radial-gradient(circle,var(--paper) 0 38%,#f7c878 38.4% 50%,#f4b257 50.4% 61%,transparent 61.4%)}
[dir=rtl].page::before,[dir=rtl] .page::before{translate:50% 0}
.page .hero{position:relative;z-index:1;display:grid;grid-template-rows:minmax(0,1fr) auto}
.page .pic{--in:min(34px,3vh);height:calc(100% + var(--in));width:46%;justify-self:center;margin-bottom:calc(-1*var(--in));padding-top:6px;z-index:2}
.page .words{background:var(--ink);color:var(--paper);display:grid;grid-template-columns:7fr 5fr;gap:40px;padding:44px 56px 28px;align-items:end}
.page h1{--max:92;--lines:2}
.page .text{font-size:19px}.page .btn{margin-top:16px}
.page .items{background:var(--ink);color:var(--paper);position:relative;z-index:1;padding-top:0}
@media(max-width:700px){.page::before{width:380px;height:380px;top:70px}.page .words{grid-template-columns:minmax(0,1fr);gap:12px;padding:36px 22px 18px}.page .pic{width:78%}.page h1{--max:52;--lines:3}.page .text{font-size:17px}.page .btn{margin-top:14px}}
/* a phone held sideways: the picture beside the words, so that both and the button are on the screen */
@media(min-width:560px) and (max-height:480px){.page::before{inset-inline-start:79%;top:0;width:420px;height:420px}.page .hero{grid-template:auto/7fr 5fr}.page .pic{order:2;width:84%;height:auto;margin:0;padding:0 0 12px}.page header,.page .items{padding-inline:32px}.page .words{grid-template-columns:minmax(0,1fr);gap:12px;padding:14px 32px;align-content:center}.page h1{--lines:3}.page .items{padding-top:14px}}`,
  ground: { surface: '#fff6e2', stage: '#f7c878', band: '#173b45', rs: '22px' },
  rules: ['Three to five bands of flat color with the subject in front of a plain disc.', 'Round capitals for names and headlines, sentence case for everything else.', 'Shadows are a second flat color, never blurred.', 'One picture like this per page; below it the bands carry on without it.', 'Movement: the disc rises once.'],
},
{
  id: 'letters', name: 'Letters', ar: 'حروف',
  line: 'The words are the picture. A small image sits between them like another letter.',
  arLine: 'الكلمات هي الصورة، وبينها صورة صغيرة كأنها حرف.',
  fits: ['work', 'site', 'event', 'software'],
  v: { paper: '#ffffff', ink: '#101010', accent: '#0057ff', on: '#ffffff', second: '#c9f24b', muted: '#565656', line: '#101010' },
  p: ['var(--accent)', '#ffffff', '#ffffff', 'var(--ink)'],
  d: { font: 'Anybody', w: 850, wdth: 125, track: '-.055em', lh: .92 }, t: { font: 'Instrument Sans', w: 500 },
  arabic: { d: 'Alexandria', w: 900, s: .84, lh: 1.64, t: 'IBM Plex Sans Arabic' }, r: '999px',
  css: `
.page .hero{display:grid;padding:0 40px 28px;align-content:space-between;grid-template-rows:minmax(0,1fr) auto}
.page .words{display:contents}
.page h1{--max:190;--lines:3;align-self:center;text-wrap:wrap}
.page .pic{display:none}
.page h1 .chip{display:inline-block;height:.8em;width:1.5em;border-radius:.4em;background:var(--second);vertical-align:-.07em;padding:.07em .1em;margin-inline:.06em;overflow:hidden;print-color-adjust:exact}
.page .low{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:16px 40px}.page .text{font-size:20px;max-width:26em;flex:1 1 16em}
.page .items{border-top:2px solid var(--line)}
@media(max-width:700px){.page .hero{padding:0 20px 20px}.page h1{--max:88;--lines:6}.page .text{font-size:18px}.brand{font-size:min(21px,5.6vw)}}`,
  ground: { surface: '#ffffff', stage: '#dcf78d', band: '#101010', rs: '22px', h: .78, edge: '2px solid var(--line)' },
  rules: ['The headline is the largest thing in every section; pictures live inside or below lines of text.', 'One very wide, heavy face; everything else 17 to 20 px.', 'Color only in the inline pictures and the action.', 'Cut every sentence that does not need the size.', 'Movement: words exchange places or widths, one at a time.'],
},
{
  id: 'cinema', name: 'Cinema', ar: 'سينما',
  line: 'One full picture, words at the lower edge, almost no interface.',
  arLine: 'صورة واحدة تملأ الشاشة والكلمات عند طرفها السفلي.',
  fits: ['place', 'work', 'event', 'site'],
  v: { paper: '#1b2330', ink: '#ffffff', accent: '#ffffff', on: '#1b2330', second: '#33475c', muted: '#c9d2dc', line: '#ffffff55' },
  p: ['#e9b872', '#c4583c', '#fdf3e1', '#121820'],
  d: { font: 'Jost', w: 400, track: '-.025em', lh: 1.02 }, t: { font: 'Jost', w: 400 },
  arabic: { d: 'Readex Pro', w: 400, s: .85, lh: 1.46, t: 'Readex Pro' }, r: '0px',
  css: `
.page.photo .pic{position:absolute;inset:0}
.page:not(.photo){background:linear-gradient(var(--second),color-mix(in srgb,var(--second) 80%,#fff) 58%)}.page:not(.photo) .pic{position:relative;z-index:2;height:100%;padding:0 16% 14px}
.page:not(.photo) .words::before{content:"";position:absolute;z-index:-1;inset:-44px -100vw -100vh;background:linear-gradient(color-mix(in srgb,var(--second) 50%,var(--paper)),var(--paper) 60%)}
.page.photo .pic::after{content:"";position:absolute;inset:0;background:linear-gradient(#0006,#0000 26%,#0000 40%,#000b)}
.page .words,.page .items{position:relative;z-index:1}
.page .hero{display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr);padding:0 56px 26px}
.page .words{grid-row:2;display:grid;grid-template-columns:7fr 5fr;gap:48px;align-items:end}
.page h1{--max:84;--lines:2}
.page .text{font-size:19px;color:var(--ink)}.page .btn{margin-top:18px}
.page .items{border-top:1px solid var(--line);margin-inline:56px;padding-inline:0}
@media(max-width:700px){.page .hero{padding:0 22px 20px}.page .words{grid-template-columns:minmax(0,1fr);gap:12px}.page h1{--max:46;--lines:3}.page .text{font-size:17px}.page .items{margin-inline:22px}}
@media(min-width:560px) and (max-height:480px){.page.photo .pic::after{background:linear-gradient(#0006,#0009 40%,#000b)}.page .words{grid-template-columns:minmax(0,1fr);gap:12px}.page h1{--lines:3}.page:not(.photo) .hero{grid-template:auto/7fr 5fr}.page:not(.photo) .words{grid-row:1}.page:not(.photo) .words::before{display:none}.page:not(.photo) .pic{order:2;padding:0 0 14px}}`,
  ground: { surface: '#273346', stage: '#33475c', band: '#ffffff', rs: '0px', h: .94 },
  rules: ['Needs real, wide pictures of high quality. Without them, choose another look.', 'One picture per screen, edge to edge, cut like film: wide, close, wide.', 'Words sit in calm parts of the picture, checked for contrast on every crop.', 'The interface disappears: a name, one or two links, the action.', 'Movement: slow cuts between pictures, never a zoom while reading.'],
},
{
  id: 'cutout', name: 'Cut paper', ar: 'ورق مقصوص',
  line: 'Colored paper cut by hand and laid in layers, with real shadows between them.',
  arLine: 'ورق ملون مقصوص باليد في طبقات بظلال حقيقية.',
  fits: ['event', 'site', 'place', 'shop'],
  v: { paper: '#f7c948', ink: '#22223b', accent: '#ee5a4a', on: '#22223b', second: '#2a9d8f', muted: '#4a4630', line: '#22223b' },
  p: ['#ee5a4a', '#ffffff', '#fff7df', '#22223b'],
  d: { font: 'Bricolage Grotesque', w: 700, track: '-.035em', lh: .98 }, t: { font: 'Figtree', w: 600 },
  arabic: { d: 'Marhey', w: 700, s: .86, lh: 1.42, t: 'Baloo Bhaijaan 2' }, r: '4px',
  css: `
.page::before,.page::after{content:"";position:absolute;filter:drop-shadow(0 -3px 5px #0003)}
.page::before{inset:42% -4% -10% 34%;background:var(--second);clip-path:polygon(0 38%,17% 20%,38% 31%,61% 7%,79% 19%,100% 0,100% 100%,0 100%)}
.page::after{inset:78% -4% -10% -4%;background:#26547c;clip-path:polygon(0 22%,14% 8%,33% 20%,52% 6%,74% 22%,100% 9%,100% 100%,0 100%)}
.page .hero,.page .items{position:relative;z-index:1}
.page .hero{display:grid;grid-template-columns:7fr 6fr;padding:4px 56px 0;align-items:center}
.page .pic{order:2;height:86%;filter:drop-shadow(0 6px 7px #0004)}
.page h1{--max:88;--lines:4;background:#fff7df;padding:.28em .36em .34em;clip-path:polygon(0 3%,34% 0,67% 2.5%,100% 0,99% 97%,58% 100%,21% 97.5%,1% 100%)}
.page .words{rotate:-1.2deg;filter:drop-shadow(0 5px 6px #0003)}
.page .text{font-size:20px;background:#fff;padding:14px 20px;max-width:21em;margin:-6px 0 0;margin-inline-start:34px}
.page .btn{margin-top:14px;margin-inline-start:34px;font-weight:800;font-size:19px;min-height:58px}
.page .items{color:#fff;padding-block:34px 24px}
@media(max-width:700px){.page::before{inset:44% -8% -10% 10%}.page .hero{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);padding:16px 20px 0}.page .pic{height:100%}.page h1{--max:50}.page .text{font-size:17px;margin-inline-start:16px;padding:10px 14px}.page .btn{margin-inline-start:16px;margin-top:10px}}`,
  ground: { surface: '#fff7df', stage: '#7cc7bd', band: '#26547c', rs: '4px' },
  rules: ['Every shape has cut, slightly uneven edges and one light from above.', 'Four or five papers, flat, no printed textures.', 'Words stand on strips of light paper, tilted by about one degree.', 'Things people press lie on top of the pile.', 'Movement: sheets slide in and stay; nothing floats.'],
},
{
  id: 'friendly', name: 'Friendly', ar: 'ودود',
  line: 'Calm tint, round but grown-up, large clear controls. Nobody has to be brave.',
  arLine: 'لون هادئ وزوايا لطيفة وأزرار كبيرة واضحة لكل الأعمار.',
  fits: ['site', 'place', 'software', 'tool', 'shop'],
  v: { paper: '#e3f2ee', ink: '#12312d', accent: '#0b6e63', on: '#ffffff', second: '#ffffff', muted: '#42625d', line: '#b7d6cf' },
  p: ['var(--accent)', '#f3a65a', '#ffffff', '#12312d'],
  d: { font: 'Figtree', w: 700, track: '-.03em', lh: 1.04 }, t: { font: 'Figtree', w: 500, size: 18 },
  arabic: { d: 'Vazirmatn', w: 700, s: .95, lh: 1.38, t: 'Vazirmatn' }, r: '18px',
  css: `
.page .hero{display:grid;grid-template-columns:1fr 1fr;gap:48px;padding:0 48px 24px;align-items:center}
.page h1{--max:72;--lines:4}
.page .pic{order:2;background:var(--second);border-radius:36px;padding:40px;height:100%}
.page .text{font-size:21px;max-width:22em;margin-top:18px}
.page .btn{margin-top:26px;min-height:62px;font-size:20px;padding:8px 30px}
.page .items{gap:14px;padding-inline:48px;padding-block:0 28px}.page .items li{background:var(--second);border-radius:18px;padding:14px 20px}
@media(max-width:700px){.page .hero{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:18px;padding:0 20px 16px}.page .pic{order:0;border-radius:26px;padding:20px}.page h1{--max:42}.page .text{font-size:18px;margin-top:10px}.page .btn{margin-top:16px;width:100%;justify-content:center}.page .items{padding-inline:20px}.page .items li{padding:8px 14px}}`,
  ground: { surface: '#ffffff', stage: '#ffffff', band: '#12312d', rs: '26px' },
  rules: ['Text from 18 px, controls from 56 px high, one question at a time.', 'Tint for the ground, white for what you can use.', 'Say what happens next before it happens.', 'Drawings of the real thing and place, no smiling stock figures.', 'Movement: short and soft, always one thing.'],
},
];
