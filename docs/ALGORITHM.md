# How the scheduling works

Recall uses a simplified version of the SM-2 algorithm (the idea behind Anki and SuperMemo). Each card stores:

| Field | Meaning |
|---|---|
| `ease` | How easy the card is for you. Starts at 2.5, never below 1.3 |
| `interval` | Days until the next review |
| `reps` | Correct answers in a row |
| `lapses` | Times you forgot it |
| `due` | The day number it is next due |

| Button | What happens |
|---|---|
| Again | Forgotten. `reps` and `interval` reset, `lapses` +1, `ease` −0.20. The card returns later in the same session |
| Hard | `interval × 1.2` (at least 1 day), `ease` −0.15 |
| Good | 1 day, then 3 days, then `interval × ease` |
| Easy | 4 days the first time, then `interval × ease × 1.3`, `ease` +0.15 |

Cards with an interval of 21 days or more are called *mature*.
The code lives in `js/scheduler.js`. Because the intervals grow roughly like a geometric series, a card you keep answering correctly needs only a handful of reviews in a whole year.
