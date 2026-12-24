// The times of a route: what "3:30 pm" means, how far apart two stops are, and how long that is in words. way.mjs runs the same file in Node for
// the words that stand in the HTML, so a time changed in the finished page changes the road, the milestones and the sum in the same way.
Way.times = locale => {
  const { script } = new Intl.Locale(locale).maximize(), arabic = script === 'Arab', latin = script === 'Latn', plain = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC').toLowerCase().replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15);
  // what a word beside an hour from 1 to 12 makes of it. In this order: "8:30 am Abend" is an evening, and "vormittags" no midday
  const words = [
    [/night|nacht|nuit|noche|noite|notte|ليل/, h => h < 6 || h === 12 ? h % 12 : h + 12],
    [/(?<!\p{L})p\.?\s?m(?!\p{L})|after ?noon|evening|nachmittag|abend|apres|soir|tarde|pomeriggio|sera|middag|avond|(?<![\p{L}.])[مظع](?!\p{L})|ب\.ظ|بعد الظهر|عصر|مغرب|مساء|عشاء|午後|下午|오후/u, h => h % 12 + 12],
    [/noon|(?<!vor)mittag|midi|mediod|(?<!قبل ال)ظهر/, h => h < 6 ? h + 12 : h],
    [/(?<!\p{L})a\.?\s?m(?!\p{L})|morning|morgen|fruh|vormittag|matin|mattin|manana|manha|madrugada|ochtend|(?<!\p{L})ص(?!\p{L})|ق\.ظ|قبل الظهر|صباح|فجر|ضحى|午前|上午|오전/u, h => h % 12],
  ];
  // "half past 8", "8 ونصف", "9 moins le quart": words that move the hour, so that it alone would be wrong. Noon, midnight and "half an hour" have them too
  const moved = /(?<![^\P{L}ول])(half|hal[bv]|quart(er|o)?|(drei)?viertel|kwart|demie?|media|cuarto|mezz[ao]|meia|bucuk|نصف?ا?|نیم|ربعا?|ثلثا?|полов\p{L}+|четверт\p{L}+)(?!\p{L}|-(?!past|to)|.(an? |no[cit]|ال[لن]|روز))/u;
  // "10:25", "2.30 pm", "8h30", "0830", "9時15分", "5:40 ص", "3 Uhr nachmittags" as minutes since midnight. sure: nobody can take it for the other half
  // of the day. hour: only the hour was understood, and a number is left, as in "9 am, day 2"
  const clock = s => {
    const p = plain(s), m = /(?<!\d)(\d\d)(\d\d)(?!\d)/.exec(p) || /(\d{1,2})(?:\s?(?:[:.hug]|uhr|uur|heures?|horas?|ore|ora|gio|hod\.?|godz\.?|ч\p{L}*\.?|год\p{L}*\.?|ωρ\p{L}*|時|时|點|点|시)\s?(\d\d(?!\d)|半|반))?/u.exec(p); if (!m || m[1] > 24 || m[2] > 59) return { at: NaN };
    // "8 15" and "8,30" are no "8" either. In "10-11 am" and "9 & 14 Uhr" the hour is right
    if (!m[2] && (moved.test(p) || /^([\s.,:;'’،٫]+\d|\s?[-–—]\s?(2[5-9]|[3-5]\d))/.test(p.slice(m.index + m[0].length)))) return { at: NaN };
    const h = +m[1], word = h && h < 13 && words.find(([re]) => re.test(p)); return { at: (word ? word[1](h) : h) * 60 + (/\D/.test(m[2] || 'x') ? m[2] ? 30 : 0 : +m[2]), sure: Boolean(word) || h > 12 || m[1][0] === '0', hour: !m[2] && /\d/.test(p.replace(m[0], ' ')) };
  };
  return {
    // how far every stop is from the start, and how long the way to it is. doubt: more than twelve hours after the one before, and one of the two could be meant otherwise
    plan(list, unit = 'min') {
      const min = unit === 'min'; let was = 0, first = 0, sum = 0, sure = true;
      const all = list.map((s, i) => {
        const far = s.far == null || s.far === '' ? null : +s.far, c = min && s.at == null ? clock(s.time) : { at: s.at == null ? sum += i ? far || 0 : 0 : (min && i ? first : 0) + +s.at, sure: true };
        let at = c.at; if (min && i) while (at < was) at += 1440; if (!i) first = at; const step = at - was, doubt = min && i > 0 && step > 720 && !(sure && c.sure) ? step : 0; was = at; sure = c.sure; return { ...s, hour: c.hour && `${at / 60 % 24}:00`, from: at - first, gap: i ? far ?? step : 0, step, doubt };
      });
      const most = Math.max(...all.map(s => s.gap)); return all.map(s => ({ ...s, part: +(s.gap / most || 0).toFixed(3) }));
    },
    // 80 -> "1 h 20 min", "ساعة و20 دقيقة", "1 時間 20 分"; 7.5 -> "7.5 km"
    spell(n, unit = 'min') {
      const one = (v, u) => u === 'day' || !latin ? new Intl.NumberFormat(locale, { style: 'unit', unit: { min: 'minute', h: 'hour', km: 'kilometer', day: 'day' }[u], unitDisplay: u === 'day' || arabic && u !== 'km' ? 'long' : 'short' }).format(v).replace(/ /g, '\u00a0') : `${new Intl.NumberFormat(locale).format(v)}\u00a0${u}`;
      if (unit !== 'min') return one(n, unit); const h = Math.floor(n / 60), m = Math.round(n % 60); return [h && one(h, 'h'), (m || !h) && one(m, 'min')].filter(Boolean).join(!arabic ? ' ' : /^ar/.test(locale) ? ' و' : ' و ');
    },
  };
};
