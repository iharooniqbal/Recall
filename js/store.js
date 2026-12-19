"use strict";
/* Saves everything in the browser (localStorage). Falls back to memory if the browser blocks storage. */
const KEY = "recall:v1";
let memory = null;
const blank = () => ({decks: [], log: {}, stats: {reviews: 0, correct: 0}, settings: {newPerSession: 10}});
function load() {
  try {
    const t = localStorage.getItem(KEY);
    if (t) return {...blank(), ...JSON.parse(t)};
  } catch (e) { /* blocked or corrupt */ }
  return memory || blank();
}
function save(s) {
  memory = s;
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
}
const exportJSON = s => JSON.stringify(s, null, 2);
function importJSON(text) {
  const s = JSON.parse(text);
  if (!s || !Array.isArray(s.decks)) throw new Error("This file is not a Recall backup.");
  return {...blank(), ...s};
}
