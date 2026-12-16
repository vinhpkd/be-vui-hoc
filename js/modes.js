/* Danh sách chế độ chơi + bộ sinh câu hỏi Toán tự động theo lớp (bám CT GDPT 2018) */
(function () {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const round2 = (n) => Math.round(n * 100) / 100;

  // Viết số kiểu SGK: 12 345 ; 3,5
  function fmt(n) {
    if (typeof n === "string") return n;
    const neg = n < 0; n = Math.abs(round2(n));
    let [i, d] = n.toFixed(2).split(".");
    d = d.replace(/0+$/, "");
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return (neg ? "-" : "") + i + (d ? "," + d : "");
  }

  const op = (a, s, b, v, kind = "int") => ({ expr: `${fmt(a)} ${s} ${fmt(b)}`, value: v, kind, a, b, s });

  // Phép tính theo lớp
  function genOp(g, intOnly) {
    const r = Math.random();
    if (g === 1) {
      if (r < 0.3) { const a = rnd(0, 10), b = rnd(0, 10 - a); return op(a, "+", b, a + b); }
      if (r < 0.6) { const a = rnd(1, 10), b = rnd(0, a); return op(a, "−", b, a - b); }
      if (r < 0.8) { const a = rnd(10, 80), au = a % 10, at = Math.floor(a / 10); const b = rnd(0, 9 - at) * 10 + rnd(0, 9 - au); return op(a, "+", b, a + b); }
      const a = rnd(20, 99), au = a % 10, at = Math.floor(a / 10); const b = rnd(0, at - 1) * 10 + rnd(0, au); return op(a, "−", b, a - b);
    }
    if (g === 2) {
      if (r < 0.35) { const a = rnd(10, 89), b = rnd(2, 99 - a); return op(a, "+", b, a + b); }
      if (r < 0.65) { const a = rnd(20, 99), b = rnd(2, a - 1); return op(a, "−", b, a - b); }
      if (r < 0.85) { const t = pick([2, 5]), k = rnd(1, 10); return op(t, "×", k, t * k); }
      const t = pick([2, 5]), k = rnd(1, 10); return op(t * k, ":", t, k);
    }
    if (g === 3) {
      if (r < 0.3) { const t = rnd(2, 9), k = rnd(1, 10); return op(t, "×", k, t * k); }
      if (r < 0.5) { const t = rnd(2, 9), k = rnd(1, 10); return op(t * k, ":", t, k); }
      if (r < 0.65) { const a = rnd(100, 899), b = rnd(10, 999 - a); return op(a, "+", b, a + b); }
      if (r < 0.8) { const a = rnd(200, 999), b = rnd(10, a - 1); return op(a, "−", b, a - b); }
      const a = rnd(11, 49), b = rnd(2, 6); return op(a, "×", b, a * b);
    }
    if (g === 4) {
      const lim = intOnly ? 0.8 : 1;
      const rr = r * lim;
      if (rr < 0.2) { const a = rnd(1000, 59999), b = rnd(1000, 99999 - a); return op(a, "+", b, a + b); }
      if (rr < 0.4) { const a = rnd(5000, 99999), b = rnd(1000, a - 1); return op(a, "−", b, a - b); }
      if (rr < 0.6) { const a = rnd(101, 999), b = rnd(2, 9); return op(a, "×", b, a * b); }
      if (rr < 0.8) { const b = rnd(2, 9), q = rnd(12, 250); return op(b * q, ":", b, q); }
      // Phân số cùng mẫu
      const d = rnd(3, 9), a = rnd(1, d - 2), b = rnd(1, d - a - 1);
      const plus = Math.random() < 0.6;
      const A = plus ? a : a + b, B = b, res = plus ? a + b : a;
      const ans = `${res}/${d}`;
      const wrong = [`${res}/${d * 2}`, `${res + 1}/${d}`, res > 1 ? `${res - 1}/${d}` : `${res + 2}/${d}`, `${plus ? A + B : A - B}/${d + d}`];
      return { expr: `${A}/${d} ${plus ? "+" : "−"} ${B}/${d}`, value: ans, kind: "frac", wrong: [...new Set(wrong)].filter((x) => x !== ans) };
    }
    // Lớp 5
    if (intOnly) {
      if (r < 0.35) { const a = rnd(10000, 500000), b = rnd(1000, 400000); return op(a, "+", b, a + b); }
      if (r < 0.7) { const b = rnd(11, 35), q = rnd(5, 40); return op(b * q, ":", b, q); }
      const a = rnd(12, 99), b = rnd(11, 25); return op(a, "×", b, a * b);
    }
    if (r < 0.3) { const a = rnd(10, 999) / 10, b = rnd(10, 999) / 10; return op(a, "+", b, round2(a + b), "dec"); }
    if (r < 0.55) { let a = rnd(10, 999) / 10, b = rnd(10, 999) / 10; if (a < b) [a, b] = [b, a]; return op(a, "−", b, round2(a - b), "dec"); }
    if (r < 0.7) { const a = rnd(11, 999) / 100, k = pick([10, 100]); return op(a, "×", k, round2(a * k), "dec"); }
    if (r < 0.85) { const a = rnd(11, 99) / 10, k = rnd(2, 9); return op(a, "×", k, round2(a * k), "dec"); }
    const b = rnd(11, 35), q = rnd(5, 40); return op(b * q, ":", b, q);
  }

  function numWrong(v, n = 3) {
    const isDec = !Number.isInteger(v);
    let cands = isDec ? [v + 0.1, v - 0.1, v + 1, v - 1, v * 10, v / 10, v + 0.01] : [v + 1, v - 1, v + 2, v - 2, v + 10, v - 10];
    if (!isDec && v >= 10) { const s = String(v); if (s.length >= 2 && s[0] !== s[s.length - 1]) cands.push(Number(s[s.length - 1] + s.slice(1, -1) + s[0])); }
    if (!isDec && v > 200) cands.push(v + 100, v - 100);
    const out = [...new Set(cands.map(round2).filter((x) => x >= 0 && x !== v).map(fmt))];
    while (out.length < n) { const x = fmt(v + rnd(3, 9)); if (!out.includes(x)) out.push(x); }
    return shuffle(out).slice(0, n);
  }

  const say = (s) => s.replace(/−/g, " trừ ").replace(/\+/g, " cộng ").replace(/×/g, " nhân ").replace(/ : /g, " chia ").replace(/=\s*\?/g, " bằng mấy").replace(/=/g, " bằng ");

  function uniqueOps(g, n, intOnly) {
    const seen = new Set(), out = [];
    let tries = 0;
    while (out.length < n && tries++ < 500) { const o = genOp(g, intOnly); if (seen.has(o.expr)) continue; seen.add(o.expr); out.push(o); }
    return out;
  }

  /* ---------------- Toán: các bộ sinh câu hỏi ---------------- */
  function tinhNhanh(g) {
    return uniqueOps(g, 10).map((o) => {
      const ans = fmt(o.value);
      const wrong = o.kind === "frac" ? o.wrong.slice(0, 3) : numWrong(o.value);
      return { type: "mcq", q: "Kết quả là bao nhiêu?", b: `${o.expr} = ?`, a: ans, choices: shuffle([ans, ...wrong]), speak: say(`${o.expr} = ?`) };
    });
  }
  function tinhNham(g) {
    return uniqueOps(g, 10, true).map((o) => ({ type: "number", q: "Bấm số để trả lời", b: `${o.expr} = ?`, a: o.value, speak: say(`${o.expr} = ?`) }));
  }
  function dungSai(g) {
    return uniqueOps(g, 80).map((o) => {
      const right = Math.random() < 0.5;
      const shown = right ? fmt(o.value) : (o.kind === "frac" ? o.wrong[0] : numWrong(o.value, 1)[0]);
      return { type: "mcq", q: "Phép tính này đúng hay sai?", b: `${o.expr} = ${shown}`, a: right ? "Đúng" : "Sai", choices: ["Đúng", "Sai"], fixed: true, tf: true, x: `${o.expr} = ${fmt(o.value)}` };
    });
  }
  function soSanh(g) {
    const out = [];
    for (let i = 0; i < 10; i++) {
      let A, B, a, b;
      const eq = Math.random() < 0.2;
      if (g === 1) { a = rnd(0, 20); b = eq ? a : rnd(0, 20); if (Math.random() < 0.4) { a = rnd(10, 99); b = eq ? a : a + pick([-10, -1, 1, 10, rnd(-20, 20)]); b = Math.max(0, Math.min(99, b)); } A = fmt(a); B = fmt(b); }
      else if (g === 2) { const o = genOp(2); a = o.value; b = eq ? a : Math.max(0, a + pick([-2, -1, 1, 2, 5])); A = o.expr; B = fmt(b); }
      else if (g === 3) { a = rnd(100, 999); b = eq ? a : pick([a + rnd(-9, 9), Number(String(a).split("").reverse().join("")), a + pick([-100, 100])]); A = fmt(a); B = fmt(b); }
      else if (g === 4) { a = rnd(10000, 999999); b = eq ? a : a + pick([-1, 1, -10, 10, -1000, 1000, -100000]); b = Math.max(0, b); A = fmt(a); B = fmt(b); }
      else { a = rnd(100, 999) / 100; b = eq ? a : pick([round2(a + 0.1), round2(a - 0.01), Math.floor(a * 10) / 10, round2(a + 0.09)]); A = fmt(a); B = fmt(b); }
      const ans = a < b ? "<" : a > b ? ">" : "=";
      out.push({ type: "mcq", q: "Chọn dấu thích hợp: >, < hay =", b: `${A}  ?  ${B}`, a: ans, choices: ["<", "=", ">"], fixed: true, speak: `So sánh ${say(A)} và ${say(B)}`, x: g === 2 ? `${A} = ${fmt(a)}` : "" });
    }
    return out;
  }
  const THINGS = [["🍎", "quả táo"], ["⭐", "ngôi sao"], ["🐟", "con cá"], ["🌸", "bông hoa"], ["🐥", "chú gà con"], ["🎈", "quả bóng bay"], ["🍓", "quả dâu"], ["🐞", "con bọ rùa"], ["🚗", "chiếc ô tô"], ["🦆", "con vịt"]];
  function demHinh(g) {
    return Array.from({ length: 10 }, () => {
      const [e, name] = pick(THINGS); const n = g === 1 ? rnd(2, 10) : rnd(8, 20);
      return { type: "mcq", q: `Có bao nhiêu ${name}?`, visual: `<div class="count-grid">${Array(n).fill(`<span>${e}</span>`).join("")}</div>`, a: String(n), choices: shuffle([String(n), ...numWrong(n)]) };
    });
  }
  function daySo(g) {
    return Array.from({ length: 10 }, () => {
      let start, step, dec = false;
      if (g === 1) { step = pick([1, 1, 2, 10]); start = step === 10 ? rnd(0, 4) * 10 + rnd(0, 9) : rnd(0, 10); }
      else if (g === 2) { step = pick([2, 5, 10, -1, -5]); start = step < 0 ? rnd(40, 100) : rnd(0, 50); }
      else if (g === 3) { step = pick([3, 4, 6, 7, 8, 9, 50, 100]); start = rnd(1, 30) * (step >= 50 ? 10 : 1); }
      else if (g === 4) { step = pick([25, 500, 1000, 10000]); start = rnd(1, 9) * step; }
      else { step = pick([0.5, 0.2, 0.25]); start = rnd(0, 10); dec = true; }
      const seq = Array.from({ length: 6 }, (_, i) => round2(start + i * step));
      const k = rnd(1, 5); const ans = seq[k];
      const show = seq.map((v, i) => (i === k ? "?" : fmt(v)));
      return { type: "mcq", q: "Số nào còn thiếu trong dãy số?", visual: `<div class="seq">${show.map((s) => `<span class="${s === "?" ? "blank" : ""}">${s}</span>`).join("")}</div>`, a: fmt(ans), choices: shuffle([fmt(ans), ...numWrong(ans)]), x: `Mỗi số ${step > 0 ? "hơn" : "kém"} số đứng trước ${fmt(Math.abs(step))} đơn vị.` };
    });
  }
  function clockSvg(h, m) {
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    const nums = Array.from({ length: 12 }, (_, i) => { const n = i + 1, ang = (n * 30 - 90) * Math.PI / 180; return `<text x="${50 + 37 * Math.cos(ang)}" y="${50 + 37 * Math.sin(ang) + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#333">${n}</text>`; }).join("");
    const ticks = Array.from({ length: 60 }, (_, i) => { const ang = i * 6 * Math.PI / 180, r1 = i % 5 ? 45 : 43; return `<line x1="${50 + r1 * Math.sin(ang)}" y1="${50 - r1 * Math.cos(ang)}" x2="${50 + 47 * Math.sin(ang)}" y2="${50 - 47 * Math.cos(ang)}" stroke="#999" stroke-width="${i % 5 ? 0.5 : 1.2}"/>`; }).join("");
    return `<svg class="clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#fffbe8" stroke="#ff9f1c" stroke-width="3"/>${ticks}${nums}<line x1="50" y1="50" x2="${50 + 22 * Math.sin(ha * Math.PI / 180)}" y2="${50 - 22 * Math.cos(ha * Math.PI / 180)}" stroke="#e63946" stroke-width="4" stroke-linecap="round"/><line x1="50" y1="50" x2="${50 + 34 * Math.sin(ma * Math.PI / 180)}" y2="${50 - 34 * Math.cos(ma * Math.PI / 180)}" stroke="#1d3557" stroke-width="2.5" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="#333"/></svg>`;
  }
  const timeText = (h, m) => (m === 0 ? `${h} giờ` : m === 30 && Math.random() < 0 ? `${h} giờ rưỡi` : `${h} giờ ${m} phút`);
  function xemGio(g) {
    return Array.from({ length: 10 }, () => {
      const h = rnd(1, 12); const m = g === 1 ? 0 : g === 2 ? pick([0, 15, 30, 45]) : rnd(0, 11) * 5;
      const ans = timeText(h, m);
      const variants = [[(h % 12) + 1, m], [h === 1 ? 12 : h - 1, m], [h, (m + 30) % 60], [m === 0 ? 12 : m / 5, (h * 5) % 60], [h, (m + 15) % 60]];
      const wrong = [...new Set(variants.map(([a, b]) => timeText(a, b)))].filter((x) => x !== ans);
      return { type: "mcq", q: "Đồng hồ chỉ mấy giờ?", visual: clockSvg(h, m), a: ans, choices: shuffle([ans, ...shuffle(wrong).slice(0, 3)]), x: "Kim ngắn (đỏ) chỉ giờ, kim dài (xanh) chỉ phút." };
    });
  }
  function ghepCap(g) {
    const ops = []; const vals = new Set(); let tries = 0;
    while (ops.length < 6 && tries++ < 400) { const o = genOp(g); const v = fmt(o.value); if (vals.has(v)) continue; vals.add(v); ops.push([o.expr, v]); }
    return [{ type: "match", q: "Nối phép tính với kết quả đúng", pairs: ops }];
  }

  /* ---------------- Các chế độ chơi ---------------- */
  window.MODES = [
    // TOÁN
    { id: "tinh-nhanh", subject: "toan", name: "Tính nhanh", icon: "⚡", color: "#ff9f1c", desc: "Chọn kết quả đúng của phép tính", grades: [1, 2, 3, 4, 5], build: tinhNhanh },
    { id: "tinh-nham", subject: "toan", name: "Tính nhẩm", icon: "🧠", color: "#e76f51", desc: "Tự bấm số trả lời, không có gợi ý", grades: [1, 2, 3, 4, 5], build: tinhNham },
    { id: "dung-sai", subject: "toan", name: "Đúng hay Sai", icon: "⏱️", color: "#e63946", desc: "Đua với thời gian 60 giây", grades: [1, 2, 3, 4, 5], build: dungSai, timed: 60 },
    { id: "so-sanh", subject: "toan", name: "So sánh số", icon: "⚖️", color: "#2a9d8f", desc: "Chọn dấu >, <, =", grades: [1, 2, 3, 4, 5], build: soSanh },
    { id: "dem-hinh", subject: "toan", name: "Đếm hình", icon: "🍎", color: "#f4a261", desc: "Đếm xem có bao nhiêu đồ vật", grades: [1, 2], build: demHinh },
    { id: "day-so", subject: "toan", name: "Dãy số", icon: "🔢", color: "#8338ec", desc: "Tìm số còn thiếu trong dãy", grades: [1, 2, 3, 4, 5], build: daySo },
    { id: "xem-gio", subject: "toan", name: "Xem đồng hồ", icon: "🕒", color: "#3a86ff", desc: "Đọc giờ trên mặt đồng hồ", grades: [1, 2, 3], build: xemGio },
    { id: "ghep-cap", subject: "toan", name: "Nối phép tính", icon: "🔗", color: "#06d6a0", desc: "Nối phép tính với kết quả", grades: [1, 2, 3, 4, 5], build: ghepCap },
    { id: "loi-van", subject: "toan", name: "Toán có lời văn", icon: "📝", color: "#118ab2", desc: "Đọc đề và giải bài toán", data: true },
    { id: "on-thi", subject: "toan", name: "Luyện đề thi", icon: "🏆", color: "#ef476f", desc: "Câu hỏi từ đề kiểm tra cuối kì", data: true },
    { id: "hinh-hoc", subject: "toan", name: "Hình học & đo lường", icon: "📐", color: "#073b4c", desc: "Nhận biết hình, đo độ dài, diện tích", data: true },
    // TIẾNG VIỆT
    { id: "doc-hieu", subject: "tv", name: "Đọc hiểu", icon: "📖", color: "#ef476f", desc: "Đọc truyện rồi trả lời câu hỏi", data: true, passage: true },
    { id: "danh-van", subject: "tv", name: "Đánh vần", icon: "🔤", color: "#ff9f1c", desc: "Ghép âm, vần, dấu thành tiếng", data: true },
    { id: "dau-thanh", subject: "tv", name: "Dấu thanh", icon: "◌́", color: "#8338ec", desc: "Chọn tiếng có dấu đúng với hình", data: true, defaultQ: "Hình này là tiếng nào?" },
    { id: "am-dau", subject: "tv", name: "Âm đầu còn thiếu", icon: "🅰️", color: "#3a86ff", desc: "Điền âm đầu cho từ", data: true, defaultQ: "Chọn âm đầu còn thiếu" },
    { id: "dien-chu", subject: "tv", name: "Điền chữ đúng", icon: "✍️", color: "#2a9d8f", desc: "l/n, ch/tr, s/x, c/k, r/d/gi…", data: true, defaultQ: "Chọn chữ điền vào chỗ trống" },
    { id: "chinh-ta", subject: "tv", name: "Chọn từ viết đúng", icon: "✅", color: "#06d6a0", desc: "Tìm từ viết đúng chính tả", data: true, defaultQ: "Từ nào viết đúng chính tả?" },
    { id: "kieu-cau", subject: "tv", name: "Kiểu câu", icon: "💬", color: "#118ab2", desc: "Câu giới thiệu, hoạt động hay đặc điểm?", data: true, defaultQ: "Câu này thuộc kiểu câu nào?", defaultC: ["Câu giới thiệu", "Câu nêu hoạt động", "Câu nêu đặc điểm"] },
    { id: "phan-loai", subject: "tv", name: "Phân loại từ", icon: "🗂️", color: "#f4a261", desc: "Từ chỉ sự vật, hoạt động, đặc điểm", data: true, defaultQ: "Đây là từ chỉ gì?", defaultC: ["Sự vật", "Hoạt động", "Đặc điểm"] },
    { id: "sap-xep-cau", subject: "tv", name: "Sắp xếp câu", icon: "🧩", color: "#e76f51", desc: "Xếp các từ thành câu đúng", data: true, defaultQ: "Xếp các từ thành câu đúng" },
    { id: "cau-do", subject: "tv", name: "Giải câu đố", icon: "❓", color: "#8338ec", desc: "Đoán con vật, đồ vật, cây cối", data: true },
    { id: "thanh-ngu", subject: "tv", name: "Thành ngữ, tục ngữ", icon: "🎋", color: "#073b4c", desc: "Điền từ còn thiếu", data: true, defaultQ: "Điền từ còn thiếu" },
    { id: "ltvc", subject: "tv", name: "Luyện từ và câu", icon: "🔍", color: "#8338ec", desc: "So sánh, kiểu câu, từ loại, chủ ngữ – vị ngữ…", data: true },
    { id: "trai-nghia", subject: "tv", name: "Trái nghĩa, đồng nghĩa", icon: "↔️", color: "#e63946", desc: "Tìm từ có nghĩa trái ngược/giống nhau", data: true },
    { id: "lat-the", subject: "tv", name: "Nối hình với chữ", icon: "🃏", color: "#3a86ff", desc: "Nối hình với tiếng đúng", grades: [1, 2], build: null }
  ];

  window.MATH = { fmt, genOp, numWrong, shuffle, pick, rnd, say };
})();
