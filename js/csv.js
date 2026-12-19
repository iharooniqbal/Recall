"use strict";
/* Reads and writes CSV or tab-separated text, including quoted cells and line breaks inside quotes. */
function parseCSV(text) {
  const first = text.split(/\r?\n/)[0] || "";
  const d = first.includes("\t") ? "\t" : first.includes(",") ? "," : first.includes(";") ? ";" : ",";
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"' && cell === "") q = true;
    else if (ch === d) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim() !== ""));
}
const toCSV = rows => rows.map(r => r.map(c => /[",\n\t;]/.test(c) ? '"' + String(c).replace(/"/g, '""') + '"' : c).join(",")).join("\n");
