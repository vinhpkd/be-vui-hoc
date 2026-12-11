// Sinh ngân hàng câu hỏi bổ sung → data/bo-sung.js
// Chạy: node tools/sinh-cau-hoi.mjs
// Câu Toán có đáp án được TÍNH bằng máy (không gõ tay) để tránh sai.
import fs from "node:fs";

/* ---------- tiện ích ---------- */
let seed = 20261211;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const rnd = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (a) => a[Math.floor(rand() * a.length)];
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = (a) => [...new Set(a)];
const Q = [];
const P = {};
const add = (o) => Q.push(o);
const fmt = (n) => { const neg = n < 0; n = Math.abs(Math.round(n * 100) / 100); let [i, d] = n.toFixed(2).split("."); d = d.replace(/0+$/, ""); i = i.replace(/\B(?=(\d{3})+(?!\d))/g, " "); return (neg ? "-" : "") + i + (d ? "," + d : ""); };
const calc = (expr) => Function(`return (${expr.replace(/×/g, "*").replace(/:/g, "/").replace(/−/g, "-").replace(/(\d),(\d)/g, "$1.$2").replace(/ | (?=\d{3}\b)/g, "")})`)();
function numWrong(v, extra = []) {
  const isDec = !Number.isInteger(v);
  const c = [...extra, ...(isDec ? [v + 1, v - 1, v * 10, v / 10, v + 0.5] : [v + 1, v - 1, v + 10, v - 10, v + 2, v - 2])];
  return uniq(c.map((x) => Math.round(x * 100) / 100).filter((x) => x >= 0 && x !== v)).slice(0, 3);
}

/* ---------- dấu thanh ---------- */
const MARKS = { "̀": "dấu huyền", "́": "dấu sắc", "̉": "dấu hỏi", "̃": "dấu ngã", "̣": "dấu nặng" };
const MARK_RE = /[̣̀́̉̃]/;
const MOD_RE = /[̛̂̆]/;
function splitTone(word) {
  const d = word.normalize("NFD"); const idx = d.search(MARK_RE);
  if (idx < 0) return { base: word, mark: "", pos: -1 };
  return { base: d.slice(0, idx) + d.slice(idx + 1), mark: d[idx], pos: idx };
}
function withTone(base, pos, mark) { let i = pos; while (i < base.length && MOD_RE.test(base[i])) i++; return (base.slice(0, i) + mark + base.slice(i)).normalize("NFC"); }
function toneVariants(word) {
  const { base, mark, pos } = splitTone(word); if (pos < 0) return [];
  const stop = /(p|t|c|ch)$/.test(word);
  const marks = stop ? ["́", "̣"] : ["", "̀", "́", "̉", "̃", "̣"];
  return marks.filter((m) => m !== mark).map((m) => withTone(base, pos, m));
}
const ONSET_RE = /^(ngh|ng|nh|gh|gi(?=[aăâeêoôơuưy])|ch|tr|th|ph|kh|qu|[bcdđghklmnpqrstvx])?/;

/* ================= TIẾNG VIỆT LỚP 1: từ có hình ================= */
const PIC = "🐟 cá|🐔 gà|🐶 chó|🐱 mèo|🐭 chuột|🐯 hổ|🐻 gấu|🐸 ếch|🐢 rùa|🐍 rắn|🐎 ngựa|🐄 bò|🐑 cừu|🦆 vịt|🦋 bướm|🐜 kiến|🐌 ốc|🍎 táo|🍌 chuối|🍍 dứa|🥭 xoài|🍞 bánh|🥚 trứng|🥛 sữa|🍃 lá|🏠 nhà|⛵ thuyền|📖 sách|✏️ bút|👕 áo|👖 quần|👒 mũ|👟 giày|🪑 ghế|🛏️ giường|🔥 lửa|💧 nước|🪨 đá|🌊 sóng|⛰️ núi|👁️ mắt|👃 mũi|👄 miệng|🥁 trống|🎁 quà|🪁 diều|⚽ bóng|🐒 khỉ|🐓 gà trống|🧹 chổi|🔑 chìa khóa|🪥 bàn chải|🥢 đũa|🍚 bát cơm|🐝 ong mật|🌻 hướng dương"
  .split("|").map((s) => { const [e, ...w] = s.split(" "); return { e, w: w.join(" ") }; }).filter((x) => !x.w.includes(" "));
for (const { e, w } of PIC) {
  const v = toneVariants(w); if (!v.length) continue;
  add({ m: "dau-thanh", g: 1, e, a: w, w: shuffle(v).slice(0, 3) });
  const { base, mark } = splitTone(w);
  const plain = base.normalize("NFC");
  const on = plain.match(ONSET_RE)[0];
  const rhyme = plain.slice(on.length);
  add({ m: "danh-van", g: 1, e, b: `${on ? on + " + " : ""}${rhyme} + ${MARKS[mark]}`, a: w, w: shuffle(v).slice(0, 3) });
}
const CONF = { c: ["k", "g"], k: ["c", "kh"], g: ["gh", "c"], gh: ["g", "ng"], ch: ["tr", "s"], tr: ["ch", "t"], s: ["x", "th"], x: ["s", "kh"], d: ["gi", "r"], gi: ["d", "r"], r: ["d", "gi"], "đ": ["d", "t"], b: ["p", "đ"], v: ["b", "d"], l: ["n", "đ"], n: ["l", "nh"], nh: ["n", "ng"], ng: ["ngh", "nh"], ngh: ["ng", "gh"], th: ["t", "kh"], t: ["th", "đ"], kh: ["k", "h"], h: ["kh", "th"], m: ["n", "b"], ph: ["b", "p"], qu: ["c", "kh"] };
for (const { e, w } of PIC) {
  const on = w.match(ONSET_RE)[0]; if (!on || !CONF[on]) continue;
  add({ m: "am-dau", g: 1, e, b: "_" + w.slice(on.length), a: on, w: CONF[on], x: w });
}
// Đánh vần bổ sung cho tiếng không dấu
for (const [b, a, w, e] of [["c + am", "cam", ["càm", "cám", "căm"], "🍊"], ["h + oa", "hoa", ["hòa", "hóa", "họa"], "🌸"], ["s + ao", "sao", ["sáo", "sào", "xao"], "⭐"], ["x + e", "xe", ["se", "xé", "xè"], "🚗"], ["tr + âu", "trâu", ["châu", "trầu", "trẩu"], "🐃"], ["v + oi", "voi", ["vòi", "với", "vói"], "🐘"], ["c + ua", "cua", ["của", "cùa", "qua"], "🦀"], ["tr + ăng", "trăng", ["chăng", "trắng", "trằng"], "🌙"], ["m + ưa", "mưa", ["mứa", "mừa", "nưa"], "🌧️"], ["ch + im", "chim", ["chìm", "chím", "trim"], "🐦"], ["d + ưa", "dưa", ["dừa", "dứa", "giưa"], "🍉"], ["ng + ô", "ngô", ["ngố", "ngồ", "nghô"], "🌽"]])
  add({ m: "danh-van", g: 1, e, b, a, w });

/* ================= ĐIỀN CHỮ (chính tả phương ngữ, lớp 2-3) ================= */
const PAIR = { l: ["n"], n: ["l"], s: ["x"], x: ["s"], ch: ["tr"], tr: ["ch"], r: ["d", "gi"], d: ["gi", "r"], gi: ["d", "r"], c: ["k"], k: ["c"], g: ["gh"], gh: ["g"], ng: ["ngh"], ngh: ["ng"] };
const DIEN = [
  "[l]o lắng", "[n]o nê", "[l]ung linh", "[n]ăng nổ", "[l]ấp lánh", "[n]ồng nàn", "quả [n]a", "[l]á cây", "[n]ước mắt", "[l]ạnh giá", "[n]on nước", "[l]àng xóm", "[n]ấu cơm", "[l]ặng lẽ", "[n]ụ cười", "hoa [l]an",
  "[s]ân trường", "[x]inh xắn", "[s]ạch sẽ", "[x]e đạp", "ngôi [s]ao", "[x]anh biếc", "[s]ông suối", "[x]ôi gấc", "[s]ửa chữa", "[x]ếp hàng", "chim [s]áo", "[x]uân sang",
  "[ch]ăm chỉ", "[tr]ung thu", "[ch]ơi đùa", "[tr]ồng cây", "con [tr]âu", "[ch]ú bé", "[tr]ang sách", "[ch]ân thành", "[tr]ong veo", "quả [ch]uối", "ông mặt [tr]ời", "[ch]ia sẻ",
  "[r]ổ rá", "[d]ịu dàng", "[gi]ó mát", "[r]ộn ràng", "[d]ạy bảo", "[gi]úp đỡ", "con [r]ùa", "quả [d]ừa", "[gi]ữ gìn", "[r]ực rỡ", "[d]ũng cảm", "cô [gi]áo",
  "[c]on cò", "[k]ể chuyện", "[c]ái cốc", "[k]ính mắt", "[c]ây cau", "thước [k]ẻ", "[g]à gô", "[gh]i nhớ", "[g]ọn gàng", "[gh]ế đá", "[ng]ày mai", "[ngh]ỉ hè", "[ng]ôi nhà", "[ngh]e nhạc",
  "con đ[ường|ườn]", "b[uồn|uồng] ngủ", "con l[ươn|ương]", "c[ánh|án] đồng", "b[àn|àng] học", "l[ương|ươn] thiện", "k[iến|iếng] thức", "t[iếng|iến] hát", "h[iền|iềng] lành", "s[iêng|iên] năng"
];
for (const s of DIEN) {
  const m = s.match(/\[([^\]]+)\]/); const parts = m[1].split("|");
  const ans = parts[0]; const wrong = parts.length > 1 ? parts.slice(1) : PAIR[ans];
  add({ m: "dien-chu", g: [2, 3], b: s.replace(m[0], "…"), a: ans, w: wrong, x: s.replace(m[0], ans) });
}

/* ================= CHỌN TỪ VIẾT ĐÚNG (lớp 2-5) ================= */
const CT = {
  2: "nắng nóng|lắng nóng|nắng lóng; xanh xao|sanh sao|xanh sao; trong trẻo|chong chẻo|trong chẻo; cây chuối|cây truối|câi chuối; gọn gàng|gọn ghàng|ghọn gàng; nghe nhạc|nge nhạc|nghe nhạt; củ khoai|củ khaoi|của khoai; quả bưởi|quả bửơi|quả bưỡi; con kênh|con cênh|con kếnh; giữ gìn|dữ dìn|giữ dìn; dòng sông|giòng sông|dòng xông; nặng nề|lặng lề|nặng lề; buổi sáng|buỗi sáng|buổi xáng; quyển vở|quyễn vở|quyển vỡ",
  3: "xuất hiện|suất hiện|xuất hiệng; sáng suốt|xáng suốt|sáng xuốt; chân thành|trân thành|chân thàn; trong sạch|chong sạch|trong xạch; dịu dàng|giịu dàng|dịu giàng; rì rào|dì dào|gì gào; lung linh|nung ninh|lung ninh; gian nan|dan nan|gian lan; khuyên bảo|khiên bảo|khuyên bão; rộn ràng|dộn dàng|rộn dàng; chói chang|trói trang|chói trang; mênh mông|mêng mông|mênh môn",
  4: "nghiêm khắc|ngiêm khắc|nghiêm khắt; dư dả|giư giả|dư giả; tranh giành|chanh giành|tranh dành; xán lạn|sán lạn|xán nạn; khúc khuỷu|khúc khủy|khúc khỉu; truyền thống|chuyền thống|truyền thốn; sửa soạn|xửa soạn|sửa xoạn; nghỉ ngơi|nghĩ ngơi|nghỉ nghơi; kiên trì|kiêng trì|kiên chì; giao tiếp|dao tiếp|giao tiết",
  5: "chuyên cần|truyên cần|chuyên cầng; xao xuyến|sao suyến|xao suyến; giản dị|dản dị|giản gị; tráng lệ|chán lệ|tráng nệ; hoành tráng|hoàn tráng|hoành chán; sừng sững|xừng xững|sừng xững; thăm thẳm|thăm thẵm|thâm thẳm; rạng rỡ|dạng dỡ|rạng dỡ; khuya khoắt|khuya khắt|khuy khoắt; lưu loát|lưu noát|nưu loát"
};
for (const g of Object.keys(CT)) for (const t of CT[g].split("; ")) { const [a, ...w] = t.split("|"); add({ m: "chinh-ta", g: +g, a, w }); }

/* ================= PHÂN LOẠI TỪ ================= */
const PL = {
  "Sự vật": "bàn học|cái cặp|quyển vở|cây bút|bảng đen|con mèo|chú chó|cây bàng|bông hoa|dòng sông|ngôi nhà|xe đạp|quả cam|cô giáo|bác sĩ|ông mặt trời|đám mây|con đường|cái ghế|chiếc lá",
  "Hoạt động": "chạy|nhảy dây|đọc bài|viết chữ|hát|múa|quét nhà|tưới cây|nấu cơm|đá bóng|bơi|ăn|ngủ|vẽ tranh|học bài|giặt quần áo|rửa bát|leo cây|thổi nến|gấp chăn",
  "Đặc điểm": "xanh|đỏ thắm|cao|thấp|tròn|mềm mại|chăm chỉ|ngoan ngoãn|hiền lành|nhanh nhẹn|thơm|ngọt|chua|nóng|lạnh|sạch sẽ|xinh xắn|to lớn|vàng óng|trắng muốt"
};
for (const [cat, list] of Object.entries(PL)) for (const w of list.split("|")) add({ m: "phan-loai", g: [2, 3], b: w, a: cat });
const PL4 = { "Danh từ": "giáo viên|quyển sách|bầu trời|cơn mưa|hòa bình|Tổ quốc|mùa xuân|cánh đồng|ngôi trường|tình bạn", "Động từ": "chạy|suy nghĩ|học tập|xây dựng|bảo vệ|lắng nghe|tưới|trò chuyện|giúp đỡ|đọc", "Tính từ": "xanh biếc|cao lớn|dũng cảm|thông minh|rực rỡ|hiền lành|nhanh nhẹn|ngọt ngào|chăm chỉ|tươi tốt" };
for (const [cat, list] of Object.entries(PL4)) for (const w of list.split("|")) add({ m: "phan-loai", g: [4, 5], b: w, c: ["Danh từ", "Động từ", "Tính từ"], a: cat });

/* ================= KIỂU CÂU (lớp 2-3) ================= */
const KC = {
  "Câu giới thiệu": "Bố em là bác sĩ.|Em là học sinh lớp Hai.|Đây là ngôi trường của em.|Chú mèo này là bạn của em.|Hoa phượng là hoa học trò.|Bà ngoại là người kể chuyện hay nhất nhà em.|Trâu là bạn của nhà nông.|Hà Nội là thủ đô của nước ta.|Cô Lan là cô giáo chủ nhiệm lớp em.|Quyển sách này là quà sinh nhật của em.|Chim sẻ là loài chim nhỏ bé.|Anh trai em là bộ đội.|Bạn Nam là lớp trưởng lớp em.|Đây là chiếc cặp mới của em.|Mẹ là người em yêu quý nhất.",
  "Câu nêu hoạt động": "Em quét nhà giúp mẹ.|Các bạn nhảy dây trên sân trường.|Bố tưới cây ngoài vườn.|Đàn chim bay về tổ.|Bà kể chuyện cổ tích cho em nghe.|Mẹ nấu cơm cho cả nhà.|Chú gà trống gáy vang.|Học sinh xếp hàng vào lớp.|Em đọc truyện tranh.|Ông nội trồng cây bưởi.|Bạn Lan giúp em làm bài.|Con mèo bắt chuột.|Các bạn hát bài hát về thầy cô.|Chị em rửa bát sau bữa ăn.|Em tập viết chữ đẹp.",
  "Câu nêu đặc điểm": "Bầu trời xanh ngắt.|Bông hoa hồng rất thơm.|Mái tóc của bà bạc trắng.|Chú chó nhà em rất khôn.|Quả cam chín vàng.|Lớp học của em sạch sẽ.|Em bé rất đáng yêu.|Nước suối trong veo.|Cánh đồng lúa vàng óng.|Bạn Minh rất chăm chỉ.|Đôi mắt của mẹ hiền từ.|Chiếc áo mới rất đẹp.|Con đường làng quanh co.|Mùa hè trời nóng bức.|Chú thỏ trắng muốt."
};
for (const [a, list] of Object.entries(KC)) for (const s of list.split("|")) add({ m: "kieu-cau", g: [2, 3], b: s, a });

/* ================= TRÁI NGHĨA / ĐỒNG NGHĨA ================= */
// [lớp, kiểu, từ, đáp án, sai1, sai2]  — các từ sai đã chọn để KHÔNG cùng nghĩa/trái nghĩa
const TN = [
  [2, "trái", "to", "nhỏ", "cao", "dài"], [2, "trái", "dài", "ngắn", "xa", "to"], [2, "trái", "nóng", "lạnh", "nắng", "đỏ"], [2, "trái", "vui", "buồn", "hiền", "to"],
  [2, "trái", "ngày", "đêm", "sáng", "trưa"], [2, "trái", "trắng", "đen", "xanh", "đỏ"], [2, "trái", "béo", "gầy", "cao", "to"], [2, "trái", "khóc", "cười", "nói", "hát"],
  [2, "trái", "xấu", "đẹp", "to", "bẩn"], [2, "trái", "nhiều", "ít", "to", "đông"], [2, "trái", "trước", "sau", "trên", "giữa"], [2, "trái", "trên", "dưới", "trong", "trước"],
  [2, "trái", "đi", "về", "chạy", "nhảy"], [2, "trái", "mở", "đóng", "kéo", "đẩy"], [2, "trái", "ngọt", "đắng", "thơm", "ngon"], [2, "trái", "mới", "cũ", "đẹp", "sạch"],
  [2, "trái", "hiền", "dữ", "ngoan", "vui"], [2, "trái", "sáng", "tối", "trắng", "vàng"], [2, "trái", "cứng", "mềm", "dày", "nặng"], [2, "trái", "nặng", "nhẹ", "to", "dày"],
  [3, "trái", "khỏe", "yếu", "béo", "nhanh"], [3, "trái", "giàu", "nghèo", "sang", "đông"], [3, "trái", "thật thà", "gian dối", "hiền lành", "chăm chỉ"], [3, "trái", "siêng năng", "lười biếng", "cần cù", "thông minh"],
  [3, "trái", "đoàn kết", "chia rẽ", "yêu thương", "giúp đỡ"], [3, "trái", "ồn ào", "yên lặng", "vui vẻ", "náo nhiệt"], [3, "trái", "rộng rãi", "chật hẹp", "thoáng mát", "sạch sẽ"], [3, "trái", "sung sướng", "khổ cực", "vui vẻ", "hạnh phúc"],
  [3, "trái", "khen", "chê", "thưởng", "nói"], [3, "trái", "thắng", "thua", "chạy", "đua"], [3, "trái", "nhanh nhẹn", "chậm chạp", "khéo léo", "thông minh"],
  [4, "đồng", "chăm chỉ", "cần cù", "lười nhác", "vội vàng"], [4, "đồng", "thông minh", "sáng dạ", "chậm hiểu", "nhút nhát"], [4, "đồng", "dũng cảm", "gan dạ", "hèn nhát", "nhút nhát"],
  [4, "đồng", "trung thực", "thật thà", "gian dối", "lém lỉnh"], [4, "đồng", "nhân hậu", "nhân từ", "độc ác", "keo kiệt"],
  [4, "đồng", "xinh đẹp", "xinh xắn", "xấu xí", "cao lớn"], [4, "đồng", "kiên trì", "bền bỉ", "nản lòng", "vội vã"], [4, "đồng", "ước mơ", "mơ ước", "kỉ niệm", "nhớ nhung"],
  [4, "trái", "trung thực", "gian dối", "thật thà", "ngay thẳng"], [4, "trái", "nhân hậu", "độc ác", "hiền lành", "nhân từ"],
  [5, "đồng", "Tổ quốc", "non sông", "trường học", "làng xóm"], [5, "đồng", "bao la", "mênh mông", "chật chội", "nhỏ bé"], [5, "đồng", "yên tĩnh", "tĩnh lặng", "ồn ào", "náo nhiệt"],
  [5, "đồng", "chết", "mất", "sống", "ngủ"], [5, "đồng", "ăn", "xơi", "uống", "nói"], [5, "đồng", "bé bỏng", "nhỏ bé", "to lớn", "cao lớn"], [5, "đồng", "học tập", "học hành", "vui chơi", "nghỉ ngơi"],
  [5, "trái", "hòa bình", "chiến tranh", "thanh bình", "yên ổn"], [5, "trái", "vinh", "nhục", "sang", "giàu"], [5, "trái", "đoàn kết", "chia rẽ", "đùm bọc", "yêu thương"], [5, "trái", "sống", "chết", "khỏe", "lớn"]
];
for (const [g, k, w, a, x1, x2] of TN) add({ m: "trai-nghia", g, q: `Từ ${k === "trái" ? "trái nghĩa" : "đồng nghĩa"} với “${w}” là:`, a, w: [x1, x2] });

/* ================= THÀNH NGỮ, TỤC NGỮ ================= */
const TNG = [
  [[2, 3], "Một nắng hai ___", "sương", "mưa", "gió"], [[2, 3], "Chị ngã em ___", "nâng", "đỡ", "chạy"], [[2, 3], "Công cha như núi Thái ___", "Sơn", "Bình", "Hòa"],
  [[2, 3], "Nghĩa mẹ như nước trong ___ chảy ra", "nguồn", "sông", "suối"], [[2, 3], "Một miếng khi đói bằng một ___ khi no", "gói", "bát", "nồi"], [[2, 3], "Ăn ___ nói thật", "ngay", "no", "nhanh"],
  [[2, 3], "Giấy rách phải giữ lấy ___", "lề", "giấy", "bìa"], [[2, 3], "Đói cho sạch, rách cho ___", "thơm", "đẹp", "lành"], [[2, 3], "Cá không ăn muối cá ___", "ươn", "chết", "khô"],
  [3, "Chuồn chuồn bay thấp thì mưa, bay cao thì ___, bay vừa thì râm", "nắng", "gió", "rét"], [3, "Tre già măng ___", "mọc", "lên", "non"], [3, "Ở hiền gặp ___", "lành", "may", "tốt"],
  [3, "Người ta là hoa đất", "Đúng là câu tục ngữ", "", ""], [3, "Góp gió thành ___", "bão", "mưa", "mây"], [3, "Kiến tha lâu cũng đầy ___", "tổ", "hang", "nhà"],
  [3, "Nhiễu điều phủ lấy giá ___", "gương", "sách", "đèn"], [3, "Bầu ơi thương lấy bí ___", "cùng", "xanh", "non"], [4, "Thua keo này, bày keo ___", "khác", "mới", "nữa"],
  [4, "Muốn sang thì bắc cầu ___", "kiều", "tre", "khỉ"], [4, "Nước chảy đá ___", "mòn", "trôi", "vỡ"], [4, "Chớ thấy sóng cả mà ngã tay ___", "chèo", "lái", "buồm"],
  [4, "Có chí thì ___", "nên", "được", "giỏi"], [4, "Cày sâu cuốc ___", "bẫm", "sâu", "nhanh"], [4, "Một chữ cũng là thầy, nửa chữ cũng là ___", "thầy", "trò", "bạn"],
  [5, "Lá rụng về ___", "cội", "đất", "gốc"], [5, "Non xanh nước ___", "biếc", "trong", "xanh"], [5, "Quê cha đất ___", "tổ", "mẹ", "nước"], [5, "Ăn cây nào rào cây ___", "ấy", "đó", "kia"],
  [5, "Chết vinh còn hơn sống ___", "nhục", "khổ", "hèn"],
  [[2, 3], "Lời nói chẳng mất tiền mua\nLựa lời mà nói cho vừa lòng ___", "nhau", "ta", "người"], [[2, 3], "Học ăn, học nói, học gói, học ___", "mở", "viết", "đọc"],
  [[2, 3], "Không thầy đố mày làm ___", "nên", "được", "giỏi"], [[2, 3], "Mưa dầm thấm ___", "lâu", "đất", "sâu"], [[2, 3], "Ăn chậm nhai ___", "kĩ", "nhanh", "lâu"],
  [[2, 3], "Một cây làm chẳng nên non\nBa cây chụm lại nên hòn núi ___", "cao", "to", "xanh"], [3, "Uốn cây từ thuở còn non\nDạy con từ thuở con còn ___", "bi bô", "nhỏ xíu", "đi học"],
  [4, "Tiên học lễ, hậu học ___", "văn", "chữ", "toán"], [4, "Dù ai nói ngả nói nghiêng\nLòng ta vẫn vững như kiềng ba ___", "chân", "góc", "cột"],
  [4, "Học một biết ___", "mười", "hai", "trăm"], [5, "Trăm hay không bằng tay ___", "quen", "khéo", "giỏi"], [5, "Thất bại là mẹ thành ___", "công", "đạt", "tựu"]
].filter((x) => x[3]);
for (const [g, b, a, x1, x2] of TNG) add({ m: "thanh-ngu", g, b, a, w: [x1, x2] });

/* ================= GIẢI CÂU ĐỐ ================= */
const CD = [
  [[1, 3], "Con gì kêu ủn ỉn\nĂn no rồi lăn ra ngủ?", "Con lợn", "Con mèo", "Con chó"],
  [[1, 3], "Con gì bốn vó\nĂn cỏ đầu bờ\nGiúp bác nông dân cày bừa ngoài ruộng?", "Con trâu", "Con dê", "Con ngựa"],
  [[1, 3], "Con gì nho nhỏ\nCái mỏ xinh xinh\nChăm nhặt chăm tìm\nBắt sâu cho lá?", "Con chim", "Con gà", "Con vịt"],
  [[1, 3], "Con gì có cánh\nMà lại biết bơi\nNgày xuống ao chơi\nĐêm về đẻ trứng?", "Con vịt", "Con cá", "Con ếch"],
  [[1, 3], "Con gì sống ở dưới nước\nCó vây có đuôi, thở bằng mang?", "Con cá", "Con cua", "Con rùa"],
  [[1, 3], "Con gì mũi dài như vòi\nTai to như quạt, chân to như cột?", "Con voi", "Con hổ", "Con gấu"],
  [[1, 3], "Con gì ăn no\nBụng to mắt híp\nMồm kêu ụt ịt\nNằm thở phì phò?", "Con lợn", "Con bò", "Con mèo"],
  [[1, 3], "Con gì hai mắt trong veo\nThích nằm sưởi nắng, thích trèo cây cau?", "Con mèo", "Con chó", "Con khỉ"],
  [[1, 3], "Con gì chẳng biết đi\nMang nhà trên lưng\nChậm ơi là chậm?", "Con ốc sên", "Con cua", "Con kiến"],
  [[1, 3], "Con gì bé tí\nĐi thành hàng dài\nChăm chỉ tha mồi\nVề nhà cất kĩ?", "Con kiến", "Con ong", "Con muỗi"],
  [[1, 3], "Con gì bay lượn khắp vườn\nHút mật hoa thơm, làm ra mật ngọt?", "Con ong", "Con bướm", "Con chuồn chuồn"],
  [[1, 3], "Quả gì nhiều mắt\nVỏ cứng, có gai\nRuột vàng thơm ngọt?", "Quả dứa", "Quả bưởi", "Quả cam"],
  [[1, 3], "Quả gì vỏ xanh\nRuột đỏ, hạt đen\nNgày Tết thường ăn?", "Quả dưa hấu", "Quả bí", "Quả na"],
  [[1, 3], "Quả gì vỏ xanh, vỏ vàng\nMúi to mọng nước\nTrung thu bày mâm?", "Quả bưởi", "Quả chanh", "Quả ổi"],
  [[1, 3], "Cái gì dùng để viết\nNgòi nhọn, mực xanh?", "Cái bút", "Cái thước", "Cái tẩy"],
  [[1, 3], "Cái gì thẳng tắp\nCó vạch chia đều\nDùng để đo, kẻ?", "Cái thước kẻ", "Cái bút chì", "Quyển vở"],
  [[1, 3], "Cái gì có mặt có kim\nTích tắc suốt ngày, báo giờ cho em?", "Cái đồng hồ", "Cái quạt", "Cái đèn"],
  [[1, 3], "Cái gì để đựng sách vở\nHằng ngày cùng em đến trường?", "Cái cặp sách", "Cái rổ", "Cái hộp bút"],
  [[1, 3], "Cái gì có cánh\nQuay tít suốt ngày\nThổi gió mát rượi?", "Cái quạt", "Cái đèn", "Cái nồi"],
  [[1, 3], "Cái gì tròn tròn\nTreo trên trời cao\nBan ngày tỏa nắng?", "Mặt trời", "Mặt trăng", "Ngôi sao"],
  [[1, 3], "Cái gì từ trời rơi xuống\nLàm ướt áo em, cây cối xanh tươi?", "Mưa", "Nắng", "Gió"],
  [[1, 3], "Hoa gì nở giữa mùa hè\nĐỏ rực sân trường, gọi là hoa học trò?", "Hoa phượng", "Hoa sen", "Hoa đào"],
  [[1, 3], "Hoa gì mọc ở đầm lầy\nGần bùn mà chẳng hôi tanh mùi bùn?", "Hoa sen", "Hoa hồng", "Hoa cúc"],
  [[1, 3], "Hoa gì nở vào ngày Tết\nMàu hồng thắm, rực rỡ miền Bắc?", "Hoa đào", "Hoa phượng", "Hoa sen"],
  [[1, 3], "Cây gì thân cao\nLá xòe như quạt\nQuả có nước ngọt mát?", "Cây dừa", "Cây tre", "Cây bàng"],
  [[1, 3], "Cái gì ăn được\nTrắng như bông\nNấu từ hạt gạo?", "Cơm", "Bánh mì", "Sữa"],
  [[1, 3], "Con gì có mào\nĐẻ trứng hằng ngày\nCục tác cục ta?", "Con gà mái", "Con vịt", "Con ngỗng"],
  [[1, 3], "Con gì canh nhà\nThấy người lạ thì sủa gâu gâu?", "Con chó", "Con mèo", "Con gà"],
  [[1, 3], "Con gì nhảy nhót\nKêu ộp ộp ộp\nKhi trời mưa to?", "Con ếch", "Con cá", "Con thỏ"],
  [[1, 3], "Con gì mặc áo vằn vằn\nLà chúa sơn lâm, ai cũng sợ?", "Con hổ", "Con ngựa vằn", "Con mèo"],
  [[1, 3], "Con gì hai tay cầm hai cái kìm\nĐi ngang mà đi?", "Con cua", "Con tôm", "Con cá"],
  [[1, 3], "Con gì đuôi dài\nLeo trèo giỏi giang\nThích ăn chuối?", "Con khỉ", "Con sóc", "Con mèo"],
  [[1, 3], "Cái gì có chân mà không biết đi\nCó lưng mà không có bụng\nDùng để ngồi?", "Cái ghế", "Cái bàn", "Cái giường"],
  [[1, 3], "Cái gì nhỏ nhỏ\nDùng để xóa vết chì viết sai?", "Cục tẩy", "Cái thước", "Cái gọt bút chì"],
  [[1, 3], "Cái gì có nhiều trang\nChứa bao điều hay, em đọc mỗi ngày?", "Quyển sách", "Tờ lịch", "Cái bảng"],
  [[1, 3], "Cái gì ban đêm thì sáng\nBan ngày tắt đi, giúp em học bài?", "Cái đèn", "Cái quạt", "Cái tủ"],
  [[1, 3], "Cái gì treo ở trên tường\nMỗi ngày một tờ, bóc đi?", "Tờ lịch", "Bức tranh", "Cái gương"],
  [[1, 3], "Cái gì soi vào thấy mặt mình?", "Cái gương", "Cái cửa", "Cái bàn"],
  [[1, 3], "Cái gì có hai bánh\nEm đạp mỗi ngày đến trường?", "Xe đạp", "Ô tô", "Tàu hỏa"],
  [[1, 3], "Con gì nhỏ nhắn, đuôi xù\nNhảy nhót trên cây, thích ăn hạt dẻ?", "Con sóc", "Con chuột", "Con khỉ"],
  [[1, 3], "Con gì ăn lá dâu\nNhả tơ dệt lụa?", "Con tằm", "Con nhện", "Con sâu"],
  [[1, 3], "Cái gì đội trên đầu\nChe nắng che mưa, làm từ lá?", "Cái nón lá", "Cái ô", "Cái mũ bảo hiểm"],
  [[1, 3], "Cái gì có răng mà không biết cắn\nNgày ngày chải tóc cho em?", "Cái lược", "Cái kéo", "Cái bàn chải"],
  [[1, 3], "Cái gì bay cao\nCó dây dài, bay trong gió, trẻ em thích thả?", "Cánh diều", "Máy bay", "Quả bóng"]
];
for (const [g, b, a, x1, x2] of CD) add({ m: "cau-do", g, b, q: a.startsWith("Con") ? "Là con gì?" : a.startsWith("Quả") ? "Là quả gì?" : a.startsWith("Hoa") ? "Là hoa gì?" : a.startsWith("Cây") ? "Là cây gì?" : "Là gì?", a, w: [x1, x2] });

/* ================= SẮP XẾP CÂU ================= */
const SX = {
  1: "Bé/ăn/cơm|Mẹ/may/áo|Bà/có/kẹo|Bé/tô/màu|Gà/mẹ/gọi/con|Bố/lái/xe|Chị/đi/chợ|Em/tưới/hoa|Mèo/bắt/chuột|Bé/có/búp bê|Cô/dạy/em/hát|Ông/đọc/báo|Bé/đi/nhà trẻ|Bà/hái/rau|Bố/sửa/ghế|Em/yêu/mẹ|Chó/sủa/gâu gâu|Bé/rửa/tay|Mẹ/bế/em bé|Nhà/em/có/vườn",
  2: "Em/giúp/mẹ/quét nhà|Cô giáo/khen/em/học giỏi|Chú mèo/nằm/sưởi nắng|Các bạn/chơi/kéo co|Hoa phượng/nở/đỏ rực|Em/thích/đọc/truyện cổ tích|Bà/kể chuyện/cho/em/nghe|Đàn vịt/bơi/dưới/ao|Lớp em/trồng/cây/xanh|Mùa hè/em/được/đi biển|Bố/dạy/em/đi xe đạp|Chim sẻ/hót/líu lo|Ông/trồng/cây/bưởi|Trường/em/rất/đẹp|Em/chúc/bà/mạnh khỏe",
  3: "Những/cánh/cò/trắng/bay/trên/đồng lúa|Tiếng/trống/trường/vang lên/rộn ràng|Mặt trời/mọc/đỏ rực/phía/đằng đông|Cả lớp/chăm chú/nghe/cô giáo/giảng bài|Gió/thổi/làm/lá/rơi/xào xạc|Em/luôn/giữ gìn/sách vở/sạch đẹp|Đêm/trung thu/trăng/sáng/vằng vặc"
};
for (const [g, list] of Object.entries(SX)) for (const s of list.split("|")) add({ m: "sap-xep-cau", g: +g, t: s.split("/") });

/* ================= ĐỌC HIỂU ================= */
const DH = [
  { id: "co-chu", g: 2, title: "Cô chủ không biết quý tình bạn", src: "Theo Ô-xê-ê-va (Thúy Toàn dịch) — đề KT cuối HK1 TV 2",
    text: "Một cô bé nuôi một con gà trống rất đẹp. Sáng sáng, gà trống gáy vang: “Ò… ó… o! Xin chào cô chủ tí hon!”\nMột hôm nhìn thấy gà mái của bà hàng xóm có lớp lông tơ dày, ấm áp, cô bé liền đòi đổi gà trống lấy gà mái. Chẳng ngày nào gà mái quên đẻ một quả trứng hồng.\nHôm khác, bà hàng xóm mua về một con vịt. Cô bé nài nỉ bà đổi gà lấy vịt và thích thú ngắm vịt bơi lội trên sông.\nKhông lâu sau, người họ hàng đến chơi, dắt theo một chú chó nhỏ. Cô bé lại đòi đổi vịt lấy chó.\nĐêm đến, chú chó cạy cửa trốn đi: “Ta không muốn kết thân với một cô chủ không biết quý tình bạn.”",
    qs: [["Lúc đầu cô bé nuôi con gì?", "Con gà trống", "Con chó", "Con gà mái", "Con vịt"], ["Cô bé đã đổi các con vật theo thứ tự nào?", "Gà trống → gà mái → vịt → chó", "Gà mái → gà trống → vịt → chó", "Gà trống → gà mái → chó → vịt"], ["Vì sao chú chó nhỏ bỏ đi?", "Vì cô chủ không biết quý tình bạn.", "Vì chú chó nhớ nhà chủ cũ.", "Vì chú chó muốn đi chơi xa."], ["Câu chuyện khuyên em điều gì?", "Con vật nuôi cũng như bạn, em cần biết quý trọng.", "Nên thường xuyên đổi thú cưng.", "Chỉ nuôi con vật có ích cho mình."]] },
  { id: "mua-xuan", g: 1, title: "Mùa xuân", src: "Bài soạn thêm",
    text: "Mùa xuân đến rồi. Cây đào trước sân nở hoa hồng thắm. Chim én bay về liệng trên bầu trời. Bé Na mặc áo mới, theo mẹ đi chúc Tết ông bà. Ông bà cho Na một phong bao lì xì đỏ. Na thích mùa xuân lắm.",
    qs: [["Cây gì trước sân nở hoa?", "Cây đào", "Cây mai", "Cây bàng"], ["Hoa đào có màu gì?", "Hồng thắm", "Vàng tươi", "Trắng muốt"], ["Loài chim nào bay về khi mùa xuân đến?", "Chim én", "Chim sẻ", "Chim cò"], ["Na theo mẹ đi đâu?", "Đi chúc Tết ông bà", "Đi chợ hoa", "Đi học"]] },
  { id: "chu-meo", g: 1, title: "Chú mèo mướp", src: "Bài soạn thêm",
    text: "Nhà bé Lan có một chú mèo mướp. Lông chú màu xám, có những vằn đen. Đôi mắt chú tròn xoe như hai hòn bi. Ban ngày, chú nằm sưởi nắng bên hiên nhà. Ban đêm, chú đi bắt chuột. Lan rất yêu chú mèo.",
    qs: [["Nhà Lan nuôi con gì?", "Chú mèo mướp", "Chú chó vàng", "Chú gà trống"], ["Đôi mắt chú mèo được so sánh với gì?", "Hai hòn bi", "Hai vì sao", "Hai hạt đậu"], ["Ban ngày chú mèo làm gì?", "Nằm sưởi nắng bên hiên nhà", "Đi bắt chuột", "Chạy nhảy ngoài vườn"], ["Ban đêm chú mèo làm gì?", "Đi bắt chuột", "Ngủ say", "Đi chơi với bạn"]] },
  { id: "ga-con", g: 1, title: "Gà mẹ và đàn con", src: "Bài soạn thêm",
    text: "Gà mẹ dẫn đàn con ra vườn. Đàn gà con lông vàng như tơ, chạy lon ton theo mẹ. Gà mẹ bới đất tìm giun rồi gọi: “Cục, cục, cục!”. Đàn con chạy lại ăn. Bỗng có con diều hâu bay qua. Gà mẹ xù lông, dang cánh che chở cho đàn con.",
    qs: [["Lông của gà con như thế nào?", "Vàng như tơ", "Trắng như bông", "Đen nhánh"], ["Gà mẹ bới đất để làm gì?", "Tìm giun cho con ăn", "Làm ổ", "Tắm nắng"], ["Khi diều hâu bay qua, gà mẹ làm gì?", "Xù lông, dang cánh che chở đàn con", "Bỏ chạy", "Gáy thật to"], ["Câu chuyện cho thấy gà mẹ như thế nào?", "Rất thương đàn con", "Rất lười biếng", "Rất nghịch ngợm"]] },
  { id: "buoi-sang", g: 1, title: "Buổi sáng của Bi", src: "Bài soạn thêm",
    text: "Sáng nào Bi cũng dậy lúc sáu giờ. Bi tự gấp chăn, đánh răng và rửa mặt. Mẹ làm bữa sáng cho cả nhà. Bi ăn sáng xong thì đeo cặp, chào bố mẹ rồi đi học. Bi luôn đến lớp đúng giờ.",
    qs: [["Bi dậy lúc mấy giờ?", "Sáu giờ", "Bảy giờ", "Năm giờ"], ["Bi tự làm việc gì sau khi dậy?", "Gấp chăn, đánh răng, rửa mặt", "Nấu bữa sáng", "Quét nhà"], ["Ai làm bữa sáng cho cả nhà?", "Mẹ", "Bố", "Bà"], ["Bi là bạn nhỏ như thế nào?", "Ngoan, tự giác và đúng giờ", "Hay ngủ dậy muộn", "Hay quên đồ"]] },
  { id: "cay-bang", g: 2, title: "Cây bàng sân trường", src: "Bài soạn thêm",
    text: "Giữa sân trường em có một cây bàng rất to. Mùa xuân, cây bàng nảy những chồi non xanh biếc. Mùa hè, tán bàng xòe rộng như chiếc ô khổng lồ che mát cả sân trường. Mùa thu, những chùm quả bàng chín vàng. Mùa đông, cây bàng rụng hết lá, chỉ còn những cành khẳng khiu. Chúng em rất yêu cây bàng.",
    qs: [["Cây bàng mọc ở đâu?", "Giữa sân trường", "Trước cổng nhà", "Bên bờ sông"], ["Mùa hè, tán bàng được so sánh với gì?", "Chiếc ô khổng lồ", "Mái nhà", "Đám mây"], ["Mùa nào cây bàng rụng hết lá?", "Mùa đông", "Mùa hè", "Mùa xuân"], ["Từ nào chỉ đặc điểm trong câu “Những chồi non xanh biếc.”?", "xanh biếc", "chồi", "những"]] },
  { id: "ban-moi", g: 2, title: "Người bạn mới", src: "Bài soạn thêm",
    text: "Hôm nay, lớp 2A đón một bạn mới tên là Hùng. Hùng từ quê lên thành phố học. Giờ ra chơi, Hùng đứng một mình ở góc sân vì chưa quen ai. Thấy vậy, Mai liền rủ Hùng chơi nhảy dây cùng các bạn. Chẳng mấy chốc, Hùng đã cười rất tươi. Hùng nói: “Cảm ơn các bạn, tớ vui lắm!”",
    qs: [["Bạn mới của lớp 2A tên là gì?", "Hùng", "Mai", "Nam"], ["Vì sao giờ ra chơi Hùng đứng một mình?", "Vì Hùng chưa quen ai", "Vì Hùng bị ốm", "Vì Hùng không thích chơi"], ["Mai đã làm gì để giúp Hùng?", "Rủ Hùng chơi nhảy dây cùng các bạn", "Cho Hùng mượn sách", "Dẫn Hùng đi gặp cô giáo"], ["Câu “Mai rủ Hùng chơi nhảy dây.” là kiểu câu nào?", "Câu nêu hoạt động", "Câu giới thiệu", "Câu nêu đặc điểm"]] },
  { id: "chiec-but", g: 2, title: "Chiếc bút chì", src: "Bài soạn thêm",
    text: "Em có một chiếc bút chì màu xanh lá cây. Thân bút thon dài, đầu bút có một cục tẩy nhỏ màu hồng. Ruột chì màu đen, viết rất trơn. Em dùng bút chì để vẽ tranh và làm toán. Khi bút cùn, em gọt nhọn cẩn thận. Em luôn giữ gìn chiếc bút chì của mình.",
    qs: [["Chiếc bút chì có màu gì?", "Xanh lá cây", "Đỏ", "Vàng"], ["Đầu bút chì có gì?", "Một cục tẩy nhỏ màu hồng", "Một chiếc nắp", "Một cái kẹp"], ["Em dùng bút chì để làm gì?", "Vẽ tranh và làm toán", "Viết thư", "Tô son"], ["Từ nào là từ chỉ sự vật?", "bút chì", "thon dài", "gọt"]] },
  { id: "ong-va-chau", g: 2, title: "Ông và cháu", src: "Bài soạn thêm",
    text: "Chiều nào ông cũng dắt bé Minh ra vườn. Ông chỉ cho Minh cây bưởi ông trồng từ ngày bố Minh còn nhỏ. Ông dạy Minh cách tưới cây, nhổ cỏ. Minh hỏi: “Ông ơi, bao giờ cây bưởi có quả ạ?” Ông cười hiền: “Đến Tết Trung thu, cháu sẽ có bưởi ăn.” Minh mong Trung thu đến thật nhanh.",
    qs: [["Chiều nào ông cũng dắt Minh đi đâu?", "Ra vườn", "Ra chợ", "Ra công viên"], ["Cây bưởi được trồng từ khi nào?", "Từ ngày bố Minh còn nhỏ", "Từ năm ngoái", "Từ hôm qua"], ["Ông dạy Minh làm gì?", "Tưới cây, nhổ cỏ", "Đọc sách", "Vẽ tranh"], ["Khi nào Minh sẽ có bưởi ăn?", "Tết Trung thu", "Tết Nguyên đán", "Mùa hè"]] },
  { id: "hat-gao", g: 3, title: "Hạt gạo làng ta", src: "Bài soạn thêm",
    text: "Để có hạt gạo, người nông dân phải làm việc rất vất vả. Họ cày ruộng, gieo mạ, cấy lúa. Những trưa tháng sáu nắng chang chang, các bác vẫn lội ruộng nhổ cỏ, bắt sâu. Khi lúa chín vàng, cả làng lại tất bật gặt lúa, phơi thóc. Mỗi bát cơm thơm dẻo chứa đựng bao giọt mồ hôi của người nông dân. Vì vậy, chúng ta phải biết quý trọng hạt gạo.",
    qs: [["Người nông dân làm những việc gì để có hạt gạo?", "Cày ruộng, gieo mạ, cấy lúa, nhổ cỏ, gặt lúa", "Chỉ cần gieo hạt rồi chờ", "Mua gạo ngoài chợ"], ["Những trưa tháng sáu, các bác nông dân làm gì?", "Lội ruộng nhổ cỏ, bắt sâu", "Nghỉ ngơi trong nhà", "Đi chợ bán lúa"], ["Bài văn muốn nói với em điều gì?", "Phải biết quý trọng hạt gạo", "Nên ăn thật nhiều cơm", "Làm ruộng rất dễ"], ["Từ nào trái nghĩa với “vất vả”?", "nhàn hạ", "cực nhọc", "chăm chỉ"]] },
  { id: "dan-nhac", g: 3, title: "Bé tập đàn", src: "Bài soạn thêm",
    text: "Nhân dịp sinh nhật, Thảo được bố tặng một chiếc đàn nhỏ. Lúc đầu, Thảo bấm phím mãi mà đàn chỉ kêu lộn xộn. Thảo buồn, định bỏ cuộc. Mẹ bảo: “Con cứ tập mỗi ngày một chút, rồi sẽ đàn hay.” Thảo nghe lời mẹ, ngày nào cũng tập. Một tháng sau, Thảo đã đàn được bài “Chúc mừng sinh nhật” tặng mẹ.",
    qs: [["Thảo được tặng chiếc đàn nhân dịp gì?", "Sinh nhật", "Tết Trung thu", "Năm học mới"], ["Lúc đầu, vì sao Thảo buồn?", "Vì đàn chỉ kêu lộn xộn", "Vì đàn bị hỏng", "Vì không có ai chơi cùng"], ["Mẹ khuyên Thảo điều gì?", "Tập mỗi ngày một chút", "Thôi không tập nữa", "Đổi sang chơi trò khác"], ["Câu chuyện khuyên em điều gì?", "Kiên trì luyện tập sẽ thành công", "Gặp khó thì nên bỏ cuộc", "Chỉ nên làm việc dễ"]] },
  { id: "dong-song", g: 3, title: "Dòng sông quê em", src: "Bài soạn thêm",
    text: "Quê em có một dòng sông hiền hòa chảy qua. Buổi sáng, mặt sông lấp lánh ánh nắng như dát bạc. Những chiếc thuyền nhỏ xuôi ngược chở đầy cá tôm. Buổi chiều, lũ trẻ chúng em ra bờ sông thả diều, tắm mát. Dòng sông gắn bó với tuổi thơ của em. Đi đâu em cũng nhớ dòng sông quê mình.",
    qs: [["Buổi sáng, mặt sông được tả như thế nào?", "Lấp lánh như dát bạc", "Đỏ rực như lửa", "Tối om"], ["Những chiếc thuyền chở gì?", "Cá tôm", "Gạo", "Gỗ"], ["Buổi chiều, các bạn nhỏ làm gì ở bờ sông?", "Thả diều, tắm mát", "Câu cá", "Gặt lúa"], ["Tình cảm của bạn nhỏ với dòng sông thế nào?", "Gắn bó, luôn nhớ về dòng sông", "Không thích dòng sông", "Sợ dòng sông"]] }
];
for (const p of DH) {
  P[p.id] = { g: p.g, title: p.title, src: p.src, text: p.text };
  for (const [q, a, ...w] of p.qs) add({ m: "doc-hieu", p: p.id, q, a, w });
}

/* ================= TOÁN: CÓ LỜI VĂN (đáp án tính bằng máy) ================= */
// [lớp, emoji, đề, biểu thức, đơn vị, phép tính sai thường gặp]
const LV = [
  [1, "🍬", "Lan có 6 cái kẹo, mẹ cho thêm 3 cái. Lan có tất cả bao nhiêu cái kẹo?", "6 + 3", "", "6 - 3"],
  [1, "🎈", "Có 9 quả bóng bay, 4 quả bị vỡ. Còn lại bao nhiêu quả bóng?", "9 - 4", "", "9 + 4"],
  [1, "🐥", "Trong sân có 5 con gà, 2 con chạy vào. Trong sân có tất cả bao nhiêu con gà?", "5 + 2", "", "5 - 2"],
  [1, "🍎", "Mẹ mua 10 quả táo, cả nhà ăn hết 3 quả. Còn lại bao nhiêu quả táo?", "10 - 3", "", "10 + 3"],
  [1, "🚗", "Bãi xe có 7 ô tô, thêm 2 ô tô nữa đến. Có tất cả bao nhiêu ô tô?", "7 + 2", "", "7 - 2"],
  [1, "📚", "Trên giá có 8 quyển sách, Nam lấy đi 5 quyển. Trên giá còn mấy quyển?", "8 - 5", "", "8 + 5"],
  [1, "🐟", "Bể có 4 con cá vàng và 5 con cá đỏ. Bể có tất cả bao nhiêu con cá?", "4 + 5", "", "5 - 4"],
  [1, "🌼", "Hà hái được 20 bông hoa, Mai hái được 30 bông hoa. Cả hai bạn hái được bao nhiêu bông hoa?", "20 + 30", "", "30 - 20"],
  [1, "🐔", "Nhà Bình nuôi 35 con gà, đã bán 10 con. Nhà Bình còn lại bao nhiêu con gà?", "35 - 10", "", "35 + 10"],
  [1, "✏️", "Lớp 1A có 24 bút chì, lớp 1B có 15 bút chì. Cả hai lớp có bao nhiêu bút chì?", "24 + 15", "", "24 - 15"],
  [1, "🥚", "Rổ có 46 quả trứng, mẹ lấy ra 20 quả. Rổ còn lại bao nhiêu quả trứng?", "46 - 20", "", "46 + 20"],
  [1, "🍊", "Cây cam có 52 quả, bố hái 31 quả. Trên cây còn lại bao nhiêu quả?", "52 - 31", "", "52 + 31"],
  [1, "🦆", "Có 1 chục con vịt và 6 con vịt nữa. Có tất cả bao nhiêu con vịt?", "10 + 6", "", "1 + 6"],
  [2, "📕", "Thư viện có 48 quyển truyện, mua thêm 27 quyển. Thư viện có tất cả bao nhiêu quyển truyện?", "48 + 27", "", "48 - 27"],
  [2, "🍉", "Cửa hàng có 63 quả dưa, đã bán 28 quả. Cửa hàng còn lại bao nhiêu quả dưa?", "63 - 28", "", "63 + 28"],
  [2, "🐄", "Đàn bò có 36 con, đàn trâu nhiều hơn đàn bò 15 con. Đàn trâu có bao nhiêu con?", "36 + 15", "", "36 - 15"],
  [2, "🧒", "Lớp 2B có 34 học sinh, lớp 2C ít hơn lớp 2B 3 học sinh. Lớp 2C có bao nhiêu học sinh?", "34 - 3", "", "34 + 3"],
  [2, "🎒", "Bao gạo nặng 50 kg, bao ngô nhẹ hơn bao gạo 18 kg. Bao ngô nặng bao nhiêu ki-lô-gam?", "50 - 18", "kg", "50 + 18"],
  [2, "🛢️", "Can thứ nhất có 17 lít dầu, can thứ hai có 25 lít dầu. Cả hai can có bao nhiêu lít dầu?", "17 + 25", "lít", "25 - 17"],
  [2, "📏", "Sợi dây dài 90 cm, cắt đi 35 cm. Sợi dây còn lại dài bao nhiêu xăng-ti-mét?", "90 - 35", "cm", "90 + 35"],
  [2, "🌳", "Đội Một trồng được 45 cây, đội Hai trồng được nhiều hơn đội Một 18 cây. Đội Hai trồng được bao nhiêu cây?", "45 + 18", "", "45 - 18"],
  [2, "🧦", "Mỗi đôi tất có 2 chiếc. 8 đôi tất có bao nhiêu chiếc?", "2 × 8", "", "2 + 8"],
  [2, "🖐️", "Mỗi bàn tay có 5 ngón. 6 bàn tay có bao nhiêu ngón tay?", "5 × 6", "", "5 + 6"],
  [2, "🍪", "Có 20 cái bánh chia đều vào 5 đĩa. Mỗi đĩa có mấy cái bánh?", "20 : 5", "", "20 - 5"],
  [2, "🚲", "Có 18 bánh xe đạp, mỗi xe đạp có 2 bánh. Có bao nhiêu chiếc xe đạp?", "18 : 2", "", "18 - 2"],
  [2, "🐞", "Năm nay em 7 tuổi, anh hơn em 5 tuổi. Năm nay anh bao nhiêu tuổi?", "7 + 5", "tuổi", "7 - 5"],
  [2, "🦐", "Thuyền thứ nhất bắt được 72 kg tôm, thuyền thứ hai bắt được 54 kg. Thuyền thứ nhất bắt được nhiều hơn bao nhiêu ki-lô-gam?", "72 - 54", "kg", "72 + 54"],
  [2, "🕒", "Em bắt đầu học lúc 7 giờ, học trong 2 giờ. Em học xong lúc mấy giờ?", "7 + 2", "giờ", "7 - 2"],
  [3, "📦", "Mỗi thùng có 24 hộp sữa. 4 thùng như thế có bao nhiêu hộp sữa?", "24 × 4", "", "24 + 4"],
  [3, "🍬", "Có 56 cái kẹo chia đều cho 7 bạn. Mỗi bạn được mấy cái kẹo?", "56 : 7", "", "56 - 7"],
  [3, "🚌", "Một xe buýt chở 45 người. 3 xe buýt như thế chở được bao nhiêu người?", "45 × 3", "", "45 + 3"],
  [3, "🌾", "Một cửa hàng có 360 kg gạo, đã bán 1/3 số gạo. Cửa hàng đã bán bao nhiêu ki-lô-gam gạo?", "360 : 3", "kg", "360 - 3"],
  [3, "🐓", "Nhà Lan nuôi 8 con gà, số vịt gấp 3 lần số gà. Nhà Lan nuôi bao nhiêu con vịt?", "8 × 3", "", "8 + 3"],
  [3, "📐", "Một hình chữ nhật có chiều dài 9 cm, chiều rộng 6 cm. Chu vi hình chữ nhật đó là bao nhiêu xăng-ti-mét?", "(9 + 6) × 2", "cm", "9 × 6"],
  [3, "🎟️", "Có 125 vé xem phim, đã bán 87 vé. Còn lại bao nhiêu vé?", "125 - 87", "", "125 + 87"],
  [3, "📗", "Quyển truyện có 96 trang. Em đã đọc được 1/4 số trang. Em đã đọc được bao nhiêu trang?", "96 : 4", "", "96 - 4"],
  [3, "🧺", "Có 42 quả cam xếp đều vào các rổ, mỗi rổ 6 quả. Có bao nhiêu rổ cam?", "42 : 6", "", "42 - 6"],
  [3, "🐝", "Tổ ong thứ nhất có 245 con, tổ thứ hai nhiều hơn tổ thứ nhất 128 con. Tổ thứ hai có bao nhiêu con ong?", "245 + 128", "", "245 - 128"],
  [4, "🏭", "Một nhà máy ngày đầu sản xuất 1 250 sản phẩm, ngày sau sản xuất 1 480 sản phẩm. Cả hai ngày sản xuất được bao nhiêu sản phẩm?", "1250 + 1480", "", "1480 - 1250"],
  [4, "🚚", "Một xe tải chở 3 chuyến, mỗi chuyến 2 450 kg hàng. Xe chở tất cả bao nhiêu ki-lô-gam hàng?", "2450 × 3", "kg", "2450 + 3"],
  [4, "📚", "Trung bình cộng của 35, 42 và 49 là bao nhiêu?", "(35 + 42 + 49) : 3", "", "35 + 42 + 49"],
  [4, "👫", "Tổng số học sinh nam và nữ là 36 em, số nam hơn số nữ 4 em. Có bao nhiêu học sinh nam?", "(36 + 4) : 2", "", "(36 - 4) : 2"],
  [4, "👫", "Tổng hai số là 80, hiệu hai số là 20. Số bé là bao nhiêu?", "(80 - 20) : 2", "", "(80 + 20) : 2"],
  [4, "🧃", "Có 1 296 hộp nước chia đều vào 8 thùng. Mỗi thùng có bao nhiêu hộp?", "1296 : 8", "", "1296 - 8"],
  [4, "🌳", "Một mảnh vườn hình chữ nhật dài 25 m, rộng 12 m. Diện tích mảnh vườn là bao nhiêu mét vuông?", "25 × 12", "m²", "(25 + 12) × 2"],
  [4, "⏱️", "Một người đi bộ mỗi phút được 75 m. Sau 12 phút người đó đi được bao nhiêu mét?", "75 × 12", "m", "75 + 12"],
  [5, "🚗", "Ô tô đi quãng đường 120 km hết 2,5 giờ. Vận tốc của ô tô là bao nhiêu ki-lô-mét/giờ?", "120 : 2.5", "km/giờ", "120 × 2.5"],
  [5, "🏃", "Một người chạy với vận tốc 8 km/giờ trong 1,5 giờ. Người đó chạy được bao nhiêu ki-lô-mét?", "8 × 1.5", "km", "8 + 1.5"],
  [5, "🏫", "Trường có 600 học sinh, trong đó 45% là học sinh nữ. Trường có bao nhiêu học sinh nữ?", "600 × 45 : 100", "", "600 - 45"],
  [5, "💰", "Giá một quyển vở là 8 500 đồng. Mua 6 quyển vở hết bao nhiêu tiền?", "8500 × 6", "đồng", "8500 + 6"],
  [5, "🌾", "Một thửa ruộng hình tam giác có đáy 40 m, chiều cao 25 m. Diện tích thửa ruộng là bao nhiêu mét vuông?", "40 × 25 : 2", "m²", "40 × 25"],
  [5, "🧮", "Lớp có 32 học sinh, 8 bạn đạt điểm giỏi. Số bạn đạt điểm giỏi chiếm bao nhiêu phần trăm?", "8 : 32 × 100", "%", "32 : 8"],
  [5, "📦", "Một bể hình hộp chữ nhật dài 2 m, rộng 1,5 m, cao 1 m. Thể tích bể là bao nhiêu mét khối?", "2 × 1.5 × 1", "m³", "(2 + 1.5) × 2"],
  [5, "🍞", "Mua 4 kg đường hết 88 000 đồng. Mua 7 kg đường như thế hết bao nhiêu tiền?", "88000 : 4 × 7", "đồng", "88000 + 7"]
];
const withUnit = (v, u) => (u === "%" ? `${fmt(v)}%` : u ? `${fmt(v)} ${u}` : fmt(v));
for (const [g, e, q, expr, u, wrongExpr] of LV) {
  const v = calc(expr), wv = calc(wrongExpr);
  const wrong = numWrong(v, [wv]).map((x) => withUnit(x, u));
  add({ m: "loi-van", g, e, q, a: withUnit(v, u), w: wrong, x: `${expr.replace(/\*/g, "×").replace(/(\d)\.(\d)/g, "$1,$2")} = ${fmt(v)}` });
}

/* ================= TOÁN: LUYỆN ĐỀ (lớp 1-2 theo dạng bài trong đề) ================= */
const DV = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
function doc(n) {
  if (n < 10) return DV[n];
  if (n === 100) return "một trăm";
  const c = Math.floor(n / 10), d = n % 10;
  const head = c === 1 ? "mười" : DV[c] + " mươi";
  if (d === 0) return head;
  const tail = d === 5 ? "lăm" : d === 1 && c > 1 ? "mốt" : d === 4 && c > 1 ? "tư" : DV[d];
  return head + " " + tail;
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const seen = new Set();
const addOT = (o) => { const k = (o.q || "") + (o.b || ""); if (seen.has(k)) return; seen.add(k); add({ m: "on-thi", ...o }); };
for (const n of [15, 21, 25, 34, 45, 51, 55, 64, 71, 85, 94, 100]) {
  const wrong = uniq([n % 10 === 5 ? doc(n).replace("lăm", "năm") : null, n % 10 === 1 && n > 20 ? doc(n).replace("mốt", "một") : null, doc(n % 10 * 10 + Math.floor(n / 10)), doc(n + 1), doc(n - 10)].filter((x) => x && x !== doc(n))).slice(0, 3);
  addOT({ g: 1, q: `Số ${n} đọc là:`, a: cap(doc(n)), w: wrong.map(cap) });
}
for (const n of [17, 29, 36, 48, 53, 67, 72, 89, 95]) addOT({ g: 1, q: `Số “${doc(n)}” viết là:`, a: String(n), w: uniq([String(n % 10 * 10 + Math.floor(n / 10)), String(n + 1), String(n - 1)]).filter((x) => x !== String(n)) });
for (const [c, d] of [[3, 5], [7, 0], [4, 9], [8, 2], [6, 6], [9, 1]]) addOT({ g: 1, q: `Số gồm ${c} chục và ${d} đơn vị là:`, a: String(c * 10 + d), w: uniq([String(d * 10 + c), String(c + d), String(c * 10)]).filter((x) => x !== String(c * 10 + d)) });
for (const n of [19, 40, 58, 70, 99, 26]) addOT({ g: 1, q: `Số liền sau của ${n} là:`, a: String(n + 1), w: [String(n - 1), String(n + 10), String(n)] });
for (const n of [20, 31, 50, 67, 80, 100]) addOT({ g: 1, q: `Số liền trước của ${n} là:`, a: String(n - 1), w: [String(n + 1), String(n - 10), String(n)] });
for (const list of [[45, 54, 39, 60], [12, 21, 9, 19], [77, 70, 87, 78], [33, 30, 38, 83]]) {
  addOT({ g: 1, q: `Trong các số ${list.join(", ")}, số lớn nhất là:`, c: list.map(String), a: String(Math.max(...list)) });
  addOT({ g: 1, q: `Trong các số ${list.join(", ")}, số bé nhất là:`, c: list.map(String), a: String(Math.min(...list)) });
}
for (const [a, b, s] of [[5, 3, "+"], [9, 6, "−"], [4, 4, "+"], [10, 7, "−"], [32, 6, "+"], [78, 45, "−"], [50, 40, "+"], [66, 33, "−"], [7, 2, "+"], [8, 8, "−"]]) {
  const v = s === "+" ? a + b : a - b;
  addOT({ g: 1, b: `${a} ${s} ? = ${v}`, q: "Số cần điền là:", a: String(b), w: numWrong(b, [v, a]).map(String) });
}
for (const [ex] of [["3 + 4 + 2"], ["10 − 4 − 3"], ["5 + 5 − 6"], ["8 − 2 + 3"], ["40 + 20 − 30"], ["60 − 10 + 5"]]) { const v = calc(ex); addOT({ g: 1, b: `${ex} = ?`, a: String(v), w: numWrong(v).map(String) }); }
addOT({ g: 1, q: "Hình nào có 3 cạnh?", e: "🔺", a: "Hình tam giác", w: ["Hình vuông", "Hình tròn", "Hình chữ nhật"] });
addOT({ g: 1, q: "Một tuần lễ có mấy ngày?", a: "7 ngày", w: ["5 ngày", "6 ngày", "10 ngày"] });
addOT({ g: 1, q: "Hôm nay là thứ năm. Ngày mai là thứ mấy?", c: ["Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"], a: "Thứ sáu" });
addOT({ g: 1, q: "Hôm nay là thứ hai. Hôm qua là ngày nào?", c: ["Chủ nhật", "Thứ ba", "Thứ bảy", "Thứ hai"], a: "Chủ nhật" });
addOT({ g: 1, q: "Số tròn chục lớn nhất có hai chữ số là:", a: "90", w: ["99", "10", "100"] });
addOT({ g: 1, q: "Số lớn nhất có hai chữ số là:", a: "99", w: ["90", "100", "98"] });
// Lớp 2
const tp = [["Số hạng", "Tổng"], ["Số bị trừ", "Số trừ", "Hiệu"]];
for (const [a, b] of [[34, 25], [47, 18], [56, 27]]) addOT({ g: 2, q: `Trong phép tính ${a} + ${b} = ${a + b}, số ${a + b} gọi là:`, c: ["Số hạng", "Tổng", "Hiệu", "Số trừ"], a: "Tổng" });
for (const [a, b] of [[82, 37], [65, 19]]) { addOT({ g: 2, q: `Trong phép tính ${a} − ${b} = ${a - b}, số ${b} gọi là:`, c: ["Số bị trừ", "Số trừ", "Hiệu", "Tổng"], a: "Số trừ" }); addOT({ g: 2, q: `Trong phép tính ${a} − ${b} = ${a - b}, số ${a} gọi là:`, c: ["Số bị trừ", "Số trừ", "Hiệu", "Tổng"], a: "Số bị trừ" }); }
for (const [a, b] of [[38, 25], [64, 28], [59, 33], [27, 46], [75, 18], [43, 39]]) { addOT({ g: 2, q: `Tổng của ${a} và ${b} là:`, a: String(a + b), w: numWrong(a + b, [Math.abs(a - b)]).map(String) }); }
for (const [a, b] of [[72, 45], [90, 36], [61, 27], [84, 58]]) addOT({ g: 2, q: `Hiệu của ${a} và ${b} là:`, a: String(a - b), w: numWrong(a - b, [a + b]).map(String) });
for (const [ex] of [["37 + 48"], ["92 − 57"], ["26 + 65"], ["100 − 45"], ["53 + 29 − 40"], ["70 − 26 + 15"], ["2 × 7"], ["5 × 8"], ["18 : 2"], ["35 : 5"], ["5 × 9"], ["2 × 10"]]) { const v = calc(ex); addOT({ g: 2, b: `${ex} = ?`, a: String(v), w: numWrong(v).map(String) }); }
for (const [x, b, s] of [[27, 35, "+"], [48, 19, "+"], [91, 36, "−"]]) { const r = s === "+" ? x + b : x - b; addOT({ g: 2, b: `? ${s} ${b} = ${r}`, q: "Số cần điền là:", a: String(x), w: numWrong(x, [s === "+" ? r + b : r - b]).map(String) }); }
for (const [a, b] of [["35 + 17", "50"], ["64 − 28", "36"], ["2 × 9", "20"], ["45 : 5", "9"], ["28 + 34", "26 + 38"], ["81 − 45", "73 − 38"]]) {
  const va = calc(a), vb = calc(b);
  addOT({ g: 2, b: `${a} ? ${b}`, q: "Chọn dấu thích hợp:", c: ["<", "=", ">"], a: va < vb ? "<" : va > vb ? ">" : "=", x: `${a} = ${va}${/[+−×:]/.test(b) ? `; ${b} = ${vb}` : ""}` });
}
addOT({ g: 2, q: "1 dm = ? cm", a: "10 cm", w: ["100 cm", "1 cm", "20 cm"] });
addOT({ g: 2, q: "1 m = ? cm", a: "100 cm", w: ["10 cm", "1 000 cm", "50 cm"] });
addOT({ g: 2, q: "1 m = ? dm", a: "10 dm", w: ["100 dm", "1 dm", "5 dm"] });
addOT({ g: 2, q: "1 ngày có bao nhiêu giờ?", a: "24 giờ", w: ["12 giờ", "60 giờ", "20 giờ"] });
addOT({ g: 2, q: "1 giờ có bao nhiêu phút?", a: "60 phút", w: ["100 phút", "30 phút", "24 phút"] });
addOT({ g: 2, q: "15 giờ còn gọi là mấy giờ chiều?", a: "3 giờ chiều", w: ["5 giờ chiều", "4 giờ chiều", "1 giờ chiều"] });
addOT({ g: 2, q: "20 giờ còn gọi là mấy giờ tối?", a: "8 giờ tối", w: ["10 giờ tối", "6 giờ tối", "2 giờ tối"] });
addOT({ g: 2, q: "Tháng 12 có bao nhiêu ngày?", a: "31 ngày", w: ["30 ngày", "28 ngày", "29 ngày"] });
addOT({ g: 2, q: "Quả dưa hấu nặng khoảng bao nhiêu?", e: "🍉", a: "3 kg", w: ["30 kg", "300 kg"] });
addOT({ g: 2, q: "Cái xô to đựng được khoảng bao nhiêu nước?", e: "🪣", a: "10 lít", w: ["1 lít", "100 lít"] });
addOT({ g: 2, q: "Chiếc bút chì dài khoảng bao nhiêu?", e: "✏️", a: "15 cm", w: ["15 dm", "15 m"] });
addOT({ g: 2, q: "Số chẵn lớn nhất có hai chữ số là:", a: "98", w: ["99", "90", "100"] });
addOT({ g: 2, q: "Số lẻ bé nhất có hai chữ số là:", a: "11", w: ["10", "13", "9"] });
addOT({ g: 2, q: "Dãy số 2, 4, 6, 8, … Số tiếp theo là:", a: "10", w: ["9", "12", "11"] });
addOT({ g: 2, q: "Dãy số 100, 90, 80, 70, … Số tiếp theo là:", a: "60", w: ["50", "65", "69"] });
addOT({ g: 2, q: "Hình tứ giác có mấy đỉnh?", a: "4", w: ["3", "5", "6"] });
addOT({ g: 2, q: "Đường gấp khúc gồm 3 đoạn, mỗi đoạn dài 5 cm. Độ dài đường gấp khúc là:", a: "15 cm", w: ["8 cm", "10 cm", "20 cm"], x: "5 + 5 + 5 = 15 (hoặc 5 × 3 = 15)" });

/* ================= TOÁN: HÌNH HỌC & ĐO LƯỜNG ================= */
const HH = [
  [1, "🟥", "Mặt của viên gạch vuông có dạng hình gì?", "Hình vuông", ["Hình tròn", "Hình tam giác"]],
  [1, "🍕", "Miếng bánh pizza có dạng gần giống hình gì?", "Hình tam giác", ["Hình vuông", "Hình tròn"]],
  [1, "🕐", "Mặt đồng hồ treo tường thường có dạng hình gì?", "Hình tròn", ["Hình tam giác", "Hình vuông"]],
  [1, "📦", "Hộp quà có dạng khối gì?", "Khối hộp chữ nhật", ["Khối cầu", "Hình tròn"]],
  [1, "🧊", "Viên đá lạnh hình vuông có dạng khối gì?", "Khối lập phương", ["Khối cầu", "Hình vuông"]],
  [1, "🍊", "Quả cam có dạng gần giống khối gì?", "Khối cầu", ["Khối lập phương", "Khối hộp chữ nhật"]],
  [1, "🚪", "Cánh cửa ra vào có dạng hình gì?", "Hình chữ nhật", ["Hình tròn", "Hình tam giác"]],
  [1, "📏", "Để đo độ dài cái bàn, em dùng gì?", "Thước kẻ", ["Cân", "Đồng hồ"]],
  [1, "⏰", "Đồng hồ chỉ 9 giờ thì kim dài chỉ số mấy?", "12", ["9", "6"]],
  [1, "⏰", "Đồng hồ chỉ 3 giờ thì kim ngắn chỉ số mấy?", "3", ["12", "6"]],
  [2, "", "Hình tứ giác có mấy cạnh?", "4", ["3", "5"]],
  [2, "", "Đường gấp khúc ABC có AB = 4 cm, BC = 7 cm. Độ dài đường gấp khúc là:", "11 cm", ["3 cm", "28 cm"]],
  [2, "", "Đoạn thẳng AB dài 1 dm. AB dài bao nhiêu xăng-ti-mét?", "10 cm", ["1 cm", "100 cm"]],
  [2, "", "Đoạn thẳng có mấy điểm đầu mút?", "2", ["1", "3"]],
  [2, "", "Đơn vị nào dùng để đo khối lượng?", "ki-lô-gam (kg)", ["lít (l)", "xăng-ti-mét (cm)"]],
  [2, "", "Đơn vị nào dùng để đo dung tích (lượng nước)?", "lít (l)", ["ki-lô-gam (kg)", "mét (m)"]],
  [2, "", "Quãng đường từ nhà đến chợ huyện thường đo bằng đơn vị nào?", "ki-lô-mét (km)", ["xăng-ti-mét (cm)", "đề-xi-mét (dm)"]],
  [2, "", "Kim phút chỉ số 6 nghĩa là bao nhiêu phút?", "30 phút", ["6 phút", "60 phút"]],
  [2, "", "Kim phút chỉ số 3 nghĩa là bao nhiêu phút?", "15 phút", ["3 phút", "30 phút"]],
  [3, "", "Hình vuông có cạnh 8 cm. Chu vi hình vuông là:", "32 cm", ["16 cm", "64 cm"], "8 × 4"],
  [3, "", "Hình chữ nhật dài 10 cm, rộng 5 cm. Chu vi là:", "30 cm", ["15 cm", "50 cm"], "(10 + 5) × 2"],
  [3, "", "Hình chữ nhật dài 8 cm, rộng 3 cm. Diện tích là:", "24 cm²", ["22 cm²", "11 cm²"], "8 × 3"],
  [3, "", "Hình vuông cạnh 6 cm có diện tích là:", "36 cm²", ["24 cm²", "12 cm²"], "6 × 6"],
  [3, "", "Hình tròn tâm O có bán kính 4 cm thì đường kính là:", "8 cm", ["2 cm", "16 cm"], "4 × 2"],
  [3, "", "1 km bằng bao nhiêu mét?", "1 000 m", ["100 m", "10 m"]],
  [3, "", "1 kg bằng bao nhiêu gam?", "1 000 g", ["100 g", "10 g"]],
  [3, "", "Hình tam giác có 3 cạnh dài 3 cm, 4 cm, 5 cm. Chu vi là:", "12 cm", ["60 cm", "7 cm"], "3 + 4 + 5"],
  [4, "", "Góc bẹt bằng bao nhiêu độ?", "180°", ["90°", "360°"]],
  [4, "", "Góc nhọn là góc:", "Bé hơn góc vuông", ["Bằng góc vuông", "Lớn hơn góc vuông"]],
  [4, "", "Hai đường thẳng vuông góc tạo thành mấy góc vuông?", "4", ["2", "1"]],
  [4, "", "1 m² bằng bao nhiêu dm²?", "100 dm²", ["10 dm²", "1 000 dm²"]],
  [4, "", "Hình thoi có hai đường chéo 6 cm và 4 cm. Diện tích là:", "12 cm²", ["24 cm²", "10 cm²"], "6 × 4 : 2"],
  [4, "", "1 tấn bằng bao nhiêu ki-lô-gam?", "1 000 kg", ["100 kg", "10 kg"]],
  [4, "", "1 thế kỉ bằng bao nhiêu năm?", "100 năm", ["10 năm", "1 000 năm"]],
  [5, "", "Hình tròn có bán kính 3 cm. Diện tích là:", "28,26 cm²", ["18,84 cm²", "9,42 cm²"], "3 × 3 × 3,14"],
  [5, "", "Hình lập phương cạnh 4 cm có thể tích là:", "64 cm³", ["16 cm³", "96 cm³"], "4 × 4 × 4"],
  [5, "", "Hình hộp chữ nhật dài 5 cm, rộng 4 cm, cao 3 cm có thể tích là:", "60 cm³", ["12 cm³", "47 cm³"], "5 × 4 × 3"],
  [5, "", "1 m³ bằng bao nhiêu dm³?", "1 000 dm³", ["100 dm³", "10 dm³"]],
  [5, "", "Hình thang có hai đáy 8 cm và 6 cm, chiều cao 5 cm. Diện tích là:", "35 cm²", ["70 cm²", "19 cm²"], "(8 + 6) × 5 : 2"],
  [5, "", "Hình lập phương có mấy mặt?", "6", ["4", "8"]],
  [5, "", "2,5 giờ bằng bao nhiêu phút?", "150 phút", ["250 phút", "125 phút"], "2,5 × 60"]
];
for (const [g, e, q, a, w, ex] of HH) {
  if (ex) { const v = calc(ex); const num = Number(a.replace(/[^\d,]/g, "").replace(",", ".")); if (Math.abs(v - num) > 1e-9) throw new Error("Sai đáp án hình học: " + q); }
  add({ m: "hinh-hoc", g, ...(e ? { e } : {}), q, a, w, ...(ex ? { x: `${ex} = ${fmt(calc(ex))}` } : {}) });
}

/* ---------- ghi file ---------- */
const out = `// TẠO TỰ ĐỘNG bởi tools/sinh-cau-hoi.mjs — muốn sửa thì sửa file đó rồi chạy lại.\n` +
  `Object.assign(window.GAME_DATA.passages, ${JSON.stringify(P, null, 1)});\n` +
  `window.GAME_DATA.questions.push(\n${Q.map((q) => "  " + JSON.stringify(q)).join(",\n")}\n);\n`;
fs.writeFileSync(new URL("../data/bo-sung.js", import.meta.url), out);
const cnt = {}; for (const q of Q) cnt[q.m] = (cnt[q.m] || 0) + 1;
console.log("Đã tạo", Q.length, "câu", cnt);
