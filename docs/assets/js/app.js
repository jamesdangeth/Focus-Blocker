/* ===== Vườn Cổ Tích — ứng dụng trang đơn: không đăng ký, không quảng cáo, không pop-up ===== */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  const main = $("#main");

  /* ---------- Bộ nhớ trên thiết bị (không cần tài khoản) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("vct_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("vct_" + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- Dữ liệu ---------- */
  const CATS = window.CATEGORIES, AGES = window.AGES, TOPICS = window.TOPICS;
  const META = window.META || {}, EN = window.EN || {};
  const STORIES = window.STORIES.filter(s => META[s.slug]).map((s, i) => {
    const m = META[s.slug];
    return Object.assign(s, { _i: i, cat: m.cat || s.cat, ages: m.ages, topics: m.topics || [], soft: m.soft || s.soft, parents: !!m.parents, en: EN[s.slug] });
  });
  const KIDS = STORIES.filter(s => !s.parents);
  const catBy = slug => CATS.find(c => c.slug === slug);
  const storyBy = slug => STORIES.find(s => s.slug === slug);
  const ageBy = id => AGES.find(a => a.id === id);
  const topicBy = id => TOPICS.find(t => t.id === id);
  const words = s => s.body.join(" ").split(/\s+/).length;
  const mins = s => Math.max(1, Math.round(words(s) / 150));
  const ic = window.ic;
  const favLabel = on => on ? ic("heart-fill") + "Đã lưu" : ic("heart") + "Lưu";
  const ageLabel = s => { if (s.parents) return "Bố mẹ"; const n = s.ages.filter(a => a !== "bau"); return [s.ages.includes("bau") ? "Bầu" : "", n.length ? n.join(" · ") + " tuổi" : ""].filter(Boolean).join(" · "); };
  const IMG = s => "assets/img/covers/" + s.slug + ".webp";
  const art = (s, cls, eager) => `<img class="${cls || "art"}" src="${IMG(s)}" alt="" width="600" height="800" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} onerror="this.remove()">`;
  const storyUrl = (s, listen) => "#/doc-truyen/" + s.slug + (listen ? "?nghe=1" : "");

  /* Ngôn ngữ truyện: vi | en | bi */
  let LANG = store.get("lang", "vi");
  const T = s => (LANG === "en" && s.en ? s.en.t : s.title);
  const T2 = s => (LANG === "en" ? s.title : LANG === "bi" && s.en ? s.en.t : "");
  const plain = (s, l) => (l === "en" && s.en ? s.en.b : s.body).join(" ").replace(/\n/g, " ");
  const summary = (s, n = 150) => { const t = plain(s, LANG === "en" ? "en" : "vi"); return t.length > n ? t.slice(0, n).replace(/\s\S*$/, "") + "…" : t; };

  /* Độ tuổi đang chọn (như hồ sơ Netflix, lưu trên máy) */
  let AGE = store.get("age", "");
  const forAge = list => (AGE ? list.filter(s => s.ages.includes(AGE)) : list);

  /* Lịch sử đọc: [{slug, pct}] */
  const getHist = () => store.get("hist", []).map(h => (typeof h === "string" ? { slug: h, pct: 0 } : h)).filter(h => storyBy(h.slug));
  const setProgress = (slug, pct) => {
    const h = getHist(); const old = h.find(x => x.slug === slug);
    const item = { slug, pct: Math.max(pct, old ? old.pct : 0) };
    store.set("hist", [item, ...h.filter(x => x.slug !== slug)].slice(0, 30));
  };
  const isFav = slug => store.get("fav", []).includes(slug);
  const toggleFav = slug => { let f = store.get("fav", []); f = f.includes(slug) ? f.filter(x => x !== slug) : [slug, ...f]; store.set("fav", f); return f.includes(slug); };

  /* ---------- Ban đêm, cỡ chữ, ngôn ngữ ---------- */
  const applyTheme = t => { document.documentElement.dataset.theme = t; const tc = $("#themeColor"); if (tc) tc.content = t === "night" ? "#191520" : "#FFF8EE"; const b = $("#themeBtn"); b.innerHTML = ic(t === "night" ? "sun" : "moon-stars"); b.setAttribute("aria-label", t === "night" ? "Tắt chế độ ban đêm" : "Bật chế độ ban đêm"); $$("[data-night]").forEach(x => x.setAttribute("aria-pressed", t === "night")); };
  const toggleTheme = () => { const t = document.documentElement.dataset.theme === "night" ? "day" : "night"; store.set("theme", t); applyTheme(t); };
  applyTheme(store.get("theme", "day"));
  $("#themeBtn").onclick = toggleTheme;
  const FS_MIN = 14, FS_MAX = 40;
  const applyFs = v => { document.documentElement.style.setProperty("--read-size", v + "px"); $$("[data-fs]").forEach(x => (x.value = v)); $$("[data-fsval]").forEach(x => (x.textContent = v)); };
  const setFs = v => { v = Math.min(FS_MAX, Math.max(FS_MIN, Math.round(v))); store.set("fs", v); applyFs(v); };
  applyFs(store.get("fs", 20));
  const paintLang = () => $$("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === LANG));
  const setLang = l => { LANG = l; store.set("lang", l); paintLang(); route(true); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b) setLang(b.dataset.lang); });
  paintLang();

  /* ---------- Giọng kể (Text-to-Speech có sẵn trên thiết bị) ---------- */
  const synth = window.speechSynthesis;
  let voices = [];
  const loadVoices = () => { voices = synth ? synth.getVoices() : []; };
  if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
  const voiceFor = lang => voices.find(v => v.lang.replace("_", "-") === lang) || voices.find(v => v.lang.startsWith(lang.slice(0, 2)));
  let reading = null;

  function utter(text, lang) {
    const u = new SpeechSynthesisUtterance(text); u.lang = lang;
    const v = voiceFor(lang); if (v) u.voice = v;
    u.rate = lang.startsWith("en") ? .85 : .92; u.pitch = 1.05; return u;
  }
  window.speakText = (text, lang = "vi-VN") => { if (!synth) return; stopReading(); synth.cancel(); synth.speak(utter(text, lang)); };

  function sentences(p) {
    const out = []; let buf = "";
    (p.replace(/\n/g, ". ").match(/[^.!?…]+[.!?…]*["”]?\s*/g) || [p]).forEach(x => { if ((buf + x).length > 180 && buf) { out.push(buf); buf = ""; } buf += x; });
    if (buf.trim()) out.push(buf); return out;
  }
  function buildChunks(s, mode) {
    const out = [], hasEn = !!s.en;
    const langs = mode === "bi" && hasEn ? ["vi", "en"] : [mode === "en" && hasEn ? "en" : "vi"];
    langs.forEach(l => out.push({ t: (l === "en" ? s.en.t : s.title) + ".", l, el: -1 }));
    s.body.forEach((p, i) => langs.forEach((l, k) => {
      const txt = l === "en" ? s.en.b[i] : p, el = i * langs.length + k;
      sentences(txt).forEach(t => out.push({ t, l, el }));
    }));
    const moral = s.moral || (s.en && s.en.m);
    if (moral) langs.forEach(l => { const m = l === "en" ? s.en && s.en.m : s.moral; if (m) out.push({ t: (l === "en" ? "The lesson: " : "Bài học: ") + m, l, el: -1 }); });
    return out;
  }
  /* Giọng kể VieNeu-TTS: file âm thanh dựng sẵn (assets/audio), mốc thời gian từng đoạn trong window.AUDIO.
     Truyện nào chưa có file thì dùng giọng đọc của trình duyệt. */
  const AUD = window.AUDIO || {};
  const VOICES = [{ id: "ngoc-huyen", name: "Ngọc Huyền", sub: "giọng nữ" }, { id: "hai-dang", name: "Hải Đăng", sub: "giọng nam" }];
  let VOICE = store.get("voice", "ngoc-huyen");
  const setVoice = v => { VOICE = v; store.set("voice", v); $$("[data-voice]").forEach(b => b.setAttribute("aria-pressed", b.dataset.voice === v)); if (reading && reading.audio) startReading(reading.s); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-voice]"); if (b) setVoice(b.dataset.voice); });
  function audioPlan(s, mode) {
    const hasEn = !!s.en;
    const langs = mode === "bi" && hasEn ? ["vi", "en"] : [mode === "en" && hasEn ? "en" : "vi"];
    const voice = [VOICE].concat(VOICES.map(v => v.id)).find(v => langs.every(l => AUD[v + "/" + l + "/" + s.slug]));
    if (!voice) return null;
    const K = l => voice + "/" + l + "/" + s.slug;
    const steps = [], n = s.body.length;
    langs.forEach(l => steps.push({ l, seg: 0, el: -1 }));
    for (let i = 0; i < n; i++) langs.forEach((l, k) => steps.push({ l, seg: i + 1, el: i * langs.length + k }));
    langs.forEach(l => { if (AUD[K(l)].length > n + 1) steps.push({ l, seg: n + 1, el: -1 }); });
    return { langs, steps, voice, K };
  }
  function startReading(s) {
    stopReading(true);
    const plan = audioPlan(s, LANG);
    if (plan) {
      const players = {};
      plan.langs.forEach(l => { const a = new Audio("assets/audio/" + plan.K(l) + ".mp3"); a.preload = "auto"; players[l] = a; });
      reading = { s, mode: LANG, audio: true, K: plan.K, players, steps: plan.steps, idx: 0, paused: false, cur: null };
      // Mở khoá phát âm thanh trên iOS ngay trong lần bấm
      Object.values(players).forEach(a => { a.muted = true; const p = a.play(); const back = () => { a.muted = false; if (reading && reading.players === players && reading.cur !== a) a.pause(); }; if (p) p.then(back).catch(back); else back(); });
    } else {
      if (!synth) { showVoiceNote("Trình duyệt này chưa hỗ trợ giọng kể. Bố mẹ hãy thử Chrome, Safari hoặc Edge nhé."); return; }
      reading = { s, mode: LANG, chunks: buildChunks(s, LANG), idx: 0, paused: false };
      const need = [...new Set(reading.chunks.map(c => c.l))].filter(l => !voiceFor(l === "en" ? "en-US" : "vi-VN"));
      if (need.length) showVoiceNote(`Thiết bị chưa có giọng đọc ${need.map(l => (l === "en" ? "tiếng Anh" : "tiếng Việt")).join(" và ")} nên giọng kể có thể nghe chưa chuẩn. Có thể cài thêm giọng đọc trong Cài đặt › Trợ năng của điện thoại.`);
    }
    if (Sounds.playing()) Sounds.setLevel(.3);
    $("#plTitle").textContent = T(s); $("#plEmoji").innerHTML = `<img src="${IMG(s)}" alt="" onerror="this.outerHTML=ic('headphones')">`; $("#player").hidden = false;
    reading.audio ? playStep(true) : speakNext(); paintRead();
  }
  function playStep(seek) {
    const r = reading; if (!r || !r.audio) return;
    if (r.idx >= r.steps.length) { stopReading(); return; }
    const st = r.steps[r.idx], a = r.players[st.l], seg = AUD[r.K(st.l)][st.seg];
    mark(st.el);
    if (r.cur && r.cur !== a) r.cur.pause();
    r.cur = a; a.muted = false;
    if (seek) { try { a.currentTime = seg[0]; } catch (e) {} }
    if (!r.paused) { const p = a.play(); if (p) p.catch(() => { if (reading === r) { r.paused = true; paintRead(); } }); }
    clearInterval(r.timer);
    r.timer = setInterval(() => {
      if (reading !== r || r.paused) return;
      const st2 = r.steps[r.idx], seg2 = AUD[r.K(st2.l)][st2.seg];
      if (a.ended || a.currentTime >= seg2[1] + .25) {
        const nx = r.steps[r.idx + 1]; r.idx++;
        if (!nx) { stopReading(); return; }
        if (nx.l === st2.l && nx.seg === st2.seg + 1 && !a.ended) mark(nx.el); // đọc liền mạch, không cần tua
        else playStep(true);
      }
    }, 120);
  }
  function speakNext() {
    const r = reading; if (!r) return;
    if (r.idx >= r.chunks.length) { stopReading(); return; }
    const c = r.chunks[r.idx]; mark(c.el);
    const u = utter(c.t, c.l === "en" ? "en-US" : "vi-VN");
    u.onend = () => { if (reading !== r || r.paused) return; r.idx++; speakNext(); };
    u.onerror = e => { if (reading !== r || e.error === "interrupted" || e.error === "canceled") return; r.idx++; speakNext(); };
    synth.speak(u);
  }
  function mark(el) {
    const box = $(".text"); if (!box || !reading || box.dataset.slug !== reading.s.slug || box.dataset.mode !== reading.mode) return;
    $$("p", box).forEach((p, i) => p.classList.toggle("speaking", i === el));
    const p = $$("p", box)[el]; if (p) p.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function pauseReading() {
    const r = reading; if (!r) return; r.paused = !r.paused;
    if (r.audio) { if (r.paused) { if (r.cur) r.cur.pause(); } else if (r.cur) { const p = r.cur.play(); if (p) p.catch(() => {}); } }
    else if (r.paused) synth.cancel(); else speakNext();
    paintRead();
  }
  function stopReading(quiet) {
    if (reading) {
      if (reading.audio) { clearInterval(reading.timer); Object.values(reading.players).forEach(a => a.pause()); }
      else if (synth) synth.cancel();
      reading = null;
    }
    if (quiet === true) return;
    $$(".text p").forEach(p => p.classList.remove("speaking"));
    $("#player").hidden = true; paintRead();
  }
  function paintRead() {
    const on = !!reading;
    $("#plToggle").innerHTML = ic(on && reading.paused ? "play" : "pause");
    $("#plToggle").setAttribute("aria-label", on && reading.paused ? "Nghe tiếp" : "Tạm dừng");
    $("#plStatus").textContent = on && reading.paused ? "Đã tạm dừng" : "Đang kể chuyện…";
    const b = $("#listenBtn");
    if (b) { const mine = on && reading.s.slug === b.dataset.slug; b.innerHTML = mine ? (reading.paused ? ic("play") + "Nghe tiếp" : ic("pause") + "Tạm dừng") : ic("headphones") + "Nghe kể"; }
  }
  function showVoiceNote(msg) { const n = $("#voiceNote"); if (n) { n.textContent = msg; n.hidden = false; } }
  $("#plToggle").onclick = pauseReading;
  $("#plStop").onclick = stopReading;

  /* Pháo giấy — chỉ dùng trong trò chơi khi bé thắng */
  window.confetti = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div"); box.className = "confetti";
    ["🎉", "⭐", "🌟", "🎈", "💖", "✨"].forEach((e, k) => { for (let i = 0; i < 5; i++) { const s = document.createElement("i"); s.textContent = e; s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * .6 + "s"; box.appendChild(s); } });
    document.body.appendChild(box); setTimeout(() => box.remove(), 2600);
  };

  /* ---------- Thành phần giao diện ---------- */
  function poster(s, opt = {}) {
    const read = storyUrl(s), pct = opt.pct;
    return `<div class="poster">
      <div class="poster__cover bg${s.color}">
        <a class="stretch" href="${read}" aria-label="${esc(T(s))}"></a>
        <span class="emo" aria-hidden="true">${s.emoji}</span>${art(s)}
        <span class="poster__badges"><span class="badge">${esc(ageLabel(s))}</span>${s.poem ? '<span class="badge">' + ic("music-notes-simple") + 'Thơ</span>' : ""}</span>
        ${pct != null ? `<span class="progress" aria-label="Đã đọc ${pct}%"><i style="width:${Math.max(4, pct)}%"></i></span>` : `<a class="poster__play" href="${storyUrl(s, true)}" aria-label="Nghe kể ${esc(T(s))}">${ic("play")}</a>`}
      </div>
      <a class="poster__title" href="${read}">${esc(T(s))}</a>
      <div class="poster__meta">${opt.meta || mins(s) + " phút đọc" + (T2(s) ? " · " + esc(T2(s)) : "")}</div>
    </div>`;
  }
  function row(id, title, icon, color, items, opt = {}) {
    if (!items.length) return "";
    return `<section class="row" aria-labelledby="h-${id}">
      <div class="row__head">
        <h2 class="row__title" id="h-${id}"><span class="ico bg${color}">${ic(icon)}</span>${esc(title)}</h2>
        ${opt.more ? `<a class="row__more" href="${opt.more}">Xem tất cả ›</a>` : ""}
        <div class="row__nav" ${opt.more ? "" : 'style="margin-left:auto"'}><button data-rail="${id}" data-dir="-1" aria-label="Lướt sang trái">‹</button><button data-rail="${id}" data-dir="1" aria-label="Lướt sang phải">›</button></div>
      </div>
      <div class="rail ${opt.cls || ""}" id="rail-${id}" tabindex="0" aria-label="${esc(title)}">${items.join("")}</div>
    </section>`;
  }
  function bindRails() {
    $$("[data-rail]").forEach(b => (b.onclick = () => { const r = $("#rail-" + b.dataset.rail); r.scrollBy({ left: +b.dataset.dir * r.clientWidth * .85, behavior: "smooth" }); }));
    $$(".rail").forEach(r => (r.onkeydown = e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); r.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * r.clientWidth * .6, behavior: "smooth" }); } }));
  }
  const crumbs = items => `<nav class="crumbs" aria-label="Đường dẫn">${items.map((x, i) => i < items.length - 1 ? `<a href="${x[1]}">${esc(x[0])}</a><span>›</span>` : `<span>${esc(x[0])}</span>`).join("")}</nav>`;
  const soundCard = s => `<button class="sound bg${s.color}" data-sound="${s.id}" aria-pressed="false"><span class="state">${ic("play")}</span><span class="e" aria-hidden="true">${ic(s.icon)}</span><b>${esc(s.name)}</b><small>${esc(s.desc)}</small></button>`;
  function paintSounds() {
    const on = Sounds.playing();
    $$("[data-sound]").forEach(x => { const me = on === x.dataset.sound; x.classList.toggle("on", me); x.setAttribute("aria-pressed", me); $(".state", x).innerHTML = ic(me ? "pause" : "play"); });
    $$(".musicbox").forEach(m => m.classList.toggle("on", !!on));
    const now = $("#boxNow"); if (now) { const s = Sounds.LIST.find(x => x.id === on); now.textContent = s ? "Đang phát: " + s.name : "Chọn một giai điệu để ru bé"; }
    const bg = $("#bgMusic"); if (bg) { bg.setAttribute("aria-pressed", !!on); bg.innerHTML = ic("music-notes") + (on ? "Tắt nhạc ru" : "Nhạc ru nền"); }
    const big = $("#boxPlay"); if (big) big.innerHTML = on ? ic("pause") + "Tạm dừng" : ic("play") + "Phát hộp nhạc";
    paintTimer();
  }
  Sounds.subscribe(paintSounds); Sounds.setVolume(store.get("vol", .6));
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-sound]"); if (!b) return;
    if (Sounds.playing() === b.dataset.sound) Sounds.stop(); else { store.set("song", b.dataset.sound); Sounds.play(b.dataset.sound, reading ? .3 : 1); }
  });

  /* ---------- Trang chủ ---------- */
  let bannerTimer = null;
  function pageHome() {
    const pool = forAge(KIDS);
    let feats = pool.filter(s => s.featured);
    if (feats.length < 3) feats = feats.concat(pool.filter(s => !s.featured)).slice(0, 5);
    feats = feats.slice(0, 5);
    const hist = getHist().filter(h => !storyBy(h.slug).parents && (!AGE || storyBy(h.slug).ages.includes(AGE)));
    const by = cat => pool.filter(s => s.cat === cat);
    const topic = id => pool.filter(s => s.topics.includes(id));
    const P = s => poster(s);

    const slides = feats.map((s, i) => `
      <div class="banner__slide bg${s.color}${i ? "" : " on"}" data-i="${i}" aria-hidden="${i ? "true" : "false"}">
        <div>
          <span class="banner__tag">${ic(catBy(s.cat).icon)} ${esc(catBy(s.cat).short)} · ${esc(ageLabel(s))}</span>
          <h1>${esc(T(s))}</h1>
          ${T2(s) ? `<p class="sub">${esc(T2(s))}</p>` : ""}
          <p class="sum">${esc(summary(s, 190))}</p>
          <div class="banner__btns">
            <a class="btn" href="${storyUrl(s, true)}">${ic("headphones")}Nghe kể</a>
            <a class="btn btn--teal" href="${storyUrl(s)}">${ic("book-open")}Đọc truyện</a>
            <button class="btn btn--ghost" data-fav="${s.slug}" aria-pressed="${isFav(s.slug)}">${favLabel(isFav(s.slug))}</button>
          </div>
        </div>
        <div class="banner__art" aria-hidden="true"><span class="ring"></span><span class="ring r2"></span><span class="big">${s.emoji}</span><span class="frame">${art(s, "art", !i)}</span>
          <span class="spark" style="left:12%;top:18%">${ic("sparkle")}</span><span class="spark" style="right:10%;bottom:20%;animation-delay:1.2s">${ic("star")}</span></div>
      </div>`).join("");

    const ageTitle = AGE === "bau" ? " (mẹ đọc cho bé)" : AGE ? " cho bé " + ageBy(AGE).name : "";
    let rows = "";
    if (hist.length) rows += row("tiep", "Đọc tiếp", "clock-counter-clockwise", 5, hist.slice(0, 10).map(h => poster(storyBy(h.slug), { pct: h.pct, meta: h.pct >= 95 ? "Đã đọc xong · đọc lại" : "Đã đọc " + h.pct + "%" })), { cls: "rail--wide" });
    if (AGE === "bau") rows += row("thai", "Thai giáo: mẹ đọc cho bé", "heartbeat", 5, by("thai-giao").map(P), { more: "#/kham-pha?loai=thai-giao" });
    rows += row("ngu", "Kể trước giờ ngủ" + ageTitle, "moon-stars", 5, topic("ngu-ngon").map(P), { more: "#/kham-pha?chu-de=ngu-ngon" });
    rows += row("vn", "Cổ tích Việt Nam", "flower-lotus", 1, by("truyen-co-tich-viet-nam").map(P), { more: "#/trong-nuoc" });
    rows += row("tg", "Cổ tích nước ngoài", "castle-turret", 3, by("truyen-co-tich-the-gioi").map(P), { more: "#/nuoc-ngoai" });
    rows += row("ke", "Chuyện kể bé nghe", "smiley", 4, by("chuyen-ke-be-nghe").map(P), { more: "#/kham-pha?loai=chuyen-ke-be-nghe" });
    rows += row("nn", "Truyện ngụ ngôn", "rabbit", 2, by("truyen-ngu-ngon").map(P), { more: "#/kham-pha?loai=truyen-ngu-ngon" });
    rows += row("box", "Hộp nhạc ru bé", "music-notes", 6, Sounds.LIST.filter(x => x.kind === "box").map(soundCard).concat(`<a class="sound bg4" href="#/hop-nhac"><span class="e">${ic("speaker-high")}</span><b>Mở hộp nhạc</b><small>20 bản nhạc & âm thanh, hẹn giờ tắt, tiếng ồn trắng</small></a>`), { cls: "rail--wide" });
    rows += row("tho", "Thơ & đồng dao", "music-notes-simple", 6, by("tho-thieu-nhi").map(P), { more: "#/kham-pha?loai=tho-thieu-nhi" });
    if (AGE !== "bau") rows += row("thai", "Thai giáo: mẹ đọc cho bé", "heartbeat", 5, by("thai-giao").map(P), { more: "#/kham-pha?loai=thai-giao" });
    rows += row("vs", "Bé hỏi vì sao", "lightbulb", 3, by("10-van-cau-hoi-vi-sao").map(P), { more: "#/kham-pha?loai=10-van-cau-hoi-vi-sao" });
    ["dung-cam", "gia-dinh", "con-vat", "tot-bung"].forEach(id => { const t = topicBy(id); rows += row("t-" + id, t.name, t.icon, 2, topic(id).map(P), { more: "#/kham-pha?chu-de=" + id }); });
    rows += row("cm", "Cẩm nang cho bố mẹ", "users-three", 4, STORIES.filter(s => s.parents && (!AGE || s.ages.includes(AGE))).map(P), { more: "#/kham-pha?loai=cam-nang-cha-me" });

    main.innerHTML = `<div class="wrap">
      <section class="banner" aria-roledescription="carousel" aria-label="Truyện nổi bật">${slides}
        <div class="banner__dots">${feats.map((s, i) => `<button aria-label="Truyện ${i + 1}: ${esc(T(s))}" class="${i ? "" : "on"}" data-dot="${i}"></button>`).join("")}</div>
      </section>
      <section class="profiles" aria-label="Chọn độ tuổi của bé">
        <h2>Bé nhà mình:</h2>
        <button class="prof" data-age="" aria-pressed="${!AGE}"><span class="av bg4">${ic("rainbow")}</span>Tất cả</button>
        ${AGES.map(a => `<button class="prof" data-age="${a.id}" aria-pressed="${AGE === a.id}"><span class="av bg${a.color}">${ic(a.icon)}</span>${esc(a.name)}</button>`).join("")}
      </section>
      ${rows}
      <section class="row"><div class="row__head"><h2 class="row__title"><span class="ico bg2">${ic("dice-five")}</span>Vui học</h2><a class="row__more" href="#/vui-hoc">Xem tất cả ›</a></div>
        <div class="tiles">${GAMES.map(g => `<a class="tile bg${g.color}" href="#/vui-hoc/${g.slug}"><span class="e">${ic(g.icon)}</span>${esc(g.name)}</a>`).join("")}</div></section>
    </div>`;

    $$("[data-age]").forEach(b => (b.onclick = () => { AGE = b.dataset.age; store.set("age", AGE); route(true); }));
    $$("[data-fav]").forEach(b => (b.onclick = () => { const on = toggleFav(b.dataset.fav); b.setAttribute("aria-pressed", on); b.innerHTML = favLabel(on); }));
    bindRails(); paintSounds();

    // Banner tự chuyển nhẹ nhàng, dừng khi bé/bố mẹ đang trỏ vào hoặc khi máy tắt hiệu ứng chuyển động
    let cur = 0; const n = feats.length, banner = $(".banner");
    const show = i => { cur = (i + n) % n; $$(".banner__slide").forEach((el, k) => { el.classList.toggle("on", k === cur); el.setAttribute("aria-hidden", k !== cur); }); $$("[data-dot]").forEach((d, k) => d.classList.toggle("on", k === cur)); };
    $$("[data-dot]").forEach(d => (d.onclick = () => show(+d.dataset.dot)));
    clearInterval(bannerTimer);
    if (n > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let hold = false; banner.onmouseenter = () => (hold = true); banner.onmouseleave = () => (hold = false);
      banner.addEventListener("focusin", () => (hold = true)); banner.addEventListener("focusout", () => (hold = false));
      bannerTimer = setInterval(() => { if (!hold && document.contains(banner)) show(cur + 1); }, 7000);
    }
    return "Vườn Cổ Tích – Truyện cổ tích song ngữ cho bé 0–6 tuổi";
  }

  /* ---------- Khám phá & lọc ---------- */
  function pageExplore(q, preset) {
    const f = { tuoi: q.get("tuoi") || "", loai: preset || q.get("loai") || "", chude: q.get("chu-de") || "", q: q.get("q") || "" };
    const og = window.ORIGIN_GROUPS[f.loai];
    const head = og ? { e: og.icon, t: og.name, d: f.loai === "trong-nuoc" ? "Cổ tích, truyền thuyết Việt Nam: giữ đúng cốt truyện gốc, chỉ kể nhẹ những chi tiết đáng sợ để bé dễ ngủ." : "Truyện cổ tích nổi tiếng thế giới, có bản tiếng Việt và tiếng Anh.", c: f.loai === "trong-nuoc" ? 1 : 3 }
      : catBy(f.loai) ? { e: catBy(f.loai).icon, t: catBy(f.loai).name, d: catBy(f.loai).desc, c: catBy(f.loai).color }
      : { e: "compass", t: "Khám phá truyện", d: "Lọc theo độ tuổi, loại truyện và chủ đề — hoặc gõ tên truyện.", c: 3 };
    const base = preset ? "#/" + preset : "#/kham-pha";
    const link = (k, v) => { const p = new URLSearchParams(); const m = Object.assign({}, f, { [k]: f[k] === v ? "" : v }); if (m.tuoi) p.set("tuoi", m.tuoi); if (!preset && m.loai) p.set("loai", m.loai); if (m.chude) p.set("chu-de", m.chude); const s = p.toString(); return (preset ? "#/" + preset : "#/kham-pha") + (s ? "?" + s : ""); };
    const chip = (k, v, label) => `<a class="chip" href="${link(k, v)}" aria-pressed="${f[k] === v}">${label}</a>`;
    main.innerHTML = `<div class="wrap">
      ${crumbs([["Trang chủ", "#/"], [head.t]])}
      <div class="pagehead bg${head.c}"><span class="e" aria-hidden="true">${ic(head.e)}</span><div><h1>${esc(head.t)}</h1><p>${esc(head.d)}</p></div></div>
      <div class="filters">
        <div class="fsearch"><input class="input" id="fq" type="search" placeholder="Tìm tên truyện: Tấm Cám, thỏ, Cinderella…" aria-label="Tìm truyện" value="${esc(f.q)}"></div>
        <div class="fgroup"><b>Độ tuổi</b>${AGES.map(a => chip("tuoi", a.id, ic(a.icon) + a.short)).join("")}</div>
        ${preset ? "" : `<div class="fgroup"><b>Loại truyện</b>${chip("loai", "trong-nuoc", ic("flower-lotus") + "Trong nước")}${chip("loai", "nuoc-ngoai", ic("castle-turret") + "Nước ngoài")}${CATS.filter(c => !["truyen-co-tich-viet-nam", "truyen-co-tich-the-gioi"].includes(c.slug)).map(c => chip("loai", c.slug, ic(c.icon) + c.short)).join("")}</div>`}
        <div class="fgroup"><b>Chủ đề</b>${TOPICS.map(t => chip("chude", t.id, ic(t.icon) + t.name)).join("")}</div>
      </div>
      <p class="count" id="fcount" aria-live="polite"></p>
      <div class="grid" id="fgrid"></div>
    </div>`;
    const draw = () => {
      const t = norm($("#fq").value.trim());
      let list = STORIES.filter(s => {
        if (f.tuoi && !s.ages.includes(f.tuoi)) return false;
        if (f.loai) { const cats = og ? og.cats : [f.loai]; if (!cats.includes(s.cat)) return false; }
        else if (s.parents && !t) return false;
        if (f.chude && !s.topics.includes(f.chude)) return false;
        if (t) return norm(s.title + " " + (s.en ? s.en.t : "") + " " + s.body.join(" ")).includes(t);
        return true;
      });
      if (t) list.sort((a, b) => (norm(b.title + (b.en ? b.en.t : "")).includes(t)) - (norm(a.title + (a.en ? a.en.t : "")).includes(t)));
      $("#fcount").textContent = list.length + " truyện";
      $("#fgrid").innerHTML = list.length ? list.map(s => poster(s)).join("") : `<div class="empty" style="grid-column:1/-1"><div class="e">${ic("magnifying-glass")}</div><p>Chưa có truyện nào khớp. Bố mẹ thử bỏ bớt bộ lọc nhé.</p><a class="btn" href="${base}">Bỏ lọc</a></div>`;
    };
    $("#fq").oninput = draw; draw();
    return head.t;
  }

  /* ---------- Trang đọc truyện ---------- */
  let progObs = null;
  function pageStory(s, q) {
    const c = catBy(s.cat), en = s.en, mode = en ? LANG : "vi";
    const sibs = STORIES.filter(x => x.cat === s.cat), i = sibs.indexOf(s), prev = sibs[i - 1], next = sibs[i + 1];
    const similar = KIDS.filter(x => x !== s && x.cat !== s.cat && x.topics.some(t => s.topics.includes(t)) && x.ages.some(a => s.ages.includes(a))).slice(0, 12);
    const paras = s.body.map((p, k) => {
      const vi = `<p class="vi" lang="vi">${esc(p)}</p>`, e = en ? `<p class="en" lang="en">${esc(en.b[k])}</p>` : "";
      return mode === "en" ? e : mode === "bi" ? vi + e : vi;
    }).join("");
    const moral = mode === "en" && en ? en.m : s.moral;
    const fav = isFav(s.slug);
    setProgress(s.slug, 0);
    const crumbGroup = s.cat === "truyen-co-tich-viet-nam" ? ["Trong nước", "#/trong-nuoc"] : s.cat === "truyen-co-tich-the-gioi" ? ["Nước ngoài", "#/nuoc-ngoai"] : [c.short, "#/kham-pha?loai=" + c.slug];
    main.innerHTML = `<div class="wrap"><article class="reader">
      ${crumbs([["Trang chủ", "#/"], crumbGroup, [T(s)]])}
      <header class="rhead"><div class="reader__cover bg${s.color}"><span class="emo" aria-hidden="true">${s.emoji}</span>${art(s)}</div><div>
      <h1 class="reader__title">${esc(T(s))}</h1>
      ${T2(s) ? `<p class="reader__sub">${esc(T2(s))}</p>` : ""}
      <div class="pills">
        <a class="pill" href="${crumbGroup[1]}">${ic(c.icon)}${esc(c.short)}</a>
        ${s.parents ? '<span class="pill">' + ic("users-three") + 'Dành cho bố mẹ</span>' : s.ages.map(a => `<a class="pill" href="#/kham-pha?tuoi=${a}">${ic(ageBy(a).icon)}${esc(ageBy(a).short)}</a>`).join("")}
        <span class="pill">${s.poem ? ic("music-notes-simple") + "Thơ" : ic("clock") + mins(s) + " phút"}</span>
        ${s.origin ? `<span class="pill">${ic("pen-nib")}${esc(s.origin)}</span>` : ""}
        ${s.topics.map(t => `<a class="pill" href="#/kham-pha?chu-de=${t}">${ic(topicBy(t).icon)}${esc(topicBy(t).name)}</a>`).join("")}
      </div></div></header>
      ${s.soft ? `<details class="soft"><summary>${ic("moon-stars")} Bản kể nhẹ nhàng cho bé — bố mẹ xem đã làm nhẹ chi tiết nào</summary><p>${esc(s.soft)}</p></details>` : ""}
      <div class="rbar" role="toolbar" aria-label="Công cụ đọc">
        ${en ? `<div class="seg" role="group" aria-label="Ngôn ngữ"><button data-lang="vi">Tiếng Việt</button><button data-lang="en">English</button><button data-lang="bi">Song ngữ</button></div>` : ""}
        <div class="seg" role="group" aria-label="Giọng kể tạo bằng AI"><span class="seg-lbl" title="Giọng kể được tạo bằng trí tuệ nhân tạo (VieNeu-TTS)">Giọng AI</span>${VOICES.map(v => `<button data-voice="${v.id}" aria-pressed="${VOICE === v.id}" title="${v.name} – ${v.sub}">${v.name}</button>`).join("")}</div>
        <button class="btn btn--teal btn--sm" id="listenBtn" data-slug="${s.slug}">${ic("headphones")}Nghe kể</button>
        <button class="btn btn--ghost btn--sm" id="bgMusic" aria-pressed="false">${ic("music-notes")}Nhạc ru nền</button>
        <span class="grow"></span>
        <label class="fs"><span aria-hidden="true" style="font-size:.85em">A</span><input type="range" min="${FS_MIN}" max="${FS_MAX}" step="1" data-fs aria-label="Cỡ chữ"><span aria-hidden="true" style="font-size:1.3em">A</span></label>
        <button class="btn btn--ghost btn--sm" data-night aria-pressed="false" id="nightBtn">${ic("moon-stars")}Ban đêm</button>
        <button class="btn btn--ghost btn--sm" id="favBtn" aria-pressed="${fav}">${favLabel(fav)}</button>
      </div>
      <p class="listen-note" id="voiceNote" hidden></p>
      <div class="text${s.poem ? " poem" : ""}" data-slug="${s.slug}" data-mode="${mode}">${paras}</div>
      ${moral ? `<div class="moral"><span class="e">${ic("plant")}</span><div><div style="font-family:var(--font-h);font-size:1.1rem">${mode === "en" ? "Lesson" : "Bài học"}</div>${esc(moral)}${mode === "bi" && en && en.m ? `<small lang="en">${esc(en.m)}</small>` : ""}</div></div>` : ""}
      <nav class="pager2" aria-label="Truyện trước và sau">
        ${prev ? `<a href="${storyUrl(prev)}"><small>‹ Truyện trước</small>${esc(T(prev))}</a>` : "<span></span>"}
        ${next ? `<a href="${storyUrl(next)}"><small>Truyện tiếp ›</small>${esc(T(next))}</a>` : "<span></span>"}
      </nav>
    </article>
    ${row("cung", "Cùng loại: " + c.short, c.icon, c.color, sibs.filter(x => x !== s).map(x => poster(x)), { more: crumbGroup[1] })}
    ${row("thich", "Có thể bé cũng thích", "sparkle", 4, similar.map(x => poster(x)))}
    </div>`;

    paintLang(); applyFs(store.get("fs", 20)); applyTheme(document.documentElement.dataset.theme || "day");
    $("[data-fs]").oninput = e => setFs(+e.target.value);
    $("#nightBtn").onclick = toggleTheme;
    $("#listenBtn").onclick = () => { if (reading && reading.s.slug === s.slug && reading.mode === mode) pauseReading(); else startReading(s); };
    $("#bgMusic").onclick = () => { if (Sounds.playing()) Sounds.stop(); else Sounds.play(store.get("song", "brahms"), .35); };
    $("#favBtn").onclick = e => { const on = toggleFav(s.slug); e.currentTarget.setAttribute("aria-pressed", on); e.currentTarget.innerHTML = favLabel(on); };
    bindRails(); paintRead(); paintSounds();

    // Ghi lại tiến độ đọc để hiện ở hàng "Đọc tiếp"
    const text = $(".text");
    const onScroll = () => { const r = text.getBoundingClientRect(); const pct = Math.round(Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight * .2))) * 100); setProgress(s.slug, pct); };
    window.removeEventListener("scroll", progObs); progObs = () => { clearTimeout(onScroll.t); onScroll.t = setTimeout(onScroll, 250); };
    window.addEventListener("scroll", progObs, { passive: true });

    if (reading && reading.s.slug === s.slug && reading.mode === mode) mark(reading.chunks[reading.idx] && reading.chunks[reading.idx].el);
    else if (q.get("nghe") === "1") setTimeout(() => startReading(s), 300);
    return T(s);
  }

  /* ---------- Hộp nhạc ru ---------- */
  let boxTick = null;
  const TIMERS = [0, 15, 20, 30, 45, 60, 90];
  const mmss = ms => { const t = Math.ceil(ms / 1000); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
  function pageBox() {
    const boxes = Sounds.LIST.filter(x => x.kind === "box"), noises = Sounds.LIST.filter(x => x.kind === "noise");
    const tSaved = TIMERS.includes(store.get("timer", 30)) ? store.get("timer", 30) : 30;
    main.innerHTML = `<div class="wrap">
      ${crumbs([["Trang chủ", "#/"], ["Hộp nhạc ru bé"]])}
      <section class="musicbox bg5">
        <div>
          <h1 style="font-size:clamp(2rem,4.6vw,3rem)">Hộp nhạc ru bé</h1>
          <p style="font-size:1.08rem;margin:.2em 0 14px">10 giai điệu hộp nhạc và 10 âm thanh ru ngủ. Nhạc vẫn phát khi khoá màn hình, hết giờ hẹn sẽ tự tắt.</p>
          <p id="boxNow" style="font-weight:800" aria-live="polite"></p>
          <div class="ctrlrow" style="margin-top:10px">
            <button class="btn" id="boxPlay">${ic("play")}Phát hộp nhạc</button>
            ${Sounds.canVolume ? `<label>${ic("speaker-high")} <input type="range" min="0" max="1" step="0.05" id="vol" value="${store.get("vol", .6)}" aria-label="Âm lượng"></label>` : ""}
            <label>${ic("timer")} Hẹn giờ <select class="select" id="timer" aria-label="Hẹn giờ tắt">${TIMERS.map(m => `<option value="${m}"${tSaved === m ? " selected" : ""}>${m ? m + " phút" : "Không hẹn"}</option>`).join("")}</select></label>
          </div>
          <p class="timer-left" id="timerLeft" aria-live="off"></p>
          <p class="offline-box" id="offlineBox" hidden></p>
          ${Sounds.canVolume ? "" : `<p class="small-note">${ic("device-mobile")} Trên iPhone/iPad, chỉnh âm lượng bằng nút bên hông máy.</p>`}
        </div>
        <div class="box-art" aria-hidden="true"><span class="lid">${ic("music-notes")}</span>
          <span class="note" style="left:22%;top:40%">${ic("music-note")}</span><span class="note" style="right:22%;top:30%;animation-delay:1s">${ic("music-notes-simple")}</span><span class="note" style="left:45%;top:20%;animation-delay:2s">${ic("sparkle")}</span></div>
      </section>
      <section class="row"><div class="row__head"><h2 class="row__title"><span class="ico bg4">${ic("music-notes")}</span>Giai điệu hộp nhạc</h2></div><div class="sounds">${boxes.map(soundCard).join("")}</div></section>
      <section class="row"><div class="row__head"><h2 class="row__title"><span class="ico bg6">${ic("cloud-rain")}</span>Âm thanh thiên nhiên & tiếng ồn trắng</h2></div><div class="sounds">${noises.map(soundCard).join("")}</div></section>

      <section class="prose guide" id="huong-dan">
        <h2>${ic("ear")} Tiếng ồn trắng: tác dụng và cách dùng an toàn</h2>
        <p><b>Tiếng ồn trắng</b> là âm thanh "xì xào" đều đều, trải đều mọi cao độ, giống tiếng tivi mất sóng hay máy lọc không khí. <b>Tiếng ồn hồng</b> và <b>ồn nâu</b> cũng đều như vậy nhưng dồn về âm trầm, nghe êm tai hơn, giống mưa đều hay thác nước ở xa. Tiếng mưa, quạt máy, sóng biển cũng thuộc nhóm âm thanh nền đều đặn này.</p>

        <h3>Tác dụng với bé</h3>
        <ul>
          <li><span class="feat-ico">${ic("heartbeat")}</span><span><b>Gợi nhớ lúc còn trong bụng mẹ.</b> Trong bụng mẹ, bé nghe tiếng máu chảy, nhịp tim và nhịp thở của mẹ liên tục, khá to. Âm thanh đều đặn giúp bé sơ sinh thấy quen thuộc, dễ yên lòng hơn.</span></li>
          <li><span class="feat-ico">${ic("moon-stars")}</span><span><b>Dễ vào giấc hơn.</b> Một nghiên cứu trên 40 trẻ sơ sinh (Spencer và cộng sự, 1990) thấy 80% bé nghe tiếng ồn trắng đã ngủ trong vòng 5 phút, so với 25% bé không nghe.</span></li>
          <li><span class="feat-ico">${ic("bell-slash")}</span><span><b>Che tiếng động bất chợt</b> như tiếng chó sủa, còi xe, tiếng đóng cửa, nên bé ít bị giật mình thức giấc.</span></li>
          <li><span class="feat-ico">${ic("clock")}</span><span><b>Thành tín hiệu "đến giờ ngủ".</b> Bật cùng một âm thanh mỗi tối giúp bé nhận ra nếp đi ngủ.</span></li>
        </ul>
        <p class="small-note">${ic("info")} Các nghiên cứu về tiếng ồn trắng còn ít và có quy mô nhỏ, không phải bé nào cũng hợp. Âm thanh chỉ hỗ trợ, không thay được việc bế, vỗ về và một nếp ngủ đều đặn.</p>

        <h3>Khi nào nên bật</h3>
        <ul>
          <li><span class="feat-ico">${ic("moon")}</span><span><b>Lúc bắt đầu giấc ngủ</b>, cả giấc tối và giấc ngày, như một bước cuối trong nếp đi ngủ: tắm, bú, đọc truyện, bật âm thanh, đặt bé xuống.</span></li>
          <li><span class="feat-ico">${ic("speaker-high")}</span><span><b>Khi xung quanh ồn</b>: nhà đông người, gần đường lớn, đi du lịch, ngủ ở chỗ lạ.</span></li>
          <li><span class="feat-ico">${ic("baby")}</span><span><b>Khi bé quấy khó dỗ</b>, nhất là bé dưới 3 tháng: bật "Tiếng suỵt… suỵt" hoặc "Nhịp tim mẹ" trong lúc bế, ru.</span></li>
          <li><span class="feat-ico">${ic("prohibit")}</span><span><b>Không bật cả ngày.</b> Lúc bé thức và chơi, hãy để bé nghe tiếng nói chuyện và tiếng sinh hoạt trong nhà, vì đó là cách bé học nói.</span></li>
        </ul>

        <h3>Bật trong bao lâu</h3>
        <ul>
          <li><span class="feat-ico">${ic("timer")}</span><span><b>Hẹn giờ 30–60 phút</b> là đủ để bé ngủ sâu. Các bác sĩ nhi khuyên giới hạn thời gian dùng, tránh để chạy suốt đêm.</span></li>
          <li><span class="feat-ico">${ic("hourglass-medium")}</span><span><b>Giấc ngày</b>: 15–30 phút. <b>Bé thức giữa đêm</b>: bật lại 15–20 phút trong lúc dỗ.</span></li>
          <li><span class="feat-ico">${ic("plant")}</span><span>Khi bé lớn hơn (khoảng sau 1 tuổi), có thể <b>giảm dần</b> âm lượng và thời gian qua vài tuần để bé không phụ thuộc vào âm thanh mới ngủ được.</span></li>
        </ul>

        <h3>Âm lượng và khoảng cách: điều quan trọng nhất</h3>
        <p>Một nghiên cứu đăng trên tạp chí <i>Pediatrics</i> (Hugh và cộng sự, 2014) đo 14 máy phát tiếng ồn cho trẻ. Khi bật hết cỡ và đặt cách 30 cm, cả 14 máy đều to hơn 50 dB, là mức khuyến nghị cho phòng trẻ sơ sinh ở bệnh viện; 3 máy còn vượt 85 dB, mức có thể hại thính lực nếu nghe lâu. Vì vậy:</p>
        <ul>
          <li><span class="feat-ico">${ic("device-mobile")}</span><span>Đặt điện thoại <b>cách đầu bé ít nhất 2 mét</b>. Không đặt trong nôi, cũi hay cạnh gối.</span></li>
          <li><span class="feat-ico">${ic("speaker-simple-low")}</span><span><b>Âm lượng nhỏ, khoảng 50 dB</b>, ngang tiếng mưa nhẹ hay tiếng trò chuyện khe khẽ. Cách thử: đứng ở chỗ bé nằm, nếu phải nói to hơn bình thường mới nghe rõ nhau thì là đang quá to. Có thể dùng một ứng dụng đo decibel trên điện thoại để kiểm tra.</span></li>
          <li><span class="feat-ico">${ic("warning")}</span><span><b>Không cho bé đeo tai nghe</b> để nghe âm thanh ru ngủ.</span></li>
        </ul>

        <h3>Chọn âm thanh nào?</h3>
        <ul>
          <li><span class="feat-ico">${ic("music-notes")}</span><span><b>Hộp nhạc</b>: lúc thư giãn trước khi ngủ, khi bé còn thức, nghe cùng bố mẹ.</span></li>
          <li><span class="feat-ico">${ic("wind")}</span><span><b>Ồn trắng</b>: che tiếng ồn tốt nhất nhưng hơi gắt. <b>Ồn hồng, ồn nâu, mưa, quạt</b>: êm hơn, hợp với giấc dài.</span></li>
          <li><span class="feat-ico">${ic("heartbeat")}</span><span><b>Nhịp tim mẹ, tiếng suỵt</b>: hợp nhất với trẻ sơ sinh 0–3 tháng.</span></li>
          <li><span class="feat-ico">${ic("flower-lotus")}</span><span><b>Mẹ bầu</b> có thể nghe hộp nhạc để thư giãn. Không áp loa hay tai nghe sát bụng.</span></li>
        </ul>

        <h3>Lưu ý an toàn khi ngủ</h3>
        <p>Âm thanh ru ngủ không thay thế các nguyên tắc ngủ an toàn: cho bé nằm ngửa trên mặt nệm phẳng, chắc, không để gối, chăn dày hay thú bông trong cũi. Không để điện thoại đang sạc gần chỗ bé nằm. Bé có vấn đề về tai, thính lực thì hỏi bác sĩ trước khi dùng.</p>

        <h3>${ic("device-mobile")} Phát nền trên điện thoại</h3>
        <ul>
          <li><span class="feat-ico">${ic("check-circle")}</span><span>Nhạc <b>vẫn phát khi khoá màn hình</b> hoặc chuyển sang ứng dụng khác. Trên màn hình khoá có nút tạm dừng.</span></li>
          <li><span class="feat-ico">${ic("timer")}</span><span>Hết giờ hẹn, nhạc nhỏ dần trong 30 giây rồi tắt. Riêng iPhone/iPad không cho web chỉnh âm lượng nên nhạc tắt luôn, không nhỏ dần.</span></li>
          <li><span class="feat-ico">${ic("warning")}</span><span><b>Đừng vuốt tắt hẳn trình duyệt</b>, nhạc sẽ dừng. Chế độ tiết kiệm pin trên một số máy Android có thể dừng nhạc khi khoá màn hình; nếu bị vậy, tắt tiết kiệm pin cho trình duyệt.</span></li>
        </ul>

        <p class="small-note">${ic("info")} Thông tin tham khảo, không thay thế lời khuyên của bác sĩ nhi khoa. Nguồn: Spencer JA và cộng sự, "White noise and sleep induction", <i>Archives of Disease in Childhood</i>, 1990; Hugh SC và cộng sự, "Infant sleep machines and hazardous sound pressure levels", <i>Pediatrics</i>, 2014.</p>
      </section>
    </div>`;
    const vol = $("#vol");
    Sounds.setVolume(store.get("vol", .6));
    if (vol) vol.oninput = e => { store.set("vol", +e.target.value); Sounds.setVolume(+e.target.value); };
    const arm = () => Sounds.sleepTimer(+$("#timer").value);
    $("#timer").onchange = e => { store.set("timer", +e.target.value); if (Sounds.playing()) arm(); paintTimer(); };
    $("#boxPlay").onclick = () => { if (Sounds.playing()) Sounds.stop(); else { Sounds.play(store.get("song", "brahms")); arm(); } };
    $$(".sounds [data-sound]").forEach(b => b.addEventListener("click", () => setTimeout(() => { if (Sounds.playing()) arm(); })));
    clearInterval(boxTick); boxTick = setInterval(() => { if (!document.contains($("#timerLeft"))) return clearInterval(boxTick); paintTimer(); }, 1000);
    paintSounds(); paintTimer(); paintOffline();
    return "Hộp nhạc ru bé";
  }
  function paintTimer() {
    const el = $("#timerLeft"); if (!el) return;
    const left = Sounds.timeLeft();
    el.innerHTML = Sounds.playing() && left ? ic("hourglass-medium") + " Tự tắt sau " + mmss(left) : Sounds.playing() ? ic("info") + " Chưa hẹn giờ, nhạc sẽ phát liên tục" : "";
  }

  /* ---------- Vui học ---------- */
  function pageGames(slug) {
    const g = GAMES.find(x => x.slug === slug);
    if (!g) {
      main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], ["Vui học"]])}
        <div class="pagehead bg2"><span class="e">${ic("dice-five")}</span><div><h1>Vui học</h1><p>Vừa chơi vừa học: toán, chữ cái, trí nhớ — dành cho bé 4–6 tuổi.</p></div></div>
        <div class="tiles">${GAMES.map(x => `<a class="tile bg${x.color}" href="#/vui-hoc/${x.slug}"><span class="e">${ic(x.icon)}</span>${esc(x.name)}<small>${esc(x.desc)}</small></a>`).join("")}</div></div>`;
      return "Vui học";
    }
    main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], ["Vui học", "#/vui-hoc"], [g.name]])}
      <div class="pagehead bg${g.color}"><span class="e">${ic(g.icon)}</span><div><h1>${esc(g.name)}</h1><p>${esc(g.desc)}</p></div></div><div id="game"></div></div>`;
    Games[slug]($("#game"));
    return g.name;
  }

  /* ---------- Tủ sách ---------- */
  function pageLibrary() {
    const fav = store.get("fav", []).map(storyBy).filter(Boolean);
    const hist = getHist();
    const doing = hist.filter(h => h.pct < 95), done = hist.filter(h => h.pct >= 95);
    const empty = (e, t) => `<div class="empty"><div class="e">${ic(e)}</div><p>${t}</p><a class="btn" href="#/">Chọn truyện</a></div>`;
    main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], ["Tủ sách của bé"]])}
      <div class="pagehead bg1"><span class="e">${ic("heart")}</span><div><h1>Tủ sách của bé</h1><p>Truyện đã lưu và truyện đang đọc dở được lưu ngay trên thiết bị này — không cần đăng ký.</p></div></div>
      <h2>${ic("heart-fill")} Truyện đã lưu</h2>${fav.length ? `<div class="grid">${fav.map(s => poster(s)).join("")}</div>` : empty("heart", "Chưa có truyện nào. Bấm “Lưu” ở trang truyện để thêm vào đây.")}
      <h2 style="margin-top:30px">${ic("clock-counter-clockwise")} Đang đọc dở</h2>${doing.length ? `<div class="grid">${doing.map(h => poster(storyBy(h.slug), { pct: h.pct, meta: "Đã đọc " + h.pct + "%" })).join("")}</div>` : empty("book-open", "Chưa có truyện đang đọc dở.")}
      ${done.length ? `<h2 style="margin-top:30px">${ic("check-circle")} Đã đọc xong</h2><div class="grid">${done.map(h => poster(storyBy(h.slug))).join("")}</div>` : ""}
      ${hist.length ? `<p style="text-align:center;margin-top:24px"><button class="btn btn--ghost btn--sm" id="clearHist">${ic("broom")}Xóa lịch sử đọc</button></p>` : ""}</div>`;
    const ch = $("#clearHist"); if (ch) ch.onclick = () => { store.set("hist", []); route(true); };
    return "Tủ sách của bé";
  }

  function pageAbout() {
    main.innerHTML = `<div class="wrap">${crumbs([["Trang chủ", "#/"], ["Giới thiệu"]])}
      <div class="prose">
        <h1>Về Vườn Cổ Tích</h1>
        <p>Thư viện truyện song ngữ Việt – Anh cho bé từ khi còn trong bụng mẹ đến 6 tuổi: cổ tích Việt Nam, cổ tích thế giới, ngụ ngôn, chuyện kể, thơ đồng dao, câu hỏi vì sao và lời ru thai giáo.</p>
        ${installBlock()}
        <h3>Ba lời hứa với bố mẹ</h3>
        <ul><li><span class="feat-ico">${ic("prohibit")}</span><span><b>Không quảng cáo</b> — không banner, không video chèn giữa truyện.</span></li>
        <li><span class="feat-ico">${ic("lock-open")}</span><span><b>Không đăng ký</b> — mở là đọc. Truyện đã lưu và tiến độ đọc chỉ nằm trên thiết bị của bạn.</span></li>
        <li><span class="feat-ico">${ic("bell-slash")}</span><span><b>Không pop-up giữa chừng</b> — không hộp thoại nào bật lên khi bé đang nghe truyện.</span></li></ul>
        <h3>Về nội dung</h3>
        <p>Truyện cổ tích Việt Nam được giữ đúng cốt truyện và các chi tiết quen thuộc của bản gốc dân gian (như câu gọi bống, chim vàng anh, quả thị, miếng trầu trong Tấm Cám). Những chi tiết đáng sợ được kể nhẹ đi để bé dễ ngủ; ở mỗi truyện có mục <b>Bản kể nhẹ nhàng</b> ghi rõ đã làm nhẹ chi tiết nào để bố mẹ biết.</p>
        <p>Mỗi truyện có nhãn độ tuổi (trong bụng mẹ, 0–2, 3–4, 5–6 tuổi) và chủ đề. Chọn tuổi của bé ở trang chủ, mọi hàng truyện sẽ tự lọc theo tuổi.</p>
        <h3>Đọc & nghe</h3>
        <ul><li><span class="feat-ico">${ic("translate")}</span><span>Mỗi truyện đọc được bằng tiếng Việt, tiếng Anh hoặc song ngữ (từng đoạn Việt – Anh).</span></li>
        <li><span class="feat-ico">${ic("headphones")}</span><span>Nghe kể bằng hai giọng Ngọc Huyền (nữ) và Hải Đăng (nam), kèm nhạc hộp ru nền.</span></li>
        <li><span class="feat-ico">${ic("moon-stars")}</span><span>Chế độ ban đêm tông ấm dịu mắt, cỡ chữ chỉnh tùy ý từ ${FS_MIN} đến ${FS_MAX}px.</span></li></ul>
        <h3 id="ai">Nội dung có dùng trí tuệ nhân tạo (AI)</h3>
        <ul><li><span class="feat-ico">${ic("microphone")}</span><span><b>Giọng kể là giọng AI</b>, không phải người thật đọc. Hai giọng Ngọc Huyền và Hải Đăng được tạo bằng mô hình chuyển văn bản thành giọng nói VieNeu-TTS.</span></li>
        <li><span class="feat-ico">${ic("image")}</span><span><b>Ảnh bìa truyện do AI vẽ</b> theo phong cách giấy cắt (paper craft), mỗi ảnh đã được người xem lại trước khi đăng.</span></li>
        <li><span class="feat-ico">${ic("pen-nib")}</span><span>Lời truyện là bản kể lại của Vườn Cổ Tích dựa trên truyện dân gian và truyện cổ tích quen thuộc.</span></li></ul>
        <h3 id="rieng-tu">Quyền riêng tư</h3>
        <p>Vườn Cổ Tích không có tài khoản, không có form nhập thông tin, không dùng cookie và không gắn công cụ theo dõi hay đo lường nào. Font chữ, ảnh và âm thanh đều tải từ chính trang web này, không qua dịch vụ bên ngoài.</p>
        <p>Một số lựa chọn được lưu <b>ngay trên trình duyệt của bạn</b> (localStorage) để lần sau mở lại vẫn giữ nguyên: truyện yêu thích, lịch sử và tiến độ đọc, độ tuổi đã chọn, ngôn ngữ, giọng kể, cỡ chữ, chế độ ban đêm. Những thông tin này không được gửi đi đâu. Muốn xóa, bấm <b>Xóa lịch sử đọc</b> trong Tủ sách, hoặc xóa dữ liệu trang web trong cài đặt trình duyệt.</p>
        <h3>Ghi nhận</h3>
        <p>Giọng kể: VieNeu-TTS (giấy phép Apache-2.0). Biểu tượng: Phosphor Icons (giấy phép MIT). Font chữ: Baloo 2 và Nunito (SIL Open Font License 1.1).</p>
      </div></div>`;
    paintInstall();
    return "Giới thiệu";
  }
  function page404() {
    main.innerHTML = `<div class="wrap"><div class="empty" style="margin-top:30px"><div class="e">${ic("compass")}</div><h2>Ôi, không tìm thấy trang này!</h2><p>Chắc chú Rùa mang trang này đi mất rồi.</p><a class="btn" href="#/">Về trang chủ</a></div></div>`;
    return "Không tìm thấy";
  }

  /* ---------- Định tuyến ---------- */
  const OLD = { "doc": "kham-pha", "nghe": "kham-pha" };
  function route(keepScroll) {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    const q = new URLSearchParams(qs || "");
    let seg = path.split("/").filter(Boolean).map(decodeURIComponent);
    if (OLD[seg[0]]) seg = [OLD[seg[0]]];
    if (seg[0] === "ke-chuyen") seg = seg[1] === "nhac-ru-be-ngu-tieng-on-trang" ? ["hop-nhac"] : ["kham-pha"];
    const y = scrollY;
    let title, nav = "home";
    clearInterval(bannerTimer);
    if (!seg.length) title = pageHome();
    else if (seg[0] === "doc-truyen" && storyBy(seg[1])) { title = pageStory(storyBy(seg[1]), q); nav = ""; }
    else if (seg[0] === "kham-pha") { title = pageExplore(q); nav = "kham-pha"; }
    else if (seg[0] === "trong-nuoc" || seg[0] === "nuoc-ngoai") { title = pageExplore(q, seg[0]); nav = seg[0]; }
    else if (catBy(seg[0])) { q.set("loai", seg[0]); title = pageExplore(q); nav = "kham-pha"; }
    else if (seg[0] === "hop-nhac") { title = pageBox(); nav = "hop-nhac"; }
    else if (seg[0] === "vui-hoc") { title = pageGames(seg[1]); nav = "vui-hoc"; }
    else if (seg[0] === "tu-sach") { title = pageLibrary(); nav = "tu-sach"; }
    else if (seg[0] === "gioi-thieu") { title = pageAbout(); nav = ""; }
    else title = page404();
    if (seg[0] !== "doc-truyen" && progObs) { window.removeEventListener("scroll", progObs); progObs = null; }
    document.title = title.includes("Vườn Cổ Tích") ? title : title + " – Vườn Cổ Tích";
    $$("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === nav));
    window.scrollTo(0, keepScroll === true ? y : 0);
  }


  /* ---------- PWA: cài lên màn hình chính, chạy offline ---------- */
  const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let installEvt = null;
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; paintInstall(); });
  window.addEventListener("appinstalled", () => { installEvt = null; paintInstall(); });
  function installBlock() {
    return `<div class="install" id="cai-dat"><h3>${ic("device-mobile")} Cài Vườn Cổ Tích lên điện thoại</h3><div id="installBody"></div></div>`;
  }
  function paintInstall() {
    const el = $("#installBody"); if (!el) return;
    if (isStandalone()) el.innerHTML = `<p>${ic("check-circle")} Bạn đang dùng bản đã cài. Truyện, ảnh và nhạc đã nghe sẽ mở được cả khi không có mạng.</p>`;
    else if (installEvt) { el.innerHTML = `<p>Cài lên màn hình chính để mở nhanh như một ứng dụng, toàn màn hình, đọc được cả khi không có mạng.</p><button class="btn" id="installBtn">${ic("device-mobile")}Cài ứng dụng</button>`;
      $("#installBtn").onclick = async () => { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; paintInstall(); }; }
    else if (isIOS) el.innerHTML = `<p>Trên iPhone/iPad, mở trang này bằng <b>Safari</b> rồi:</p><ol class="steps"><li>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên đi lên) ở thanh dưới.</li><li>Kéo xuống, chọn <b>Thêm vào MH chính</b>.</li><li>Bấm <b>Thêm</b>. Biểu tượng <b>Cổ Tích</b> sẽ nằm trên màn hình chính.</li></ol>`;
    else el.innerHTML = `<p>Trên Android, mở trình duyệt Chrome, bấm menu <b>⋮</b> rồi chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</p>`;
  }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
    navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.type === "save-audio-progress") paintOffline(e.data); });
  }
  /* Lưu sẵn hộp nhạc để nghe khi không có mạng */
  const SOUND_URLS = () => Sounds.LIST.map(x => new URL("assets/audio/sounds/" + x.id + ".mp3", location.href).href);
  async function offlineState() {
    if (!("caches" in window)) return null;
    try { const c = await caches.open("vct-audio-v1"); let n = 0; for (const u of SOUND_URLS()) if (await c.match(u)) n++; return n; } catch (e) { return null; }
  }
  async function paintOffline(p) {
    const el = $("#offlineBox"); if (!el) return;
    if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller) { el.hidden = true; return; }
    el.hidden = false;
    const total = Sounds.LIST.length;
    if (p && p.done < p.total) { el.innerHTML = `${ic("hourglass-medium")} Đang lưu ${p.done}/${p.total}…`; return; }
    const n = await offlineState();
    if (n === total) el.innerHTML = `${ic("check-circle")} Đã lưu cả ${total} bản, nghe được khi không có mạng.`;
    else { el.innerHTML = `<button class="btn btn--ghost btn--sm" id="saveOffline">${ic("speaker-high")}Lưu ${total} bản để nghe khi không có mạng (khoảng 28 MB)</button>`;
      $("#saveOffline").onclick = () => { navigator.serviceWorker.controller.postMessage({ type: "save-audio", urls: SOUND_URLS() }); paintOffline({ done: 0, total }); }; }
  }

  $("#footCats").innerHTML = CATS.map(c => `<li><a href="#/kham-pha?loai=${c.slug}">${esc(c.name)}</a></li>`).join("");
  $("#footAges").innerHTML = AGES.map(a => `<li><a href="#/kham-pha?tuoi=${a.id}">${esc(a.name)}</a></li>`).join("");
  $("#year").textContent = new Date().getFullYear();
  window.addEventListener("hashchange", () => route());
  route();
})();
