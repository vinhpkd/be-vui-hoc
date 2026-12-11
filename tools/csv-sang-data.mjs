// Chuyển file CSV (lưu từ Excel/Google Sheets, mã UTF-8) thành data/them.js
// Cách dùng:  node tools/csv-sang-data.mjs mau-du-lieu.csv
import fs from "node:fs";
const file = process.argv[2] || "mau-du-lieu.csv";
const text = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
const firstLine = text.split(/\r?\n/)[0];
const SEP = firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";
function parse(s) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === SEP) { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && s[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}
const [head, ...rows] = parse(text);
const H = head.map((h) => h.trim().toLowerCase());
const col = (r, name) => (r[H.indexOf(name)] ?? "").trim();
const list = (s) => (s ? s.split("|").map((x) => x.trim()).filter(Boolean) : undefined);
const out = [];
rows.forEach((r, n) => {
  const lop = col(r, "lop");
  const g = lop.includes("-") ? lop.split("-").map(Number) : Number(lop);
  const item = { m: col(r, "che_do"), g, q: col(r, "cau_hoi") || undefined, b: col(r, "chu_lon").replace(/\\n/g, "\n") || undefined,
    e: col(r, "hinh") || undefined, a: col(r, "dap_an") || undefined, w: list(col(r, "dap_an_sai")), c: list(col(r, "lua_chon_co_dinh")),
    t: list(col(r, "sap_xep")), p: col(r, "ma_bai_doc") || undefined, x: col(r, "giai_thich") || undefined, src: col(r, "nguon") || undefined };
  Object.keys(item).forEach((k) => item[k] === undefined && delete item[k]);
  if (!item.m || (!item.a && !item.t)) { console.warn(`Bỏ qua dòng ${n + 2}: thiếu che_do hoặc dap_an`); return; }
  out.push(item);
});
fs.writeFileSync("data/them.js", "// Tạo tự động từ " + file + "\nwindow.GAME_DATA.questions.push(\n" + out.map((o) => "  " + JSON.stringify(o)).join(",\n") + "\n);\n");
console.log(`Đã ghi ${out.length} câu hỏi vào data/them.js`);
