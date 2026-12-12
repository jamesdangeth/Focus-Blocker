/* Hộp nhạc ru bé & âm thanh ru ngủ — tạo trực tiếp bằng Web Audio, không cần tải file.
   Các giai điệu đều là nhạc dân gian / cổ điển đã hết bản quyền, riêng "Ru hời" do Vườn Cổ Tích sáng tác. */
window.Sounds = (function () {
  let ctx = null, master = null, verbIn = null, current = null, timer = null;

  const LIST = [
    { id: "twinkle", icon: "star", kind: "box", name: "Twinkle Twinkle Little Star", emoji: "⭐", color: 4, desc: "Hộp nhạc · giai điệu dân gian Pháp" },
    { id: "brahms", icon: "moon-stars", kind: "box", name: "Brahms' Lullaby", emoji: "🌙", color: 5, desc: "Hộp nhạc · bài hát ru nổi tiếng nhất thế giới" },
    { id: "jacques", icon: "butterfly", kind: "box", name: "Frère Jacques", emoji: "🦋", color: 2, desc: "Hộp nhạc · giai điệu quen của \"Kìa con bướm vàng\"" },
    { id: "ru", icon: "bell", kind: "box", name: "Ru hời", emoji: "🎐", color: 1, desc: "Hộp nhạc · giai điệu ngũ cung chậm rãi" },
    { id: "rain", icon: "cloud-rain", kind: "noise", name: "Tiếng mưa rơi", emoji: "🌧️", color: 6, desc: "Mưa rả rích dịu êm" },
    { id: "ocean", icon: "waves", kind: "noise", name: "Sóng biển", emoji: "🌊", color: 3, desc: "Sóng vỗ nhịp nhàng" },
    { id: "white", icon: "wind", kind: "noise", name: "Tiếng ồn trắng", emoji: "🌬️", color: 3, desc: "Che tiếng ồn xung quanh" },
    { id: "heart", icon: "heartbeat", kind: "noise", name: "Nhịp tim mẹ", emoji: "💗", color: 1, desc: "Như khi bé còn trong bụng mẹ" }
  ];

  /* [nốt tính theo nửa cung từ Đô, độ dài theo phách]; -99 = nghỉ */
  const SONGS = {
    twinkle: { base: 72, beat: .5, notes: [[0,1],[0,1],[7,1],[7,1],[9,1],[9,1],[7,2],[5,1],[5,1],[4,1],[4,1],[2,1],[2,1],[0,2],[7,1],[7,1],[5,1],[5,1],[4,1],[4,1],[2,2],[7,1],[7,1],[5,1],[5,1],[4,1],[4,1],[2,2],[0,1],[0,1],[7,1],[7,1],[9,1],[9,1],[7,2],[5,1],[5,1],[4,1],[4,1],[2,1],[2,1],[0,2],[-99,2]] },
    brahms: { base: 72, beat: .42, notes: [[4,.5],[4,.5],[7,2.5],[4,.5],[4,.5],[7,2.5],[4,.5],[7,.5],[12,1],[11,1.5],[9,.5],[9,1],[7,1],[2,.5],[4,.5],[5,1],[2,1],[2,.5],[4,.5],[5,2.5],[2,.5],[5,.5],[11,.5],[9,.5],[7,1],[11,1],[12,3],[-99,2]] },
    jacques: { base: 72, beat: .55, notes: [[0,1],[2,1],[4,1],[0,1],[0,1],[2,1],[4,1],[0,1],[4,1],[5,1],[7,2],[4,1],[5,1],[7,2],[7,.5],[9,.5],[7,.5],[5,.5],[4,1],[0,1],[7,.5],[9,.5],[7,.5],[5,.5],[4,1],[0,1],[0,1],[-5,1],[0,2],[0,1],[-5,1],[0,2],[-99,2]] },
    ru: { base: 69, beat: .7, notes: [[7,1],[9,1],[7,1],[4,1],[2,1],[4,1],[-99,2],[0,1],[2,1],[4,1],[7,1],[4,1],[2,1],[0,2],[9,1],[7,1],[9,1],[12,1],[9,1],[7,1],[4,2],[2,1],[4,1],[2,1],[0,1],[-3,1],[0,3],[-99,2]] }
  };

  function ensure() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
      // tiếng vang nhẹ cho hộp nhạc
      verbIn = ctx.createGain(); verbIn.gain.value = .35;
      const d = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
      d.delayTime.value = .21; fb.gain.value = .42; lp.type = "lowpass"; lp.frequency.value = 2600;
      verbIn.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(master);
    }
    if (ctx.state === "suspended") ctx.resume();
  }

  function noiseBuffer(type) {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === "pink") {
        b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852;
        b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926;
      } else if (type === "brown") { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
      else d[i] = w * .5;
    }
    return buf;
  }
  function loopNoise(type, gain) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(type); src.loop = true;
    const g = ctx.createGain(); g.gain.value = gain; src.connect(g); src.start();
    return { src, g };
  }

  /* Một nốt hộp nhạc: âm gốc + hoạ âm cao tắt nhanh (tiếng "ting" của lá thép) */
  function tine(out, t, freq, len) {
    const parts = [[1, .26, len * 2.6], [3.01, .07, .35], [5.4, .025, .12]];
    parts.forEach(([m, a, dec]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = freq * m;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .004);
      g.gain.exponentialRampToValueAtTime(.0005, t + dec);
      o.connect(g); g.connect(out); g.connect(verbIn);
      o.start(t); o.stop(t + dec + .05);
    });
  }
  function musicBox(out, song) {
    let stopped = false, i = 0, next = ctx.currentTime + .25;
    const id = setInterval(() => {
      if (stopped) return;
      while (next < ctx.currentTime + .6) {
        const [n, dur] = song.notes[i % song.notes.length];
        if (n !== -99) tine(out, next, 440 * Math.pow(2, (song.base + n - 69) / 12), song.beat * dur);
        next += song.beat * dur * (1 + (Math.random() - .5) * .03); i++;
      }
    }, 100);
    return [{ stop() { stopped = true; clearInterval(id); } }];
  }

  const builders = {
    white(out) { const n = loopNoise("white", .3); n.g.connect(out); return [n.src]; },
    rain(out) {
      const n = loopNoise("pink", .9), f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 400;
      n.g.connect(f).connect(out); const n2 = loopNoise("brown", .5); n2.g.connect(out); return [n.src, n2.src];
    },
    ocean(out) {
      const n = loopNoise("brown", 1), f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
      const amp = ctx.createGain(); amp.gain.value = .5;
      const lfo = ctx.createOscillator(); lfo.frequency.value = .09; const lg = ctx.createGain(); lg.gain.value = .45;
      lfo.connect(lg).connect(amp.gain); lfo.start(); n.g.connect(f).connect(amp).connect(out); return [n.src, lfo];
    },
    heart(out) {
      let stopped = false, next = ctx.currentTime + .2;
      const beat = (t, f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .25);
        o.connect(g).connect(out); o.start(t); o.stop(t + .3); };
      const id = setInterval(() => { if (stopped) return; while (next < ctx.currentTime + .6) { beat(next, 55); beat(next + .28, 48); next += .9; } }, 150);
      return [{ stop() { stopped = true; clearInterval(id); } }];
    }
  };
  Object.keys(SONGS).forEach(k => (builders[k] = out => musicBox(out, SONGS[k])));

  function stop(fade = .6) {
    clearTimeout(timer); timer = null;
    if (!current) return;
    const c = current; current = null;
    try { c.out.gain.cancelScheduledValues(ctx.currentTime); c.out.gain.setValueAtTime(c.out.gain.value, ctx.currentTime); c.out.gain.linearRampToValueAtTime(0, ctx.currentTime + fade); } catch (e) {}
    setTimeout(() => { c.nodes.forEach(n => { try { n.stop(); } catch (e) {} }); try { c.out.disconnect(); } catch (e) {} }, fade * 1000 + 100);
    onChange();
  }
  function play(id, level = 1) {
    ensure(); stop(.4);
    const out = ctx.createGain(); out.gain.value = 0; out.connect(master);
    out.gain.linearRampToValueAtTime(level, ctx.currentTime + 1.5);
    current = { id, out, level, nodes: builders[id](out) };
    onChange();
  }
  let listeners = [];
  function onChange() { listeners.forEach(f => { try { f(current && current.id); } catch (e) {} }); }

  return {
    LIST, play, stop,
    playing: () => current && current.id,
    setLevel(v) { if (current) { current.level = v; current.out.gain.setTargetAtTime(v, ctx.currentTime, .3); } },
    setVolume(v) { ensure(); master.gain.value = v; },
    /* hẹn giờ: hết giờ sẽ nhỏ dần trong 30 giây rồi tắt */
    sleepTimer(min) { clearTimeout(timer); timer = null; if (min > 0) timer = setTimeout(() => stop(30), min * 60000); },
    subscribe(f) { listeners.push(f); }
  };
})();
