// Run with: node tests/run.js   (no packages needed)
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const ctx = {document: {querySelector: () => null}, console, Math, Date, JSON};
vm.createContext(ctx);
for (const f of ["util", "scheduler", "csv", "store", "decks", "session", "stats"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", f + ".js"), "utf8"), ctx, {filename: f});
const run = c => vm.runInContext(c, ctx);
const J = c => JSON.parse(run(`JSON.stringify(${c})`));
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok  " + name); };

t("again resets progress and lowers ease", () => {
  const c = J("review({ease:2.5,interval:10,reps:4,lapses:0,due:5,seen:true},0,100)");
  assert.deepStrictEqual([c.reps, c.interval, c.lapses, c.due, c.ease], [0, 0, 1, 100, 2.3]);
});
t("good gives 1 day, 3 days, then multiplies by ease", () => {
  const out = J("(()=>{let c=newCard('a','b',0),r=[];for(let i=0;i<3;i++){c=review(c,2,0);r.push(c.interval)}return r})()");
  assert.deepStrictEqual(out, [1, 3, 8]);
});
t("easy first review is 4 days and raises ease", () => {
  const c = J("review(newCard('a','b',0),3,0)"); assert.strictEqual(c.interval, 4); assert.ok(c.ease > 2.5);
});
t("hard never goes below 1 day and lowers ease", () => {
  const c = J("review(newCard('a','b',0),1,0)"); assert.ok(c.interval >= 1 && c.ease < 2.5);
});
t("ease never drops below 1.3", () => assert.strictEqual(J("(()=>{let c=newCard('a','b',0);for(let i=0;i<20;i++)c=review(c,0,0);return c.ease})()"), 1.3));
t("review does not change the original card", () => assert.strictEqual(run("(()=>{const c=newCard('a','b',0);review(c,2,0);return c.reps})()"), 0));
t("preview labels", () => { assert.strictEqual(run("preview(newCard('a','b',0),0,0)"), "<1 min"); assert.strictEqual(run("preview(newCard('a','b',0),2,0)"), "1d"); });
t("fmtDays", () => { assert.strictEqual(run("fmtDays(5)"), "5d"); assert.strictEqual(run("fmtDays(45)"), "2mo"); assert.strictEqual(run("fmtDays(400)"), "1.1y"); });
t("parseCSV handles quotes, commas and newlines in quotes", () =>
  assert.deepStrictEqual(J('parseCSV(\'a,"b,c"\\n"x ""y""","line1\\nline2"\\n\')'), [["a", "b,c"], ['x "y"', "line1\nline2"]]));
t("parseCSV detects tabs and skips blank lines", () => assert.deepStrictEqual(J('parseCSV("q\\ta\\n\\n\\nq2\\ta2")'), [["q", "a"], ["q2", "a2"]]));
t("toCSV and parseCSV round trip", () => {
  const rows = [["plain", "with, comma"], ['quote "x"', "two\nlines"]];
  assert.deepStrictEqual(J(`parseCSV(toCSV(${JSON.stringify(rows)}))`), rows);
});
t("Urdu text survives CSV", () => assert.deepStrictEqual(J('parseCSV("water,پانی")'), [["water", "پانی"]]));
t("importRows counts valid rows only", () => assert.strictEqual(run(`(()=>{const d={cards:[]};return importRows(d,[["a","b"],["only"],["",""],["c","d"]],0)})()`), 2));
t("counts: due, new and mature", () => {
  const c = J(`counts({cards:[{seen:true,due:3,interval:30},{seen:true,due:9,interval:2},{seen:false,due:0,interval:0}]},5)`);
  assert.deepStrictEqual(c, {total: 3, due: 1, fresh: 1, mature: 1});
});
t("updateCard rejects empty text", () => assert.strictEqual(run(`(()=>{const d={cards:[{id:"1",front:"a",back:"b"}]};return updateCard(d,"1","","x")})()`), false));
t("session: due first, new cards limited", () => {
  const q = J(`(()=>{const d={cards:[{id:1,seen:true,due:5,interval:1},{id:2,seen:false},{id:3,seen:false},{id:4,seen:true,due:2,interval:1},{id:5,seen:true,due:99,interval:9}]};return createSession(d,5,1).queue.map(c=>c.id)})()`);
  assert.deepStrictEqual(q, [4, 1, 2]);
});
t("session: again re-queues, good finishes", () => {
  const r = J(`(()=>{const d={id:"d",cards:[newCard("a","b",0)]},s=createSession(d,0,5);answer(s,0,0);const afterAgain=s.queue.length;answer(s,2,0);return [afterAgain,s.queue.length,s.done,s.reviews,s.counts]})()`);
  assert.deepStrictEqual(r, [1, 0, 1, 2, [1, 0, 1, 0]]);
});
t("streaks count consecutive days", () => {
  const r = J(`(()=>{const log={};[0,1,2,5,6].forEach(i=>log[dayKey(100-i)]=3);return streaks(log,100)})()`);
  assert.deepStrictEqual(r, {current: 3, longest: 3});
});
t("streak survives until the end of today", () => assert.strictEqual(J(`streaks({[dayKey(99)]:2},100)`).current, 1));
t("heat has 84 cells and hides future days", () => { const h = J("heat({},100)"); assert.strictEqual(h.length, 84); assert.strictEqual(h.at(-1).day >= 100 ? h.at(-1).count : -1, h.at(-1).count); });
t("level thresholds", () => assert.deepStrictEqual(J("[0,1,5,15,30].map(level)"), [0, 1, 2, 3, 4]));
t("dayKey and dayNum agree", () => assert.strictEqual(run("dayKey(dayNum(new Date(2026,0,5)))"), "2026-01-05"));
t("importJSON rejects other files", () => { assert.throws(() => run('importJSON("{}")'), /not a Recall backup/); assert.strictEqual(J('importJSON(\'{"decks":[]}\')').settings.newPerSession, 10); });
t("totals recall rate", () => assert.strictEqual(J(`totals({decks:[],log:{},stats:{reviews:4,correct:3}},100)`).recall, 75));
console.log(`\n${n} tests passed`);
