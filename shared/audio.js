/* Pattern Quest — audio layer (Tone.js instruments + Web Speech coach).
   Everything degrades gracefully: if Tone.js or speech is missing the app still works silently. */
(function () {
  const KEY = 'pq-audio';
  const S = Object.assign({ music: true, sfx: true, voice: true, vol: 0.7 }, safeJSON(localStorage.getItem(KEY)));
  let ready = false, starting = null;
  let master, kal, mar, keys, kick, hat, bass, wood, pop, grooveLoops = [];
  const PENTA = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6', 'C7'];
  const listeners = new Set();

  function safeJSON(s) { try { return JSON.parse(s) || {}; } catch (e) { return {}; } }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); listeners.forEach(f => f(S)); }
  const T = () => window.Tone;
  const db = v => v <= 0.001 ? -60 : 20 * Math.log10(v);

  function build() {
    const Tone = T();
    master = new Tone.Volume(db(S.vol)).toDestination();
    const rev = new Tone.Reverb({ decay: 2.8, wet: 0.28 }).connect(master);
    // warm kalimba: FM bell with fast decay
    kal = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 3.01, modulationIndex: 9,
      oscillator: { type: 'sine' }, modulation: { type: 'sine' },
      envelope: { attack: 0.002, decay: 0.7, sustain: 0, release: 0.8 },
      modulationEnvelope: { attack: 0.002, decay: 0.18, sustain: 0, release: 0.2 }
    }).connect(rev);
    kal.volume.value = -13;
    // xylophone / marimba plucks for taps
    mar = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' }, envelope: { attack: 0.001, decay: 0.28, sustain: 0, release: 0.25 }
    }).connect(rev);
    mar.volume.value = -14;
    // Rhodes-ish electric piano chords
    keys = new Tone.PolySynth(Tone.FMSynth, {
      harmonicity: 1, modulationIndex: 3.2,
      envelope: { attack: 0.02, decay: 1.4, sustain: 0.25, release: 1.6 },
      modulationEnvelope: { attack: 0.01, decay: 0.6, sustain: 0.2, release: 0.8 }
    }).connect(rev);
    keys.volume.value = -21;
    // soft wooden "oops" knock
    wood = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 2, envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.1 } }).connect(master);
    wood.volume.value = -16;
    // bubble pop
    pop = new Tone.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.05 } }).connect(master);
    pop.volume.value = -18;
    // groove bits (very quiet)
    kick = new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 5, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.2 } }).connect(master);
    kick.volume.value = -27;
    const hp = new Tone.Filter(7000, 'highpass').connect(master);
    hat = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.05, sustain: 0 } }).connect(hp);
    hat.volume.value = -40;
    bass = new Tone.MonoSynth({ oscillator: { type: 'sine' }, filter: { Q: 1, type: 'lowpass' }, envelope: { attack: 0.02, decay: 0.4, sustain: 0.5, release: 0.6 } }).connect(master);
    bass.volume.value = -26;

    Tone.Transport.bpm.value = 84;
    const chords = [['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'A4']];
    const roots = ['C2', 'A1', 'F1', 'G1'];
    let bar = 0;
    grooveLoops.push(new Tone.Loop(t => { const i = bar % 4; keys.triggerAttackRelease(chords[i], '1m', t, 0.5); bass.triggerAttackRelease(roots[i], '2n', t, 0.6); bar++; }, '1m'));
    grooveLoops.push(new Tone.Sequence((t, v) => { if (v) kick.triggerAttackRelease('C1', '8n', t, v); }, [0.9, 0, 0, 0, 0, 0, 0.5, 0, 0.8, 0, 0, 0, 0, 0, 0, 0], '16n'));
    grooveLoops.push(new Tone.Sequence((t, v) => { if (v) hat.triggerAttackRelease('32n', t, v); }, [0, 0, 0.6, 0, 0, 0, 0.6, 0.3, 0, 0, 0.6, 0, 0, 0, 0.6, 0], '16n'));
    // a sparse kalimba sparkle every 2 bars
    grooveLoops.push(new Tone.Loop(t => { if (Math.random() < 0.6) kal.triggerAttackRelease(PENTA[2 + Math.floor(Math.random() * 5)], '8n', t, 0.18); }, '2m'));
  }

  async function start() {
    if (ready) return true;
    if (!T()) return false;
    if (starting) return starting;
    starting = (async () => {
      try { await T().start(); build(); ready = true; if (S.music) groove(true); } catch (e) { console.warn('audio off', e); }
      return ready;
    })();
    return starting;
  }

  function groove(on) {
    if (!ready) return;
    const Tone = T();
    if (on) { grooveLoops.forEach(l => l.start(0)); if (Tone.Transport.state !== 'started') Tone.Transport.start('+0.05'); }
    else { grooveLoops.forEach(l => l.stop()); Tone.Transport.pause(); }
  }

  const can = () => ready && S.sfx;
  const now = () => T().now();
  let lastMono = 0; // one-voice synths need strictly increasing start times (rapid taps)
  const mono = () => { const t = Math.max(now(), lastMono + 0.02); lastMono = t; return t; };
  const A = {
    state: S,
    start,
    onChange(f) { listeners.add(f); },
    setMusic(on) { S.music = on; save(); groove(on); },
    setSfx(on) { S.sfx = on; save(); },
    setVoice(on) { S.voice = on; save(); if (!on && window.speechSynthesis) speechSynthesis.cancel(); },
    setVol(v) { S.vol = v; save(); if (ready) master.volume.rampTo(db(v), 0.1); },
    PENTA,
    /** kalimba note by index into pentatonic scale (math sonification) */
    note(i, dur = '8n', vel = 0.8) { if (can()) kal.triggerAttackRelease(PENTA[((i % PENTA.length) + PENTA.length) % PENTA.length], dur, now(), vel); },
    noteName(n, dur = '8n', vel = 0.8) { if (can()) kal.triggerAttackRelease(n, dur, now(), vel); },
    tap(i = 0) { if (can()) mar.triggerAttackRelease(PENTA[(i % 5) + 3], '32n', now(), 0.6); },
    click() { if (can()) mar.triggerAttackRelease('G6', '64n', now(), 0.35); },
    pop() { if (!can()) return; const t = mono(); pop.triggerAttackRelease('C6', 0.08, t); pop.frequency.setValueAtTime(500, t); pop.frequency.exponentialRampToValueAtTime(1400, t + 0.08); },
    /** ascending pentatonic run that climbs with the streak */
    good(streak = 1) {
      if (!can()) return; const t = now(); const base = Math.min(streak - 1, 6);
      [0, 1, 2].forEach((k, j) => kal.triggerAttackRelease(PENTA[base + k], '16n', t + j * 0.09, 0.8));
      keys.triggerAttackRelease(['C4', 'E4', 'G4'], '4n', t, 0.35);
    },
    oops() { if (!can()) return; const t = mono(); lastMono = t + 0.12; wood.triggerAttackRelease('G2', '16n', t, 0.6); wood.triggerAttackRelease('D2', '16n', t + 0.12, 0.4); },
    win() {
      if (!can()) return; const t = now();
      keys.triggerAttackRelease(['C4', 'E4', 'G4', 'B4', 'D5'], '2n', t, 0.6);
      ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'].forEach((n, j) => kal.triggerAttackRelease(n, '16n', t + j * 0.08, 0.8));
    },
    whoosh() { if (!can()) return; const t = now(); [0, 1, 2, 3].forEach(j => mar.triggerAttackRelease(PENTA[j * 2], '64n', t + j * 0.03, 0.3)); },
    speak, stopSpeak, pickVoice
  };

  /* ---------- Web Speech coach ---------- */
  let voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
    const pref = ['Google US English', 'Samantha', 'Microsoft Aria', 'Microsoft Jenny', 'Google UK English Female', 'Microsoft Zira', 'Karen', 'Moira'];
    voice = pref.map(p => vs.find(v => v.name.includes(p))).find(Boolean) || vs.find(v => /female/i.test(v.name)) || vs[0] || null;
    return voice;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  function stopSpeak() { if (window.speechSynthesis) speechSynthesis.cancel(); }
  /** speak text; opts.onboundary(charIndex), opts.onend() */
  function speak(text, opts = {}) {
    if (!S.voice || !window.speechSynthesis || !text) { opts.onend && setTimeout(opts.onend, 10); return; }
    const clean = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/→/g, ', ').replace(/#(\d+)/g, 'number $1');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    if (voice || pickVoice()) u.voice = voice;
    u.rate = opts.rate || 0.95; u.pitch = 1.08; u.volume = 1;
    if (ready) master.volume.rampTo(db(S.vol) - 8, 0.2);
    u.onboundary = e => opts.onboundary && opts.onboundary(e.charIndex, clean);
    u.onend = u.onerror = () => { if (ready) master.volume.rampTo(db(S.vol), 0.4); opts.onend && opts.onend(); };
    speechSynthesis.speak(u);
  }

  window.PQAudio = A;
})();
