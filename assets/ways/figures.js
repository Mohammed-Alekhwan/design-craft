// How the page writes its numbers, its prices and the words around them, and reads the numbers people type. frame.mjs runs this same piece for
// what stands in the page from the start: the price list, the total, the request and the previews cannot differ. cents: how many decimals every price has;
// most: how many one may have that the client gave with more (£0.045). group: whether four digits are 1.900 or 1900, as the client writes them.
const figures = ({ locale, money = '{n}', cents = 0, most = cents, group, words = {} }) => {
  const number = (n, o) => new Intl.NumberFormat(locale, { useGrouping: group, ...o }).format(n).replace('-', '−'), amount = (n, c, o) => number(n, { minimumFractionDigits: c ?? cents, maximumFractionDigits: c ?? most, ...o });
  // dinars and Omani rials have three decimals; in Tunisia a comma stands before them
  const fils = /\b(KWD|BHD|OMR|JOD|TND|LYD|[KBJL]\.?D|R\.?O|D\.?T)\b|د\.\s?[كبألت]|ر\.\s?ع|دينار/.exec(money)?.[0], point = /T|ت/.test(fils) ? ',' : '.';
  return {
    t: (k, v = {}) => String([words[k] ?? k].flat()[0]).replace(/\{(\w+)\}(\.?)/g, (m, x, stop) => v[x] == null ? m : v[x] + (String(v[x]).endsWith('.') ? '' : stop)),
    number, amount, fils: Boolean(fils), money: (n, c) => (n < 0 ? '−' : '') + money.replace('{n}', amount(Math.abs(n), c)),
    // "1,200" and "1.200 €" are a thousand and more, "87.5", "87,5" and "٨٧٫٥" are not, "38.500 KD" is thirty-eight and a half
    read(s) {
      const m = /\d[\d.,٫٬'’\s]*/.exec(String(s ?? '').replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15))?.[0].replace(/\D+$/, '') || '', [, sign, rest] = /([.,٫])(\d+)$/.exec(m) || [];
      const part = sign && (rest.length !== 3 || sign === '٫' || /^0\D/.test(m) || fils && sign === point); return part ? `${m.slice(0, -rest.length - 1).replace(/\D/g, '')}.${rest}` : m.replace(/\D/g, '');
    },
  };
};
