/* ===== Vườn Cổ Tích — ứng dụng trang đơn (không cần đăng nhập) ===== */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  const PER_PAGE = 12;
  const main = $("#main");

  const CATS = window.CATEGORIES;
  const STORIES = window.STORIES;
  STORIES.forEach((s, i) => (s._i = i));
  const catBy = slug => CATS.find(c => c.slug === slug);
  const storyBy = slug => STORIES.find(s => s.slug === slug);
  const storiesOf = cat => STORIES.filter(s => s.cat === (cat.source || cat.slug));
  const listenCatFor = s => CATS.find(c => c.source === s.cat) || (s.lang === "en" ? catBy(s.cat) : null);
  const plain = s => s.body.join(" ").replace(/\n/g, " ");
  const summary = (s, n = 130) => { const t = plain(s); return t.length > n ? t.slice(0, n).replace(/\s\S*$/, "") + "…" : t; };
  const mins = s => Math.max(1, Math.round(plain(s).split(/\s+/).length / 160));
  const catUrl = c => (c.group === "nghe" ? "#/ke-chuyen/" : "#/") + c.slug;
  const storyUrl = (s, listen) => "#/doc-truyen/" + s.slug + (listen ? "?nghe=1" : "");

  /* ---------- Bộ nhớ cục bộ (không cần tài khoản) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("vct_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("vct_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const isFav = slug => store.get("fav", []).includes(slug);
  const toggleFav = slug => { let f = store.get("fav", []); f = f.includes(slug) ? f.filter(x => x !== slug) : [slug, ...f]; store.set("fav", f); return f.includes(slug); };
  const addHist = slug => { const h = store.get("hist", []).filter(x => x !== slug); h.unshift(slug); store.set("hist", h.slice(0, 24)); };

  /* ---------- Giao diện ban đêm & cỡ chữ ---------- */
  const applyTheme = t => { document.documentElement.dataset.theme = t; $("#themeBtn").textContent = t === "night" ? "☀️" : "🌙"; };
  applyTheme(store.get("theme", "day"));
  $("#themeBtn").onclick = () => { const t = document.documentElement.dataset.theme === "night" ? "day" : "night"; store.set("theme", t); applyTheme(t); };
  const applyFs = v => document.documentElement.style.setProperty("--read-size", v + "px");
  applyFs(store.get("fs", 20));

  /* ---------- Giọng đọc (Text-to-Speech) ---------- */
  const synth = window.speechSynthesis;
  let voices = [];
  const loadVoices = () => { voices = synth ? synth.getVoices() : []; };
  if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
  const voiceFor = lang => {
    const p = lang.slice(0, 2);
    return voices.find(v => v.lang.replace("_", "-") === lang && /female|nữ|linh|hoaimy|an/i.test(v.name))
      || voices.find(v => v.lang.replace("_", "-") === lang) || voices.find(v => v.lang.startsWith(p));
  };
  const hasVoice = lang => !!voiceFor(lang);
  let reading = null; // {story, chunks, idx, paused}

  function utter(text, lang, rate) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; const v = voiceFor(lang); if (v) u.voice = v;
    u.rate = rate || (lang.startsWith("en") ? 0.85 : 0.95); u.pitch = 1.05;
    return u;
  }
  window.speakText = (text, lang = "vi-VN") => { if (!synth) return; stopReading(); synth.cancel(); synth.speak(utter(text, lang, 0.85)); };

  function splitChunks(story) {
    const out = [];
    story.body.forEach((p, pi) => {
      const sents = p.replace(/\n/g, ". ").match(/[^.!?…]+[.!?…]*["”]?\s*/g) || [p];
      let buf = "";
      sents.forEach(s => { if ((buf + s).length > 180 && buf) { out.push({ t: buf, p: pi }); buf = ""; } buf += s; });
      if (buf.trim()) out.push({ t: buf, p: pi });
    });
    if (story.moral) out.push({ t: (story.lang === "en" ? "The lesson: " : "Bài học: ") + story.moral, p: -1 });
    return out;
  }
  function startReading(story) {
    if (!synth) { alert("Trình duyệt của bạn chưa hỗ trợ giọng đọc. Hãy thử Chrome, Safari hoặc Edge nhé."); return; }
    Sounds.stop(); synth.cancel();
    const lang = story.lang === "en" ? "en-US" : "vi-VN";
    reading = { story, lang, chunks: splitChunks(story), idx: 0, paused: false };
    reading.chunks.unshift({ t: story.title + ".", p: -2 });
    $("#plTitle").textContent = story.title; $("#plEmoji").textContent = story.emoji;
    $("#player").hidden = false;
    speakNext(); updateReadUI();
  }
  function speakNext() {
    if (!reading) return;
    const r = reading;
    if (r.idx >= r.chunks.length) { stopReading(); return; }
    const c = r.chunks[r.idx];
    highlight(c.p);
    const u = utter(c.t, r.lang);
    u.onend = () => { if (reading !== r || r.paused) return; r.idx++; speakNext(); };
    u.onerror = e => { if (reading !== r) return; if (e.error === "interrupted" || e.error === "canceled") return; r.idx++; speakNext(); };
    synth.speak(u);
  }
  function highlight(pi) {
    $$(".story__body p").forEach((p, i) => p.classList.toggle("speaking", i === pi));
    const el = $$(".story__body p")[pi];
    if (el && reading && $(".story__body")?.dataset.slug === reading.story.slug) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function pauseReading() {
    if (!reading) return;
    reading.paused = !reading.paused;
    if (reading.paused) synth.cancel(); else speakNext();
    updateReadUI();
  }
  function stopReading() {
    if (reading) { const r = reading; reading = null; synth && synth.cancel(); }
    $$(".story__body p").forEach(p => p.classList.remove("speaking"));
    $("#player").hidden = true; updateReadUI();
  }
  function updateReadUI() {
    const on = !!reading;
    $("#plToggle").textContent = on && reading.paused ? "▶" : "⏸";
    $("#plStatus").textContent = on && reading.paused ? "Đã tạm dừng" : "Đang kể chuyện…";
    const b = $("#listenBtn");
    if (b) {
      const mine = on && reading.story.slug === b.dataset.slug;
      b.innerHTML = mine ? (reading.paused ? "▶ Nghe tiếp" : "⏸ Tạm dừng") : "🎧 Nghe kể";
    }
  }
  $("#plToggle").onclick = pauseReading;
  $("#plStop").onclick = stopReading;

  /* ---------- Hiệu ứng pháo giấy ---------- */
  window.confetti = () => {
    const box = document.createElement("div"); box.className = "confetti";
    const em = ["🎉", "⭐", "🌟", "🎈", "💖", "✨"];
    for (let i = 0; i < 28; i++) {
      const s = document.createElement("i"); s.textContent = em[i % em.length];
      s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * .6 + "s"; box.appendChild(s);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 2600);
  };

  /* ---------- Thành phần giao diện ---------- */
  function card(s, listen) {
    const c = catBy(s.cat);
    return `<a class="card" href="${storyUrl(s, listen)}">
      <div class="cover bg${s.color}"><span class="emo">${s.emoji}</span>
        <span class="badge">${esc(s.age)}</span>${listen ? '<span class="play">▶</span>' : ""}</div>
      <div class="card__body">
        <div class="card__title">${esc(s.title)}</div>
        <p class="card__sum">${esc(summary(s))}</p>
        <div class="card__meta"><span>${s.poem ? "🎵 Thơ" : "⏱ " + mins(s) + " phút"}</span>${listen ? "<span>🎧 Nghe</span>" : c && !c.source ? "<span>" + c.emoji + " " + esc(c.short) + "</span>" : ""}</div>
      </div></a>`;
  }
  function mini(s) {
    return `<a class="mini" href="${storyUrl(s)}"><span class="cover bg${s.color}">${s.emoji}</span><span><b>${esc(s.title)}</b><br><small style="color:var(--muted);font-weight:700">⏱ ${mins(s)} phút · ${esc(s.age)}</small></span></a>`;
  }
  const sectionHead = (title, emoji, color, more) => `
    <div class="section__head"><h2 class="section__title"><span class="ico bg${color}">${emoji}</span>${esc(title)}</h2>
    ${more ? `<a class="more" href="${more}">Xem thêm ›</a>` : ""}</div>`;
  const crumbs = items => `<nav class="crumbs" aria-label="Đường dẫn">${items.map((x, i) => i < items.length - 1 ? `<a href="${x[1]}">${esc(x[0])}</a><span>›</span>` : `<span>${esc(x[0])}</span>`).join("")}</nav>`;
  const soundTile = s => `<button class="sound bg${s.color}" data-sound="${s.id}"><span class="state">${Sounds.playing() === s.id ? "⏸" : "▶"}</span><span class="e">${s.emoji}</span><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></button>`;

  /* ---------- Menu ---------- */
  function buildMenus() {
    const doc = CATS.filter(c => c.group === "doc"), nghe = CATS.filter(c => c.group === "nghe");
    const link = c => `<a href="${catUrl(c)}"><span>${c.emoji}</span>${esc(c.name)}</a>`;
    $("#drop-doc").innerHTML = doc.map(link).join("");
    $("#drop-nghe").innerHTML = nghe.map(link).join("");
    $("#footDoc").innerHTML = doc.slice(0, 6).map(c => `<li><a href="${catUrl(c)}">${esc(c.name)}</a></li>`).join("");
    $("#footNghe").innerHTML = nghe.map(c => `<li><a href="${catUrl(c)}">${esc(c.short)}</a></li>`).join("") + `<li><a href="#/vui-hoc">Vui học</a></li>`;
    $("#drawerBody").innerHTML = `
      <a href="#/">🏠 Trang chủ</a>
      <h4>📖 Đọc truyện</h4>${doc.map(link).join("")}
      <h4>🎧 Nghe kể chuyện</h4>${nghe.map(link).join("")}
      <h4>✨ Khác</h4><a href="#/vui-hoc">🎲 Vui học</a><a href="#/tu-sach">❤️ Tủ sách của bé</a><a href="#/gioi-thieu">ℹ️ Giới thiệu</a>
      <form class="hero__search" style="margin-top:14px;border:2px solid var(--line)" id="drawerSearch"><input type="search" placeholder="Tìm truyện…" aria-label="Tìm truyện"><button class="btn btn--sm">Tìm</button></form>`;
    $("#drawerSearch").onsubmit = e => { e.preventDefault(); go("#/tim-kiem?q=" + encodeURIComponent(e.target[0].value)); };
    $("#year").textContent = new Date().getFullYear();
  }
  const drawer = $("#drawer");
  const setDrawer = open => { drawer.classList.toggle("open", open); drawer.setAttribute("aria-hidden", !open); };
  $("#menuBtn").onclick = () => setDrawer(true);
  $("#drawerClose").onclick = () => setDrawer(false);
  drawer.onclick = e => { if (e.target === drawer || e.target.closest("a")) setDrawer(false); };
  $$(".has-drop").forEach(d => {
    const b = $(".mainnav__btn", d);
    b.onclick = () => { const o = !d.classList.contains("open"); $$(".has-drop").forEach(x => { x.classList.remove("open"); $(".mainnav__btn", x).setAttribute("aria-expanded", "false"); }); d.classList.toggle("open", o); b.setAttribute("aria-expanded", o); };
  });
  document.addEventListener("click", e => { if (!e.target.closest(".has-drop")) $$(".has-drop").forEach(x => x.classList.remove("open")); });
  $("#searchForm").onsubmit = e => { e.preventDefault(); go("#/tim-kiem?q=" + encodeURIComponent($("#searchInput").value)); };
  const go = h => { location.hash = h; };

  /* ---------- Trang ---------- */
  function pageHome() {
    const feats = STORIES.filter(s => s.featured);
    const day = Math.floor(Date.now() / 864e5);
    const today = feats[day % feats.length];
    const h = new Date().getHours();
    const hi = h < 11 ? "Chào buổi sáng" : h < 14 ? "Chào buổi trưa" : h < 18 ? "Chào buổi chiều" : "Chúc bé ngủ ngon";
    let html = `
    <section class="wrap"><div class="hero">
      <span class="hero__deco" style="right:4%;top:6%">☁️</span><span class="hero__deco" style="left:46%;bottom:6%;animation-delay:1s">⭐</span>
      <div class="hero__grid">
        <div>
          <h1>${hi}! 👋<br>Hôm nay bé muốn nghe chuyện gì?</h1>
          <p>Hơn ${STORIES.length} truyện cổ tích, ngụ ngôn, thơ và chuyện kể — đọc hoặc bấm nghe giọng kể. Miễn phí, không cần đăng nhập.</p>
          <form class="hero__search" id="heroSearch"><input type="search" placeholder="Tìm: Tấm Cám, Thánh Gióng…" aria-label="Tìm truyện"><button class="btn">🔍 Tìm</button></form>
          <div class="hero__chips">${["truyen-co-tich-viet-nam", "truyen-co-tich-the-gioi", "truyen-ngu-ngon", "tho-thieu-nhi", "nhac-ru-be-ngu-tieng-on-trang"].map(s => { const c = catBy(s); return `<a class="chip" href="${catUrl(c)}">${c.emoji} ${esc(c.short)}</a>`; }).join("")}</div>
        </div>
        <a class="hero__feature" href="${storyUrl(today)}">
          <span class="big">${today.emoji}</span>
          <span class="tag">📅 Truyện của ngày hôm nay</span>
          <h3>${esc(today.title)}</h3>
          <p style="margin:0 0 12px;font-size:.98rem">${esc(summary(today, 150))}</p>
          <span class="btn btn--teal btn--sm">📖 Đọc ngay</span> <span class="btn btn--sm btn--ghost" onclick="event.preventDefault();location.hash='${storyUrl(today, true)}'">🎧 Nghe kể</span>
        </a>
      </div></div></section>

    <section class="wrap section">
      ${sectionHead("Khám phá theo chủ đề", "🧭", 4)}
      <div class="cats">${CATS.map(c => `<a class="cat bg${c.color}" href="${catUrl(c)}"><span class="e">${c.emoji}</span>${esc(c.short)}<small>${c.special ? "6 âm thanh" : storiesOf(c).length + " bài"}</small></a>`).join("")}</div>
    </section>

    <section class="wrap section">
      ${sectionHead("Vui học", "🎲", 2, "#/vui-hoc")}
      <div class="cats">${GAMES.map(g => `<a class="cat bg${g.color}" href="#/vui-hoc/${g.slug}"><span class="e">${g.emoji}</span>${esc(g.name)}</a>`).join("")}</div>
    </section>`;

    const hist = store.get("hist", []).map(storyBy).filter(Boolean).slice(0, 4);
    if (hist.length) html += `<section class="wrap section">${sectionHead("Bé đọc gần đây", "🕘", 5, "#/tu-sach")}<div class="grid">${hist.map(s => card(s)).join("")}</div></section>`;

    HOME_SECTIONS.forEach(slug => {
      const c = catBy(slug);
      if (c.special === "sounds") {
        html += `<section class="wrap section">${sectionHead(c.name, c.emoji, c.color, catUrl(c))}<div class="sounds">${Sounds.LIST.slice(0, 3).map(soundTile).join("")}</div></section>`;
        return;
      }
      const list = storiesOf(c).slice(0, 4);
      html += `<section class="wrap section">${sectionHead(c.name, c.emoji, c.color, catUrl(c))}<div class="grid">${list.map(s => card(s, c.group === "nghe")).join("")}</div></section>`;
    });
    main.innerHTML = html;
    $("#heroSearch").onsubmit = e => { e.preventDefault(); go("#/tim-kiem?q=" + encodeURIComponent(e.target[0].value)); };
    bindSounds();
    return "Vườn Cổ Tích – Đọc và nghe truyện cổ tích cho bé";
  }

  function pageGroup(group) {
    const list = CATS.filter(c => c.group === group);
    const title = group === "doc" ? "Đọc truyện" : "Nghe kể chuyện";
    main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], [title]])}
      <div class="pagehead bg${group === "doc" ? 4 : 3}"><span class="e">${group === "doc" ? "📖" : "🎧"}</span><div><h1>${title}</h1>
      <p>${group === "doc" ? "Chọn một chủ đề để bắt đầu đọc truyện cùng bé." : "Bấm nghe giọng kể chuyện — phù hợp cho giờ đi ngủ hoặc khi bố mẹ bận tay."}</p></div></div>
      <div class="cats">${list.map(c => `<a class="cat bg${c.color}" href="${catUrl(c)}"><span class="e">${c.emoji}</span>${esc(c.name)}<small>${c.special ? "6 âm thanh" : storiesOf(c).length + " bài"}</small></a>`).join("")}</div></div>`;
    return title;
  }

  function pageCategory(c, q) {
    if (c.special === "sounds") return pageSounds(c);
    const listen = c.group === "nghe";
    let list = storiesOf(c).slice();
    const sort = q.get("sap-xep") || "moi";
    if (sort === "az") list.sort((a, b) => a.title.localeCompare(b.title, "vi"));
    if (sort === "ngan") list.sort((a, b) => plain(a).length - plain(b).length);
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    const page = Math.min(pages, Math.max(1, +q.get("page") || 1));
    const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    const base = catUrl(c);
    const lang = c.slug.endsWith("tieng-anh") ? "en-US" : "vi-VN";
    main.innerHTML = `<div class="wrap">
      ${crumbs([["Trang chủ", "#/"], [listen ? "Nghe kể chuyện" : "Đọc truyện", listen ? "#/nghe" : "#/doc"], [c.name]])}
      <div class="pagehead bg${c.color}"><span class="e">${c.emoji}</span><div><h1>${esc(c.name)}</h1><p>${esc(c.desc)}</p></div></div>
      ${listen ? `<p class="listen-note">🎧 Chọn một truyện — trang truyện sẽ tự bắt đầu kể. ${hasVoice(lang) || !synth ? "" : "⚠️ Thiết bị này chưa có giọng đọc " + (lang === "en-US" ? "tiếng Anh" : "tiếng Việt") + ", âm thanh có thể không đúng giọng. Trên điện thoại, hãy cài giọng đọc trong phần Cài đặt › Trợ năng."}</p>` : ""}
      <div class="toolbar"><span class="count">${list.length} truyện</span>
        <label>Sắp xếp: <select class="select" id="sortSel">
          <option value="moi"${sort === "moi" ? " selected" : ""}>Mặc định</option>
          <option value="az"${sort === "az" ? " selected" : ""}>Tên A → Z</option>
          <option value="ngan"${sort === "ngan" ? " selected" : ""}>Ngắn nhất trước</option></select></label></div>
      <div class="grid">${shown.map(s => card(s, listen)).join("")}</div>
      ${pages > 1 ? `<nav class="pager">${Array.from({ length: pages }, (_, i) => i + 1).map(n => n === page ? `<span class="on">${n}</span>` : `<a href="${base}?page=${n}&sap-xep=${sort}">${n}</a>`).join("")}</nav>` : ""}
    </div>`;
    $("#sortSel").onchange = e => go(base + "?sap-xep=" + e.target.value);
    return c.name;
  }

  function pageStory(s, q) {
    const c = catBy(s.cat);
    const lc = listenCatFor(s);
    const sibs = STORIES.filter(x => x.cat === s.cat);
    const i = sibs.indexOf(s), prev = sibs[i - 1], next = sibs[i + 1];
    const related = sibs.filter(x => x !== s).slice(0, 5);
    const others = STORIES.filter(x => x.cat !== s.cat && !x.lang).sort((a, b) => ((a._i * 7 + s._i) % 13) - ((b._i * 7 + s._i) % 13)).slice(0, 4);
    const fav = isFav(s.slug);
    addHist(s.slug);
    const groupCrumb = c.group === "nghe" ? ["Nghe kể chuyện", "#/nghe"] : ["Đọc truyện", "#/doc"];
    main.innerHTML = `<div class="wrap">
      ${crumbs([["Trang chủ", "#/"], groupCrumb, [c.short, catUrl(c)], [s.title]])}
      <div class="story">
        <article class="story__main">
          <div class="cover story__cover bg${s.color}"><span class="emo">${s.emoji}</span></div>
          <div class="story__inner">
            <h1 class="story__title">${esc(s.title)}</h1>
            <div class="story__meta">
              <a class="pill" href="${catUrl(c)}">${c.emoji} ${esc(c.short)}</a>
              <span class="pill">👶 ${esc(s.age)}</span>
              <span class="pill">${s.poem ? "🎵 Thơ" : "⏱ " + mins(s) + " phút đọc"}</span>
              ${s.origin ? `<span class="pill">✍️ ${esc(s.origin)}</span>` : ""}
              ${s.vi ? `<span class="pill">🇻🇳 ${esc(s.vi)}</span>` : ""}
            </div>
            ${s.note ? `<div class="note">💡 ${esc(s.note)}</div>` : ""}
            <div class="reader-tools">
              <button class="btn btn--teal btn--sm" id="listenBtn" data-slug="${s.slug}">🎧 Nghe kể</button>
              <button class="btn btn--ghost btn--sm" id="fsDown" aria-label="Giảm cỡ chữ">A−</button>
              <button class="btn btn--ghost btn--sm" id="fsUp" aria-label="Tăng cỡ chữ">A+</button>
              <span class="sep"></span>
              <button class="btn btn--ghost btn--sm" id="favBtn" aria-pressed="${fav}">${fav ? "❤️ Đã thích" : "🤍 Yêu thích"}</button>
              <button class="btn btn--ghost btn--sm" id="shareBtn">🔗 Chia sẻ</button>
            </div>
            <div class="story__body${s.poem ? " poem" : ""}" data-slug="${s.slug}" lang="${s.lang === "en" ? "en" : "vi"}">${s.body.map(p => `<p>${esc(p)}</p>`).join("")}</div>
            ${s.moral ? `<div class="moral"><span class="e">🌱</span><div><div style="font-family:var(--font-h);font-size:1.1rem">${s.lang === "en" ? "Lesson" : "Bài học"}</div>${esc(s.moral)}</div></div>` : ""}
            <nav class="story__nav">
              ${prev ? `<a href="${storyUrl(prev)}"><small>‹ Truyện trước</small>${esc(prev.title)}</a>` : "<span></span>"}
              ${next ? `<a href="${storyUrl(next)}"><small>Truyện tiếp ›</small>${esc(next.title)}</a>` : "<span></span>"}
            </nav>
          </div>
        </article>
        <aside class="side">
          ${related.length ? `<div class="box"><h3>${c.emoji} Cùng chuyên mục</h3>${related.map(mini).join("")}<a class="more" style="display:inline-block;margin-top:8px" href="${catUrl(c)}">Xem tất cả ›</a></div>` : ""}
          <div class="box"><h3>✨ Có thể bé sẽ thích</h3>${others.map(mini).join("")}</div>
          ${lc && lc.slug !== c.slug ? `<a class="box" href="${catUrl(lc)}" style="display:block"><h3>🎧 ${esc(lc.name)}</h3><p style="margin:0;color:var(--muted);font-weight:700">Nghe giọng kể các truyện cùng loại ›</p></a>` : ""}
        </aside>
      </div></div>`;

    $("#listenBtn").onclick = () => { if (reading && reading.story.slug === s.slug) pauseReading(); else startReading(s); };
    const fs = d => { const v = Math.min(30, Math.max(15, store.get("fs", 20) + d)); store.set("fs", v); applyFs(v); };
    $("#fsDown").onclick = () => fs(-2); $("#fsUp").onclick = () => fs(2);
    $("#favBtn").onclick = e => { const on = toggleFav(s.slug); e.currentTarget.setAttribute("aria-pressed", on); e.currentTarget.textContent = on ? "❤️ Đã thích" : "🤍 Yêu thích"; if (on) confetti(); };
    $("#shareBtn").onclick = async e => {
      const url = location.href.replace(/\?nghe=1$/, "");
      try { if (navigator.share) await navigator.share({ title: s.title, text: s.title + " – Vườn Cổ Tích", url }); else { await navigator.clipboard.writeText(url); e.target.textContent = "✅ Đã sao chép"; } } catch (err) {}
    };
    updateReadUI();
    if (reading && reading.story.slug === s.slug) highlight(reading.chunks[reading.idx]?.p);
    else if (q.get("nghe") === "1") setTimeout(() => startReading(s), 300);
    return s.title;
  }

  function bindSounds() {
    $$("[data-sound]").forEach(b => b.onclick = () => {
      if (Sounds.playing() === b.dataset.sound) Sounds.stop(); else { stopReading(); Sounds.play(b.dataset.sound); }
      $$("[data-sound]").forEach(x => { const on = Sounds.playing() === x.dataset.sound; x.classList.toggle("on", on); $(".state", x).textContent = on ? "⏸" : "▶"; });
    });
    $$("[data-sound]").forEach(x => x.classList.toggle("on", Sounds.playing() === x.dataset.sound));
  }

  function pageSounds(c) {
    main.innerHTML = `<div class="wrap">
      ${crumbs([["Trang chủ", "#/"], ["Nghe kể chuyện", "#/nghe"], [c.name]])}
      <div class="pagehead bg${c.color}"><span class="e">${c.emoji}</span><div><h1>${esc(c.name)}</h1><p>${esc(c.desc)} Âm thanh được tạo ngay trên máy, không tốn dung lượng tải về.</p></div></div>
      <div class="sleepbar">
        <label class="pill">🔊 Âm lượng <input class="vol" type="range" min="0" max="1" step="0.05" value="${store.get("vol", .6)}" id="vol"></label>
        <label class="pill">⏲ Hẹn giờ tắt <select class="select" id="timer"><option value="0">Không</option><option value="15">15 phút</option><option value="30">30 phút</option><option value="45">45 phút</option><option value="60">60 phút</option></select></label>
        <button class="btn btn--ghost btn--sm" id="stopAll">⏹ Tắt âm thanh</button>
      </div>
      <div class="sounds">${Sounds.LIST.map(soundTile).join("")}</div>
      <p class="listen-note" style="margin-top:20px">💡 Mẹo: đặt điện thoại cách bé ít nhất 1 mét và để âm lượng vừa phải (nhỏ hơn tiếng vòi sen).</p>
    </div>`;
    bindSounds();
    $("#vol").oninput = e => { store.set("vol", +e.target.value); Sounds.setVolume(+e.target.value); };
    $("#timer").onchange = e => Sounds.sleepTimer(+e.target.value, () => bindSounds());
    $("#stopAll").onclick = () => { Sounds.stop(); bindSounds(); $$("[data-sound] .state").forEach(x => (x.textContent = "▶")); };
    return c.name;
  }

  function pageGames(slug) {
    const g = GAMES.find(x => x.slug === slug);
    if (!g) {
      main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], ["Vui học"]])}
        <div class="pagehead bg2"><span class="e">🎲</span><div><h1>Vui học</h1><p>Vừa chơi vừa học: toán, chữ cái, trí nhớ và những trò chơi dân gian.</p></div></div>
        <div class="grid">${GAMES.map(x => `<a class="card" href="#/vui-hoc/${x.slug}"><div class="cover bg${x.color}"><span class="emo">${x.emoji}</span></div><div class="card__body"><div class="card__title">${esc(x.name)}</div><p class="card__sum" style="display:block">${esc(x.desc)}</p></div></a>`).join("")}</div></div>`;
      return "Vui học";
    }
    main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], ["Vui học", "#/vui-hoc"], [g.name]])}
      <div class="pagehead bg${g.color}"><span class="e">${g.emoji}</span><div><h1>${esc(g.name)}</h1><p>${esc(g.desc)}</p></div></div>
      <div id="game"></div></div>`;
    Games[slug]($("#game"));
    return g.name;
  }

  function pageLibrary() {
    const fav = store.get("fav", []).map(storyBy).filter(Boolean);
    const hist = store.get("hist", []).map(storyBy).filter(Boolean);
    const empty = (e, t) => `<div class="empty"><div class="e">${e}</div><p>${t}</p><a class="btn" href="#/">Khám phá truyện</a></div>`;
    main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], ["Tủ sách của bé"]])}
      <div class="pagehead bg1"><span class="e">❤️</span><div><h1>Tủ sách của bé</h1><p>Truyện yêu thích và truyện đã đọc được lưu ngay trên thiết bị này — không cần đăng nhập.</p></div></div>
      <section class="section">${sectionHead("Truyện yêu thích", "❤️", 1)}${fav.length ? `<div class="grid">${fav.map(s => card(s)).join("")}</div>` : empty("🤍", "Bé chưa có truyện yêu thích. Bấm “🤍 Yêu thích” ở trang truyện để lưu vào đây nhé!")}</section>
      <section class="section">${sectionHead("Đã đọc gần đây", "🕘", 5)}${hist.length ? `<div class="grid">${hist.map(s => card(s)).join("")}</div><p style="text-align:center"><button class="btn btn--ghost btn--sm" id="clearHist">🧹 Xóa lịch sử đọc</button></p>` : empty("📚", "Chưa có truyện nào được đọc.")}</section></div>`;
    const ch = $("#clearHist"); if (ch) ch.onclick = () => { store.set("hist", []); route(); };
    return "Tủ sách của bé";
  }

  function pageSearch(q) {
    const term = (q.get("q") || "").trim();
    const t = norm(term);
    const res = t ? STORIES.filter(s => norm(s.title).includes(t) || (s.vi && norm(s.vi).includes(t))).concat(STORIES.filter(s => !norm(s.title).includes(t) && !(s.vi && norm(s.vi).includes(t)) && norm(plain(s)).includes(t))) : [];
    main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], ["Tìm kiếm"]])}
      <div class="pagehead bg3"><span class="e">🔍</span><div><h1>Tìm truyện</h1>
      <form class="hero__search" id="sForm" style="margin-top:10px"><input type="search" value="${esc(term)}" placeholder="Nhập tên truyện…" aria-label="Tìm truyện"><button class="btn">Tìm</button></form></div></div>
      ${term ? `<p class="toolbar"><span class="count">${res.length} kết quả cho “${esc(term)}”</span></p>` : ""}
      ${res.length ? `<div class="grid">${res.map(s => card(s)).join("")}</div>` : term ? `<div class="empty"><div class="e">🙈</div><p>Không tìm thấy truyện nào. Bé thử từ khóa khác nhé (ví dụ: “thỏ”, “cây khế”).</p></div>` : ""}</div>`;
    $("#sForm").onsubmit = e => { e.preventDefault(); go("#/tim-kiem?q=" + encodeURIComponent(e.target[0].value)); };
    return "Tìm kiếm: " + term;
  }

  function pageAbout() {
    main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], ["Giới thiệu"]])}
      <div class="prose">
        <h1>📚 Về Vườn Cổ Tích</h1>
        <p>Vườn Cổ Tích là thư viện truyện miễn phí dành cho thiếu nhi Việt Nam: truyện cổ tích Việt Nam và thế giới, ngụ ngôn, truyện cười, chuyện kể bé nghe, thơ đồng dao, 10 vạn câu hỏi vì sao và cẩm nang cho bố mẹ.</p>
        <h3>Dành cho bé</h3>
        <ul><li>🎧 Bấm <b>Nghe kể</b> để nghe giọng đọc kể chuyện (dùng giọng đọc có sẵn trên thiết bị).</li>
        <li>🌙 Chế độ ban đêm dịu mắt trước giờ ngủ, nhạc ru và tiếng ồn trắng có hẹn giờ tắt.</li>
        <li>🎲 Trò chơi vui học: toán, chữ cái, lật thẻ, oẳn tù tì.</li></ul>
        <h3>Dành cho bố mẹ</h3>
        <ul><li>👶 Mỗi truyện có nhãn độ tuổi gợi ý và thời gian đọc.</li>
        <li>🔒 Không cần đăng nhập, không thu thập dữ liệu. Truyện yêu thích chỉ lưu trên thiết bị của bạn.</li>
        <li>🔠 Chỉnh cỡ chữ lớn, dễ đọc cho bé đang tập đọc.</li></ul>
        <h3>Về nội dung</h3>
        <p>Các truyện cổ tích, ngụ ngôn và đồng dao là kho tàng văn học dân gian; trên Vườn Cổ Tích, chúng được kể lại bằng lời văn riêng, ngắn gọn, phù hợp với trẻ nhỏ.</p>
      </div></div>`;
    return "Giới thiệu";
  }

  function page404() {
    main.innerHTML = `<div class="wrap"><div class="empty" style="margin-top:30px"><div class="e">🐢</div><h2>Ôi, không tìm thấy trang này!</h2><p>Có lẽ chú Rùa đã mang trang này đi mất rồi.</p><a class="btn" href="#/">Về trang chủ</a></div></div>`;
    return "Không tìm thấy";
  }

  /* ---------- Bộ định tuyến ---------- */
  function route() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    const q = new URLSearchParams(qs || "");
    const seg = path.split("/").filter(Boolean).map(decodeURIComponent);
    let title, tab = "home";
    if (!seg.length) title = pageHome();
    else if (seg[0] === "doc") { title = pageGroup("doc"); tab = "doc"; }
    else if (seg[0] === "nghe") { title = pageGroup("nghe"); tab = "nghe"; }
    else if (seg[0] === "doc-truyen" && storyBy(seg[1])) { const s = storyBy(seg[1]); title = pageStory(s, q); tab = catBy(s.cat).group; }
    else if (seg[0] === "ke-chuyen" && catBy(seg[1])) { title = pageCategory(catBy(seg[1]), q); tab = "nghe"; }
    else if (seg[0] === "vui-hoc") { title = pageGames(seg[1]); tab = "vui-hoc"; }
    else if (seg[0] === "tu-sach") { title = pageLibrary(); tab = "tu-sach"; }
    else if (seg[0] === "tim-kiem") title = pageSearch(q);
    else if (seg[0] === "gioi-thieu") title = pageAbout();
    else if (catBy(seg[0])) { const c = catBy(seg[0]); title = pageCategory(c, q); tab = c.group; }
    else title = page404();
    document.title = title.includes("Vườn Cổ Tích") ? title : title + " – Vườn Cổ Tích";
    $$(".tabbar a").forEach(a => a.classList.toggle("on", a.dataset.tab === tab));
    $$(".has-drop").forEach(x => x.classList.remove("open"));
    if (!q.has("page") && !q.has("sap-xep")) window.scrollTo(0, 0); else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  buildMenus();
  window.addEventListener("hashchange", route);
  route();
})();
