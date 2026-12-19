"use strict";
/* Streaks, the 12-week activity grid and totals. */
function streaks(log, today) {
  const has = n => (log[dayKey(n)] || 0) > 0;
  let cur = 0, n = has(today) ? today : today - 1;
  while (has(n)) { cur++; n--; }
  const days = Object.keys(log).filter(k => log[k] > 0).map(k => Math.floor(Date.parse(k) / 864e5)).sort((a, b) => a - b);
  let best = 0, run = 0;
  days.forEach((d, i) => { run = i && d === days[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); });
  return {current: cur, longest: Math.max(best, cur)};
}
function heat(log, today, weeks = 12) {
  const dow = (new Date(today * 864e5).getUTCDay() + 6) % 7;     // Monday = 0
  const start = today - dow - (weeks - 1) * 7, out = [];
  for (let i = 0; i < weeks * 7; i++) { const day = start + i; out.push({day, count: day > today ? -1 : log[dayKey(day)] || 0}); }
  return out;
}
const level = c => c <= 0 ? 0 : c < 5 ? 1 : c < 15 ? 2 : c < 30 ? 3 : 4;
function totals(S, today) {
  const all = S.decks.flatMap(d => d.cards);
  const week = Array.from({length: 7}, (_, i) => S.log[dayKey(today - i)] || 0).reduce((a, b) => a + b, 0);
  return {cards: all.length, due: all.filter(c => c.seen && c.due <= today).length, mature: all.filter(c => c.interval >= 21).length,
    reviews: S.stats.reviews, recall: S.stats.reviews ? Math.round(S.stats.correct / S.stats.reviews * 100) : null, week};
}
