"use strict";
/* A study session: due cards first, then a limited number of new cards. "Again" cards come back later. */
function createSession(d, today, newLimit = 10) {
  const due = d.cards.filter(c => c.seen && c.due <= today).sort((a, b) => a.due - b.due);
  const fresh = d.cards.filter(c => !c.seen).slice(0, newLimit);
  const queue = [...due, ...fresh];
  return {deckId: d.id, queue, total: queue.length, done: 0, counts: [0, 0, 0, 0], reviews: 0};
}
function answer(s, grade, today) {
  const card = s.queue.shift();
  Object.assign(card, review(card, grade, today));
  s.counts[grade]++; s.reviews++;
  if (grade === 0) s.queue.push(card); else s.done++;
  return card;
}
