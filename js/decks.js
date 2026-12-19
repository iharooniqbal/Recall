"use strict";
/* Deck and card operations. They change the state object you pass in. */
const findDeck = (S, id) => S.decks.find(d => d.id === id);
function addDeck(S, name, lang = "en-US") {
  const d = {id: uid(), name: name.trim() || "Untitled deck", lang, cards: [], created: dayNum()};
  S.decks.push(d); return d;
}
const removeDeck = (S, id) => { S.decks = S.decks.filter(d => d.id !== id); };
function addCard(d, front, back, today) {
  if (!front.trim() || !back.trim()) return null;
  const c = newCard(front.trim(), back.trim(), today); d.cards.push(c); return c;
}
function updateCard(d, id, front, back) {
  const c = d.cards.find(x => x.id === id);
  if (c && front.trim() && back.trim()) { c.front = front.trim(); c.back = back.trim(); return true; }
  return false;
}
const removeCard = (d, id) => { d.cards = d.cards.filter(c => c.id !== id); };
function importRows(d, rows, today) {
  let n = 0;
  rows.forEach(r => { if (r.length >= 2 && addCard(d, r[0], r[1], today)) n++; });
  return n;
}
function counts(d, today) {
  return {total: d.cards.length,
    due: d.cards.filter(c => c.seen && c.due <= today).length,
    fresh: d.cards.filter(c => !c.seen).length,
    mature: d.cards.filter(c => c.interval >= 21).length};
}
