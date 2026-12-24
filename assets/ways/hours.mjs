// Opening hours, before there is a page: the same clock as in the page (town.js), what is wrong with "hours", and how to write them.
import fs from 'node:fs';
// a script of the page, run here: what it adds to Way
export const run = (file, t) => { const Way = { t }; new Function('Way', fs.readFileSync(new URL(file, import.meta.url), 'utf8'))(Way); return Way; };
export const town = (info, t) => run('town.js', t).town(info);

export const how = `"hours": { "mon": null, "tue": ["07:00","16:00"], "wed": ["12:30","16:00","18:30","00:30"], "12-25": null, "2027-02-08 to 2027-03-09": ["20:30","01:30"] }, "zone": "Europe/London"
  null is closed, four times are a day with a break. A date wins over the weekday: "2026-12-25" once, "12-25" every year. A period has one line of times, or its own week: { "fri": ["14:00","20:00"] }, and the days it leaves out stay as usual. Of two periods the shorter one holds.`;

// every fault as one sentence
export function faults({ hours, zone }) {
  if (hours == null) return []; const { keys, min, DAY } = town({}, String), bad = [], date = /^(\d{4}-)?\d\d-\d\d( to (\d{4}-)?\d\d-\d\d)?$/, real = x => { const s = (x.length < 6 ? '2024-' : '') + x, n = Date.parse(s + 'Z'); return n >= 0 && new Date(n).toISOString().startsWith(s); };
  const times = (h, at) => { if (h === null) return; const s = Array.isArray(h) ? h.flat() : [NaN]; let end = 0; if (s.length % 2 || !s.every(x => /^([01]\d|2[0-3]):[0-5]\d$|^24:00$/.test(x))) return bad.push(`"hours": ${at} must be null (closed), or two or four times such as ["07:00","16:00"]`);
    if (s[3] && min(s[2]) < min(s[1]) && min(s[2]) > 359) return bad.push(`"hours": the times of ${at} must follow each other as the day does`);
    for (const x of s) { const n = min(x); end = n < end || (n === end && end) ? n + DAY * Math.ceil((end - n + 1) / DAY) : n; } if (end - min(s[0] || '0') > DAY) bad.push(`"hours": the times of ${at} must follow each other as the day does`); };
  for (const [k, h] of Object.entries(hours)) if (keys.includes(k)) times(h, k); else if (!date.test(k)) bad.push(`"hours": "${k}" is neither a weekday (mon, tue), nor a date (2026-12-25, or 12-25 for every year), nor a period ("2027-02-08 to 2027-03-09")`);
    else { const [a, b = a] = k.split(' to '); if (!real(a) || !real(b) || a.length !== b.length || (a.length > 5 && b < a)) bad.push(`"hours": there is no such day or period: ${k}`); if (h && !Array.isArray(h) && typeof h === 'object') for (const [w, x] of Object.entries(h)) keys.includes(w) ? times(x, `${w} in ${k}`) : bad.push(`"hours": "${w}" in ${k} is not a weekday such as mon`); else times(h, k); }
  try { if (!zone) throw 0; new Intl.DateTimeFormat('en', { timeZone: zone }); } catch { bad.push('"hours" need "zone", the clock of the client’s town, such as "Europe/London"'); }
  return bad;
}
