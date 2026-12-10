/* Trò chơi Vui học */
window.Games = (function () {
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cheer = () => window.confetti && window.confetti();
  const say = (t, lang) => window.speakText && window.speakText(t, lang);

  /* ---------- Bé học Toán ---------- */
  function toan(el) {
    let level = 10, stars = 0, streak = 0, total = 0;
    el.innerHTML = `
      <div class="gamebox">
        <div class="toolbar" style="justify-content:center">
          <button class="btn btn--sm" data-lv="10">Trong phạm vi 10</button>
          <button class="btn btn--sm btn--ghost" data-lv="20">Trong phạm vi 20</button>
        </div>
        <div class="score"><span>⭐ <b id="gStars">0</b> sao</span><span>🔥 Chuỗi <b id="gStreak">0</b></span></div>
        <div class="q" id="gQ"></div>
        <div class="answers" id="gA"></div>
        <p class="rps-msg" id="gMsg"></p>
      </div>`;
    const colors = ["var(--c1a)", "var(--c2a)", "var(--c3a)", "var(--c4a)"];
    el.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => {
      level = +b.dataset.lv;
      el.querySelectorAll("[data-lv]").forEach(x => x.classList.toggle("btn--ghost", x !== b));
      next();
    });
    function next() {
      let a, b, op, ans;
      if (Math.random() < .55) { a = rnd(level + 1); b = rnd(level - a + 1); op = "+"; ans = a + b; }
      else { a = rnd(level + 1); b = rnd(a + 1); op = "−"; ans = a - b; }
      el.querySelector("#gQ").textContent = `${a} ${op} ${b} = ?`;
      const opts = new Set([ans]);
      while (opts.size < 4) { const v = ans + rnd(7) - 3; if (v >= 0 && v <= level) opts.add(v); else opts.add(rnd(level + 1)); }
      const box = el.querySelector("#gA"); box.innerHTML = "";
      shuffle([...opts]).forEach((v, i) => {
        const btn = document.createElement("button"); btn.textContent = v; btn.style.background = colors[i];
        btn.onclick = () => {
          total++;
          if (v === ans) {
            btn.classList.add("ok"); stars++; streak++;
            el.querySelector("#gMsg").textContent = ["Giỏi quá! 🎉", "Chính xác! 👏", "Tuyệt vời! 🌟", "Đúng rồi! 💯"][rnd(4)];
            if (streak % 5 === 0) cheer();
            setTimeout(next, 700);
          } else {
            btn.classList.add("no"); streak = 0;
            el.querySelector("#gMsg").textContent = "Thử lại nhé, bé làm được mà! 💪";
          }
          el.querySelector("#gStars").textContent = stars; el.querySelector("#gStreak").textContent = streak;
        };
        box.appendChild(btn);
      });
    }
    next();
  }

  /* ---------- Lật thẻ ---------- */
  function latThe(el) {
    const SETS = ["🐶", "🐱", "🐰", "🦊", "🐼", "🐸", "🦁", "🐵", "🐧", "🐢", "🦄", "🐝"];
    let first = null, lock = false, moves = 0, found = 0, pairs = 6;
    el.innerHTML = `
      <div class="gamebox">
        <div class="toolbar" style="justify-content:center">
          <button class="btn btn--sm btn--ghost" data-p="4">Dễ (4 cặp)</button>
          <button class="btn btn--sm" data-p="6">Vừa (6 cặp)</button>
          <button class="btn btn--sm btn--ghost" data-p="8">Khó (8 cặp)</button>
        </div>
        <div class="score"><span>👆 Lượt: <b id="mMoves">0</b></span><span>✅ Đã ghép: <b id="mFound">0</b></span></div>
        <div class="memory" id="mGrid"></div>
        <p class="rps-msg" id="mMsg"></p>
      </div>`;
    el.querySelectorAll("[data-p]").forEach(b => b.onclick = () => {
      pairs = +b.dataset.p; el.querySelectorAll("[data-p]").forEach(x => x.classList.toggle("btn--ghost", x !== b)); start();
    });
    function start() {
      first = null; lock = false; moves = 0; found = 0;
      el.querySelector("#mMoves").textContent = 0; el.querySelector("#mFound").textContent = 0; el.querySelector("#mMsg").textContent = "";
      const grid = el.querySelector("#mGrid"); grid.innerHTML = "";
      grid.style.gridTemplateColumns = `repeat(4,1fr)`;
      const pick = shuffle(SETS.slice()).slice(0, pairs);
      shuffle(pick.concat(pick)).forEach(e => {
        const c = document.createElement("button"); c.className = "mcard"; c.innerHTML = `<span>${e}</span>`; c.dataset.e = e;
        c.setAttribute("aria-label", "Thẻ úp");
        c.onclick = () => flip(c); grid.appendChild(c);
      });
    }
    function flip(c) {
      if (lock || c.classList.contains("open") || c.classList.contains("done")) return;
      c.classList.add("open");
      if (!first) { first = c; return; }
      moves++; el.querySelector("#mMoves").textContent = moves;
      if (first.dataset.e === c.dataset.e) {
        first.classList.replace("open", "done"); c.classList.replace("open", "done"); first = null; found++;
        el.querySelector("#mFound").textContent = found;
        if (found === pairs) { el.querySelector("#mMsg").textContent = `Hoàn thành sau ${moves} lượt! 🎉`; cheer(); }
      } else {
        lock = true;
        setTimeout(() => { first.classList.remove("open"); c.classList.remove("open"); first = null; lock = false; }, 800);
      }
    }
    start();
  }

  /* ---------- Chữ cái ---------- */
  const ALPHA = [
    ["A", "🐔", "Gà"], ["Ă", "🍚", "Ăn cơm"], ["Â", "🫖", "Ấm trà"], ["B", "🐄", "Bò"], ["C", "🐟", "Cá"], ["D", "🐐", "Dê"],
    ["Đ", "🏮", "Đèn"], ["E", "👶", "Em bé"], ["Ê", "🐸", "Ếch"], ["G", "🐓", "Gà trống"], ["H", "🌸", "Hoa"], ["I", "📢", "Im lặng"],
    ["K", "🍬", "Kẹo"], ["L", "🍐", "Lê"], ["M", "🐱", "Mèo"], ["N", "🍇", "Nho"], ["O", "🐝", "Ong"], ["Ô", "☂️", "Ô"],
    ["Ơ", "🌶️", "Ớt"], ["P", "🍕", "Pizza"], ["Q", "🍎", "Quả táo"], ["R", "🐢", "Rùa"], ["S", "🦁", "Sư tử"], ["T", "🐰", "Thỏ"],
    ["U", "🥤", "Uống nước"], ["Ư", "🪧", "Ước mơ"], ["V", "🦆", "Vịt"], ["X", "🚗", "Xe"], ["Y", "🩺", "Y tá"]
  ];
  function chuCai(el) {
    const cols = ["var(--c1a)", "var(--c2a)", "var(--c3a)", "var(--c4a)", "var(--c5a)", "var(--c6a)"];
    el.innerHTML = `<p class="listen-note">👆 Chạm vào từng chữ để nghe đọc. Bé hãy đọc theo nhé!</p><div class="letters" id="lt"></div>`;
    const box = el.querySelector("#lt");
    ALPHA.forEach(([l, e, w], i) => {
      const b = document.createElement("button"); b.className = "letter"; b.style.background = cols[i % 6];
      b.innerHTML = `<b>${l}</b><span>${e}</span><small>${w}</small>`;
      b.onclick = () => say(`${l}. ${w}`, "vi-VN");
      box.appendChild(b);
    });
  }

  /* ---------- Oẳn tù tì ---------- */
  function oanTuTi(el) {
    const OPTS = [["bua", "✊", "Búa"], ["bao", "✋", "Bao"], ["keo", "✌️", "Kéo"]];
    const beats = { bua: "keo", keo: "bao", bao: "bua" };
    let me = 0, cpu = 0;
    el.innerHTML = `
      <div class="gamebox">
        <div class="score"><span>🧒 Bé: <b id="rMe">0</b></span><span>🤖 Máy: <b id="rCpu">0</b></span></div>
        <div class="rps-result"><span id="rA">❔</span><small style="font-size:1.4rem;font-weight:800">VS</small><span id="rB">❔</span></div>
        <p class="rps-msg" id="rMsg">Oẳn tù tì, ra cái gì, ra cái này!</p>
        <div class="rps" id="rBtns"></div>
      </div>`;
    const btns = el.querySelector("#rBtns");
    OPTS.forEach(([id, e, n]) => {
      const b = document.createElement("button"); b.innerHTML = e; b.title = n; b.setAttribute("aria-label", n);
      b.onclick = () => {
        const c = OPTS[rnd(3)];
        el.querySelector("#rA").textContent = e; el.querySelector("#rB").textContent = "🤔";
        setTimeout(() => {
          el.querySelector("#rB").textContent = c[1];
          let msg;
          if (c[0] === id) msg = "Hòa rồi! 🤝";
          else if (beats[id] === c[0]) { me++; msg = `${n} thắng ${c[2]}! Bé giỏi quá 🎉`; if (me % 3 === 0) cheer(); }
          else { cpu++; msg = `${c[2]} thắng ${n}. Chơi lại nào! 😄`; }
          el.querySelector("#rMsg").textContent = msg;
          el.querySelector("#rMe").textContent = me; el.querySelector("#rCpu").textContent = cpu;
        }, 450);
      };
      btns.appendChild(b);
    });
  }

  return { "be-hoc-toan": toan, "lat-the": latThe, "chu-cai": chuCai, "oan-tu-ti": oanTuTi };
})();
