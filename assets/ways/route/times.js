// The times of a route: what "3:30 pm" means, how far apart two stops are, and how long that is in words. way.mjs runs the same file in Node for
// the words that stand in the HTML, so a time changed in the finished page changes the road, the milestones and the sum in the same way.
Way.times = locale => {
  const arabic = new Intl.Locale(locale).maximize().script === 'Arab', plain = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15);
  // what a word beside an hour from 1 to 12 makes of it. In this order: "8:30 am Abend" is an evening, and "vormittags" no midday
  const words = [
    [/night|nacht|nuit|noche|noite|notte|ليل/, h => h < 6 || h === 12 ? h % 12 : h + 12],
    [/(?<!\p{L})p\.?\s?m(?!\p{L})|after ?noon|evening|nachmittag|abend|apres|soir|tarde|pomeriggio|sera|middag|avond|(?<![\p{L}.])[مظع](?!\p{L})|ب\.ظ|بعد الظهر|عصر|مغرب|مساء|عشاء/u, h => h % 12 + 12],
    [/noon|(?<!vor)mittag|midi|mediod|(?<!قبل ال)ظهر/, h => h < 6 ? h + 12 : h],
    [/(?<!\p{L})a\.?\s?m(?!\p{L})|morning|morgen|fruh|vormittag|matin|mattin|manana|manha|madrugada|ochtend|(?<!\p{L})ص(?!\p{L})|ق\.ظ|قبل الظهر|صباح|فجر|ضحى/u, h => h % 12],
  ];
  // "10:25", "2.30 pm", "8h30", "5:40 ص", "3 Uhr nachmittags" as minutes since midnight. sure: nobody can take it for the other half of the day
  const clock = s => {
    const p = plain(s), m = /(\d{1,2})(?:\s?(?:[:.h]|uhr)\s?(\d\d)(?!\d))?/.exec(p); if (!m || m[1] > 24 || m[2] > 59) return { at: NaN };
    const h = +m[1], word = h && h < 13 && words.find(([re]) => re.test(p)); return { at: (word ? word[1](h) : h) * 60 + +(m[2] || 0), sure: Boolean(word) || h > 12 || m[1][0] === '0' };
  };
  return {
    // how far every stop is from the start, and how long the way to it is. doubt: more than twelve hours after the one before, and one of the two could be meant otherwise
    plan(list, unit = 'min') {
      const min = unit === 'min'; let was = 0, first = 0, sum = 0, sure = true;
      const all = list.map((s, i) => {
        const far = s.far == null || s.far === '' ? null : +s.far, c = min && s.at == null ? clock(s.time) : { at: s.at == null ? sum += i ? far || 0 : 0 : (min && i ? first : 0) + +s.at, sure: true };
        let at = c.at; if (min && i) while (at < was) at += 1440; if (!i) first = at; const step = at - was, doubt = min && i > 0 && step > 720 && !(sure && c.sure) ? step : 0; was = at; sure = c.sure; return { ...s, from: at - first, gap: i ? far ?? step : 0, step, doubt };
      });
      const most = Math.max(...all.map(s => s.gap)); return all.map(s => ({ ...s, part: +(s.gap / most || 0).toFixed(3) }));
    },
    // 80 -> "1 h 20 min", "ساعة و20 دقيقة"; 7.5 -> "7.5 km"
    spell(n, unit = 'min') {
      const one = (v, u) => u === 'day' || arabic ? new Intl.NumberFormat(locale, { style: 'unit', unit: { min: 'minute', h: 'hour', km: 'kilometer', day: 'day' }[u], unitDisplay: u === 'km' ? 'short' : 'long' }).format(v).replace(/ /g, '\u00a0') : `${new Intl.NumberFormat(locale).format(v)}\u00a0${u}`;
      if (unit !== 'min') return one(n, unit); const h = Math.floor(n / 60), m = Math.round(n % 60); return [h && one(h, 'h'), (m || !h) && one(m, 'min')].filter(Boolean).join(!arabic ? ' ' : /^ar/.test(locale) ? ' و' : ' و ');
    },
  };
};
