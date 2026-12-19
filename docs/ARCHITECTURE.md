# Architecture

Plain HTML, CSS and JavaScript. There is no build step except `python build.py`, which regenerates `index.html` and `js/samples.js`.

```
js/util.js       helpers (selector, escaping, ids, day numbers, download)
js/scheduler.js  the spaced repetition maths
js/csv.js        CSV and TSV reading and writing
js/store.js      save and load in localStorage, backup import
js/decks.js      deck and card operations
js/session.js    builds and runs a study session
js/stats.js      streaks, activity grid, totals
js/samples.js    sample decks (generated from data/*.csv)
js/views.js      HTML for each screen
js/main.js       routing (#/ , #/deck/ID, #/study/ID, #/stats), events, keyboard
```

The scripts are loaded in that order and share globals, so the app also works when `index.html` is opened straight from the folder.
