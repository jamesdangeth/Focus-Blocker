/* Hộp nhạc ru bé & âm thanh ru ngủ.
   Mỗi bản là một file MP3 lặp liền mạch (assets/audio/sounds/), phát bằng thẻ <audio> nên vẫn chạy khi
   khoá màn hình hoặc chuyển sang app khác, có nút điều khiển trên màn hình khoá (Media Session).
   Giai điệu đều là nhạc dân gian / cổ điển đã hết bản quyền; "Ru hời", "Trăng sáng", "Gió hiên nhà" do Vườn Cổ Tích sáng tác.
   Âm thanh nền được tổng hợp bằng máy, không thu âm. */
window.Sounds = (function () {
  const LIST = [
    { id: "brahms", icon: "moon-stars", kind: "box", name: "Brahms' Lullaby", color: 5, desc: "Bài hát ru nổi tiếng nhất thế giới" },
    { id: "twinkle", icon: "star", kind: "box", name: "Twinkle Twinkle Little Star", color: 4, desc: "Giai điệu dân gian Pháp" },
    { id: "jacques", icon: "butterfly", kind: "box", name: "Frère Jacques", color: 2, desc: "Giai điệu quen của \"Kìa con bướm vàng\"" },
    { id: "ru", icon: "bell", kind: "box", name: "Ru hời", color: 1, desc: "Ngũ cung chậm rãi · Vườn Cổ Tích" },
    { id: "trang", icon: "cloud-moon", kind: "box", name: "Trăng sáng", color: 6, desc: "Ngũ cung, nhịp đưa võng · Vườn Cổ Tích" },
    { id: "hien", icon: "leaf", kind: "box", name: "Gió hiên nhà", color: 3, desc: "Chậm và trầm · Vườn Cổ Tích" },
    { id: "clair", icon: "moon", kind: "box", name: "Au clair de la lune", color: 5, desc: "Dưới ánh trăng · dân ca Pháp" },
    { id: "ode", icon: "star-four", kind: "box", name: "Ode to Joy", color: 4, desc: "Khúc hoan ca · Beethoven" },
    { id: "mary", icon: "flower", kind: "box", name: "Mary Had a Little Lamb", color: 2, desc: "Đồng dao Mỹ" },
    { id: "row", icon: "boat", kind: "box", name: "Row, Row, Row Your Boat", color: 3, desc: "Chèo thuyền nhẹ trôi · đồng dao Anh" },

    { id: "rain", icon: "cloud-rain", kind: "noise", name: "Tiếng mưa rơi", color: 6, desc: "Mưa rả rích dịu êm" },
    { id: "ocean", icon: "waves", kind: "noise", name: "Sóng biển", color: 3, desc: "Sóng vỗ chậm, khoảng 10 giây một nhịp" },
    { id: "stream", icon: "drop", kind: "noise", name: "Suối chảy", color: 3, desc: "Nước róc rách" },
    { id: "crickets", icon: "bug", kind: "noise", name: "Đêm hè dế kêu", color: 5, desc: "Tiếng dế xa xa" },
    { id: "fan", icon: "fan", kind: "noise", name: "Quạt máy", color: 4, desc: "Tiếng quạt chạy đều" },
    { id: "heart", icon: "heartbeat", kind: "noise", name: "Nhịp tim mẹ", color: 1, desc: "Như khi bé còn trong bụng mẹ" },
    { id: "shush", icon: "baby", kind: "noise", name: "Tiếng suỵt… suỵt", color: 2, desc: "Như mẹ dỗ bé \"suỵt\" bên tai" },
    { id: "white", icon: "wind", kind: "noise", name: "Tiếng ồn trắng", color: 6, desc: "Che tiếng ồn xung quanh" },
    { id: "pink", icon: "wave-sine", kind: "noise", name: "Tiếng ồn hồng", color: 1, desc: "Dịu hơn ồn trắng, như mưa đều" },
    { id: "brown", icon: "waveform", kind: "noise", name: "Tiếng ồn nâu", color: 4, desc: "Trầm ấm, như thác xa" }
  ];
  const BY = Object.fromEntries(LIST.map(x => [x.id, x]));

  const el = new Audio();
  el.loop = true; el.preload = "none"; el.setAttribute("playsinline", ""); el.setAttribute("aria-hidden", "true");
  /* iPhone/iPad không cho web đổi âm lượng (chỉ dùng nút âm lượng của máy) */
  const canVolume = (() => { try { const a = new Audio(); a.volume = .5; return Math.abs(a.volume - .5) < .01; } catch (e) { return false; } })();

  let current = null;        // { id, level }
  let master = .6, fadeMul = 1, fadeTimer = null;
  let deadline = 0, timerMin = 0, tick = null;
  const listeners = [];
  const emit = () => listeners.forEach(f => { try { f(playing()); } catch (e) {} });
  const playing = () => (current && !el.paused ? current.id : null);
  const applyVol = () => { if (canVolume && current) el.volume = Math.max(0, Math.min(1, master * current.level * fadeMul)); };

  function meta(s) {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: s.name, artist: "Vườn Cổ Tích", album: s.kind === "box" ? "Hộp nhạc ru bé" : "Âm thanh ru ngủ",
        artwork: [{ src: new URL("assets/img/favicon.svg", location.href).href, sizes: "any", type: "image/svg+xml" }] });
      navigator.mediaSession.setActionHandler("play", () => { if (current) { el.play().catch(() => {}); } });
      navigator.mediaSession.setActionHandler("pause", () => { el.pause(); });
      navigator.mediaSession.setActionHandler("stop", () => stop(0));
    } catch (e) {}
  }

  function play(id, level = 1) {
    const s = BY[id]; if (!s) return;
    clearInterval(fadeTimer); fadeMul = 1;
    if (!current || current.id !== id) { el.src = "assets/audio/sounds/" + id + ".mp3"; }
    current = { id, level };
    applyVol(); meta(s);
    const p = el.play(); if (p && p.catch) p.catch(() => { emit(); });
    if (timerMin) arm(timerMin);
    emit();
  }

  function stop(fade = .6) {
    disarm(false);
    if (!current) return;
    clearInterval(fadeTimer);
    const end = () => { clearInterval(fadeTimer); el.pause(); current = null; fadeMul = 1;
      if ("mediaSession" in navigator) try { navigator.mediaSession.playbackState = "none"; } catch (e) {} emit(); };
    if (!canVolume || !fade || el.paused) return end();
    const t0 = Date.now(), from = fadeMul;
    fadeTimer = setInterval(() => { const k = (Date.now() - t0) / (fade * 1000); if (k >= 1) return end(); fadeMul = from * (1 - k); applyVol(); }, 50);
  }

  /* Hẹn giờ: kiểm tra theo giờ thật (Date.now) ở cả sự kiện timeupdate của thẻ audio — vẫn chạy khi khoá màn hình —
     và một đồng hồ dự phòng. 30 giây cuối nhạc nhỏ dần (máy cho phép chỉnh âm lượng) rồi tắt. */
  function check() {
    if (!deadline || !current) return;
    const left = deadline - Date.now();
    if (left <= 0) { deadline = 0; timerMin = 0; stop(0); emit(); return; }
    if (canVolume && left < 30000) { fadeMul = left / 30000; applyVol(); }
  }
  function arm(min) { timerMin = min; deadline = min > 0 ? Date.now() + min * 60000 : 0; fadeMul = 1; applyVol(); clearInterval(tick); if (deadline) tick = setInterval(check, 1000); emit(); }
  function disarm(keepSetting) { deadline = 0; clearInterval(tick); if (!keepSetting) timerMin = 0; }
  el.addEventListener("timeupdate", check);
  el.addEventListener("play", () => { if ("mediaSession" in navigator) try { navigator.mediaSession.playbackState = "playing"; } catch (e) {} emit(); });
  el.addEventListener("pause", () => { if ("mediaSession" in navigator && current) try { navigator.mediaSession.playbackState = "paused"; } catch (e) {} emit(); });
  document.addEventListener("visibilitychange", check);

  return {
    LIST, play, stop, playing, canVolume,
    current: () => current && current.id,
    setLevel(v) { if (current) { current.level = v; applyVol(); } },
    setVolume(v) { master = v; applyVol(); },
    /* min = 0: tắt hẹn giờ */
    sleepTimer(min) { if (min > 0) arm(min); else { disarm(false); fadeMul = 1; applyVol(); emit(); } },
    timeLeft: () => (deadline ? Math.max(0, deadline - Date.now()) : 0),
    subscribe(f) { listeners.push(f); }
  };
})();
