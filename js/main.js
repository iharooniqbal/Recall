"use strict";
/* Router, event handling and keyboard shortcuts. */
let S = load();
const ui = {session: null, flipped: false, editId: null, confirmDel: null};
const app = $("#app");
const route = () => { const h = location.hash.replace(/^#\/?/, "").split("/"); return {name: h[0] || "home", id: h[1]}; };
const persist = () => { if (!save(S) && !persist.warned) { persist.warned = true; toast("Your browser blocks saving. Download a backup before you leave."); } };

function render() {
  const r = route(), today = dayNum(), d = r.id && findDeck(S, r.id);
  let html;
  if (r.name === "deck") html = d ? deckView(S, d, today, ui) : notFound();
  else if (r.name === "study") {
    if (!d) html = notFound();
    else {
      if (!ui.session || ui.session.deckId !== d.id) ui.session = createSession(d, today, S.settings.newPerSession);
      html = ui.session.queue.length ? studyView(ui.session, d, ui.flipped, today) : summaryView(ui.session, d);
    }
  } else if (r.name === "stats") html = statsView(S, today);
  else html = homeView(S, today);
  app.innerHTML = html;
  document.querySelectorAll(".nav a").forEach(a => a.setAttribute("aria-current", String(a.dataset.r === (r.name === "stats" ? "stats" : "home"))));
  const f = app.querySelector("[autofocus]"); if (f) f.focus({preventScroll: true});
  const ef = $("#ef"); if (ef) ef.focus();
}
const notFound = () => `<section class="intro center"><h1>Deck not found</h1><a class="btn pri" href="#/">Back to decks</a></section>`;
addEventListener("hashchange", () => { ui.session = null; ui.flipped = false; ui.editId = null; ui.confirmDel = null; render(); });

function speak() {
  const s = ui.session, d = findDeck(S, s.deckId), c = s.queue[0];
  if (!("speechSynthesis" in window)) return toast("This browser cannot read text aloud.");
  const u = new SpeechSynthesisUtterance(ui.flipped ? c.back : c.front); u.lang = d.lang;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function grade(g) {
  const s = ui.session, today = dayNum();
  if (!s || !s.queue.length || !ui.flipped) return;
  answer(s, g, today);
  S.log[dayKey(today)] = (S.log[dayKey(today)] || 0) + 1;
  S.stats.reviews++; if (g > 0) S.stats.correct++;
  ui.flipped = false; persist(); render();
}

app.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, id = b.dataset.id, today = dayNum(), d = findDeck(S, route().id);
  if (a === "open") location.hash = "#/deck/" + id;
  else if (a === "study") { if (location.hash === "#/study/" + id) { ui.session = null; render(); } else location.hash = "#/study/" + id; }
  else if (a === "flip") { ui.flipped = true; render(); }
  else if (a === "grade") grade(+b.dataset.g);
  else if (a === "speak") speak();
  else if (a === "samples") { SAMPLES.forEach(x => importRows(addDeck(S, x.name, x.lang), parseCSV(x.csv), today)); persist(); render(); toast("Sample decks added"); }
  else if (a === "backup") { download("recall-backup-" + dayKey(today) + ".json", exportJSON(S), "application/json"); toast("Backup downloaded"); }
  else if (a === "export") { const dk = findDeck(S, id); download(dk.name.replace(/[^\w\-]+/g, "_") + ".csv", toCSV(dk.cards.map(c => [c.front, c.back])), "text/csv"); }
  else if (a === "edit-card") { ui.editId = id; render(); }
  else if (a === "cancel") { ui.editId = null; render(); }
  else if (a === "save-card") { if (updateCard(d, id, $("#ef").value, $("#eb").value)) { ui.editId = null; persist(); render(); } else toast("Both sides need text."); }
  else if (a === "del-card") { removeCard(d, id); persist(); render(); }
  else if (a === "del-deck") { if (ui.confirmDel === id) { removeDeck(S, id); persist(); location.hash = "#/"; } else { ui.confirmDel = id; render(); } }
});
app.addEventListener("submit", e => {
  e.preventDefault(); const f = e.target, k = f.dataset.form, v = n => f.elements[n].value, today = dayNum(), d = findDeck(S, route().id);
  if (k === "deck") { const nd = addDeck(S, v("name"), v("lang")); persist(); location.hash = "#/deck/" + nd.id; }
  else if (k === "card") { if (addCard(d, v("front"), v("back"), today)) { persist(); render(); $("[name=front]").focus(); } }
  else if (k === "bulk") { const n = importRows(d, parseCSV(v("bulk")), today); persist(); render(); toast(n ? n + " cards added" : "No valid lines found. Use front,back on each line."); }
  else if (k === "deckset") { d.name = v("name").trim() || d.name; d.lang = v("lang"); persist(); render(); toast("Saved"); }
});
app.addEventListener("change", e => {
  if (e.target.id !== "bk" || !e.target.files[0]) return;
  const r = new FileReader();
  r.onload = () => { try { S = importJSON(r.result); persist(); render(); toast("Backup restored"); } catch (err) { toast(err.message || "Could not read that file."); } };
  r.readAsText(e.target.files[0]);
});
document.addEventListener("keydown", e => {
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || route().name !== "study" || !ui.session || !ui.session.queue.length) return;
  if (!ui.flipped && (e.key === " " || e.key === "Enter")) { e.preventDefault(); ui.flipped = true; render(); }
  else if (ui.flipped && "1234".includes(e.key) && e.key) grade(+e.key - 1);
});
try { const t = localStorage.getItem("recall:theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) { /* ignore */ }
$("#tg").addEventListener("click", () => {
  const el = document.documentElement, dark = el.dataset.theme === "dark" || (!el.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches), n = dark ? "light" : "dark";
  el.dataset.theme = n; try { localStorage.setItem("recall:theme", n); } catch (e) { /* ignore */ }
});
render();
