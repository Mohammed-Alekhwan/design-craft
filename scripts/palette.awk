# Color math for design-craft: OKLCH <-> sRGB and WCAG contrast.
# Called by scripts/design-craft (palette, contrast). Plain awk, nothing to install.
# The awk of macOS reads a comparison inside print or printf only in brackets.
function lin(v) { return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ^ 2.4 }
function gam(v) { return v <= 0.0031308 ? v * 12.92 : 1.055 * v ^ (1 / 2.4) - 0.055 }
function cbrt(v) { return v < 0 ? -((-v) ^ (1 / 3)) : v ^ (1 / 3) }
function atan2deg(y, x,   a) { a = atan2(y, x) * 57.29577951308232; return a < 0 ? a + 360 : a }
function clamp(v) { return v < 0 ? 0 : (v > 1 ? 1 : v) }
function byte(s, i) { return ((index("0123456789abcdef", substr(s, i, 1)) - 1) * 16 + index("0123456789abcdef", substr(s, i + 1, 1)) - 1) / 255 }
function part(v, whole) { return v ~ /%$/ ? v / 100 * whole : v + 0 }
function tone(n, h, s, l,   k) { k = n + h / 30; k -= 12 * int(k / 12); k = k - 3 < 9 - k ? k - 3 : 9 - k; return l - s * (l < 1 - l ? l : 1 - l) * (k < -1 ? -1 : (k > 1 ? 1 : k)) }

# A CSS color -> globals R, G, B as 0..1 (gamma encoded) and its opacity A. Returns 0 if not understood.
# Reads hex, rgb(), hsl(), oklch(), black and white. A color outside sRGB is cut off per channel, as Chromium does.
function parse(s,   f, n, p, i, h) {
  s = tolower(s); gsub(/^[ \t\r\n]+|[ \t\r\n]+$/, "", s); A = 1
  if (s == "black" || s == "white") s = s == "black" ? "#000" : "#fff"
  if (match(s, /^(rgb|hsl|oklch)a?\(/) && s ~ /\)$/) {
    f = substr(s, 1, 3); s = substr(s, RLENGTH + 1, length(s) - RLENGTH - 1); gsub(/[,\/ \t]+/, " ", s)
    n = split(s, p, " "); if (n != 3 && n != 4) return 0
    for (i = 1; i <= n; i++) { if (p[i] == "none") p[i] = 0; if (p[i] !~ /^[-+]?([0-9]+\.?[0-9]*|\.[0-9]+)(%|deg)?$/) return 0 }
    if (n == 4) A = clamp(part(p[4], 1))
    if (f == "rgb") { R = part(p[1], 255) / 255; G = part(p[2], 255) / 255; B = part(p[3], 255) / 255 }
    else if (f == "okl") { tolinear(part(p[1], 1), part(p[2], 0.4), p[3] + 0); R = gam(clamp(LR)); G = gam(clamp(LG)); B = gam(clamp(LB)) }
    else { h = p[1] - 360 * int(p[1] / 360); if (h < 0) h += 360; R = tone(0, h, p[2] / 100, p[3] / 100); G = tone(8, h, p[2] / 100, p[3] / 100); B = tone(4, h, p[2] / 100, p[3] / 100) }
    R = clamp(R); G = clamp(G); B = clamp(B); return 1
  }
  sub(/^#/, "", s); n = length(s); if (s !~ /^[0-9a-f]+$/) return 0
  if (n == 3 || n == 4) { h = ""; for (i = 1; i <= n; i++) h = h substr(s, i, 1) substr(s, i, 1); s = h; n *= 2 }
  if (n != 6 && n != 8) return 0
  R = byte(s, 1); G = byte(s, 3); B = byte(s, 5); if (n == 8) A = byte(s, 7)
  return 1
}
function luminance() { return 0.2126 * lin(R) + 0.7152 * lin(G) + 0.0722 * lin(B) }
# Contrast of color a on color b. See-through text is mixed with the background first, as the browser does.
# Returns 0 if a color cannot be used, and says why in PROBLEM.
function ratio(a, b,   x, y, r, g, l) {
  if (!parse(b)) { PROBLEM = b unread; return 0 }
  if (A < 1) { PROBLEM = b " is see-through, so what it looks like depends on what lies behind it. Give the background as it looks on the page"; return 0 }
  y = luminance(); r = R; g = G; l = B
  if (!parse(a)) { PROBLEM = a unread; return 0 }
  R = R * A + r * (1 - A); G = G * A + g * (1 - A); B = B * A + l * (1 - A); x = luminance()
  return x > y ? (x + 0.05) / (y + 0.05) : (y + 0.05) / (x + 0.05)
}

# OKLCH -> linear rgb in LR, LG, LB
function tolinear(L, C, H,   a, b, l, m, s) {
  a = C * cos(H / 57.29577951308232); b = C * sin(H / 57.29577951308232)
  l = (L + 0.3963377774 * a + 0.2158037573 * b) ^ 3
  m = (L - 0.1055613458 * a - 0.0638541728 * b) ^ 3
  s = (L - 0.0894841775 * a - 1.2914855480 * b) ^ 3
  LR = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
  LG = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
  LB = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
}
function ingamut() { return LR >= -0.0005 && LG >= -0.0005 && LB >= -0.0005 && LR <= 1.0005 && LG <= 1.0005 && LB <= 1.0005 }
function hex6(r, g, b) { return sprintf("#%02x%02x%02x", int(r * 255 + 0.5), int(g * 255 + 0.5), int(b * 255 + 0.5)) }
# Lowers chroma until the color exists on screen. Sets CC and returns hex.
function rgbhex(L, C, H,   lo, hi, i, mid) {
  tolinear(L, C, H)
  if (!ingamut()) { lo = 0; hi = C; for (i = 0; i < 18; i++) { mid = (lo + hi) / 2; tolinear(L, mid, H); if (ingamut()) lo = mid; else hi = mid } C = lo; tolinear(L, C, H) }
  CC = C
  return hex6(gam(clamp(LR)), gam(clamp(LG)), gam(clamp(LB)))
}
function tolch(s,   r, g, b, l, m, q, a, bb) {
  if (!parse(s)) return 0
  r = lin(R); g = lin(G); b = lin(B)
  l = cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  m = cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  q = cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  OL = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * q
  a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * q
  bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * q
  OC = sqrt(a * a + bb * bb); OH = atan2deg(bb, a); return 1
}
# Lightness closest to `start` that reaches `want` against bg, moving darker (dir -1) or lighter (dir 1).
function reach(bg, C, H, want, start, dir,   L, h) {
  for (L = start; L >= 0 && L <= 1; L += dir * 0.004) { h = rgbhex(L, C, H); if (ratio(h, bg) >= want) return h }
  return dir < 0 ? "#000000" : "#ffffff"
}
# White or the near-black ink, whichever reads better. Middle tones need pure black to pass 4.5:1.
function best(bg,   w, k) { w = ratio("#ffffff", bg); k = ratio(ink, bg); return w >= k && w >= 4.5 ? "#ffffff" : (k >= 4.8 ? ink : "#000000") }
function out(name, hex, note) { tolch(hex); printf "  --%s: oklch(%.4f %.4f %.1f); /* %s%s */\n", name, OL, OC, (OC < 0.002 ? 0 : OH), hex, (note == "" ? "" : ", " note) }
function r2(a, b) { return sprintf("%.1f:1", int(ratio(a, b) * 10) / 10) }

function theme(dark,   page, raised, sunk, low, text, soft, line, ctl, act, onact, hov, link, tint, ontint, solid, dir, d, i) {
  nC = plain ? 0 : 0.012
  solid = drench && !dark # the page itself is the strong color
  if (solid) {
    page = field; text = best(page); dir = text == "#ffffff" ? 1 : -1
    raised = rgbhex(FL - dir * 0.05, FC * 0.95, H)
    # Dark text loses contrast on a darker well, so the well only goes as dark as the text allows.
    for (d = dir < 0 ? 0.05 : 0.09; d > 0; d -= 0.005) { sunk = rgbhex(FL - d, FC, H); if (ratio(text, sunk) >= 4.5) break }
  } else if (!dark) {
    page = white ? "#ffffff" : rgbhex(0.985, nC * 0.35, H); raised = "#ffffff"; sunk = rgbhex(0.955, nC * 0.7, H); dir = -1
    text = reach(page, nC * 1.6, H, 13, 0.32, -1)
  } else {
    page = rgbhex(0.17, nC * 1.3, H); raised = rgbhex(0.215, nC * 1.4, H); sunk = rgbhex(0.135, nC * 1.2, H); dir = 1
    text = reach(page, nC, H, 13, 0.86, 1)
  }
  # The surface where text has the least contrast. What passes there passes on the other two.
  low = dir < 0 ? sunk : (solid ? page : raised)
  soft = reach(low, nC * 1.8, H, solid ? 4.6 : 5.6, dir < 0 ? 0.62 : 0.55, dir); if (ratio(soft, page) > ratio(text, page)) soft = text
  line = rgbhex(dir < 0 ? (solid ? FL - 0.1 : 0.9) : (solid ? FL + 0.13 : 0.31), nC * 1.2, H)
  ctl = reach(low, nC * 1.6, H, 3.1, dir < 0 ? 0.75 : 0.4, dir)
  if (solid) { act = text; onact = page; hov = dir < 0 ? reach(page, FC * 0.3, H, 4.6, 0.32, -1) : reach(page, FC * 0.25, H, 4.6, 0.93, 1) }
  else if (!dark && OL0 > 0.72 && FC > 0.08) { act = field; onact = ink; tolch(act); hov = rgbhex(OL - 0.06, FC, H) }
  else if (!dark) { act = reach(low, FC, H, 4.6, (OL0 < 0.62 ? OL0 : 0.62), -1); onact = "#ffffff"; tolch(act); hov = rgbhex(OL - 0.07, FC, H) }
  else { act = reach(low, FC * 0.85, H, 6, 0.6, 1); onact = rgbhex(0.17, nC, H); tolch(act); hov = rgbhex(OL + 0.06 > 0.97 ? 0.97 : OL + 0.06, FC * 0.75, H) }
  link = ratio(act, low) >= 4.5 ? act : reach(low, FC, H, 4.6, dir < 0 ? 0.62 : 0.6, dir)
  tint = dark ? rgbhex(0.29, FC * 0.4, H) : (solid ? raised : rgbhex(0.935, FC * 0.28, H))
  ontint = dark ? reach(tint, FC * 0.5, H, 6, 0.75, 1) : reach(tint, FC * 0.8, H, 6, 0.5, solid ? dir : -1)
  out("page", page); out("raised", raised, "cards, menus"); out("sunken", sunk, "wells, table heads")
  out("text", text, r2(text, page) " on page"); out("text-soft", soft, r2(soft, page) " on page, " r2(soft, sunk) " on sunken")
  out("line", line, "dividers only"); out("control-edge", ctl, r2(ctl, page) " on page")
  out("action", act, "button fill" (ratio(act, page) < 3 ? ", only " r2(act, page) " on page, so give the button a control-edge border" : ""))
  out("action-hover", hov); out("link", link, "the same color as text, " r2(link, page) " on page"); out("on-action", onact, r2(onact, act) " on action")
  out("tint", tint, "selected, highlighted"); out("on-tint", ontint, r2(ontint, tint) " on tint")
  if (!solid) { split("success 152 warning 70 error 27 info 250", st, " ")
    for (i = 1; i <= 7; i += 2) out(st[i], sthex[i] = reach(low, 0.15, st[i + 1], 4.6, dir < 0 ? 0.6 : 0.62, dir), r2(sthex[i], page) " on page") }
}
function quit(message) { print "design-craft palette: " message > "/dev/stderr"; exit 2 }

BEGIN {
  ink = "#161412"; unread = " is not a color I can read. Use hex, rgb(), hsl(), oklch(), black or white"
  if (mode == "contrast") {
    n = split(ENVIRON["COLORS"], P, "|"); bad = 0
    for (i = 1; i <= n; i++) if (P[i] == "") P[i] = "(empty)"
    for (i = 1; i + 1 <= n; i += 2) {
      c = ratio(P[i], P[i + 1]); if (!c) { print P[i] " on " P[i + 1] ": " PROBLEM; bad = 1; continue }
      printf "%s on %s  %.2f:1  %s\n", P[i], P[i + 1], int(c * 100) / 100, (c >= 7 ? "fine for all text" : c >= 4.5 ? "fine for all text (AA)" : c >= 3 ? "large text, icons and edges only" : "fails")
      if (c < 3) bad = 1
    }
    exit bad
  }
  base = ENVIRON["COLORS"]
  if (light ~ /%$/) light = part(light, 1) ""
  if (light != "" && (light !~ /^[0-9]*\.?[0-9]+$/ || light + 0 > 1)) quit("--lightness goes from 0 to 1")
  if (chroma != "" && (chroma !~ /^[0-9]*\.?[0-9]+$/ || chroma + 0 > 0.4)) quit("--chroma goes from 0 to 0.4")
  if (base ~ /^[0-9]+(\.[0-9]+)?$/ && (length(base) < 4 || base ~ /\./) && base + 0 <= 360) { H = base + 0; FC = chroma == "" ? 0.17 : chroma + 0; OL0 = 0.55; field = rgbhex(0.55, FC, H); FC = CC }
  else { if ((base ~ /^[0-9]+$/ && length(base) == 3) || !tolch(base) || A < 1) quit("give a hue from 0 to 360, or a solid color such as \"#7a2e1f\""); H = OH; FC = chroma == "" ? OC : chroma + 0; OL0 = OL; field = hex6(R, G, B) }
  if (light != "") { field = rgbhex(light + 0, FC, H); OL0 = light + 0 }
  tolch(field); FL = OL
  if (FC < 0.03) plain = 1
  print "/* Text and edge colors were solved for contrast, not guessed. Rename the roles to match the project. */"
  print ":root {"; print "  color-scheme: light" (both ? " dark" : "") ";"; theme(0)
  onf = best(field); out("field", field, "large areas of strong color"); out("on-field", onf, r2(onf, field) " on field")
  print "}"; if (both) { print "@media (prefers-color-scheme: dark) { :root {"; theme(1); print "} }" }
}
