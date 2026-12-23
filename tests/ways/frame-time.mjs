// The town's clock (town.js, hours.mjs): what is open at a moment, to the minute.
import { faults, town } from '../../assets/ways/hours.mjs';
export default async ({ ok }) => {
  const says = { open: 'until {t}', opens: '{d} at {t}', today: 'today', tomorrow: 'tomorrow', always: 'always', to: '{a} to {b}', and: ', ', closed: 'closed' }, t = (k, v = {}) => says[k].replace(/\{(\w+)\}/g, (m, x) => v[x]);
  const hours = { mon: null, tue: ['07:00', '16:00'], wed: ['12:30', '16:00', '18:30', '00:30'], thu: [['20:00', '23:00'], ['00:30', '02:00']], fri: ['18:00', '02:00'], sat: ['18:00', '03:00'], sun: null, '12-25': null, '2026-12-24': ['07:00', '12:00'], '2027-02-08 to 2027-03-08': ['11:00', '15:30', '20:30', '01:30'], '08-01 to 08-31': null, '2027-03-09 to 2027-03-11': { tue: null, wed: ['10:00', '12:00'] } };
  const w = town({ locale: 'en-GB', hours, zone: 'Europe/London' }, t), wrong = [];
  for (const [at, want] of Object.entries({ '2026-12-22T06:59': 'today at 7 am', '2026-12-22T07:00': 'until 4 pm', '2026-12-22T15:59': 'until 4 pm', '2026-12-22T16:00': 'tomorrow at 12:30 pm', '2026-12-23T16:00': 'today at 6:30 pm', '2026-12-24T00:29': 'until 12:30 am', '2026-12-24T00:30': 'today at 7 am', '2026-12-24T12:00': 'Saturday at 6 pm', '2026-12-25T18:30': 'tomorrow at 6 pm',
    '2027-01-15T00:29': 'today at 12:30 am', '2027-01-15T00:30': 'until 2 am', '2027-03-09T01:29': 'until 1:30 am', '2027-03-09T01:30': 'tomorrow at 10 am', '2027-03-11T12:00': 'today at 8 pm', '2027-08-01T02:59': 'until 3 am', '2027-08-01T03:00': 'Wednesday 1 September at 12:30 pm' })) { const got = w.state(Date.parse(at + 'Z') / 6e4).text.replace(/\u00a0/g, ' '); if (got !== want) wrong.push(`${at}: ${got}, not ${want}`); }
  ok('clock: a break, midnight, a holiday, one other day, Ramadan and a closed month, to the minute', !wrong.length, wrong.join('\n'));
  { const got = town({ locale: 'es', hours, zone: 'Europe/London' }, t).state(Date.parse('2026-12-20T10:00Z') / 6e4).text; ok('clock: Spanish says "el martes"', got === 'el martes at 7:00', got); }
  const round = town({ locale: 'en-GB', hours: Object.fromEntries(w.keys.map(k => [k, ['00:00', '24:00']])), zone: 'Europe/London' }, t), night = s => w.left(w.next(w.real(Date.parse(s))).b, w.real(Date.parse(s)));
  ok('clock: open day and night, and the nights the clocks change', round.state(29e6).text === 'always' && night('2027-03-28T00:30Z') === 90 && night('2026-10-25T02:30Z') === 30, [round.state(29e6).text, night('2027-03-28T00:30Z'), night('2026-10-25T02:30Z')].join());
  const bad = { hours: { mon: '9 to 5', tue: ['7:00', '8:00'], wed: ['07:00'], thu: ['14:00', '18:00', '09:00', '12:00'], Friday: null, '02-30': null, '2027-03-09 to 2027-02-08': null }, zone: 'Europe/Londn' };
  ok('clock: what is wrong with "hours" is named, and nothing else', faults(bad).length === 8 && !faults({ hours, zone: 'Asia/Riyadh' }).length && !faults({}).length, faults(bad).concat(faults({ hours, zone: 'Asia/Riyadh' })).join('\n'));
};
