/* Âm thanh ru ngủ được tạo trực tiếp bằng Web Audio — không cần tải file */
window.Sounds = (function () {
  let ctx = null, master = null, current = null, timer = null;

  const LIST = [
    { id: "white", name: "Tiếng ồn trắng", emoji: "🌬️", color: 3, desc: "Đều đều, che tiếng ồn xung quanh" },
    { id: "rain", name: "Tiếng mưa rơi", emoji: "🌧️", color: 6, desc: "Mưa rả rích dịu êm" },
    { id: "ocean", name: "Sóng biển", emoji: "🌊", color: 2, desc: "Sóng vỗ nhịp nhàng" },
    { id: "heart", name: "Nhịp tim mẹ", emoji: "💗", color: 1, desc: "Nhịp đập êm như trong bụng mẹ" },
    { id: "twinkle", name: "Hộp nhạc: Twinkle Twinkle", emoji: "⭐", color: 4, desc: "Giai điệu hộp nhạc êm dịu" },
    { id: "ru", name: "Hộp nhạc: Ru hời", emoji: "🌙", color: 5, desc: "Giai điệu ngũ cung chậm rãi" }
  ];

  function ensure() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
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
      } else if (type === "brown") {
        last = (last + .02 * w) / 1.02; d[i] = last * 3.5;
      } else d[i] = w * .5;
    }
    return buf;
  }

  function loopNoise(type, gain) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(type); src.loop = true;
    const g = ctx.createGain(); g.gain.value = gain; src.connect(g); src.start();
    return { src, g };
  }

  function makeOut() { const out = ctx.createGain(); out.gain.value = 0; out.connect(master); out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5); return out; }

  const builders = {
    white(out) { const n = loopNoise("white", .35); n.g.connect(out); return [n.src]; },
    rain(out) {
      const n = loopNoise("pink", .9); const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 400;
      n.g.connect(f).connect(out);
      const n2 = loopNoise("brown", .5); n2.g.connect(out);
      return [n.src, n2.src];
    },
    ocean(out) {
      const n = loopNoise("brown", 1); const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
      const amp = ctx.createGain(); amp.gain.value = .5;
      const lfo = ctx.createOscillator(); lfo.frequency.value = .09; const lg = ctx.createGain(); lg.gain.value = .45;
      lfo.connect(lg).connect(amp.gain); lfo.start();
      n.g.connect(f).connect(amp).connect(out);
      return [n.src, lfo];
    },
    heart(out) {
      let stopped = false;
      const beat = (t, f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; o.type = "sine";
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .25);
        o.connect(g).connect(out); o.start(t); o.stop(t + .3); };
      let next = ctx.currentTime + .2;
      const id = setInterval(() => { if (stopped) return; while (next < ctx.currentTime + .6) { beat(next, 55); beat(next + .28, 48); next += .9; } }, 150);
      return [{ stop() { stopped = true; clearInterval(id); } }];
    },
    twinkle(out) { return melody(out, [0,0,7,7,9,9,7,-1,5,5,4,4,2,2,0,-1,7,7,5,5,4,4,2,-1,7,7,5,5,4,4,2,-1], 60, .62); },
    ru(out) { return melody(out, [7,9,7,4,2,4,-1,-1,0,2,4,7,4,2,0,-1,9,7,9,12,9,7,4,-1,2,4,2,0,-3,0,-1,-1], 57, .9); }
  };

  function melody(out, notes, base, step) {
    let stopped = false, i = 0, next = ctx.currentTime + .3;
    const note = (t, semi) => {
      const f = 440 * Math.pow(2, (base + semi + 12 - 69) / 12);
      [1, 2.01].forEach((m, k) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f * m;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k ? .05 : .22, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + step * 2.2);
        o.connect(g).connect(out); o.start(t); o.stop(t + step * 2.4);
      });
    };
    const id = setInterval(() => {
      if (stopped) return;
      while (next < ctx.currentTime + .5) { const n = notes[i % notes.length]; if (n >= 0) note(next, n); i++; next += step; }
    }, 120);
    return [{ stop() { stopped = true; clearInterval(id); } }];
  }

  function stop() {
    if (!current) return;
    const c = current; current = null;
    try { c.out.gain.cancelScheduledValues(ctx.currentTime); c.out.gain.setValueAtTime(c.out.gain.value, ctx.currentTime); c.out.gain.linearRampToValueAtTime(0, ctx.currentTime + .6); } catch (e) {}
    setTimeout(() => c.nodes.forEach(n => { try { n.stop(); } catch (e) {} }), 700);
    clearTimeout(timer); timer = null;
  }

  function play(id) {
    ensure(); stop();
    const out = makeOut();
    current = { id, out, nodes: builders[id](out) };
  }

  return {
    LIST, play, stop,
    playing: () => current && current.id,
    setVolume(v) { ensure(); master.gain.value = v; },
    sleepTimer(min, cb) { clearTimeout(timer); if (min > 0) timer = setTimeout(() => { stop(); cb && cb(); }, min * 60000); }
  };
})();
