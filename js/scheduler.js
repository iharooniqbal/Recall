"use strict";
/* Spaced repetition: a simplified SM-2. Grades: 0 Again, 1 Hard, 2 Good, 3 Easy. Days are whole numbers. */
const GRADES = ["Again", "Hard", "Good", "Easy"];
const newCard = (front, back, today = dayNum()) =>
  ({id: uid(), front, back, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: today, seen: false});

function review(card, grade, today) {
  const c = {...card, seen: true};
  if (grade === 0) {                       // forgot: start again, make the card slightly harder
    c.lapses++; c.reps = 0; c.interval = 0; c.due = today;
    c.ease = Math.max(1.3, c.ease - 0.2);
    return c;
  }
  if (grade === 1) {                       // hard: small step forward
    c.interval = Math.max(1, Math.round(Math.max(c.interval, 1) * 1.2));
    c.ease = Math.max(1.3, c.ease - 0.15);
  } else if (grade === 2) {                // good: 1 day, 3 days, then multiply by ease
    c.interval = c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.round(c.interval * c.ease);
  } else {                                 // easy: bigger jump and an easier card
    c.interval = c.reps === 0 ? 4 : Math.round(Math.max(c.interval, 1) * c.ease * 1.3);
    c.ease += 0.15;
  }
  c.interval = Math.max(1, c.interval);
  c.reps++; c.due = today + c.interval;
  return c;
}
const fmtDays = d => d < 30 ? d + "d" : d < 365 ? Math.round(d / 30) + "mo" : (d / 365).toFixed(1) + "y";
const preview = (card, grade, today) => grade === 0 ? "<1 min" : fmtDays(review(card, grade, today).interval);
