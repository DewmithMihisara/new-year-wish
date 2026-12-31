// A small music box and soft firework sounds, made entirely in code.
window.Sound = (() => {
  let ctx, master, room, noise, timer, muted = false, next = 0, beat = 0, lastPop = 0;
  const BEAT = .42;
  // Original waltz: one row per bar, [bass, chord, chord] and six half-beats of melody (MIDI notes, 0 = rest)
  const BARS = [
    [[48, 64, 67], [76, 0, 79, 0, 84, 0]], [[45, 60, 64], [83, 0, 79, 0, 76, 0]],
    [[41, 57, 60], [77, 0, 81, 0, 84, 81]], [[43, 59, 62], [79, 0, 0, 0, 74, 0]],
    [[48, 64, 67], [76, 0, 79, 0, 88, 0]], [[52, 59, 67], [86, 0, 83, 0, 79, 0]],
    [[41, 57, 60], [81, 0, 84, 83, 81, 0]], [[43, 59, 62], [79, 0, 0, 0, 0, 0]],
    [[45, 60, 64], [84, 0, 83, 0, 81, 0]], [[40, 59, 64], [79, 0, 76, 0, 79, 0]],
    [[41, 57, 60], [77, 0, 76, 0, 74, 77]], [[43, 59, 62], [79, 0, 83, 0, 86, 0]],
    [[45, 60, 64], [88, 0, 86, 0, 84, 0]], [[41, 57, 60], [81, 0, 84, 0, 81, 0]],
    [[43, 59, 65], [79, 0, 77, 0, 74, 0]], [[48, 64, 67], [72, 0, 0, 0, 0, 0]],
  ];
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);

  function note(m, at, vol, len = 1.8) {
    [[1, 1], [2, .28], [4.02, .1]].forEach(([mult, amp]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = hz(m) * mult;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * amp, at + .006);
      g.gain.exponentialRampToValueAtTime(.0001, at + len / Math.sqrt(mult));
      o.connect(g); g.connect(master); g.connect(room); o.start(at); o.stop(at + len + .05);
    });
  }

  function schedule() {
    if (ctx.state !== "running") return;
    if (next < ctx.currentTime) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .3) {
      const [chord, tune] = BARS[((beat / 6) | 0) % BARS.length], i = beat % 6;
      if (tune[i]) note(tune[i], next, .13);
      if (i % 2 === 0) note(chord[i / 2], next, i ? .035 : .075, 1.5);
      next += BEAT / 2; beat++;
    }
  }

  function start() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : .9;
    const limit = ctx.createDynamicsCompressor(); master.connect(limit); limit.connect(ctx.destination);
    const n = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    const conv = ctx.createConvolver(), wet = ctx.createGain(); conv.buffer = ir; wet.gain.value = .35;
    room = ctx.createGain(); room.connect(conv); conv.connect(wet); wet.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    timer = setInterval(schedule, 80);
  }

  function pop() {
    if (!ctx || ctx.state !== "running" || ctx.currentTime - lastPop < .09) return;
    const t = (lastPop = ctx.currentTime), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = "lowpass"; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(90, t + .7);
    g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.0001, t + .8);
    s.connect(f); f.connect(g); g.connect(master); g.connect(room); s.start(t, Math.random() * .1); s.stop(t + .85);
  }

  function chime(base = 0) {
    if (!ctx || ctx.state !== "running") return;
    [72, 76, 79, 84].forEach((m, i) => note(m + base, ctx.currentTime + i * .07, .08, 1.2));
  }

  document.addEventListener("visibilitychange", () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

  return { start, pop, chime, mute(on) { muted = on; if (ctx) master.gain.setTargetAtTime(on ? 0 : .9, ctx.currentTime, .05); } };
})();
