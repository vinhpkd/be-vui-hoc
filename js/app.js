/* Bé Vui Học — bộ máy trò chơi */
(function () {
  const D = window.GAME_DATA || { passages: {}, questions: [] };
  const { shuffle, fmt, say } = window.MATH;
  const MODES = window.MODES;
  const app = document.getElementById("app");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nl = (s) => esc(s).replace(/\n/g, "<br>");

  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem("bvh_" + k)); return v ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("bvh_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const S = { grade: store.get("grade", 1), subject: store.get("subject", "toan"), muted: store.get("muted", false), player: store.get("player", "") };
  // Dữ liệu riêng của từng người chơi (sao, câu đã gặp)
  const pstore = { get: (k, d) => store.get(`${k}@${S.player}`, d), set: (k, v) => store.set(`${k}@${S.player}`, v) };

  /* ---------- Bảng xếp hạng ----------
     Mặc định lưu trên máy này. Muốn bảng chung qua mạng: thay Board.add / Board.list
     bằng lệnh gọi tới máy chủ (Firebase, Supabase…) – phần còn lại giữ nguyên. */
  const SUBJ = { toan: "Toán", tv: "Tiếng Việt" };
  const Board = {
    _all() { return store.get("board", {}); },
    add(name, subject, grade, points) {
      const all = this._all(); const k = `${subject}|${grade}`;
      const row = (all[k] = all[k] || {})[name] = all[k][name] || { pts: 0, rounds: 0, best: 0 };
      row.pts += points; row.rounds += 1; row.best = Math.max(row.best, points);
      store.set("board", all);
      return Promise.resolve();
    },
    list(subject, grade) {
      const rows = this._all()[`${subject}|${grade}`] || {};
      return Promise.resolve(Object.entries(rows).map(([name, r]) => ({ name, ...r })).sort((a, b) => b.pts - a.pts || b.best - a.best));
    },
    players() { const set = new Set(); for (const rows of Object.values(this._all())) Object.keys(rows).forEach((n) => set.add(n)); store.get("players", []).forEach((n) => set.add(n)); return [...set]; }
  };

  /* ---------- Âm thanh & giọng đọc ---------- */
  let actx;
  function beep(freqs, dur = 0.12) {
    if (S.muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      let t = actx.currentTime;
      freqs.forEach((f) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur); t += dur * 0.9; });
    } catch (e) {}
  }
  const sfx = { ok: () => beep([660, 880]), bad: () => beep([240, 180], 0.18), win: () => beep([523, 659, 784, 1047], 0.15), tap: () => beep([520], 0.04) };
  let viVoice = null;
  function loadVoices() { if (!window.speechSynthesis) return; viVoice = speechSynthesis.getVoices().find((v) => /^vi/i.test(v.lang)) || null; }
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function speak(text) {
    if (!window.speechSynthesis || !text) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[_…]+/g, " gì "));
    u.lang = "vi-VN"; if (viVoice) u.voice = viVoice; u.rate = 0.9;
    speechSynthesis.speak(u);
  }

  /* ---------- Dữ liệu ---------- */
  const inGrade = (item, g) => (Array.isArray(item.g) ? g >= item.g[0] && g <= item.g[1] : item.g === g);
  const gradeOf = (item) => (item.p && D.passages[item.p] ? D.passages[item.p].g : item.g);
  const qid = (q) => JSON.stringify([q.m, q.p, q.q, q.b, q.e, q.a, q.t]);
  function itemsFor(modeId, g) {
    const seenIds = new Set();
    return D.questions.filter((q) => {
      if (q.m !== modeId || !inGrade({ g: gradeOf(q) }, g)) return false;
      const k = qid(q); if (seenIds.has(k)) return false; seenIds.add(k); return true;
    });
  }
  // Xoay vòng: ưu tiên câu chưa chơi; khi đã chơi hết thì bắt đầu vòng mới
  function pickFresh(key, list, n, idOf) {
    const all = pstore.get("seen", {});
    const seen = new Set(all[key] || []);
    const fresh = list.filter((x) => !seen.has(idOf(x)));
    let picked;
    if (fresh.length >= n) { picked = shuffle(fresh).slice(0, n); picked.forEach((x) => seen.add(idOf(x))); all[key] = [...seen]; }
    else { const fill = shuffle(list.filter((x) => seen.has(idOf(x)))).slice(0, n - fresh.length); picked = shuffle([...fresh, ...fill]); all[key] = fill.map(idOf); }
    pstore.set("seen", all);
    return picked;
  }

  function available(m, g) {
    if (m.id === "lat-the") return g <= 2 && pairSource(g).length >= 4;
    if (m.grades) return m.grades.includes(g);
    return itemsFor(m.id, g).length > 0;
  }
  function pairSource(g) {
    return D.questions.filter((q) => (q.m === "dau-thanh" || q.m === "danh-van" || q.m === "am-dau") && q.e && inGrade(q, Math.min(g, 1)))
      .map((q) => [q.e, q.m === "am-dau" ? (q.x || "").split(" ")[0] : q.a]).filter((p) => p[1]);
  }

  function toQuestion(item, mode) {
    const base = { q: item.q || mode.defaultQ || "", b: item.b, e: item.e, x: item.x, src: item.src, p: item.p };
    if (item.t) return { ...base, type: "order", q: item.q || mode.defaultQ || "Sắp xếp cho đúng", tokens: item.t, alt: item.alt || [], j: item.j };
    const choices = item.c || (item.w ? shuffle([item.a, ...item.w]) : mode.defaultC);
    return { ...base, type: "mcq", a: String(item.a), choices: choices.map(String), fixed: !!(item.c || (!item.w && mode.defaultC)) };
  }

  function buildRound(m, g) {
    if (m.id === "lat-the") {
      const pairs = shuffle(pairSource(g)); const used = new Set(); const pick = [];
      for (const p of pairs) { if (used.has(p[0]) || used.has(p[1])) continue; used.add(p[0]); used.add(p[1]); pick.push(p); if (pick.length === 6) break; }
      return [{ type: "match", q: "Nối hình với tiếng đúng", pairs: pick, bigLeft: true }];
    }
    if (m.build) return m.build(g);
    let items = itemsFor(m.id, g);
    if (m.passage) {
      const ids = [...new Set(items.map((i) => i.p))];
      const pid = pickFresh(`${m.id}|${g}`, ids, 1, (x) => x)[0];
      return items.filter((i) => i.p === pid).map((i) => toQuestion(i, m));
    }
    return pickFresh(`${m.id}|${g}`, items, 10, qid).map((i) => toQuestion(i, m));
  }

  /* ---------- Sao & tiến độ ---------- */
  const starsKey = (m, g) => `${m}|${g}`;
  function starsOf(m, g) { return pstore.get("stars", {})[starsKey(m, g)] || 0; }
  function totalStars() { return Object.values(pstore.get("stars", {})).reduce((a, b) => a + b, 0); }
  const starStr = (n, max = 3) => "★".repeat(n) + "☆".repeat(max - n);

  /* ---------- MÀN HÌNH CHÍNH ---------- */
  /* ---------- NHẬP TÊN ---------- */
  function nameScreen() {
    stopTimer();
    const known = Board.players();
    app.innerHTML = `<section class="welcome">
      <div class="w-logo">🦉</div>
      <h1>Bé Vui Học</h1>
      <p>Chào bé! Bé tên là gì nhỉ?</p>
      <form id="nf"><input id="nm" maxlength="24" autocomplete="off" placeholder="Nhập tên của bé" value="${esc(S.player)}" aria-label="Tên người chơi">
      <div class="w-grade">${[1, 2, 3, 4, 5].map((g) => `<button type="button" class="chip ${g === S.grade ? "on" : ""}" data-wg="${g}">Lớp ${g}</button>`).join("")}</div>
      <button class="btn primary big-btn" type="submit">Bắt đầu chơi ➜</button></form>
      ${known.length ? `<p class="w-or">Hoặc chọn tên đã có:</p><div class="w-known">${known.map((n) => `<button class="tok" data-pn="${esc(n)}">${esc(n)}</button>`).join("")}</div>` : ""}
    </section>`;
    let g = S.grade;
    app.querySelectorAll("[data-wg]").forEach((b) => b.onclick = () => { g = +b.dataset.wg; app.querySelectorAll("[data-wg]").forEach((x) => x.classList.toggle("on", x === b)); sfx.tap(); });
    const go = (name) => {
      name = name.trim().replace(/\s+/g, " "); if (!name) { document.getElementById("nm").focus(); return; }
      S.player = name; store.set("player", name); S.grade = g; store.set("grade", g);
      const ps = store.get("players", []); if (!ps.includes(name)) { ps.push(name); store.set("players", ps); }
      sfx.ok(); home();
    };
    document.getElementById("nf").onsubmit = (e) => { e.preventDefault(); go(document.getElementById("nm").value); };
    app.querySelectorAll("[data-pn]").forEach((b) => b.onclick = () => go(b.dataset.pn));
  }

  /* ---------- BẢNG XẾP HẠNG ---------- */
  function rankScreen(subject = S.subject, grade = S.grade) {
    stopTimer();
    app.innerHTML = `<header class="play-top"><button class="icon-btn" id="back" aria-label="Quay lại">←</button><h2 class="rank-title">🏆 Bảng xếp hạng</h2></header>
      <nav class="tabs">${Object.entries(SUBJ).map(([k, v]) => `<button data-rs="${k}" class="${k === subject ? "on" : ""}">${k === "toan" ? "🔢" : "📚"} ${v}</button>`).join("")}</nav>
      <section class="grades">${[1, 2, 3, 4, 5].map((g) => `<button class="chip ${g === grade ? "on" : ""}" data-rg="${g}">Lớp ${g}</button>`).join("")}</section>
      <section class="board" id="board"><p class="empty">Đang tải…</p></section>
      <p class="foot">Điểm mỗi lượt = số câu đúng × 10 + số sao × 5. Bảng cộng dồn điểm các lượt chơi.</p>`;
    document.getElementById("back").onclick = home;
    app.querySelectorAll("[data-rs]").forEach((b) => b.onclick = () => rankScreen(b.dataset.rs, grade));
    app.querySelectorAll("[data-rg]").forEach((b) => b.onclick = () => rankScreen(subject, +b.dataset.rg));
    Board.list(subject, grade).then((rows) => {
      const el = document.getElementById("board"); if (!el) return;
      const medal = ["🥇", "🥈", "🥉"];
      el.innerHTML = rows.length ? `<ol class="rank">${rows.map((r, i) => `<li class="${r.name === S.player ? "me" : ""}"><span class="rk">${medal[i] || i + 1}</span><span class="rn">${esc(r.name)}</span><span class="rp">${r.pts} điểm<small>${r.rounds} lượt</small></span></li>`).join("")}</ol>`
        : `<p class="empty">Chưa có ai chơi ${SUBJ[subject]} lớp ${grade}. Bé hãy là người đầu tiên nhé!</p>`;
    }).catch(() => { const el = document.getElementById("board"); if (el) el.innerHTML = `<p class="empty">Không tải được bảng xếp hạng.</p>`; });
  }

  function home() {
    stopTimer();
    if (!S.player) return nameScreen();
    const modes = MODES.filter((m) => m.subject === S.subject && available(m, S.grade));
    app.innerHTML = `
      <header class="top">
        <div class="brand"><span class="logo">🦉</span><span class="bt">Bé Vui Học</span></div>
        <div class="top-right"><button class="total" id="who" aria-label="Đổi người chơi">👤 ${esc(S.player)} · ⭐ ${totalStars()}</button>
        <button class="icon-btn" id="rank" aria-label="Bảng xếp hạng">🏆</button>
        <button class="icon-btn" id="mute" aria-label="Âm thanh">${S.muted ? "🔇" : "🔊"}</button></div>
      </header>
      <section class="grades" role="tablist">${[1, 2, 3, 4, 5].map((g) => `<button class="chip ${g === S.grade ? "on" : ""}" data-g="${g}">Lớp ${g}</button>`).join("")}</section>
      <nav class="tabs">
        <button data-s="toan" class="${S.subject === "toan" ? "on" : ""}">🔢 Toán</button>
        <button data-s="tv" class="${S.subject === "tv" ? "on" : ""}">📚 Tiếng Việt</button>
      </nav>
      <main class="grid">${modes.map((m) => `
        <button class="card" data-m="${m.id}" style="--c:${m.color}">
          <span class="card-icon">${m.icon}</span>
          <span class="card-name">${esc(m.name)}</span>
          <span class="card-desc">${esc(m.desc)}</span>
          <span class="card-stars">${starStr(starsOf(m.id, S.grade))}</span>
        </button>`).join("") || `<p class="empty">Chưa có trò chơi cho lớp này.</p>`}
      </main>
      <footer class="foot">${modes.length} trò chơi · Lớp ${S.grade}</footer>`;
    app.querySelectorAll("[data-g]").forEach((b) => b.onclick = () => { S.grade = +b.dataset.g; store.set("grade", S.grade); sfx.tap(); home(); });
    app.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => { S.subject = b.dataset.s; store.set("subject", S.subject); sfx.tap(); home(); });
    app.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => start(MODES.find((m) => m.id === b.dataset.m)));
    document.getElementById("who").onclick = nameScreen;
    document.getElementById("rank").onclick = () => rankScreen();
    document.getElementById("mute").onclick = () => { S.muted = !S.muted; store.set("muted", S.muted); home(); };
  }

  /* ---------- TRÒ CHƠI ---------- */
  let G = null;
  function stopTimer() { if (G && G.timer) clearInterval(G.timer); }
  function start(mode) {
    stopTimer();
    const qs = buildRound(mode, S.grade);
    if (!qs.length) return;
    G = { mode, qs, i: 0, correct: 0, total: 0, streak: 0, best: 0, timeLeft: mode.timed || 0, locked: false };
    sfx.tap();
    render();
    if (mode.timed) {
      G.timer = setInterval(() => {
        G.timeLeft--; const el = document.getElementById("timer");
        if (el) { el.textContent = `⏱️ ${G.timeLeft}s`; el.classList.toggle("warn", G.timeLeft <= 10); }
        if (G.timeLeft <= 0) finish();
      }, 1000);
    }
  }

  function header() {
    const q = G.qs[G.i];
    const n = G.mode.timed ? 0 : G.qs.reduce((s, x) => s + (x.type === "match" ? 1 : 1), 0);
    const pct = G.mode.timed ? 100 * G.timeLeft / G.mode.timed : 100 * G.i / n;
    return `<header class="play-top">
      <button class="icon-btn" id="quit" aria-label="Thoát">✖</button>
      <div class="bar"><div class="fill" style="width:${pct}%"></div></div>
      ${G.mode.timed ? `<span id="timer" class="timer">⏱️ ${G.timeLeft}s</span>` : `<span class="count">${G.i + 1}/${n}</span>`}
      <span class="score">⭐ ${G.correct}</span>
    </header>
    ${G.streak >= 3 ? `<div class="streak">🔥 ${G.streak} câu đúng liên tiếp!</div>` : ""}`;
  }

  function passageBlock(q) {
    if (!q.p || !D.passages[q.p]) return "";
    const P = D.passages[q.p];
    const first = G.qs.findIndex((x) => x.p === q.p) === G.i;
    return `<details class="passage" ${first ? "open" : ""}><summary>📖 ${esc(P.title)} <button class="mini-speak" data-say="p">🔊</button></summary>
      <div class="ptext">${P.text.split("\n").map((l) => `<p>${esc(l)}</p>`).join("")}</div>${P.src ? `<div class="psrc">${esc(P.src)}</div>` : ""}</details>`;
  }

  function render() {
    const q = G.qs[G.i];
    G.locked = false;
    const speakText = q.speak || [q.q, q.b && q.type !== "match" ? say(q.b) : ""].filter(Boolean).join(". ");
    let body = "";
    if (q.type === "mcq") {
      const long = q.choices.some((c) => c.length > 14);
      body = `<div class="opts ${long ? "long" : ""} n${q.choices.length} ${q.tf ? "tf" : ""}">${q.choices.map((c, i) => `<button class="opt" data-i="${i}">${q.tf ? (c === "Đúng" ? "✔ Đúng" : "✘ Sai") : esc(c)}</button>`).join("")}</div>`;
    } else if (q.type === "number") {
      body = `<div class="numdisp" id="nd">&nbsp;</div><div class="keypad">${[7, 8, 9, 4, 5, 6, 1, 2, 3].map((k) => `<button data-k="${k}">${k}</button>`).join("")}<button data-k="del">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok">✔</button></div>`;
    } else if (q.type === "order") {
      body = `<div class="slots" id="slots"></div><div class="tokens" id="tokens"></div><button class="btn primary" id="check" disabled>Kiểm tra</button>`;
    } else if (q.type === "match") {
      body = `<div class="match"><div class="col" id="L"></div><div class="col" id="R"></div></div>`;
    }
    app.innerHTML = `${header()}
      <section class="qcard">
        ${passageBlock(q)}
        <div class="qhead"><div class="qtext">${nl(q.q)}</div><button class="speak" id="speak" aria-label="Đọc to">🔊</button></div>
        ${q.e ? `<div class="emoji">${q.e}</div>` : ""}
        ${q.b && q.type !== "match" ? `<div class="big ${q.b.length > 40 ? "small" : ""}">${nl(q.b)}</div>` : ""}
        ${q.visual || ""}
        ${body}
        ${q.src ? `<div class="src">Nguồn: ${esc(q.src)}</div>` : ""}
      </section>
      <div id="fb"></div>`;
    document.getElementById("quit").onclick = home;
    document.getElementById("speak").onclick = () => speak(speakText);
    const ms = app.querySelector(".mini-speak");
    if (ms) ms.onclick = (e) => { e.preventDefault(); speak(D.passages[q.p].text); };

    if (q.type === "mcq") app.querySelectorAll(".opt").forEach((b) => b.onclick = () => answerMcq(b, q));
    if (q.type === "number") setupNumber(q);
    if (q.type === "order") setupOrder(q);
    if (q.type === "match") setupMatch(q);
  }

  function answerMcq(btn, q) {
    if (G.locked) return; G.locked = true;
    const choice = q.choices[+btn.dataset.i];
    const ok = choice === q.a;
    btn.classList.add(ok ? "right" : "wrong");
    if (!ok) app.querySelectorAll(".opt").forEach((b) => { if (q.choices[+b.dataset.i] === q.a) b.classList.add("right"); });
    feedback(ok, q, q.a);
  }

  function setupNumber(q) {
    let v = "";
    const nd = document.getElementById("nd");
    app.querySelectorAll("[data-k]").forEach((b) => b.onclick = () => {
      if (G.locked) return;
      const k = b.dataset.k; sfx.tap();
      if (k === "del") v = v.slice(0, -1);
      else if (k === "ok") { if (!v) return; G.locked = true; const ok = Number(v) === q.a; nd.classList.add(ok ? "right" : "wrong"); feedback(ok, q, fmt(q.a)); return; }
      else if (v.length < 7) v = v === "0" ? k : v + k;
      nd.innerHTML = v ? fmt(Number(v)) : "&nbsp;";
    });
  }

  const norm = (arr) => arr.join(" ").toLowerCase().replace(/[.,!?;:]/g, "").replace(/\s+/g, " ").trim();
  function setupOrder(q) {
    let pool = q.tokens.map((t, i) => ({ t, i }));
    do { pool = shuffle(pool); } while (pool.length > 1 && pool.every((x, k) => x.i === k));
    let picked = [];
    const slots = document.getElementById("slots"), tokens = document.getElementById("tokens"), check = document.getElementById("check");
    const isSentence = !q.j;
    // Ô đầu câu bị viết thường trong kho để không lộ đáp án; khi xếp, ô đứng đầu tự viết hoa
    const plain = (x) => (isSentence && x.i === 0 && !/\s\p{Lu}/u.test(x.t) ? x.t.charAt(0).toLowerCase() + x.t.slice(1) : x.t);
    const show = (x, k) => (isSentence && k === 0 ? x.t.charAt(0).toUpperCase() + x.t.slice(1) : plain(x));
    function draw() {
      slots.innerHTML = picked.length ? picked.map((x, k) => `<button class="tok in" data-k="${k}">${esc(show(x, k))}</button>`).join("") + (isSentence && !pool.length ? "<span class='dot'>.</span>" : "") : `<span class="hint">Chạm vào các ô bên dưới theo đúng thứ tự</span>`;
      tokens.innerHTML = pool.map((x, k) => `<button class="tok" data-k="${k}">${esc(plain(x))}</button>`).join("");
      slots.querySelectorAll(".tok").forEach((b) => b.onclick = () => { if (G.locked) return; sfx.tap(); pool.push(...picked.splice(+b.dataset.k, 1)); draw(); });
      tokens.querySelectorAll(".tok").forEach((b) => b.onclick = () => { if (G.locked) return; sfx.tap(); picked.push(...pool.splice(+b.dataset.k, 1)); draw(); });
      check.disabled = pool.length > 0;
    }
    draw();
    check.onclick = () => {
      if (G.locked) return; G.locked = true;
      const got = norm(picked.map((x) => x.t));
      const ok = [q.tokens, ...q.alt].some((a) => norm(a) === got);
      slots.classList.add(ok ? "right" : "wrong");
      const ans = q.j ? q.tokens.join(q.j) : q.tokens.join(" ") + ".";
      feedback(ok, q, ans);
    };
  }

  function setupMatch(q) {
    const L = document.getElementById("L"), R = document.getElementById("R");
    const left = shuffle(q.pairs.map((p, i) => ({ t: p[0], i }))), right = shuffle(q.pairs.map((p, i) => ({ t: p[1], i })));
    L.innerHTML = left.map((x) => `<button class="mt ${q.bigLeft ? "bigl" : ""}" data-i="${x.i}">${esc(x.t)}</button>`).join("");
    R.innerHTML = right.map((x) => `<button class="mt" data-i="${x.i}">${esc(x.t)}</button>`).join("");
    let sel = null, done = 0, mistakes = 0;
    const pickSide = (el, side) => {
      if (el.classList.contains("done")) return;
      sfx.tap();
      if (!sel || sel.side === side) { if (sel) sel.el.classList.remove("sel"); sel = { el, side }; el.classList.add("sel"); return; }
      if (sel.el.dataset.i === el.dataset.i) {
        [sel.el, el].forEach((e) => { e.classList.remove("sel"); e.classList.add("done"); });
        sfx.ok(); done++; sel = null;
        if (done === q.pairs.length) {
          const n = q.pairs.length, good = Math.max(0, n - mistakes);
          G.correct += good; G.total += n; G.streak = mistakes ? 0 : G.streak + n;
          setTimeout(() => showFb(mistakes === 0, q, null, mistakes ? `Em nối sai ${mistakes} lần. Cố lên nhé!` : "Em nối đúng hết!"), 400);
        }
      } else {
        mistakes++; sfx.bad();
        [sel.el, el].forEach((e) => { e.classList.add("shake"); setTimeout(() => e.classList.remove("shake", "sel"), 450); });
        sel = null;
      }
    };
    L.querySelectorAll(".mt").forEach((b) => b.onclick = () => pickSide(b, "L"));
    R.querySelectorAll(".mt").forEach((b) => b.onclick = () => pickSide(b, "R"));
  }

  const PRAISE = ["Giỏi quá! 🎉", "Chính xác! 🌟", "Tuyệt vời! 👏", "Đúng rồi! 💯", "Siêu ghê! 🚀", "Bé làm tốt lắm! 🥳"];
  const ENCOURAGE = ["Chưa đúng rồi, thử lại lần sau nhé! 💪", "Sai một chút thôi, cố lên! 🌱", "Không sao, mình học tiếp nào! 📚"];
  function feedback(ok, q, answerText) {
    G.total++;
    if (ok) { G.correct++; G.streak++; G.best = Math.max(G.best, G.streak); } else G.streak = 0;
    showFb(ok, q, answerText);
  }
  function showFb(ok, q, answerText, msg) {
    ok ? sfx.ok() : sfx.bad();
    const fb = document.getElementById("fb");
    if (G.mode.timed) { setTimeout(next, ok ? 350 : 900); fb.innerHTML = `<div class="fb ${ok ? "good" : "bad"} mini">${ok ? "✔" : "✘ " + esc(q.x || "")}</div>`; return; }
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    fb.innerHTML = `<div class="fb ${ok ? "good" : "bad"}">
      <div class="fb-title">${msg || (ok ? pick(PRAISE) : pick(ENCOURAGE))}</div>
      ${!ok && answerText ? `<div class="fb-ans">Đáp án đúng: <b>${esc(answerText)}</b></div>` : ""}
      ${q.x && (!ok || q.type === "order") ? `<div class="fb-x">💡 ${esc(q.x)}</div>` : ""}
      <button class="btn primary" id="next">${G.i + 1 >= G.qs.length ? "Xem kết quả 🏁" : "Câu tiếp ➜"}</button></div>`;
    document.getElementById("next").onclick = next;
    fb.scrollIntoView({ behavior: "smooth", block: "end" });
    if (ok && q.type !== "match") setTimeout(() => { if (document.getElementById("next") && G && G.qs[G.i] === q) next(); }, 1300);
  }
  function next() {
    if (!G) return;
    G.i++;
    if (G.i >= G.qs.length) return finish();
    render();
  }

  function finish() {
    stopTimer();
    const m = G.mode;
    let stars;
    if (m.timed) stars = G.correct >= 15 ? 3 : G.correct >= 10 ? 2 : G.correct >= 5 ? 1 : 0;
    else { const r = G.total ? G.correct / G.total : 0; stars = r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0; }
    const all = pstore.get("stars", {}); const k = starsKey(m.id, S.grade);
    const newBest = stars > (all[k] || 0);
    if (newBest) { all[k] = stars; pstore.set("stars", all); }
    const points = G.correct * 10 + stars * 5;
    Board.add(S.player, m.subject, S.grade, points).catch(() => {});
    if (stars >= 2) { sfx.win(); confetti(); }
    const title = stars === 3 ? "Xuất sắc!" : stars === 2 ? "Giỏi lắm!" : stars === 1 ? "Khá lắm!" : "Cố gắng thêm nhé!";
    app.innerHTML = `<section class="result">
      <div class="r-icon">${m.icon}</div>
      <h2>${title}</h2>
      <div class="r-stars">${[0, 1, 2].map((i) => `<span class="${i < stars ? "lit" : ""}" style="animation-delay:${i * 0.25}s">★</span>`).join("")}</div>
      <p class="r-score">${m.timed ? `Em trả lời đúng <b>${G.correct}</b> câu trong ${m.timed} giây` : `Đúng <b>${G.correct}</b> / ${G.total} câu`}</p>
      ${G.best >= 3 ? `<p>🔥 Chuỗi đúng dài nhất: ${G.best}</p>` : ""}
      ${newBest && stars ? `<p class="newbest">🏅 Kỉ lục mới!</p>` : ""}
      <p class="r-points">+${points} điểm cho <b>${esc(S.player)}</b> · ${SUBJ[m.subject]} lớp ${S.grade}</p>
      <div class="r-btns"><button class="btn primary" id="again">🔁 Chơi lại</button><button class="btn" id="rk">🏆 Xếp hạng</button><button class="btn" id="home">🏠 Trang chủ</button></div>
    </section>`;
    document.getElementById("again").onclick = () => start(m);
    document.getElementById("rk").onclick = () => rankScreen(m.subject, S.grade);
    document.getElementById("home").onclick = home;
  }

  function confetti() {
    const c = document.createElement("div"); c.className = "confetti";
    const em = ["🎉", "⭐", "🎈", "✨", "🌟", "🎊"];
    c.innerHTML = Array.from({ length: 28 }, () => `<span style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.8}s;font-size:${18 + Math.random() * 18}px">${em[Math.floor(Math.random() * em.length)]}</span>`).join("");
    document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
  }

  home();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
