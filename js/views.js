"use strict";
/* Each function returns the HTML for one screen. */
const LANGS = [["en-US", "English"], ["ur-PK", "Urdu"], ["ar-SA", "Arabic"], ["hi-IN", "Hindi"], ["fr-FR", "French"], ["es-ES", "Spanish"], ["de-DE", "German"]];
const langName = c => (LANGS.find(l => l[0] === c) || [c, c])[1];
const langOptions = sel => LANGS.map(([c, n]) => `<option value="${c}" ${c === sel ? "selected" : ""}>${n}</option>`).join("");

function homeView(S, today) {
  const t = totals(S, today), st = streaks(S.log, today);
  const decks = S.decks.map(d => {
    const c = counts(d, today);
    return `<article class="deck"><div><h3 dir="auto">${esc(d.name)}</h3><p class="muted">${c.total} cards · ${langName(d.lang)}</p>
      <div class="chips"><span class="chip due">${c.due} due</span><span class="chip">${c.fresh} new</span><span class="chip">${c.mature} mature</span></div></div>
      <div class="acts"><button class="btn pri" data-act="study" data-id="${d.id}" ${c.due + c.fresh ? "" : "disabled"}>Study</button><button class="btn" data-act="open" data-id="${d.id}">Open</button></div></article>`;
  }).join("");
  return `<section class="intro"><h1>Remember what you study.</h1>
    <p>Recall shows each card again just before you would forget it. Study a few minutes a day and facts move into long-term memory.</p>
    <p class="muted">${t.due} cards due today · ${st.current}-day streak</p></section>
    <section><div class="row between"><h2>Your decks</h2><div class="row">${S.decks.length ? "" : `<button class="btn" data-act="samples">Add 3 sample decks</button>`}</div></div>
    ${decks || `<div class="empty"><p>No decks yet. Create one below, or add the sample decks to try Recall right away.</p></div>`}</section>
    <section class="card"><h2>New deck</h2><form data-form="deck" class="row wrapx"><label>Name<input name="name" required maxlength="60" placeholder="e.g. Biology chapter 3"></label>
    <label>Language<select name="lang">${langOptions("en-US")}</select></label><button class="btn pri">Create deck</button></form></section>
    <section class="card"><h2>Backup</h2><p class="muted">Your decks live in this browser. Download a backup now and then, or move everything to another device.</p>
    <div class="row"><button class="btn" data-act="backup">Download backup</button><label class="btn filebtn">Restore backup<input type="file" id="bk" accept=".json" hidden></label></div></section>`;
}

function deckView(S, d, today, ui) {
  const c = counts(d, today);
  const rows = d.cards.map(k => ui.editId === k.id
    ? `<tr><td><textarea dir="auto" id="ef" rows="2">${esc(k.front)}</textarea></td><td><textarea dir="auto" id="eb" rows="2">${esc(k.back)}</textarea></td><td class="acts"><button class="btn pri sm" data-act="save-card" data-id="${k.id}">Save</button><button class="btn sm" data-act="cancel">Cancel</button></td></tr>`
    : `<tr><td dir="auto">${esc(k.front)}</td><td dir="auto">${esc(k.back)}</td><td class="acts"><button class="btn sm" data-act="edit-card" data-id="${k.id}">Edit</button><button class="btn sm" data-act="del-card" data-id="${k.id}">Delete</button></td></tr>`).join("");
  return `<p><a href="#/" class="back">← All decks</a></p>
    <div class="row between"><div><h1 dir="auto">${esc(d.name)}</h1><p class="muted">${c.total} cards · ${c.due} due · ${c.fresh} new</p></div>
    <button class="btn pri" data-act="study" data-id="${d.id}" ${c.due + c.fresh ? "" : "disabled"}>Study now</button></div>
    <section class="card"><h2>Add a card</h2><form data-form="card"><label>Front (question)<textarea dir="auto" name="front" rows="2" required></textarea></label>
    <label>Back (answer)<textarea dir="auto" name="back" rows="2" required></textarea></label><button class="btn pri">Add card</button></form></section>
    <section class="card"><h2>Add many at once</h2><p class="muted">One card per line: <code>front,back</code>. You can paste from Excel or Google Sheets too.</p>
    <form data-form="bulk"><textarea name="bulk" rows="5" placeholder="water,پانی&#10;book,کتاب"></textarea><div class="row"><button class="btn pri">Import</button><button type="button" class="btn" data-act="export" data-id="${d.id}">Export this deck as CSV</button></div></form></section>
    <section class="card"><h2>Cards</h2>${rows ? `<div class="scroll"><table class="list"><tr><th>Front</th><th>Back</th><th></th></tr>${rows}</table></div>` : `<p class="muted">No cards yet.</p>`}</section>
    <section class="card"><h2>Deck settings</h2><form data-form="deckset" class="row wrapx"><label>Name<input name="name" value="${esc(d.name)}" required maxlength="60"></label>
    <label>Language (for the Listen button)<select name="lang">${langOptions(d.lang)}</select></label><button class="btn">Save</button>
    <button type="button" class="btn danger" data-act="del-deck" data-id="${d.id}">${ui.confirmDel === d.id ? "Click again to delete" : "Delete deck"}</button></form></section>`;
}

function studyView(s, d, flipped, today) {
  const c = s.queue[0], pct = Math.round(s.done / s.total * 100);
  const btns = [0, 1, 2, 3].map(g => `<button class="btn g${g}" data-act="grade" data-g="${g}"><b>${GRADES[g]}</b><small>${preview(c, g, today)} · key ${g + 1}</small></button>`).join("");
  return `<p><a href="#/" class="back">← Stop</a></p>
    <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    <p class="muted center">${esc(d.name)} · ${s.queue.length} left</p>
    <div class="stage"><div class="flip ${flipped ? "on" : ""}"><div class="face front"><span class="tag">Question</span><p dir="auto">${esc(c.front)}</p></div>
    <div class="face back"><span class="tag">Answer</span><p dir="auto">${esc(c.back)}</p></div></div></div>
    <div class="row center"><button class="btn sm" data-act="speak" aria-label="Listen">🔊 Listen</button></div>
    ${flipped ? `<div class="grades">${btns}</div>` : `<div class="row center"><button class="btn pri big" data-act="flip" autofocus>Show answer <small>(Space)</small></button></div>`}`;
}

function summaryView(s, d) {
  const ok = s.reviews ? Math.round((s.reviews - s.counts[0]) / s.reviews * 100) : 0;
  return `<section class="intro center"><h1>${s.reviews ? "Session complete" : "Nothing to study right now"}</h1>
    ${s.reviews ? `<p>You answered ${s.reviews} cards with ${ok}% not forgotten.</p><div class="chips center"><span class="chip">Again ${s.counts[0]}</span><span class="chip">Hard ${s.counts[1]}</span><span class="chip">Good ${s.counts[2]}</span><span class="chip">Easy ${s.counts[3]}</span></div>`
    : `<p>All cards in “${esc(d.name)}” are scheduled for later. Come back tomorrow.</p>`}
    <div class="row center"><a class="btn pri" href="#/">Back to decks</a><a class="btn" href="#/stats">See stats</a></div></section>`;
}

function statsView(S, today) {
  const t = totals(S, today), st = streaks(S.log, today), cells = heat(S.log, today);
  const tile = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`;
  const grid = cells.map((c, i) => `<rect x="${Math.floor(i / 7) * 18}" y="${(i % 7) * 18}" width="14" height="14" rx="3" class="lv${c.count < 0 ? "x" : level(c.count)}"><title>${dayKey(c.day)}: ${Math.max(c.count, 0)} reviews</title></rect>`).join("");
  return `<h1>Your progress</h1><div class="tiles">${tile(st.current, "day streak")}${tile(st.longest, "longest streak")}${tile(t.week, "reviews this week")}${tile(t.recall === null ? "–" : t.recall + "%", "recall rate")}
    ${tile(t.cards, "cards in total")}${tile(t.due, "due today")}${tile(t.mature, "mature cards (21+ days)")}${tile(t.reviews, "reviews, all time")}</div>
    <section class="card"><h2>Last 12 weeks</h2><div class="scroll"><svg viewBox="0 0 214 124" class="heat" role="img" aria-label="Daily review activity for 12 weeks">${grid}</svg></div>
    <p class="muted">Each square is a day, oldest on the left. Darker means more reviews.</p></section>`;
}
