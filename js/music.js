/* Background music + tiny sound effects.
   Default: a synthesized music-box "Happy Birthday" (public-domain melody) via Web Audio.
   If BIRTHDAY.music.file is set, that audio file is played instead. */
window.Music = (() => {
  const cfg = (window.BIRTHDAY && window.BIRTHDAY.music) || {};
  const VOL = cfg.volume ?? 0.5;
  let ctx, master, fx, started = false, muted = false, timer, nextTime = 0, idx = 0, audioEl;

  const freq = (n) => {
    const m = n.match(/^([A-G])(#?)(\d)$/);
    const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
    return 440 * Math.pow(2, ((+m[3] + 1) * 12 + semis - 69) / 12);
  };

  const BEAT = 0.43; // seconds per beat (~140 bpm, waltz-y and upbeat)
  // [melody, beats, bass?]
  const SONG = [
    ["G4", 0.75], ["G4", 0.25],
    ["A4", 1, "C3"], ["G4", 1], ["C5", 1],
    ["B4", 2, "G2"], ["G4", 0.75], ["G4", 0.25],
    ["A4", 1, "G2"], ["G4", 1], ["D5", 1],
    ["C5", 2, "C3"], ["G4", 0.75], ["G4", 0.25],
    ["G5", 1, "C3"], ["E5", 1], ["C5", 1],
    ["B4", 1, "F2"], ["A4", 1], ["F5", 0.75], ["F5", 0.25],
    ["E5", 1, "C3"], ["C5", 1], ["D5", 1, "G2"],
    ["C5", 3, "C3"],
    [null, 2],
  ];

  function ensureCtx() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    // soft "room": feedback delay through a lowpass
    fx = ctx.createGain(); fx.gain.value = 0.28;
    const delay = ctx.createDelay(); delay.delayTime.value = 0.21;
    const fb = ctx.createGain(); fb.gain.value = 0.32;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
    fx.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(master);
    return ctx;
  }

  function tine(f, t, vel, decay = 1.6) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(master); g.connect(fx);
    const o1 = ctx.createOscillator(); o1.type = "sine"; o1.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = f * 3.01;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(vel * 0.35, t);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o1.connect(g); o2.connect(g2); g2.connect(master); g2.connect(fx);
    o1.start(t); o2.start(t); o1.stop(t + decay + 0.05); o2.stop(t + 0.3);
  }

  function bass(f, t) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    g.connect(master);
    const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = f;
    o.connect(g); o.start(t); o.stop(t + 1.4);
    tine(f * 4, t + 0.005, 0.05, 0.9); // a light chord sparkle above the bass
    tine(f * 5, t + BEAT, 0.035, 0.7);
    tine(f * 6, t + BEAT * 2, 0.035, 0.7);
  }

  function tick() {
    while (nextTime < ctx.currentTime + 0.6) {
      const [n, beats, b] = SONG[idx];
      if (n) tine(freq(n), nextTime, 0.2);
      if (b) bass(freq(b), nextTime);
      nextTime += beats * BEAT;
      idx = (idx + 1) % SONG.length;
    }
  }

  function startSynth() {
    if (!ensureCtx()) return;
    ctx.resume();
    nextTime = ctx.currentTime + 0.15; idx = 0;
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(muted ? 0 : VOL, ctx.currentTime + 2);
    tick(); timer = setInterval(tick, 120);
  }

  function start() {
    if (started) return;
    started = true;
    ensureCtx(); ctx && ctx.resume(); // unlocks audio for sfx on iOS
    if (cfg.file) {
      audioEl = new Audio(cfg.file);
      audioEl.loop = true; audioEl.volume = VOL; audioEl.muted = muted;
      audioEl.play().catch(() => { audioEl = null; startSynth(); });
      audioEl.addEventListener("error", () => { if (audioEl) { audioEl = null; startSynth(); } });
    } else startSynth();
  }

  function setMuted(m) {
    muted = m;
    if (audioEl) audioEl.muted = m;
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(m ? 0 : VOL, ctx.currentTime, 0.15);
    }
    return muted;
  }

  // keep the synth in sync when the tab is hidden/shown
  document.addEventListener("visibilitychange", () => {
    if (!ctx || !timer) return;
    if (document.hidden) { ctx.suspend(); clearInterval(timer); }
    else { ctx.resume().then(() => { nextTime = ctx.currentTime + 0.2; tick(); timer = setInterval(tick, 120); }); }
    if (audioEl) document.hidden ? audioEl.pause() : audioEl.play().catch(() => {});
  });

  function pop() {
    if (muted || !ensureCtx()) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1400; bp.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.value = 0.55;
    src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start(t);
  }

  function chime() {
    if (muted || !ctx || !master) return;
    const t = ctx.currentTime + 0.02;
    ["C6", "E6", "G6", "C7"].forEach((n, i) => tine(freq(n), t + i * 0.07, 0.09, 1.2));
  }

  return { start, toggle: () => setMuted(!muted), isMuted: () => muted, isStarted: () => started, pop, chime };
})();
