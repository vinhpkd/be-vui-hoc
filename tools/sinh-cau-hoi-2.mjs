// Đợt bổ sung 2 → data/bo-sung-2.js  (chạy: node tools/sinh-cau-hoi-2.mjs)
// Câu Toán: số được chọn ngẫu nhiên (cố định theo seed), đáp án do máy tính tính.
import fs from "node:fs";

let seed = 16122026;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const rnd = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (a) => a[Math.floor(rand() * a.length)];
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = (a) => [...new Set(a)];
const Q = [], P = {}, KEYS = new Set();
const add = (o) => { const k = JSON.stringify([o.m, o.p, o.q, o.b, o.e, o.a, o.t]); if (KEYS.has(k)) return false; KEYS.add(k); Q.push(o); return true; };
const fmt = (n) => { const neg = n < 0; n = Math.abs(Math.round(n * 1000) / 1000); let [i, d] = n.toFixed(3).split("."); d = d.replace(/0+$/, ""); i = i.replace(/\B(?=(\d{3})+(?!\d))/g, " "); return (neg ? "-" : "") + i + (d ? "," + d : ""); };
const r3 = (x) => Math.round(x * 1000) / 1000;
function wrongNums(v, extra = [], n = 3) {
  const dec = !Number.isInteger(v);
  const c = [...extra, ...(dec ? [v + 0.1, v - 0.1, v * 10, v / 10, v + 1] : [v + 1, v - 1, v + 10, v - 10, v + 2, v - 2, v + 100])];
  const out = uniq(c.map(r3).filter((x) => x >= 0 && x !== v));
  return out.slice(0, n);
}
const num = (o) => { const v = o.v; return { ...o, a: (o.pre || "") + fmt(v) + (o.u ? " " + o.u : ""), w: wrongNums(v, o.extra || []).map((x) => (o.pre || "") + fmt(x) + (o.u ? " " + o.u : "")) }; };
const addNum = (m, g, o) => { const { v, u, pre, extra, ...rest } = num(o); add({ m, g, ...rest }); };

/* ===================================================================
   TOÁN — LUYỆN ĐỀ (on-thi): các dạng bài theo lớp
   =================================================================== */
// Lớp 1
for (let i = 0; i < 25; i++) {
  const a = rnd(10, 99), b = rnd(10, 99);
  if (a === b) continue;
  add({ m: "on-thi", g: 1, b: `${a} ? ${b}`, q: "Chọn dấu thích hợp:", c: ["<", "=", ">"], a: a < b ? "<" : ">" });
}
for (let i = 0; i < 15; i++) { const n = rnd(11, 98); 
  const c = Math.floor(n / 10), d = n % 10;
  add({ m: "on-thi", g: 1, q: `Số ${n} gồm:`, a: `${c} chục và ${d} đơn vị`, w: uniq([`${d} chục và ${c} đơn vị`, `${c} chục và ${d + 1} đơn vị`, `${c + 1} chục và ${d} đơn vị`]).filter((x) => x !== `${c} chục và ${d} đơn vị`).slice(0, 2) }); }
for (let i = 0; i < 20; i++) {
  const plus = rand() < 0.5; let a, b;
  if (plus) { a = rnd(10, 80); b = rnd(1, 9 - (a % 10) || 1); if ((a % 10) + b > 9) b = 9 - (a % 10); if (b <= 0) b = 10; } else { a = rnd(15, 99); b = rnd(1, a % 10 || 1); }
  const v = plus ? a + b : a - b; addNum("on-thi", 1, { b: `${a} ${plus ? "+" : "−"} ${b} = ?`, v });
}
// Lớp 2
for (let i = 0; i < 20; i++) { const t = pick([2, 5]), k = rnd(1, 10); if (rand() < 0.5) addNum("on-thi", 2, { b: `${t} × ? = ${t * k}`, q: "Số cần điền là:", v: k, extra: [t * k - t] }); else addNum("on-thi", 2, { b: `? : ${t} = ${k}`, q: "Số cần điền là:", v: t * k, extra: [k + t] }); }
for (let i = 0; i < 20; i++) { const a = rnd(25, 99), b = rnd(6, a - 5); const plus = rand() < 0.5; const v = plus ? a + b : a - b; if (v > 100) continue; addNum("on-thi", 2, { b: `${a} ${plus ? "+" : "−"} ${b} = ?`, v, extra: [plus ? v - 10 : v + 10] }); }
for (const [x, u1, u2, k] of [[3, "dm", "cm", 10], [5, "dm", "cm", 10], [7, "dm", "cm", 10], [2, "m", "dm", 10], [4, "m", "dm", 10], [1, "m", "cm", 100], [6, "dm", "cm", 10], [8, "m", "dm", 10], [9, "dm", "cm", 10]]) addNum("on-thi", 2, { q: `${x} ${u1} = ? ${u2}`, v: x * k, u: u2, extra: [x] });
for (const [a, b] of [[45, 30], [60, 25], [38, 47], [72, 19], [56, 44], [83, 17]]) addNum("on-thi", 2, { q: `Một sợi dây dài ${a} cm, sợi thứ hai dài ${b} cm. Cả hai sợi dài bao nhiêu xăng-ti-mét?`, v: a + b, u: "cm", extra: [Math.abs(a - b)] });
for (const [h, s] of [[13, "1 giờ chiều"], [14, "2 giờ chiều"], [16, "4 giờ chiều"], [17, "5 giờ chiều"], [18, "6 giờ tối"], [19, "7 giờ tối"], [21, "9 giờ tối"], [22, "10 giờ tối"]]) { const n = +s.split(" ")[0]; add({ m: "on-thi", g: 2, q: `${h} giờ còn gọi là:`, a: s, w: [s.replace(String(n), String(n + 1)), s.replace(String(n), String(h - 10))].filter((x) => x !== s) }); }
// Lớp 3
for (let i = 0; i < 25; i++) { const t = rnd(2, 9), k = rnd(2, 10); const mode = rnd(0, 3);
  if (mode === 0) addNum("on-thi", 3, { b: `${t} × ${k} = ?`, v: t * k, extra: [t * k + t, t * k - t] });
  else if (mode === 1) addNum("on-thi", 3, { b: `${t * k} : ${t} = ?`, v: k, extra: [k + 1, t] });
  else if (mode === 2) addNum("on-thi", 3, { b: `? × ${t} = ${t * k}`, q: "Số cần điền là:", v: k, extra: [t * k - t] });
  else addNum("on-thi", 3, { b: `? : ${t} = ${k}`, q: "Số cần điền là:", v: t * k, extra: [k + t, t * k + t] }); }
for (let i = 0; i < 10; i++) { const n = rnd(101, 989); addNum("on-thi", 3, { q: `Làm tròn số ${n} đến hàng chục được:`, v: Math.round(n / 10) * 10, extra: [Math.floor(n / 10) * 10 === Math.round(n / 10) * 10 ? Math.ceil(n / 10) * 10 : Math.floor(n / 10) * 10, Math.round(n / 100) * 100] }); }
for (let i = 0; i < 8; i++) { const n = rnd(1001, 9899); if (n % 100 === 50) continue; addNum("on-thi", 3, { q: `Làm tròn số ${fmt(n)} đến hàng trăm được:`, v: Math.round(n / 100) * 100, extra: [Math.round(n / 10) * 10, Math.round(n / 1000) * 1000] }); }
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
for (const n of [4, 6, 9, 11, 12, 14, 15, 19, 20]) add({ m: "on-thi", g: 3, q: `Số La Mã ${ROMAN[n]} đọc là:`, a: String(n), w: uniq([String(n === 4 ? 6 : n === 6 ? 4 : n === 9 ? 11 : n === 11 ? 9 : n === 14 ? 16 : n === 19 ? 21 : n + 1), String(n + 2), String(n - 1)]).filter((x) => x !== String(n)).slice(0, 3) });
for (let i = 0; i < 10; i++) { const n = rnd(2, 9), k = rnd(2, 9); if (rand() < 0.5) addNum("on-thi", 3, { q: `Gấp ${n} lên ${k} lần được:`, v: n * k, extra: [n + k] }); else addNum("on-thi", 3, { q: `Giảm ${n * k} đi ${k} lần được:`, v: n, extra: [n * k - k] }); }
for (let i = 0; i < 8; i++) { const d = rnd(2, 6), k = rnd(3, 12); addNum("on-thi", 3, { q: `1/${d} của ${d * k} là:`, v: k, extra: [d * k - d, d * k * d > 1000 ? k + 2 : k * 2] }); }
for (let i = 0; i < 8; i++) { const a = rnd(1, 9), b = rnd(0, 9), c = rnd(0, 9); addNum("on-thi", 3, { q: `Số gồm ${a} trăm, ${b} chục và ${c} đơn vị là:`, v: a * 100 + b * 10 + c, extra: [c * 100 + b * 10 + a, a * 100 + c * 10 + b] }); }
for (const [x, u1, u2, k] of [[2, "cm", "mm", 10], [5, "cm", "mm", 10], [3, "kg", "g", 1000], [2, "l", "ml", 1000], [4, "m", "cm", 100], [1, "km", "m", 1000], [6, "cm", "mm", 10], [7, "kg", "g", 1000]]) addNum("on-thi", 3, { q: `${x} ${u1} = ? ${u2}`, v: x * k, u: u2, extra: [x * k / 10, x * k * 10] });
// Lớp 4
for (let i = 0; i < 12; i++) { const n = rnd(100000, 9999999); const s = String(n); const pos = rnd(0, s.length - 2); const dgt = +s[pos]; if (!dgt) continue; const place = s.length - 1 - pos; const v = dgt * 10 ** place; addNum("on-thi", 4, { q: `Giá trị của chữ số ${dgt} trong số ${fmt(n)} là:`, v, extra: [dgt, v / 10, v * 10] }); }
for (let i = 0; i < 10; i++) { const n = rnd(10000, 990000); addNum("on-thi", 4, { q: `Làm tròn số ${fmt(n)} đến hàng nghìn được:`, v: Math.round(n / 1000) * 1000, extra: [Math.round(n / 100) * 100, Math.round(n / 10000) * 10000] }); }
for (let i = 0; i < 10; i++) { const d = rnd(3, 12); let a = rnd(1, d + 4), b = rnd(1, d + 4); if (a === b) b = a + 1; add({ m: "on-thi", g: 4, b: `${a}/${d} ? ${b}/${d}`, q: "Chọn dấu thích hợp:", c: ["<", "=", ">"], a: a < b ? "<" : ">", x: "Hai phân số cùng mẫu: phân số nào có tử lớn hơn thì lớn hơn." }); }
for (let i = 0; i < 6; i++) { const t = rnd(1, 9); let d1 = rnd(2, 12), d2 = rnd(2, 12); if (d1 === d2) d2 = d1 + 1; add({ m: "on-thi", g: 4, b: `${t}/${d1} ? ${t}/${d2}`, q: "Chọn dấu thích hợp:", c: ["<", "=", ">"], a: d1 < d2 ? ">" : "<", x: "Hai phân số cùng tử: phân số nào có mẫu bé hơn thì lớn hơn." }); }
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
for (let i = 0; i < 12; i++) { let a = rnd(1, 9), b = rnd(a + 1, 12); const g0 = gcd(a, b); a /= g0; b /= g0; const k = rnd(2, 6); add({ m: "on-thi", g: 4, q: `Rút gọn phân số ${a * k}/${b * k} được:`, a: `${a}/${b}`, w: uniq([`${a * k}/${b}`, `${a}/${b * k}`, `${a + 1}/${b}`, `${a * k / gcd(a * k, 2) }/${b * k / gcd(a * k, 2)}`]).filter((x) => x !== `${a}/${b}` && !(x.split("/")[0] * b === a * x.split("/")[1])).slice(0, 3) }); }
for (const [n, d] of [[234, 2], [345, 5], [729, 9], [1250, 5], [3456, 3], [507, 3], [810, 9], [4002, 2]]) { const opts = [2, 3, 5, 9]; const ok = opts.filter((k) => n % k === 0); const no = opts.filter((k) => n % k !== 0); if (!no.length) continue; add({ m: "on-thi", g: 4, q: `Số ${fmt(n)} chia hết cho số nào dưới đây?`, a: String(d), w: no.map(String).slice(0, 3), x: `Dấu hiệu chia hết cho ${d}.` }); }
for (const [x, u1, u2, k] of [[3, "tấn", "kg", 1000], [5, "tạ", "kg", 100], [2, "yến", "kg", 10], [4, "phút", "giây", 60], [2, "thế kỉ", "năm", 100], [3, "m²", "dm²", 100], [7, "tạ", "kg", 100], [6, "tấn", "tạ", 10]]) addNum("on-thi", 4, { q: `${x} ${u1} = ? ${u2}`, v: x * k, u: u2, extra: [x * k / 10, x * k * 10] });
for (let i = 0; i < 8; i++) { const n = rnd(3, 5); const arr = Array.from({ length: n }, () => rnd(10, 90)); const s = arr.reduce((a, b) => a + b, 0); const fix = s % n; arr[0] -= fix; const avg = (s - fix) / n; addNum("on-thi", 4, { q: `Trung bình cộng của các số ${arr.join(", ")} là:`, v: avg, extra: [s - fix] }); }
// Lớp 5
for (let i = 0; i < 10; i++) { const a = rnd(1, 99), b = rnd(1, 99); const x = a + b / 100; const y = pick([r3(x + 0.1), r3(x - 0.01), r3(a + (b % 10) / 10), r3(x + 0.09)]); if (x === y || y < 0) continue; add({ m: "on-thi", g: 5, b: `${fmt(x)} ? ${fmt(y)}`, q: "Chọn dấu thích hợp:", c: ["<", "=", ">"], a: x < y ? "<" : ">" }); }
for (const [t, d] of [[7, 10], [25, 100], [3, 100], [125, 1000], [9, 10], [45, 100], [8, 1000], [36, 10]]) addNum("on-thi", 5, { q: `Phân số thập phân ${t}/${d} viết dưới dạng số thập phân là:`, v: t / d, extra: [t / d * 10, t / d / 10] });
for (let i = 0; i < 12; i++) { const x = rnd(11, 9999) / 100; const k = pick([10, 100, 1000, 0.1, 0.01]); const v = r3(x * k); if (k < 1) addNum("on-thi", 5, { b: `${fmt(x)} × ${fmt(k)} = ?`, v, extra: [r3(x / k), r3(x * k * 10)] }); else addNum("on-thi", 5, { b: `${fmt(x)} × ${k} = ?`, v, extra: [r3(x / k), r3(v / 10)] }); }
for (let i = 0; i < 10; i++) { const tot = pick([20, 25, 40, 50, 80, 200, 400, 500]); const p = pick([10, 20, 25, 30, 40, 50, 60, 75]); const v = tot * p / 100; if (!Number.isInteger(v)) continue; addNum("on-thi", 5, { q: `${p}% của ${tot} là:`, v, extra: [tot - v, p] }); }
for (let i = 0; i < 8; i++) { const a = pick([2, 3, 4, 5, 6, 8, 9, 12]), b = pick([4, 5, 8, 10, 20, 25, 40, 50]); if (a >= b) continue; const v = a / b * 100; if (!Number.isInteger(v)) continue; addNum("on-thi", 5, { q: `Tỉ số phần trăm của ${a} và ${b} là:`, v, u: "%", extra: [b / a * 100, v / 10].filter(Number.isFinite) }); }
for (const [x, u1, u2, k] of [[2.5, "km", "m", 1000], [3.4, "m", "cm", 100], [1.25, "kg", "g", 1000], [0.5, "giờ", "phút", 60], [1.5, "giờ", "phút", 60], [2.3, "tấn", "kg", 1000], [4.5, "ha", "m²", 10000], [0.75, "m", "cm", 100]]) addNum("on-thi", 5, { q: `${fmt(x)} ${u1} = ? ${u2}`, v: r3(x * k), u: u2, extra: [r3(x * k / 10), r3(x * k * 10)] });
for (const [v0, u0, k, u1] of [[350, "m", 1000, "km"], [45, "cm", 100, "m"], [750, "g", 1000, "kg"], [5, "dm", 10, "m"], [2500, "kg", 1000, "tấn"], [80, "cm", 100, "m"]]) addNum("on-thi", 5, { q: `${v0} ${u0} = ? ${u1}`, v: r3(v0 / k), u: u1, extra: [r3(v0 / k * 10), r3(v0 / k / 10)] });

/* ===================================================================
   TOÁN — CÓ LỜI VĂN theo mẫu (số ngẫu nhiên, đáp án tính máy)
   =================================================================== */
const NAMES = ["An", "Bình", "Chi", "Dũng", "Hà", "Khôi", "Lan", "Mai", "Minh", "Nam", "Ngọc", "Phúc", "Quân", "Thảo", "Trang", "Vy"];
const LVT = {
  1: [
    () => { const a = rnd(2, 6), b = rnd(1, 9 - a); return [`${pick(NAMES)} có ${a} quả bóng, mẹ mua thêm ${b} quả. Có tất cả bao nhiêu quả bóng?`, a + b, `${a} + ${b}`, [Math.abs(a - b)], "⚽"]; },
    () => { const a = rnd(5, 10), b = rnd(1, a - 1); return [`Trên cây có ${a} con chim, ${b} con bay đi. Còn lại bao nhiêu con chim?`, a - b, `${a} − ${b}`, [a + b], "🐦"]; },
    () => { const a = rnd(1, 5) * 10, b = rnd(1, 4) * 10; return [`Lớp em gấp được ${a} ngôi sao, lớp bên gấp được ${b} ngôi sao. Cả hai lớp gấp được bao nhiêu ngôi sao?`, a + b, `${a} + ${b}`, [Math.abs(a - b)], "⭐"]; },
    () => { const a = rnd(20, 99), b = rnd(1, a % 10 || 1); return [`Thư viện có ${a} quyển truyện, các bạn mượn ${b} quyển. Thư viện còn lại bao nhiêu quyển truyện?`, a - b, `${a} − ${b}`, [a + b], "📚"]; },
    () => { const c = rnd(1, 7), b = rnd(1, 9); return [`Có ${c} chục quả trứng và ${b} quả trứng lẻ. Có tất cả bao nhiêu quả trứng?`, c * 10 + b, `${c * 10} + ${b}`, [c + b], "🥚"]; }
  ],
  2: [
    () => { const a = rnd(25, 60), b = rnd(15, 39); return [`Bao thứ nhất có ${a} kg gạo, bao thứ hai có ${b} kg gạo. Cả hai bao có bao nhiêu ki-lô-gam gạo?`, a + b, `${a} + ${b}`, [a - b], "🌾", "kg"]; },
    () => { const a = rnd(50, 95), b = rnd(16, 45); return [`Cửa hàng có ${a} chiếc áo, đã bán ${b} chiếc. Cửa hàng còn lại bao nhiêu chiếc áo?`, a - b, `${a} − ${b}`, [a + b], "👕"]; },
    () => { const a = rnd(20, 60), b = rnd(5, 25); return [`Tổ Một trồng được ${a} cây, tổ Hai trồng nhiều hơn tổ Một ${b} cây. Tổ Hai trồng được bao nhiêu cây?`, a + b, `${a} + ${b}`, [a - b], "🌳"]; },
    () => { const a = rnd(30, 80), b = rnd(5, 25); return [`Thùng to có ${a} lít nước, thùng nhỏ có ít hơn thùng to ${b} lít. Thùng nhỏ có bao nhiêu lít nước?`, a - b, `${a} − ${b}`, [a + b], "🪣", "lít"]; },
    () => { const t = pick([2, 5]), k = rnd(3, 10); return [`Mỗi ${t === 2 ? "đôi đũa có 2 chiếc" : "bông hoa có 5 cánh"}. ${k} ${t === 2 ? "đôi đũa có bao nhiêu chiếc" : "bông hoa có bao nhiêu cánh"}?`, t * k, `${t} × ${k}`, [t + k], t === 2 ? "🥢" : "🌸"]; },
    () => { const t = pick([2, 5]), k = rnd(3, 10); return [`Có ${t * k} học sinh chia đều thành ${t} nhóm. Mỗi nhóm có mấy học sinh?`, k, `${t * k} : ${t}`, [t * k - t], "🧒"]; }
  ],
  3: [
    () => { const a = rnd(12, 48), k = rnd(3, 6); return [`Mỗi hộp có ${a} chiếc bút. ${k} hộp như thế có bao nhiêu chiếc bút?`, a * k, `${a} × ${k}`, [a + k], "🖊️"]; },
    () => { const k = rnd(3, 9), q = rnd(6, 25); return [`Có ${k * q} quả cam xếp đều vào ${k} rổ. Mỗi rổ có bao nhiêu quả cam?`, q, `${k * q} : ${k}`, [k * q - k], "🍊"]; },
    () => { const a = rnd(3, 12), k = rnd(2, 5); return [`Con ${a} tuổi, tuổi bố gấp ${k + 2} lần tuổi con. Bố bao nhiêu tuổi?`, a * (k + 2), `${a} × ${k + 2}`, [a + k + 2], "👨‍👦", "tuổi"]; },
    () => { const d = pick([2, 3, 4, 5]), k = rnd(10, 40); return [`Một cửa hàng có ${d * k} kg đường, đã bán 1/${d} số đường. Cửa hàng đã bán bao nhiêu ki-lô-gam đường?`, k, `${d * k} : ${d}`, [d * k - k], "🍬", "kg"]; },
    () => { const a = rnd(120, 480), b = rnd(60, 300); return [`Ngày thứ nhất bán được ${a} kg gạo, ngày thứ hai bán được ${b} kg. Cả hai ngày bán được bao nhiêu ki-lô-gam gạo?`, a + b, `${a} + ${b}`, [Math.abs(a - b)], "🌾", "kg"]; },
    () => { const l = rnd(8, 25), w = rnd(3, l - 1); return [`Một mảnh vườn hình chữ nhật dài ${l} m, rộng ${w} m. Chu vi mảnh vườn là bao nhiêu mét?`, (l + w) * 2, `(${l} + ${w}) × 2`, [l * w, l + w], "🏡", "m"]; }
  ],
  4: [
    () => { const s = rnd(30, 90) * 2, d = rnd(2, 20) * 2; return [`Tổng hai số là ${s}, hiệu hai số là ${d}. Số lớn là:`, (s + d) / 2, `(${s} + ${d}) : 2`, [(s - d) / 2], "🧮"]; },
    () => { const s = rnd(30, 90) * 2, d = rnd(2, 20) * 2; return [`Tổng hai số là ${s}, hiệu hai số là ${d}. Số bé là:`, (s - d) / 2, `(${s} − ${d}) : 2`, [(s + d) / 2], "🧮"]; },
    () => { const n = rnd(3, 5), avg = rnd(20, 60), tot = n * avg; return [`${n} xe chở tổng cộng ${tot} bao hàng. Trung bình mỗi xe chở bao nhiêu bao?`, avg, `${tot} : ${n}`, [tot - n], "🚚"]; },
    () => { const a = rnd(1200, 4800), k = rnd(2, 6); return [`Mỗi ngày nhà máy làm được ${fmt(a)} sản phẩm. Trong ${k} ngày nhà máy làm được bao nhiêu sản phẩm?`, a * k, `${fmt(a)} × ${k}`, [a + k], "🏭"]; },
    () => { const l = rnd(12, 40), w = rnd(5, l - 2); return [`Một thửa ruộng hình chữ nhật dài ${l} m, rộng ${w} m. Diện tích thửa ruộng là bao nhiêu mét vuông?`, l * w, `${l} × ${w}`, [(l + w) * 2], "🌾", "m²"]; },
    () => { const p = rnd(3, 9) * 1000, k = rnd(3, 9); return [`Một quyển vở giá ${fmt(p)} đồng. Mua ${k} quyển vở hết bao nhiêu tiền?`, p * k, `${fmt(p)} × ${k}`, [p + k], "📒", "đồng"]; }
  ],
  5: [
    () => { const v = rnd(30, 60), t = pick([1.5, 2, 2.5, 3]); return [`Một ô tô đi với vận tốc ${v} km/giờ trong ${fmt(t)} giờ. Quãng đường ô tô đi được là:`, r3(v * t), `${v} × ${fmt(t)}`, [r3(v / t), v + t], "🚗", "km"]; },
    () => { const t = pick([2, 3, 4, 5]), v = rnd(10, 50); return [`Một người đi quãng đường ${v * t} km hết ${t} giờ. Vận tốc của người đó là:`, v, `${v * t} : ${t}`, [v * t * t], "🛵", "km/giờ"]; },
    () => { const tot = pick([200, 300, 400, 500, 600, 800]), p = pick([15, 20, 25, 35, 40, 45]); return [`Một cửa hàng có ${tot} kg gạo, đã bán ${p}% số gạo. Cửa hàng đã bán bao nhiêu ki-lô-gam gạo?`, tot * p / 100, `${tot} × ${p} : 100`, [tot - tot * p / 100], "🏪", "kg"]; },
    () => { const a = rnd(6, 20), h = rnd(4, 15); return [`Một mảnh đất hình tam giác có đáy ${a} m, chiều cao ${h} m. Diện tích mảnh đất là:`, a * h / 2, `${a} × ${h} : 2`, [a * h], "📐", "m²"]; },
    () => { const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return [`Một bể nước hình hộp chữ nhật dài ${a} dm, rộng ${b} dm, cao ${c} dm. Bể chứa được bao nhiêu lít nước? (1 dm³ = 1 lít)`, a * b * c, `${a} × ${b} × ${c}`, [(a + b) * 2 * c], "🛁", "lít"]; },
    () => { const k1 = rnd(2, 5), price = rnd(10, 40) * 1000, k2 = rnd(k1 + 1, 9); return [`Mua ${k1} kg cam hết ${fmt(price * k1)} đồng. Mua ${k2} kg cam như thế hết bao nhiêu tiền?`, price * k2, `${fmt(price * k1)} : ${k1} × ${k2}`, [price * k1 + k2], "🍊", "đồng"]; }
  ]
};
for (const g of [1, 2, 3, 4, 5]) for (let i = 0; i < 32; i++) {
  const [q, v, ex, extra, e, u] = pick(LVT[g])();
  addNum("loi-van", g, { q, e, v, u, extra, x: `${ex} = ${fmt(v)}` });
}

/* ===================================================================
   TOÁN — HÌNH HỌC (số ngẫu nhiên)
   =================================================================== */
for (let i = 0; i < 40; i++) {
  const g = pick([3, 3, 4, 4, 5, 5]); const t = rnd(0, 3);
  if (g === 3) {
    const a = rnd(3, 15), b = rnd(2, a - 1);
    if (t === 0) addNum("hinh-hoc", 3, { q: `Chu vi hình vuông cạnh ${a} cm là:`, v: a * 4, u: "cm", extra: [a * a, a * 2], x: `${a} × 4 = ${a * 4}` });
    else if (t === 1) addNum("hinh-hoc", 3, { q: `Diện tích hình vuông cạnh ${a} cm là:`, v: a * a, u: "cm²", extra: [a * 4, a * 2], x: `${a} × ${a} = ${a * a}` });
    else if (t === 2) addNum("hinh-hoc", 3, { q: `Chu vi hình chữ nhật dài ${a} cm, rộng ${b} cm là:`, v: (a + b) * 2, u: "cm", extra: [a * b, a + b], x: `(${a} + ${b}) × 2 = ${(a + b) * 2}` });
    else addNum("hinh-hoc", 3, { q: `Diện tích hình chữ nhật dài ${a} cm, rộng ${b} cm là:`, v: a * b, u: "cm²", extra: [(a + b) * 2, a + b], x: `${a} × ${b} = ${a * b}` });
  } else if (g === 4) {
    const a = rnd(4, 20), h = rnd(3, 15);
    if (t < 2) addNum("hinh-hoc", 4, { q: `Diện tích hình bình hành có độ dài đáy ${a} cm, chiều cao ${h} cm là:`, v: a * h, u: "cm²", extra: [a * h / 2, (a + h) * 2], x: `${a} × ${h} = ${a * h}` });
    else { const m = rnd(2, 10) * 2, n = rnd(2, 12); addNum("hinh-hoc", 4, { q: `Diện tích hình thoi có hai đường chéo ${m} cm và ${n} cm là:`, v: m * n / 2, u: "cm²", extra: [m * n, (m + n) * 2], x: `${m} × ${n} : 2 = ${m * n / 2}` }); }
  } else {
    if (t === 0) { const a = rnd(4, 20), h = rnd(2, 10) * 2; addNum("hinh-hoc", 5, { q: `Diện tích hình tam giác có đáy ${a} cm, chiều cao ${h} cm là:`, v: a * h / 2, u: "cm²", extra: [a * h, a + h], x: `${a} × ${h} : 2 = ${a * h / 2}` }); }
    else if (t === 1) { const r = rnd(1, 10); addNum("hinh-hoc", 5, { q: `Chu vi hình tròn có bán kính ${r} cm là:`, v: r3(r * 2 * 3.14), u: "cm", extra: [r3(r * r * 3.14), r3(r * 3.14)], x: `${r} × 2 × 3,14 = ${fmt(r3(r * 2 * 3.14))}` }); }
    else if (t === 2) { const a = rnd(2, 9); addNum("hinh-hoc", 5, { q: `Thể tích hình lập phương cạnh ${a} cm là:`, v: a ** 3, u: "cm³", extra: [a * a * 6, a * a], x: `${a} × ${a} × ${a} = ${a ** 3}` }); }
    else { const a = rnd(6, 16), b = rnd(2, a - 2), h = rnd(2, 8) * 2; addNum("hinh-hoc", 5, { q: `Diện tích hình thang có hai đáy ${a} cm và ${b} cm, chiều cao ${h} cm là:`, v: (a + b) * h / 2, u: "cm²", extra: [(a + b) * h, a * b], x: `(${a} + ${b}) × ${h} : 2 = ${(a + b) * h / 2}` }); }
  }
}
for (const [g, q, a, w] of [
  [1, "Hình nào không có cạnh thẳng?", "Hình tròn", ["Hình vuông", "Hình tam giác"]], [1, "Hình vuông có mấy cạnh?", "4", ["3", "5"]], [1, "Hình tam giác có mấy cạnh?", "3", ["4", "2"]],
  [1, "Khối nào lăn được dễ nhất?", "Khối cầu", ["Khối lập phương", "Khối hộp chữ nhật"]], [1, "Cái tủ lạnh có dạng khối gì?", "Khối hộp chữ nhật", ["Khối cầu", "Khối lập phương"]],
  [2, "Hình tứ giác có mấy cạnh và mấy đỉnh?", "4 cạnh, 4 đỉnh", ["3 cạnh, 3 đỉnh", "4 cạnh, 3 đỉnh"]], [2, "Cân dùng để đo gì?", "Khối lượng", ["Độ dài", "Thời gian"]],
  [2, "Đồng hồ chỉ 8 giờ 30 phút còn gọi là:", "8 giờ rưỡi", ["9 giờ rưỡi", "8 giờ 3 phút"]], [2, "Đường gấp khúc gồm 4 đoạn, mỗi đoạn 3 cm, dài:", "12 cm", ["7 cm", "34 cm"]],
  [2, "Ca 1 lít và chai 2 lít, cái nào đựng được nhiều nước hơn?", "Chai 2 lít", ["Ca 1 lít", "Bằng nhau"]], [2, "1 tuần lễ có bao nhiêu ngày?", "7 ngày", ["5 ngày", "10 ngày"]],
  [3, "Góc vuông được kiểm tra bằng dụng cụ nào?", "Ê-ke", ["Compa", "Cân"]], [3, "Để vẽ hình tròn, em dùng dụng cụ nào?", "Compa", ["Ê-ke", "Thước dây"]],
  [3, "Hình chữ nhật có mấy góc vuông?", "4", ["2", "3"]], [3, "Trung điểm của đoạn thẳng AB dài 10 cm cách A bao nhiêu xăng-ti-mét?", "5 cm", ["10 cm", "2 cm"]],
  [4, "Hai đường thẳng song song thì:", "Không bao giờ cắt nhau", ["Cắt nhau tại một điểm", "Tạo thành góc vuông"]], [4, "Góc tù là góc:", "Lớn hơn góc vuông, bé hơn góc bẹt", ["Bé hơn góc vuông", "Bằng góc bẹt"]],
  [4, "Hình bình hành có đặc điểm:", "Hai cặp cạnh đối diện song song và bằng nhau", ["Bốn góc vuông", "Bốn cạnh bằng nhau và bốn góc vuông"]], [4, "Thước đo góc dùng để đo gì?", "Số đo góc", ["Độ dài", "Diện tích"]],
  [5, "Hình hộp chữ nhật có mấy mặt?", "6", ["4", "8"]], [5, "Hình lập phương có mấy cạnh?", "12", ["6", "8"]], [5, "Công thức tính diện tích hình tròn là:", "r × r × 3,14", ["r × 2 × 3,14", "d × 3,14"]]
]) add({ m: "hinh-hoc", g, q, a, w });

/* ===================================================================
   TIẾNG VIỆT — LUYỆN TỪ VÀ CÂU (lớp 3-5)
   =================================================================== */
const LT = [
  // Lớp 3: so sánh, kiểu câu, dấu câu, thành phần trả lời câu hỏi
  [3, "Câu nào có hình ảnh so sánh?", "", "Mặt trăng tròn như cái đĩa bạc.", ["Mặt trăng rất tròn.", "Mặt trăng lên cao."]],
  [3, "Trẻ em được so sánh với gì?", "Trẻ em như búp trên cành.", "búp trên cành", ["cành cây", "trẻ em"]],
  [3, "Từ dùng để so sánh trong câu là:", "Mắt bé sáng như sao.", "như", ["sáng", "mắt"]],
  [3, "Sự vật nào được so sánh?", "Tiếng suối trong như tiếng hát xa.", "tiếng suối", ["tiếng hát", "xa"]],
  [3, "Ông trăng được so sánh với gì?", "Ông trăng tròn như quả bóng.", "quả bóng", ["ông trăng", "tròn"]],
  [3, "Cánh đồng lúa được so sánh với gì?", "Cánh đồng lúa vàng như tấm thảm khổng lồ.", "tấm thảm khổng lồ", ["cánh đồng", "lúa vàng"]],
  [3, "Những đám mây được so sánh với gì?", "Những đám mây trắng như bông.", "bông", ["mây", "trắng"]],
  [3, "Mặt hồ được so sánh với gì?", "Mặt hồ phẳng lặng như tấm gương.", "tấm gương", ["mặt hồ", "phẳng lặng"]],
  [3, "Hình ảnh so sánh trong câu là:", "Ông mặt trời đỏ rực như quả cầu lửa.", "ông mặt trời – quả cầu lửa", ["ông mặt trời – đỏ rực", "quả cầu – lửa"]],
  [3, "Câu nào là câu hỏi?", "", "Bạn đã làm bài tập chưa?", ["Bạn đã làm bài tập.", "Bạn làm bài tập đi!"]],
  [3, "Câu nào là câu khiến?", "", "Em hãy đóng cửa lại!", ["Em đã đóng cửa.", "Em có đóng cửa không?"]],
  [3, "Câu nào là câu cảm?", "", "Ôi, bông hoa đẹp quá!", ["Bông hoa này màu đỏ.", "Bông hoa này của ai?"]],
  [3, "Câu nào là câu kể?", "", "Bố em là kĩ sư.", ["Bố em là ai?", "Bố em giỏi quá!"]],
  [3, "Câu này là câu gì?", "Bạn có thích đọc truyện không?", "Câu hỏi", ["Câu kể", "Câu cảm", "Câu khiến"], true],
  [3, "Câu này là câu gì?", "Các em hãy giữ trật tự!", "Câu khiến", ["Câu kể", "Câu hỏi", "Câu cảm"], true],
  [3, "Câu này là câu gì?", "Chà, con mèo xinh quá!", "Câu cảm", ["Câu kể", "Câu hỏi", "Câu khiến"], true],
  [3, "Câu này là câu gì?", "Mùa thu, trời trong xanh.", "Câu kể", ["Câu hỏi", "Câu cảm", "Câu khiến"], true],
  [3, "Câu này là câu gì?", "Mẹ ơi, mẹ đi đâu đấy?", "Câu hỏi", ["Câu kể", "Câu cảm", "Câu khiến"], true],
  [3, "Câu này là câu gì?", "Đừng chạy nhảy trong lớp!", "Câu khiến", ["Câu kể", "Câu hỏi", "Câu cảm"], true],
  [3, "Cuối câu hỏi, em đặt dấu gì?", "", "Dấu chấm hỏi (?)", ["Dấu chấm (.)", "Dấu phẩy (,)"]],
  [3, "Cuối câu cảm thường đặt dấu gì?", "", "Dấu chấm than (!)", ["Dấu chấm hỏi (?)", "Dấu hai chấm (:)"]],
  [3, "Dấu hai chấm trong câu dùng để làm gì?", "Mẹ dặn em: “Con nhớ học bài nhé!”", "Báo hiệu lời nói của nhân vật", ["Kết thúc câu", "Ngăn cách các từ cùng loại"]],
  [3, "Dấu phẩy trong câu dùng để làm gì?", "Vườn nhà em có cam, quýt, bưởi.", "Ngăn cách các từ cùng chỉ sự vật", ["Kết thúc câu", "Báo hiệu lời nói"]],
  [3, "Câu nào đặt dấu phẩy đúng?", "", "Hôm nay, em được đi chơi công viên.", ["Hôm nay em, được đi chơi công viên.", "Hôm nay em được đi chơi, công viên."]],
  [3, "Tên riêng nào viết đúng?", "", "Việt Nam", ["việt Nam", "Việt nam"]],
  [3, "Tên riêng nào viết đúng?", "", "Hà Nội", ["hà Nội", "Hà nội"]],
  [3, "Từ nào chỉ đặc điểm?", "", "chăm chỉ", ["học bài", "bàn ghế"]],
  [3, "Từ nào chỉ hoạt động?", "", "nhảy dây", ["đỏ thắm", "sân trường"]],
  [3, "Từ nào chỉ sự vật?", "", "dòng sông", ["chảy", "trong xanh"]],
  [3, "Từ nào chỉ tình cảm gia đình?", "", "yêu thương", ["chạy nhảy", "bàn học"]],
  [3, "Từ nào chỉ người làm việc trong trường học?", "", "thầy giáo", ["bác sĩ", "nông dân"]],
  [3, "Từ nào chỉ màu sắc?", "", "xanh lam", ["tròn xoe", "cao vút"]],
  [3, "Từ nào chỉ hình dáng?", "", "tròn xoe", ["đỏ tươi", "thơm ngát"]],
  [3, "Bộ phận trả lời câu hỏi “Khi nào?” là:", "Sáng nay, lớp em đi tham quan.", "Sáng nay", ["lớp em", "đi tham quan"]],
  [3, "Bộ phận trả lời câu hỏi “Ở đâu?” là:", "Chim hót líu lo trên cành cây.", "trên cành cây", ["Chim", "hót líu lo"]],
  [3, "Bộ phận trả lời câu hỏi “Vì sao?” là:", "Vì trời mưa, em không đi đá bóng.", "Vì trời mưa", ["em", "không đi đá bóng"]],
  [3, "Bộ phận trả lời câu hỏi “Để làm gì?” là:", "Em chăm học để bố mẹ vui lòng.", "để bố mẹ vui lòng", ["Em", "chăm học"]],
  [3, "Bộ phận trả lời câu hỏi “Bằng gì?” là:", "Em vẽ tranh bằng bút màu.", "bằng bút màu", ["Em", "vẽ tranh"]],
  [3, "Từ có nghĩa giống với “to lớn” là:", "", "khổng lồ", ["bé nhỏ", "xinh xắn"]],
  [3, "Từ có nghĩa giống với “chăm chỉ” là:", "", "siêng năng", ["lười biếng", "thông minh"]],
  // Lớp 4: danh từ, động từ, tính từ, chủ ngữ, vị ngữ, trạng ngữ, nhân hoá, dấu câu
  [4, "Từ nào là danh từ riêng?", "", "Hạ Long", ["vịnh", "biển"]],
  [4, "Từ nào là danh từ chung?", "", "thành phố", ["Đà Nẵng", "Huế"]],
  [4, "Các danh từ trong câu là:", "Đàn chim bay qua cánh đồng.", "đàn chim, cánh đồng", ["bay, qua", "đàn chim, bay"]],
  [4, "Động từ trong câu là:", "Bé Lan đang tưới hoa.", "tưới", ["Bé Lan", "hoa"]],
  [4, "Các tính từ trong câu là:", "Bầu trời mùa thu cao và xanh.", "cao, xanh", ["bầu trời, mùa thu", "mùa thu, và"]],
  [4, "Từ nào là động từ?", "", "suy nghĩ", ["thông minh", "quyển sách"]],
  [4, "Từ nào là tính từ?", "", "dịu dàng", ["dạy dỗ", "dòng sông"]],
  [4, "Từ nào là danh từ chỉ hiện tượng tự nhiên?", "", "sấm", ["chạy", "đẹp"]],
  [4, "Từ nào là danh từ chỉ thời gian?", "", "buổi sáng", ["đi học", "sáng sủa"]],
  [4, "Từ nào là tính từ chỉ màu sắc?", "", "tím biếc", ["hoa tím", "tô màu"]],
  [4, "Từ “chạy” trong câu là từ loại gì?", "Đồng hồ chạy đúng giờ.", "Động từ", ["Danh từ", "Tính từ"], true],
  [4, "Từ “hạnh phúc” trong câu là từ loại gì?", "Gia đình em rất hạnh phúc.", "Tính từ", ["Danh từ", "Động từ"], true],
  [4, "Từ “ước mơ” trong câu là từ loại gì?", "Ước mơ của em là trở thành bác sĩ.", "Danh từ", ["Động từ", "Tính từ"], true],
  [4, "Từ “ước mơ” trong câu là từ loại gì?", "Em ước mơ trở thành bác sĩ.", "Động từ", ["Danh từ", "Tính từ"], true],
  [4, "Chủ ngữ trong câu là:", "Những bông hoa phượng nở đỏ rực.", "Những bông hoa phượng", ["nở đỏ rực", "đỏ rực"]],
  [4, "Vị ngữ trong câu là:", "Mẹ em đang nấu cơm trong bếp.", "đang nấu cơm trong bếp", ["Mẹ em", "trong bếp"]],
  [4, "Chủ ngữ trong câu là:", "Trên cành cây, chim sơn ca hót líu lo.", "chim sơn ca", ["Trên cành cây", "hót líu lo"]],
  [4, "Chủ ngữ trong câu là:", "Tiếng chim vang khắp khu rừng.", "Tiếng chim", ["vang khắp", "khu rừng"]],
  [4, "Vị ngữ trong câu là:", "Cô giáo em rất hiền.", "rất hiền", ["Cô giáo em", "Cô giáo"]],
  [4, "Trạng ngữ trong câu là:", "Sáng sớm, bà em ra vườn tưới rau.", "Sáng sớm", ["bà em", "ra vườn tưới rau"]],
  [4, "Trạng ngữ trong câu chỉ gì?", "Nhờ chăm chỉ, Nam đã đạt điểm cao.", "Nguyên nhân", ["Thời gian", "Nơi chốn", "Mục đích"], true],
  [4, "Trạng ngữ trong câu chỉ gì?", "Ở sân trường, các bạn đang chơi đá cầu.", "Nơi chốn", ["Thời gian", "Nguyên nhân", "Mục đích"], true],
  [4, "Trạng ngữ trong câu chỉ gì?", "Để có sức khỏe tốt, em tập thể dục hằng ngày.", "Mục đích", ["Thời gian", "Nơi chốn", "Nguyên nhân"], true],
  [4, "Trạng ngữ trong câu chỉ gì?", "Mùa hè, hoa phượng nở đỏ rực.", "Thời gian", ["Nơi chốn", "Nguyên nhân", "Mục đích"], true],
  [4, "Câu nào có trạng ngữ chỉ thời gian?", "", "Tối qua, em đọc xong cuốn truyện.", ["Em đọc xong cuốn truyện.", "Ở nhà, em đọc truyện."]],
  [4, "Câu nào có trạng ngữ chỉ nơi chốn?", "", "Trong vườn, hoa hồng nở rộ.", ["Mùa xuân, hoa hồng nở rộ.", "Hoa hồng nở rộ."]],
  [4, "Câu nào sử dụng biện pháp nhân hoá?", "", "Chị gió nhẹ nhàng ru cây ngủ.", ["Gió thổi mát rượi.", "Cây cối xanh tốt."]],
  [4, "Sự vật nào được nhân hoá?", "Ông mặt trời vươn vai thức dậy.", "ông mặt trời", ["vươn vai", "thức dậy"]],
  [4, "Từ nào dùng để gọi con vật như gọi người?", "Bác chim gõ kiến đang làm việc chăm chỉ.", "Bác", ["chim", "làm việc"]],
  [4, "Dấu gạch ngang ở đầu dòng dùng để:", "", "Đánh dấu lời nói của nhân vật trong đối thoại", ["Kết thúc câu", "Ngăn cách các từ cùng loại"]],
  [4, "Dấu ngoặc đơn trong câu dùng để:", "Hà Nội (thủ đô của Việt Nam) có nhiều di tích.", "Đánh dấu phần chú thích", ["Đánh dấu lời nói", "Kết thúc câu"]],
  [4, "Tên người nào viết đúng?", "", "Võ Thị Sáu", ["Võ thị Sáu", "võ Thị Sáu"]],
  [4, "Từ nào có tiếng “nhân” mang nghĩa là “người”?", "", "nhân dân", ["nhân hậu", "nhân ái"]],
  [4, "Từ nào có tiếng “trung” mang nghĩa là “một lòng một dạ”?", "", "trung thành", ["trung tâm", "trung thu"]],
  [4, "Từ nào có tiếng “nhân” mang nghĩa là “lòng thương người”?", "", "nhân hậu", ["công nhân", "nhân loại"]],
  // Lớp 5: đại từ, kết từ, câu ghép, đồng âm, nhiều nghĩa, liên kết câu
  [5, "Từ nào là đại từ xưng hô?", "", "chúng tôi", ["bạn bè", "học sinh"]],
  [5, "Đại từ trong câu là:", "Lan rủ tôi đi học, tôi đồng ý ngay.", "tôi", ["Lan", "đi học"]],
  [5, "Từ “nó” trong câu thứ hai thay thế cho từ ngữ nào?", "Con mèo nhà em rất ngoan. Nó thích nằm sưởi nắng.", "con mèo", ["em", "nắng"]],
  [5, "Kết từ trong câu là:", "Em và bạn Lan cùng đi học.", "và", ["cùng", "đi"]],
  [5, "Cặp kết từ trong câu là:", "Vì trời mưa nên đường trơn.", "Vì … nên", ["trời … đường", "mưa … trơn"]],
  [5, "Cặp kết từ “Tuy … nhưng” biểu thị quan hệ gì?", "", "Tương phản", ["Nguyên nhân – kết quả", "Điều kiện – kết quả", "Tăng tiến"], true],
  [5, "Cặp kết từ “Nếu … thì” biểu thị quan hệ gì?", "", "Điều kiện – kết quả", ["Nguyên nhân – kết quả", "Tương phản", "Tăng tiến"], true],
  [5, "Cặp kết từ “Vì … nên” biểu thị quan hệ gì?", "", "Nguyên nhân – kết quả", ["Tương phản", "Điều kiện – kết quả", "Tăng tiến"], true],
  [5, "Cặp kết từ “Không những … mà còn” biểu thị quan hệ gì?", "", "Tăng tiến", ["Nguyên nhân – kết quả", "Tương phản", "Điều kiện – kết quả"], true],
  [5, "Câu nào là câu ghép?", "", "Trời mưa to, đường ngập nước.", ["Trời mưa to.", "Hôm qua trời mưa rất to."]],
  [5, "Câu nào là câu ghép?", "", "Mẹ đi chợ còn em ở nhà trông em bé.", ["Mẹ đi chợ mua rau.", "Mẹ và em đi chợ."]],
  [5, "Câu ghép này có mấy vế câu?", "Vì bạn Nam chăm học nên bạn ấy đạt điểm cao.", "2", ["1", "3"]],
  [5, "Câu này có mấy vế câu?", "Bố đọc báo, mẹ nấu cơm.", "2", ["1", "3"]],
  [5, "Chọn kết từ thích hợp điền vào chỗ trống:", "Trời đã tối ___ bố vẫn chưa về.", "mà", ["nên", "vì"]],
  [5, "Chọn cặp kết từ thích hợp:", "___ em chăm chỉ ___ em sẽ học giỏi.", "Nếu … thì", ["Tuy … nhưng", "Vì … nhưng"]],
  [5, "Từ “đá” trong “con ngựa đá” và “đá bóng” là:", "", "Từ đồng âm", ["Từ nhiều nghĩa", "Từ đồng nghĩa", "Từ trái nghĩa"], true],
  [5, "Từ “chín” trong “lúa chín” và “số chín” là:", "", "Từ đồng âm", ["Từ nhiều nghĩa", "Từ đồng nghĩa", "Từ trái nghĩa"], true],
  [5, "Từ “chân” trong “chân bàn” và “chân người” là:", "", "Từ nhiều nghĩa", ["Từ đồng âm", "Từ đồng nghĩa", "Từ trái nghĩa"], true],
  [5, "Từ “mắt” trong “quả na mở mắt” và “đôi mắt” là:", "", "Từ nhiều nghĩa", ["Từ đồng âm", "Từ đồng nghĩa", "Từ trái nghĩa"], true],
  [5, "Từ “chạy” trong “chạy bộ” và “đồng hồ chạy” là:", "", "Từ nhiều nghĩa", ["Từ đồng âm", "Từ đồng nghĩa", "Từ trái nghĩa"], true],
  [5, "Từ “đầu” trong “đầu làng” được dùng theo:", "", "Nghĩa chuyển", ["Nghĩa gốc"], true],
  [5, "Từ “mũi” trong “mũi dao” được dùng theo:", "", "Nghĩa chuyển", ["Nghĩa gốc"], true],
  [5, "Từ “tay” trong “bàn tay em bé” được dùng theo:", "", "Nghĩa gốc", ["Nghĩa chuyển"], true],
  [5, "Từ “lưỡi” trong “lưỡi liềm” được dùng theo:", "", "Nghĩa chuyển", ["Nghĩa gốc"], true],
  [5, "Từ “miệng” trong “miệng bát” được dùng theo:", "", "Nghĩa chuyển", ["Nghĩa gốc"], true],
  [5, "Từ đồng nghĩa với “hòa bình” là:", "", "thái bình", ["chiến tranh", "hòa thuận"]],
  [5, "Hai câu liên kết với nhau bằng cách nào?", "Hà Nội là thủ đô. Thành phố ấy có nhiều cảnh đẹp.", "Thay thế từ ngữ", ["Lặp từ ngữ", "Dùng từ nối"], true],
  [5, "Hai câu liên kết với nhau bằng cách nào?", "Trời mưa to. Vì vậy, đường rất trơn.", "Dùng từ nối", ["Lặp từ ngữ", "Thay thế từ ngữ"], true],
  [5, "Hai câu liên kết với nhau bằng cách nào?", "Ngôi trường em rất đẹp. Ngôi trường có nhiều cây xanh.", "Lặp từ ngữ", ["Thay thế từ ngữ", "Dùng từ nối"], true],
  [5, "Câu thơ sử dụng biện pháp gì?", "Mặt trời xuống biển như hòn lửa.", "So sánh", ["Nhân hoá", "Điệp từ"], true],
  [5, "Câu thơ sử dụng biện pháp gì?", "Cây dừa xanh toả nhiều tàu\nDang tay đón gió, gật đầu gọi trăng.", "Nhân hoá", ["So sánh", "Điệp từ"], true],
  [5, "Dấu phẩy trong câu ghép dùng để:", "Mặt trời mọc, sương tan dần.", "Ngăn cách các vế câu", ["Ngăn cách trạng ngữ với chủ ngữ", "Kết thúc câu"]],
  [5, "Dấu phẩy trong câu dùng để:", "Sáng nay, em đi học sớm.", "Ngăn cách trạng ngữ với chủ ngữ, vị ngữ", ["Ngăn cách các vế câu ghép", "Ngăn cách các từ cùng loại"]],
  [5, "Từ đồng âm là những từ:", "", "Giống nhau về âm nhưng khác hẳn về nghĩa", ["Khác âm nhưng giống nghĩa", "Có nghĩa trái ngược nhau"]],
  [5, "Từ đồng nghĩa với “siêng năng” là:", "", "cần cù", ["lười nhác", "nhanh nhẹn"]]
];
for (const [g, q, b, a, w, fixed] of LT) add({ m: "ltvc", g, q, ...(b ? { b } : {}), a, ...(fixed ? { c: [a, ...w].sort((x, y) => (x < y ? -1 : 1)) } : { w }) });

/* ===================================================================
   TIẾNG VIỆT — ĐỌC HIỂU (bài soạn thêm, lớp 1-5)
   =================================================================== */
const DH = [
  { id: "be-va-cun", g: 1, title: "Bé và cún con", text: "Bé Hoa có một chú cún con. Cún có bộ lông trắng như bông. Mỗi khi Hoa đi học về, cún chạy ra cổng vẫy đuôi mừng rỡ. Hoa cho cún ăn rồi cùng cún chơi ném bóng. Hoa coi cún như người bạn thân.",
    qs: [["Bé Hoa có con vật gì?", "Một chú cún con", "Một chú mèo", "Một con gà"], ["Bộ lông của cún như thế nào?", "Trắng như bông", "Vàng như nắng", "Đen như than"], ["Khi Hoa đi học về, cún làm gì?", "Chạy ra cổng vẫy đuôi mừng rỡ", "Nằm ngủ", "Sủa thật to"], ["Hoa và cún chơi trò gì?", "Ném bóng", "Trốn tìm", "Nhảy dây"]] },
  { id: "vuon-rau", g: 1, title: "Vườn rau của bà", text: "Sau nhà bà có một vườn rau nhỏ. Vườn có rau cải, rau muống và mấy luống hành xanh mướt. Sáng nào bà cũng ra vườn tưới rau. Bé Tí xách bình nước nhỏ theo bà. Bà khen Tí ngoan. Bữa trưa, cả nhà ăn canh rau bà trồng, ai cũng khen ngon.",
    qs: [["Vườn rau ở đâu?", "Sau nhà bà", "Trước cổng trường", "Ngoài cánh đồng"], ["Vườn có những loại rau gì?", "Rau cải, rau muống, hành", "Su hào, bắp cải", "Cà chua, dưa chuột"], ["Bé Tí giúp bà làm gì?", "Tưới rau", "Nấu cơm", "Nhổ cỏ"], ["Cả nhà nói gì về canh rau?", "Ai cũng khen ngon", "Canh mặn quá", "Không ai thích"]] },
  { id: "chuyen-ra-choi", g: 2, title: "Giờ ra chơi", text: "Tùng! Tùng! Tùng! Tiếng trống ra chơi vang lên. Các bạn ùa ra sân như đàn chim vỡ tổ. Nhóm con trai đá cầu dưới gốc phượng. Nhóm con gái nhảy dây, chơi ô ăn quan. Bạn Tuấn bị ngã, Hà vội chạy đến đỡ bạn dậy. Tiếng cười nói rộn ràng cả sân trường.",
    qs: [["Các bạn ùa ra sân được so sánh với gì?", "Đàn chim vỡ tổ", "Đàn ong", "Dòng nước"], ["Nhóm con trai chơi gì?", "Đá cầu", "Nhảy dây", "Ô ăn quan"], ["Khi Tuấn bị ngã, Hà đã làm gì?", "Chạy đến đỡ bạn dậy", "Đứng nhìn", "Đi mách cô giáo"], ["Từ nào chỉ âm thanh trong bài?", "rộn ràng", "dưới gốc", "nhảy dây"]] },
  { id: "chu-ong", g: 2, title: "Chú ong chăm chỉ", text: "Mùa xuân, hoa nở khắp vườn. Chú ong nâu dậy từ sáng sớm, bay đi tìm mật. Chú bay từ bông hoa cải vàng sang bông hoa bưởi trắng. Bướm rủ ong đi chơi, ong lễ phép nói: “Cảm ơn bạn, tớ phải làm việc đã.” Chiều về, tổ ong đầy ắp mật ngọt.",
    qs: [["Chú ong dậy từ khi nào?", "Từ sáng sớm", "Từ trưa", "Từ chiều"], ["Chú ong bay đi để làm gì?", "Tìm mật", "Tìm bạn chơi", "Tìm nhà mới"], ["Khi bướm rủ đi chơi, ong trả lời thế nào?", "Cảm ơn bạn, tớ phải làm việc đã.", "Đi thôi!", "Tớ không thích bạn."], ["Chú ong là con vật như thế nào?", "Chăm chỉ, lễ phép", "Lười biếng", "Hay nghịch ngợm"]] },
  { id: "cay-phuong", g: 3, title: "Cây phượng già", text: "Ở góc sân trường em có một cây phượng già. Thân cây xù xì, rễ nổi lên mặt đất như những con rắn. Mùa hè, hoa phượng nở đỏ rực như ngọn lửa. Tiếng ve râm ran trên cành báo hiệu một năm học sắp kết thúc. Chúng em nhặt những cánh phượng ép vào trang vở để giữ làm kỉ niệm.",
    qs: [["Thân cây phượng như thế nào?", "Xù xì", "Nhẵn bóng", "Thẳng tắp"], ["Hoa phượng nở được so sánh với gì?", "Ngọn lửa", "Ánh trăng", "Tấm thảm"], ["Tiếng ve báo hiệu điều gì?", "Năm học sắp kết thúc", "Trời sắp mưa", "Mùa xuân đến"], ["Các bạn nhỏ làm gì với cánh phượng?", "Ép vào trang vở làm kỉ niệm", "Vứt đi", "Làm thức ăn"]] },
  { id: "ban-tay-me", g: 3, title: "Bàn tay mẹ", text: "Bàn tay mẹ không mềm mại như bàn tay cô giáo. Bàn tay ấy có những vết chai vì bao năm cày cấy, giặt giũ. Bàn tay mẹ nấu cho em bữa cơm ngon, vá cho em chiếc áo rách. Đêm hè, bàn tay mẹ phe phẩy chiếc quạt nan cho em ngủ. Em yêu bàn tay mẹ biết bao!",
    qs: [["Vì sao bàn tay mẹ có những vết chai?", "Vì bao năm cày cấy, giặt giũ", "Vì mẹ bị đau", "Vì mẹ chơi thể thao"], ["Bàn tay mẹ đã làm gì cho em?", "Nấu cơm, vá áo, quạt cho em ngủ", "Chỉ đi làm ngoài đồng", "Viết thư cho em"], ["Câu cuối bài thể hiện điều gì?", "Tình yêu của em dành cho mẹ", "Em buồn vì mẹ vất vả", "Em muốn đi chơi"], ["Câu “Em yêu bàn tay mẹ biết bao!” là câu gì?", "Câu cảm", "Câu hỏi", "Câu khiến"]] },
  { id: "rua-va-tho", g: 3, title: "Rùa và Thỏ", text: "Thỏ chế giễu Rùa chậm chạp. Rùa bèn thách Thỏ chạy thi. Thỏ cho rằng mình chạy nhanh nên nằm ngủ giữa đường. Rùa thì cứ chậm rãi bò, không nghỉ một phút nào. Khi Thỏ tỉnh dậy thì Rùa đã về tới đích. Thỏ xấu hổ, cúi đầu nhận thua.",
    qs: [["Vì sao Thỏ nằm ngủ giữa đường?", "Vì cho rằng mình chạy nhanh", "Vì Thỏ bị mệt", "Vì trời mưa"], ["Rùa đã làm thế nào để thắng?", "Chậm rãi bò, không nghỉ", "Chạy thật nhanh", "Đi đường tắt"], ["Thỏ cảm thấy thế nào khi thua?", "Xấu hổ", "Vui vẻ", "Tức giận"], ["Câu chuyện khuyên em điều gì?", "Không được chủ quan, kiêu ngạo", "Nên ngủ nhiều", "Chạy nhanh là thắng"]] },
  { id: "dien-bien", g: 4, title: "Những cánh diều tuổi thơ", text: "Chiều chiều, trên bãi thả, đám trẻ mục đồng chúng tôi hò hét nhau thả diều thi. Cánh diều mềm mại như cánh bướm. Chúng tôi vui sướng đến phát dại nhìn lên trời. Tiếng sáo diều vi vu trầm bổng. Sáo đơn, rồi sáo kép, sáo bè… như gọi thấp xuống những vì sao sớm. Cánh diều tuổi thơ đã mang theo bao ước mơ cháy bỏng của chúng tôi.",
    qs: [["Cánh diều được so sánh với gì?", "Cánh bướm", "Cánh chim", "Chiếc lá"], ["Tiếng sáo diều được tả như thế nào?", "Vi vu trầm bổng", "Ầm ầm", "Lạnh lùng"], ["Cánh diều mang theo điều gì của các bạn nhỏ?", "Ước mơ cháy bỏng", "Những nỗi buồn", "Bài tập về nhà"], ["Trạng ngữ trong câu đầu bài chỉ gì?", "Thời gian và nơi chốn", "Nguyên nhân", "Mục đích"]] },
  { id: "hat-giong", g: 4, title: "Những hạt thóc giống", text: "Ngày xưa, có một ông vua muốn tìm người trung thực để truyền ngôi. Vua phát cho mỗi người một thúng thóc giống đã luộc kĩ và hẹn: ai thu được nhiều thóc nhất sẽ được làm vua. Đến hẹn, mọi người chở thóc về nộp, chỉ có chú bé Chôm quỳ tâu: “Tâu bệ hạ, con không làm sao cho thóc nảy mầm được.” Vua mừng rỡ nói: “Thóc đã luộc thì làm sao mọc được. Trung thực là đức tính quý nhất.” Rồi vua truyền ngôi cho Chôm.",
    qs: [["Nhà vua muốn tìm người như thế nào để truyền ngôi?", "Người trung thực", "Người giàu có", "Người khỏe mạnh"], ["Vì sao thóc giống không thể nảy mầm?", "Vì thóc đã được luộc kĩ", "Vì không có nước tưới", "Vì đất xấu"], ["Chú bé Chôm khác mọi người ở điểm nào?", "Dám nói thật dù không có thóc", "Có nhiều thóc nhất", "Không đến nộp thóc"], ["Câu chuyện ca ngợi đức tính gì?", "Trung thực", "Chăm chỉ", "Dũng cảm"]] },
  { id: "tieng-dan", g: 4, title: "Tiếng đàn bầu", text: "Đàn bầu là nhạc cụ dân tộc độc đáo của Việt Nam. Đàn chỉ có một dây nhưng người nghệ nhân có thể chơi được rất nhiều bài hát. Tiếng đàn lúc trầm ấm, lúc ngân nga, lúc tha thiết như lời ru của mẹ. Nghe tiếng đàn bầu, người ta nhớ đến làng quê với lũy tre xanh, cánh cò trắng. Ngày nay, đàn bầu đã được biểu diễn ở nhiều nước trên thế giới.",
    qs: [["Đàn bầu có mấy dây?", "Một dây", "Hai dây", "Sáu dây"], ["Tiếng đàn bầu được so sánh với gì?", "Lời ru của mẹ", "Tiếng chim hót", "Tiếng sấm"], ["Nghe tiếng đàn bầu, người ta nhớ đến gì?", "Làng quê với lũy tre xanh, cánh cò trắng", "Thành phố đông vui", "Biển cả bao la"], ["Danh từ riêng trong bài là:", "Việt Nam", "đàn bầu", "nghệ nhân"]] },
  { id: "con-se", g: 4, title: "Con sẻ", text: "Tôi đi dọc lối vào vườn, con chó chạy trước. Bỗng nó dừng lại, đánh hơi. Tôi nhìn: một con sẻ non mép vàng óng đã rơi từ trên tổ xuống. Con chó chậm rãi lại gần. Bỗng từ trên cây, một con sẻ già lao xuống như hòn đá, xù lông, rít lên tuyệt vọng để che chở cho con. Con chó dừng lại, lùi lùi. Tôi vội gọi con chó và bước đi, lòng đầy thán phục con sẻ nhỏ bé dũng cảm.",
    qs: [["Con chó nhìn thấy gì trên lối đi?", "Một con sẻ non rơi từ trên tổ xuống", "Một quả bóng", "Một con mèo"], ["Con sẻ già đã làm gì?", "Lao xuống che chở cho con", "Bay đi chỗ khác", "Gọi bạn đến giúp"], ["Con sẻ già lao xuống được so sánh với gì?", "Hòn đá", "Mũi tên", "Chiếc lá"], ["Vì sao tác giả thán phục con sẻ?", "Vì sẻ nhỏ bé mà dũng cảm bảo vệ con", "Vì sẻ hót hay", "Vì sẻ bay nhanh"]] },
  { id: "quang-canh", g: 5, title: "Quang cảnh làng mạc ngày mùa", text: "Mùa đông, giữa ngày mùa, làng quê toàn màu vàng – những màu vàng rất khác nhau. Có lẽ bắt đầu từ những đêm sương sa thì bóng tối đã hơi cứng và sáng ngày ra thì trông thấy màu trời có vàng hơn thường khi. Màu lúa chín dưới đồng vàng xuộm lại. Nắng nhạt ngả màu vàng hoe. Những chùm quả xoan vàng lịm. Từng chiếc lá mít vàng ối. Không ai tưởng đến ngày hay đêm, mà chỉ mải miết đi gặt, kéo đá, cắt rạ, chia thóc hợp tác xã.",
    src: "Theo Tô Hoài",
    qs: [["Bao trùm làng quê ngày mùa là màu gì?", "Màu vàng", "Màu xanh", "Màu đỏ"], ["Màu lúa chín được tả bằng từ nào?", "vàng xuộm", "vàng hoe", "vàng lịm"], ["Người dân làng làm gì trong ngày mùa?", "Mải miết đi gặt, kéo đá, cắt rạ, chia thóc", "Nghỉ ngơi ở nhà", "Đi chơi hội"], ["Các từ “vàng xuộm, vàng hoe, vàng lịm” là những từ:", "Đồng nghĩa không hoàn toàn", "Trái nghĩa", "Đồng âm"]] },
  { id: "nguoi-gac-rung", g: 5, title: "Người gác rừng tí hon", text: "Ba của bạn nhỏ làm nghề gác rừng. Một lần, bạn nhỏ đi tuần rừng thì phát hiện có dấu chân người lớn và những cây gỗ to bị chặt. Bạn đoán có kẻ trộm gỗ. Bạn nhỏ lén chạy đi gọi điện báo công an, rồi lấy dây thừng chăng ngang đường để chặn xe. Bọn trộm bị bắt. Bạn nhỏ bị thương nhẹ nhưng rất vui vì đã bảo vệ được rừng.",
    qs: [["Bạn nhỏ phát hiện điều gì khi đi tuần rừng?", "Dấu chân người và cây gỗ to bị chặt", "Một con thú lạ", "Một đám cháy"], ["Bạn nhỏ đã làm gì để bắt bọn trộm?", "Gọi báo công an và chăng dây chặn xe", "Đuổi theo bọn trộm", "Về nhà ngủ"], ["Bạn nhỏ là người như thế nào?", "Thông minh, dũng cảm, yêu rừng", "Nhút nhát", "Hay đùa nghịch"], ["Câu chuyện nhắc em điều gì?", "Phải có ý thức bảo vệ rừng", "Nên đi chơi trong rừng một mình", "Chặt cây để làm nhà"]] },
  { id: "chuyen-mot-khu", g: 5, title: "Chuyện một khu vườn nhỏ", text: "Bé Thu rất khoái ra ban công ngồi với ông nội, nghe ông rủ rỉ giảng về từng loài cây. Cây quỳnh lá dày, giữ được nước. Cây hoa ti gôn thò những cái râu ra, theo gió mà ngọ nguậy như những cái vòi voi bé xíu. Một sớm chủ nhật, Thu phát hiện một chú chim lông xanh sà xuống cành lựu. Ông nói: “Đúng rồi! Đất lành chim đậu, có gì lạ đâu hả cháu?”",
    src: "Theo Vân Long",
    qs: [["Bé Thu thích ra ban công để làm gì?", "Ngồi nghe ông giảng về từng loài cây", "Ngắm xe cộ", "Chơi búp bê"], ["Râu cây hoa ti gôn được so sánh với gì?", "Những cái vòi voi bé xíu", "Những sợi chỉ", "Những con rắn"], ["Chú chim lông xanh đậu ở đâu?", "Cành lựu", "Cây quỳnh", "Mái nhà"], ["Câu “Đất lành chim đậu” có ý nghĩa gì?", "Nơi tốt đẹp, bình yên sẽ có người tìm đến", "Chim thích đất ướt", "Đất nhiều chim thì đẹp"]] },
  { id: "mua-thu", g: 5, title: "Mùa thu Hà Nội", text: "Hà Nội vào thu, bầu trời trong xanh và cao vời vợi. Gió heo may se lạnh thổi nhẹ trên những con phố. Hương hoa sữa nồng nàn lan tỏa khắp nơi. Những gánh hàng rong chở đầy hoa cúc vàng, cốm xanh đi khắp phố phường. Hồ Gươm phẳng lặng như tấm gương soi bóng tháp Rùa cổ kính. Mùa thu Hà Nội đẹp dịu dàng, khiến ai đi xa cũng nhớ.",
    qs: [["Bầu trời Hà Nội mùa thu được tả như thế nào?", "Trong xanh và cao vời vợi", "Âm u, nhiều mây", "Đỏ rực"], ["Gió mùa thu được gọi là gì?", "Gió heo may", "Gió Lào", "Gió bấc"], ["Hồ Gươm được so sánh với gì?", "Tấm gương", "Tấm thảm", "Dải lụa"], ["Từ “nồng nàn” trong bài tả điều gì?", "Hương hoa sữa", "Màu trời", "Tiếng gió"]] }
];
for (const p of DH) {
  P[p.id] = { g: p.g, title: p.title, src: p.src || "Bài soạn thêm", text: p.text };
  for (const [q, a, ...w] of p.qs) add({ m: "doc-hieu", p: p.id, q, a, w });
}

/* ===================================================================
   TIẾNG VIỆT — các trò khác bổ sung
   =================================================================== */
// Điền chữ
const PAIR = { l: ["n"], n: ["l"], s: ["x"], x: ["s"], ch: ["tr"], tr: ["ch"], r: ["d", "gi"], d: ["gi", "r"], gi: ["d", "r"], c: ["k"], k: ["c"], g: ["gh"], gh: ["g"], ng: ["ngh"], ngh: ["ng"] };
for (const s of ("[n]on xanh|[l]ung lay|[n]ắng sớm|[l]ặng yên|[n]ết na|[l]ung tung|[n]ũng nịu|[l]ạc đà|quả [l]ê|con [n]ai|[l]ời nói|[n]ông dân|" +
  "[s]ửa soạn|[x]ót xa|[s]áng sủa|[x]ôn xao|[s]ẵn sàng|[x]ao xuyến|[s]uối reo|[x]ây nhà|cây [s]en|[x]ích đu|" +
  "[ch]ăn bò|[tr]ời xanh|[ch]ong chóng|[tr]ống trường|[ch]ào hỏi|[tr]ăng sáng|[ch]im sẻ|[tr]ái cây|[ch]ổi quét|[tr]ẻ em|" +
  "[r]eo hò|[d]òng nước|[gi]ọt sương|[r]ừng cây|[d]ịu ngọt|[gi]ặt giũ|[r]u ngủ|[d]ạo chơi|[gi]àn hoa|[r]ửa tay|" +
  "[k]ì lạ|[c]ỏ non|[k]iến thức|[c]ơn mưa|[gh]i chép|[g]ỗ lim|[ngh]ĩ ngợi|[ng]ọn đèn|[ngh]ề nghiệp|[ng]oan ngoãn").split("|")) {
  const m = s.match(/\[([^\]]+)\]/); add({ m: "dien-chu", g: [2, 3], b: s.replace(m[0], "…"), a: m[1], w: PAIR[m[1]], x: s.replace(m[0], m[1]) });
}
// Chọn từ viết đúng
const CT = {
  2: "ngôi sao|ngôi xao|nghôi sao; cái chổi|cái trổi|cái chỗi; leo trèo|neo trèo|leo chèo; con nhện|con nhệnh|con nhiện; rau muống|rau muốn|râu muống; bánh chưng|bánh trưng|bánh chưn; nghỉ hè|ngỉ hè|nghĩ hè; yên tĩnh|iên tĩnh|yên tỉnh",
  3: "dịu dàng|giịu giàng|dịu giàng; chăm sóc|chăm xóc|trăm sóc; lấp lánh|nấp lánh|lấp nánh; trò chuyện|chò chuyện|trò truyện; sương sớm|xương sớm|sương xớm; giọt mưa|dọt mưa|giọt mưu; nhút nhát|nhúc nhát|nhút nhác; ríu rít|díu dít|ríu rích; xuất sắc|suất sắc|xuất xắc; khuyên răn|khuyên dăn|khiên răn",
  4: "trung thành|chung thành|trung thàn; sáng tạo|xáng tạo|sáng tạu; quyết tâm|quiết tâm|quyết tăm; giữ gìn|dữ gìn|giữ dìn; chuyên cần|truyên cần|chuyên cầng; xinh xắn|xin xắn|xinh sắn; nghiêng ngả|ngiêng ngả|nghiêng nghả; lạc quan|nạc quan|lạc quang; bổ ích|bỗ ích|bổ ít; khúc khích|khút khích|khúc khít",
  5: "sừng sững|xừng xững|sừng sửng; ngoằn ngoèo|ngoằng ngoèo|ngằn ngoèo; xao xuyến|xao suyến|sao xuyến; khuyến khích|khuyến khít|khiến khích; uyên bác|iên bác|uyên bát; chót vót|trót vót|chót dót; rạo rực|dạo dực|rạo dực; thấp thoáng|thấp thoán|thấp thoắng; giản dị|giảng dị|dản dị; lấp ló|nấp ló|lấp nó"
};
for (const g of Object.keys(CT)) for (const t of CT[g].split("; ")) { const [a, ...w] = t.split("|"); add({ m: "chinh-ta", g: +g, a, w: w.filter((x) => x !== a) }); }
// Phân loại từ
const PL = { "Sự vật": "cầu vồng|con thuyền|cái nón|bức tranh|chiếc diều|bông lúa|ngọn núi|cửa sổ|quả bóng|cây tre|bác nông dân|chú bộ đội|tờ lịch|đôi dép|vườn hoa", "Hoạt động": "nhổ cỏ|thả diều|lau bàn|xếp hàng|chơi cờ|đánh răng|tập thể dục|kể chuyện|gặt lúa|câu cá|vỗ tay|bắt sâu|gội đầu|chào cờ|hái hoa", "Đặc điểm": "thông minh|dịu dàng|nhỏ xíu|cao vút|xanh mướt|tròn xoe|thơm ngát|mát rượi|lấp lánh|cần cù|vui vẻ|rộng rãi|nhanh nhảu|khỏe mạnh|ấm áp" };
for (const [cat, list] of Object.entries(PL)) for (const w of list.split("|")) add({ m: "phan-loai", g: [2, 3], b: w, a: cat });
const PL4 = { "Danh từ": "con đường|ước mơ|ngôi nhà|tình yêu|nhà máy|cơn gió|chiếc cầu|truyện cổ tích|bác sĩ|niềm vui|dòng suối|ngọn lửa|lòng tốt|quê hương|cánh buồm", "Động từ": "chạy nhảy|nghiên cứu|trồng trọt|lắng nghe|khuyên bảo|chia sẻ|vẽ|hát|bơi lội|tham quan|luyện tập|giữ gìn|săn sóc|ngắm nhìn|leo núi", "Tính từ": "trung thực|xanh thẳm|vàng óng|ngoan ngoãn|tươi vui|sâu thẳm|êm đềm|cao vời vợi|nhỏ nhắn|rộng lớn|lạnh giá|ấm áp|chăm chỉ|kiên cường|thân thiện" };
for (const [cat, list] of Object.entries(PL4)) for (const w of list.split("|")) add({ m: "phan-loai", g: [4, 5], b: w, c: ["Danh từ", "Động từ", "Tính từ"], a: cat });
// Kiểu câu
const KC = { "Câu giới thiệu": "Đây là chú mèo Mướp của em.|Ông nội em là nông dân.|Huế là cố đô của nước ta.|Tớ là Nam, học sinh lớp 2A.|Hoa sen là quốc hoa của Việt Nam.|Bạn ấy là học sinh mới của lớp.|Chiếc cặp này là quà của bố.|Cô Hoa là bác sĩ.|Đây là thư viện của trường em.|Mèo con là bạn thân của bé.", "Câu nêu hoạt động": "Bé Na đang tô tranh.|Các chú công nhân xây nhà.|Ông đọc báo cho bà nghe.|Đàn cá bơi tung tăng.|Em gấp quần áo gọn gàng.|Chị Lan dạy em học bài.|Cún con chạy quanh sân.|Bà ngoại may áo cho em.|Lớp em lao động trồng cây.|Gió thổi tung những cánh diều.", "Câu nêu đặc điểm": "Hoa hướng dương vàng rực.|Bé Bông rất đáng yêu.|Con đường đến trường rợp bóng cây.|Bộ lông chú gà trống óng mượt.|Giọng cô giáo ấm áp.|Nước biển xanh biếc.|Trời mùa đông rất lạnh.|Quả xoài chín thơm lừng.|Đôi bàn tay bà gầy guộc.|Chú voi con rất to khỏe." };
for (const [a, list] of Object.entries(KC)) for (const s of list.split("|")) add({ m: "kieu-cau", g: [2, 3], b: s, a });
// Lớp 4-5: câu kể, câu hỏi, câu cảm, câu khiến (phân loại theo mục đích nói)
const KC45 = { "Câu kể": "Hôm nay, lớp em đi lao động.|Bà em năm nay đã bảy mươi tuổi.|Chú chim sẻ đậu trên cành bàng.|Mùa hè, phượng nở đỏ rực sân trường.|Bạn Nam là học sinh giỏi của lớp.|Dòng sông chảy hiền hòa qua làng.|Em thích đọc truyện cổ tích.|Sáng nào bố cũng tập thể dục.",
  "Câu hỏi": "Bạn đã làm bài tập chưa?|Vì sao lá cây có màu xanh?|Ai là người vẽ bức tranh này?|Khi nào lớp mình đi tham quan?|Bạn có muốn chơi cờ với mình không?|Quyển sách này của ai?|Nhà bạn ở đâu?|Bao giờ thì đến Tết?",
  "Câu cảm": "Ôi, bông hoa đẹp quá!|Chà, con diều bay cao thật!|Trời ơi, nóng quá!|Ồ, bạn vẽ đẹp ghê!|Ôi chao, cánh đồng lúa mới mênh mông làm sao!|A, mẹ đã về!|Biển hôm nay xanh biết bao!|Ồ, tuyết rơi kìa!",
  "Câu khiến": "Em hãy đóng cửa sổ lại.|Các bạn hãy giữ trật tự!|Mời bác vào nhà uống nước.|Đừng hái hoa trong công viên!|Con hãy tắt đèn trước khi ngủ.|Hãy giúp đỡ bạn bè khi gặp khó khăn.|Chúng ta cùng đi nào!|Cậu cho tớ mượn bút chì nhé!" };
for (const [a, list] of Object.entries(KC45)) for (const s of list.split("|")) add({ m: "kieu-cau", g: [4, 5], q: "Đây là kiểu câu gì (theo mục đích nói)?", b: s, a, c: ["Câu kể", "Câu hỏi", "Câu cảm", "Câu khiến"] });
// Điền chữ lớp 4-5: s/x, r/d/gi, tr/ch, l/n, dấu hỏi/ngã
const DC45 = "[s]ản xuất|[x]uất sắc|[s]áng [s]uốt|[x]ôn xao|[s]ung sướng|[x]ơ xác|[r]ộn ràng|[d]ịu dàng|[gi]ản dị|[r]ực rỡ|[d]ũng cảm|[gi]ữ gìn|[tr]ung thực|[ch]ăm chỉ|[tr]ong trẻo|[ch]ân thành|[tr]ân trọng|[ch]ia sẻ|[l]ung linh|[n]ồng nàn|[l]ấp lánh|[n]ão nùng|[l]o lắng|[n]ắn nót";
const PAIR45 = { s: ["x"], x: ["s"], r: ["d", "gi"], d: ["r", "gi"], gi: ["r", "d"], tr: ["ch"], ch: ["tr"], l: ["n"], n: ["l"] };
for (const s of DC45.split("|")) { const m = s.match(/\[([^\]]+)\]/); const word = s.replace(/\[([^\]]+)\]/g, "$1"); add({ m: "dien-chu", g: [4, 5], b: s.replace(m[0], "…").replace(/\[([^\]]+)\]/g, "$1"), a: m[1], w: PAIR45[m[1]], x: word }); }
const DT45 = "bền bỉ|vững chãi|sạch sẽ|vẽ vời|nghĩ ngợi|mỏi mệt|lững thững|thủ thỉ|rõ ràng|kĩ lưỡng|hối hả|nhỏ nhẹ|ngỡ ngàng|vẻ vang|ủ rũ";
for (const w of DT45.split("|")) { const words = w.split(" "); const i = words.findIndex((x) => /[̉̃]/.test(x.normalize("NFD"))); const ww = words[i]; const flip = ww.normalize("NFD").replace(/[̉̃]/, (c) => (c === "̉" ? "̃" : "̉")).normalize("NFC"); const shown = words.map((x, k) => (k === i ? "…" : x)).join(" "); add({ m: "dien-chu", g: [4, 5], q: "Chọn chữ đúng chính tả (dấu hỏi hay dấu ngã):", b: shown, a: ww, w: [flip], x: w }); }
// Sắp xếp câu
// "/" tách cụm từ; cụm có "^" có thể đưa lên đầu câu (tạo thêm một đáp án đúng).
const SX = { 2: "Bạn Mai/giúp em/học bài|Đàn gà con/chạy theo/gà mẹ|Mẹ/đưa em/đến trường|Em/nhặt được/chiếc bút chì|Ông mặt trời/chiếu sáng/^khắp nơi|Cả nhà em/đi chơi/công viên|Chú bộ đội/canh giữ/biển đảo|Em/luôn lễ phép/với người lớn|Bố em/là/công nhân|Chị gió/thổi/^vi vu|Bé Lan/tưới nước/cho cây|Con mèo/đang bắt/chuột",
  3: "Bác nông dân/đang gặt lúa/^trên cánh đồng|Những giọt sương/long lanh/^trên lá cỏ|Chúng em/thi đua học tốt/chào mừng ngày Nhà giáo|Gió mùa xuân/thổi nhè nhẹ/qua vườn cây|Đàn trâu/thong thả gặm cỏ/^bên bờ đê|Ông em/thường kể/chuyện cổ tích|Bầu trời mùa thu/trong xanh/và cao vời vợi|Cô giáo/đang giảng bài/cho cả lớp|Đàn cò trắng/bay lượn/^trên cánh đồng|Mẹ em/là/bác sĩ|Bạn Hà/là/lớp trưởng lớp em|Chú mèo mướp/nằm sưởi nắng/^bên hiên nhà|Những bông hoa/đua nhau nở/^trong vườn|Các bạn/chơi nhảy dây/^ở sân trường|Hà Nội/là/thủ đô của nước ta",
  4: "Những cánh diều/bay lơ lửng/^trên bầu trời|Nhờ chăm chỉ,/bạn Lan/đã đạt học sinh giỏi|Chim/hót líu lo/^trên cành cây|Lớp em/sẽ đi tham quan bảo tàng/^vào ngày mai|Mẹ/đã may chiếc áo/^bằng đôi tay khéo léo|Tiếng ve/râm ran/^trong vòm lá|Dòng sông quê em/hiền hòa/uốn khúc qua làng|Các chú công nhân/đang xây/ngôi trường mới|Ông nội/chăm sóc/vườn cây ăn quả|Bạn Minh/là/người bạn thân nhất của em|Những chú ong/chăm chỉ/hút mật hoa",
  5: "Vì trời mưa to/nên/đường rất trơn|Tuy nhà xa/nhưng/Nam luôn đi học đúng giờ|Nếu em chăm chỉ/thì/em sẽ học giỏi|Bạn Lan/không những học giỏi/mà còn hát hay|Hễ trời nổi gió/thì/lá cây rụng đầy sân|Mặt trời/vừa nhô lên,/sương đã tan dần|Bạn ấy/chẳng những chăm học/mà còn chăm làm|Do chủ quan,/đội bạn/đã thua trận|Cánh đồng lúa/chín vàng/^dưới nắng thu|Người dân/góp sức/xây dựng quê hương|Rừng/là/lá phổi xanh của Trái Đất|Để có sức khỏe tốt,/em/tập thể dục mỗi sáng" };
for (const [g, list] of Object.entries(SX)) for (const s of list.split("|")) {
  const parts = s.split("/"), t = parts.map((x) => x.replace("^", "")), i = parts.findIndex((x) => x.startsWith("^"));
  const o = { m: "sap-xep-cau", g: +g, t };
  if (i > 0) { const r = [t[i], ...t.filter((_, k) => k !== i)]; r[1] = r[1][0].toLowerCase() + r[1].slice(1); r[0] = r[0][0].toUpperCase() + r[0].slice(1); o.alt = [r]; }
  add(o);
}
// Trái nghĩa / đồng nghĩa
const TN = [[3, "trái", "cẩn thận", "cẩu thả", "chu đáo", "kĩ lưỡng"], [3, "trái", "gần", "xa", "cạnh", "sát"], [3, "trái", "sớm", "muộn", "sáng", "nhanh"], [3, "trái", "đầu", "cuối", "giữa", "trên"], [3, "trái", "rộng", "hẹp", "dài", "to"], [3, "trái", "sâu", "nông", "dài", "rộng"], [3, "trái", "thẳng", "cong", "dài", "phẳng"], [3, "trái", "ướt", "khô", "lạnh", "sạch"], [3, "trái", "tối", "sáng", "đen", "muộn"], [3, "trái", "yêu", "ghét", "thương", "quý"],
  [3, "đồng", "chăm chỉ", "siêng năng", "lười biếng", "vui vẻ"], [3, "đồng", "xinh đẹp", "xinh xắn", "xấu xí", "cao lớn"], [3, "đồng", "nhanh", "mau", "chậm", "xa"], [3, "đồng", "hiền", "hiền lành", "dữ tợn", "nghịch ngợm"], [3, "đồng", "vui", "mừng", "buồn", "lo"],
  [4, "đồng", "dũng cảm", "can đảm", "nhút nhát", "nhanh nhẹn"], [4, "đồng", "đoàn kết", "đồng lòng", "chia rẽ", "ganh đua"], [4, "đồng", "tài giỏi", "tài ba", "kém cỏi", "vụng về"], [4, "đồng", "ngăn nắp", "gọn gàng", "bừa bộn", "lộn xộn"], [4, "đồng", "nhân hậu", "hiền hậu", "độc ác", "tàn nhẫn"],
  [4, "trái", "lạc quan", "bi quan", "vui vẻ", "tự tin"], [4, "trái", "tự tin", "tự ti", "mạnh dạn", "dũng cảm"], [4, "trái", "khiêm tốn", "kiêu ngạo", "nhã nhặn", "giản dị"], [4, "trái", "cần cù", "lười nhác", "chăm chỉ", "siêng năng"], [4, "trái", "ngăn nắp", "bừa bộn", "gọn gàng", "sạch sẽ"],
  [5, "đồng", "đất nước", "quốc gia", "thành phố", "gia đình"], [5, "đồng", "bảo vệ", "giữ gìn", "phá hoại", "tàn phá"], [5, "đồng", "thanh bình", "yên bình", "náo động", "chiến tranh"], [5, "đồng", "biết ơn", "nhớ ơn", "vô ơn", "bạc bẽo"], [5, "đồng", "tổ quốc", "đất nước", "làng xóm", "trường học"], [5, "đồng", "kiên cường", "bất khuất", "yếu đuối", "nhút nhát"],
  [5, "trái", "thật thà", "dối trá", "ngay thẳng", "trung thực"], [5, "trái", "bảo vệ", "phá hoại", "giữ gìn", "che chở"], [5, "trái", "hiền lành", "độc ác", "nhân hậu", "hiền hậu"], [5, "trái", "đông đúc", "vắng vẻ", "tấp nập", "nhộn nhịp"]];
for (const [g, k, w, a, x1, x2] of TN) add({ m: "trai-nghia", g, q: `Từ ${k === "trái" ? "trái nghĩa" : "đồng nghĩa"} với “${w}” là:`, a, w: [x1, x2] });
// Thành ngữ, tục ngữ
const TNG = [[3, "Ăn có nhai, nói có ___", "nghĩ", "nói", "làm"], [3, "Bán anh em xa, mua láng giềng ___", "gần", "xa", "mới"], [3, "Cây ngay không sợ chết ___", "đứng", "khô", "ngã"], [3, "Hay học thì sang, hay ___ thì có", "làm", "chơi", "ăn"], [3, "Nói lời phải giữ lấy ___", "lời", "tiếng", "câu"],
  [3, "Tấc đất tấc ___", "vàng", "bạc", "ruộng"], [3, "Gieo gió gặt ___", "bão", "mưa", "lúa"], [4, "Người ta là ___ đất", "hoa", "cây", "con"], [4, "Ăn vóc học ___", "hay", "giỏi", "nhiều"], [4, "Thẳng như ruột ___", "ngựa", "trâu", "mèo"],
  [4, "Giấy rách phải giữ lấy lề — câu này khuyên ta giữ gìn điều gì?", "nề nếp, phẩm chất tốt", "sách vở", "quần áo"], [4, "Vàng thật không sợ ___", "lửa", "nước", "gió"], [4, "Chậm như ___", "rùa", "thỏ", "ngựa"], [4, "Nhanh như ___", "cắt", "rùa", "sên"], [4, "Khỏe như ___", "voi", "kiến", "mèo"],
  [5, "Quê hương là chùm khế ___", "ngọt", "chua", "xanh"], [5, "Uống nước nhớ nguồn — câu này nói về lòng gì?", "biết ơn", "dũng cảm", "trung thực"], [5, "Lá lành đùm lá rách — câu này nói về tinh thần gì?", "đoàn kết, giúp đỡ nhau", "tiết kiệm", "chăm học"], [5, "Muôn người như ___", "một", "mười", "trăm"], [5, "Kề vai sát ___", "cánh", "lưng", "tay"],
  [5, "Chịu thương chịu ___", "khó", "mệt", "đau"], [5, "Dám nghĩ dám ___", "làm", "nói", "đi"], [5, "Đồng cam cộng ___", "khổ", "sướng", "vui"]];
for (const [g, b, a, x1, x2] of TNG) add({ m: "thanh-ngu", g, b, a, w: [x1, x2] });
// Câu đố
for (const [b, a, x1, x2] of [["Con gì sống ở dưới ao\nĐội nhà đi khắp, chậm sao là chậm?", "Con ốc", "Con cua", "Con cá"], ["Con gì nhỏ xíu\nCó cánh mỏng tang\nHay đốt người ta\nKêu vo ve suốt đêm?", "Con muỗi", "Con ong", "Con bướm"], ["Con gì tai dài, đuôi ngắn\nThích ăn cà rốt?", "Con thỏ", "Con mèo", "Con chuột"], ["Con gì có vằn đen trắng\nGiống ngựa mà sống ở châu Phi?", "Con ngựa vằn", "Con hổ", "Con bò sữa"], ["Con gì cổ dài, cao nhất trong các loài thú?", "Con hươu cao cổ", "Con voi", "Con lạc đà"],
  ["Da cóc mà bọc bột lọc\nBột lọc mà bọc hòn than?", "Quả nhãn", "Quả cam", "Quả chuối"], ["Quả gì vỏ đỏ, có gai mềm\nRuột trắng, ngọt mát?", "Quả chôm chôm", "Quả táo", "Quả cam"], ["Quả gì dài dài, cong cong\nVỏ vàng, ruột trắng, khỉ thích ăn?", "Quả chuối", "Quả dưa", "Quả bí"],
  ["Cái gì có mặt mà không có mắt\nCó kim mà chẳng biết khâu?", "Đồng hồ", "Cái quạt", "Cái kéo"], ["Cái gì hai lưỡi sắc\nCắt giấy, cắt vải rất nhanh?", "Cái kéo", "Con dao", "Cái thước"], ["Cái gì dùng để quét nhà\nCán dài, đầu xòe?", "Cái chổi", "Cái cào", "Cái xẻng"], ["Cái gì sáng sáng, treo trên trời đêm\nLúc tròn, lúc khuyết?", "Mặt trăng", "Mặt trời", "Ngôi sao"],
  ["Hoa gì có cánh trắng tinh\nHương thơm ngào ngạt, nở về đêm?", "Hoa quỳnh", "Hoa hồng", "Hoa phượng"], ["Hoa gì màu vàng, luôn quay về phía mặt trời?", "Hoa hướng dương", "Hoa cúc", "Hoa mai"], ["Cây gì cao vút trên đồi\nLá kim xanh, gió thổi vi vu?", "Cây thông", "Cây chuối", "Cây lúa"], ["Cái gì có răng nhưng không có miệng\nDùng để cưa gỗ?", "Cái cưa", "Cái lược", "Cái kéo"]].filter((x) => x[0] && x[2])) add({ m: "cau-do", g: [1, 3], b, q: a.startsWith("Con") ? "Là con gì?" : a.startsWith("Quả") ? "Là quả gì?" : a.startsWith("Hoa") ? "Là hoa gì?" : a.startsWith("Cây") ? "Là cây gì?" : "Là gì?", a, w: [x1, x2] });

/* TV lớp 1 — từ có hình mới (dấu thanh, đánh vần, âm đầu) */
const MARK_RE = /[̣̀́̉̃]/, MOD_RE = /[̛̂̆]/;
const MARKS = { "̀": "dấu huyền", "́": "dấu sắc", "̉": "dấu hỏi", "̃": "dấu ngã", "̣": "dấu nặng" };
function splitTone(w) { const d = w.normalize("NFD"); const i = d.search(MARK_RE); return i < 0 ? { base: w, mark: "", pos: -1 } : { base: d.slice(0, i) + d.slice(i + 1), mark: d[i], pos: i }; }
function withTone(base, pos, mark) { let i = pos; while (i < base.length && MOD_RE.test(base[i])) i++; return (base.slice(0, i) + mark + base.slice(i)).normalize("NFC"); }
function toneVariants(w) { const { base, mark, pos } = splitTone(w); if (pos < 0) return []; const stop = /(p|t|c|ch)$/.test(w); return (stop ? ["́", "̣"] : ["", "̀", "́", "̉", "̃", "̣"]).filter((m) => m !== mark).map((m) => withTone(base, pos, m)); }
const ONSET_RE = /^(ngh|ng|nh|gh|gi(?=[aăâeêoôơuưy])|ch|tr|th|ph|kh|qu|[bcdđghklmnpqrstvx])?/;
const CONF = { c: ["k", "g"], k: ["c", "kh"], g: ["gh", "c"], gh: ["g", "ng"], ch: ["tr", "s"], tr: ["ch", "t"], s: ["x", "th"], x: ["s", "kh"], d: ["gi", "r"], gi: ["d", "r"], r: ["d", "gi"], "đ": ["d", "t"], b: ["p", "đ"], v: ["b", "d"], l: ["n", "đ"], n: ["l", "nh"], nh: ["n", "ng"], ng: ["ngh", "nh"], ngh: ["ng", "gh"], th: ["t", "kh"], t: ["th", "đ"], kh: ["k", "h"], h: ["kh", "th"], m: ["n", "b"], ph: ["b", "p"], qu: ["c", "kh"] };
const PIC = "🐧 cánh cụt|🦊 cáo|🐺 sói|🦁 sư tử|🐿️ sóc|🦉 cú|🦅 đại bàng|🐳 cá voi|🐙 bạch tuộc|🦈 cá mập|🍐 lê|🍑 đào|🥥 dừa|🍋 chanh|🥕 cà rốt|🥔 khoai|🧅 hành|🌶️ ớt|🍄 nấm|🍪 bánh quy|🧀 phô mai|🍯 mật|🍲 lẩu|🍜 phở|🎂 bánh kem|🧁 bánh nướng|🚂 tàu|🚁 trực thăng|🛶 xuồng|🚤 ca nô|🏫 trường|🏥 bệnh viện|⛪ nhà thờ|🌉 cầu|⛺ lều|🎸 đàn|🎺 kèn|🥇 huy chương|📷 máy ảnh|🧤 găng tay|🧣 khăn|👓 kính|💍 nhẫn|🪀 yo-yo|🎲 xúc xắc|🧩 ghép hình|🌵 xương rồng|🍂 lá rụng|🌈 cầu vồng|❄️ tuyết|⚡ sét|🌪️ lốc|🐛 sâu|🦗 dế|🐞 bọ rùa|🦟 muỗi|🐘 voi|🦒 hươu|🦓 ngựa vằn|🐊 cá sấu|🦜 vẹt|🦚 công|🐇 thỏ|🐂 bò đực|🐖 lợn|🐕 chó|🦃 gà tây|🕊️ bồ câu|🐬 cá heo|🐠 cá|🦑 mực|🦞 tôm hùm|🌽 bắp|🍆 cà tím|🥜 lạc|🌰 hạt dẻ|🍵 trà|🧃 nước quả|🍦 kem|🍭 kẹo|🥖 bánh mì|🧇 bánh tổ ong|🍳 trứng rán"
  .split("|").map((s) => { const [e, ...w] = s.split(" "); return { e, w: w.join(" ") }; }).filter((x) => !x.w.includes(" ") && !x.w.includes("-"));
for (const { e, w } of PIC) {
  const v = toneVariants(w); const on = w.match(ONSET_RE)[0];
  if (v.length) {
    add({ m: "dau-thanh", g: 1, e, a: w, w: shuffle(v).slice(0, 3) });
    const { base, mark } = splitTone(w); const plain = base.normalize("NFC"); const o = plain.match(ONSET_RE)[0];
    add({ m: "danh-van", g: 1, e, b: `${o ? o + " + " : ""}${plain.slice(o.length)} + ${MARKS[mark]}`, a: w, w: shuffle(v).slice(0, 3) });
  }
  if (on && CONF[on]) add({ m: "am-dau", g: 1, e, b: "_" + w.slice(on.length), a: on, w: CONF[on], x: w });
}

/* ---------- ghi file ---------- */
const out = `// TẠO TỰ ĐỘNG bởi tools/sinh-cau-hoi-2.mjs — muốn sửa thì sửa file đó rồi chạy lại.\n` +
  `Object.assign(window.GAME_DATA.passages, ${JSON.stringify(P, null, 1)});\n` +
  `window.GAME_DATA.questions.push(\n${Q.map((q) => "  " + JSON.stringify(q)).join(",\n")}\n);\n`;
fs.writeFileSync(new URL("../data/bo-sung-2.js", import.meta.url), out);
const cnt = {}; for (const q of Q) cnt[q.m] = (cnt[q.m] || 0) + 1;
console.log("Đã tạo", Q.length, "câu", JSON.stringify(cnt));
