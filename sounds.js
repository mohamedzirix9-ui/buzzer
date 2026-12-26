/* أصوات مشتركة بين الأجهزة الثلاثة، تُولَّد داخل المتصفح دون ملفات.
   لاستعمال تسجيل حقيقي: ارفع applause.mp3 أو correct.mp3 أو wrong.mp3 أو drum.mp3 بجانب هذا الملف. */
(function () {
  'use strict';
  const cache = {};
  const files = {};
  const SFX = ['applause', 'correct', 'wrong', 'drum'];

  function make(ctx, seconds, fill) {
    const sr = ctx.sampleRate;
    const data = new Float32Array(Math.ceil(seconds * sr));
    fill(data, sr);
    let peak = 0;
    for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
    const tail = Math.min(data.length, Math.floor(sr * 0.05));
    for (let i = 0; i < data.length; i++) data[i] *= 0.9 / (peak || 1);
    for (let i = 0; i < tail; i++) data[data.length - 1 - i] *= i / tail;
    const buf = ctx.createBuffer(1, data.length, sr);
    buf.getChannelData(0).set(data);
    return buf;
  }
  const noise = () => Math.random() * 2 - 1;
  function add(d, sr, at, dur, fn) {
    const start = Math.floor(at * sr), len = Math.floor(dur * sr);
    for (let i = 0; i < len && start + i < d.length; i++) d[start + i] += fn(i / sr);
  }
  // مرشح تمرير نطاقي بسيط لإعطاء كل تصفيقة لون "كف"
  function clap(d, sr, at, freq, gain) {
    const w = 2 * Math.PI * freq / sr, alpha = Math.sin(w) / (2 * 1.6);
    const a0 = 1 + alpha, a1 = -2 * Math.cos(w), a2 = 1 - alpha;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    add(d, sr, at, 0.06, (t) => {
      const x = noise() * Math.exp(-t / 0.009);
      const y = (alpha * x - alpha * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      return y * gain;
    });
  }
  function echo(d, sr, delay, fb) {
    const n = Math.floor(delay * sr);
    for (let i = n; i < d.length; i++) d[i] += d[i - n] * fb;
  }
  function snare(d, sr, at, gain) {
    let last = 0;
    add(d, sr, at, 0.13, (t) => {
      const n = noise(), hp = n - last * 0.6; last = n;
      return gain * (hp * 0.7 * Math.exp(-t / 0.035) + Math.sin(2 * Math.PI * 190 * t) * 0.6 * Math.exp(-t / 0.03));
    });
  }

  const recipes = {
    applause: (ctx) => make(ctx, 3.4, (d, sr) => {
      for (let p = 0; p < 55; p++) {
        const freq = 700 + Math.random() * 1900, rate = 3 + Math.random() * 2.5, amp = 0.3 + Math.random() * 0.7;
        for (let t = Math.random() * 0.45; t < 3.1; t += (1 / rate) * (0.85 + Math.random() * 0.3)) {
          const env = Math.min(1, 0.25 + t / 0.5) * Math.min(1, (3.1 - t) / 1.1);
          clap(d, sr, t, freq * (0.92 + Math.random() * 0.16), amp * env);
        }
      }
      echo(d, sr, 0.031, 0.25); echo(d, sr, 0.053, 0.18);
    }),
    correct: (ctx) => make(ctx, 1.5, (d, sr) => {
      [[0, 1318.5], [0.16, 1760]].forEach(([at, f]) => {
        [[1, 1, 0.55], [2.76, 0.35, 0.25], [5.4, 0.12, 0.1]].forEach(([mul, g, decay]) => {
          add(d, sr, at, 1.3, (t) => g * Math.sin(2 * Math.PI * f * mul * t) * Math.exp(-t / decay) * Math.min(1, t / 0.003));
        });
      });
    }),
    wrong: (ctx) => make(ctx, 0.95, (d, sr) => {
      let low = 0;
      add(d, sr, 0, 0.95, (t) => {
        const sq = (f) => (Math.sin(2 * Math.PI * f * t) >= 0 ? 1 : -1);
        const saw = (f) => 2 * ((f * t) % 1) - 1;
        low += 0.16 * ((sq(98) + saw(104) + saw(147)) / 3 - low);
        return low * Math.min(1, t / 0.01) * (t < 0.78 ? 1 : Math.max(0, (0.95 - t) / 0.17));
      });
    }),
    drum: (ctx) => make(ctx, 3.6, (d, sr) => {
      let t = 0;
      while (t < 2.1) {
        snare(d, sr, t, 0.18 + 0.55 * Math.pow(t / 2.1, 1.6) + Math.random() * 0.06);
        t += 0.038 + Math.random() * 0.006 - 0.008 * (t / 2.1);
      }
      // ضربة الختام: طبل كبير وصنج
      add(d, sr, 2.18, 0.5, (x) => 1.3 * Math.sin(2 * Math.PI * (55 + 60 * Math.exp(-x / 0.04)) * x) * Math.exp(-x / 0.16));
      const partials = [3120, 4230, 5370, 6410, 7890, 9240];
      let last = 0;
      add(d, sr, 2.18, 1.4, (x) => {
        const n = noise(), hp = n - last; last = n;
        let m = 0;
        partials.forEach((f) => { m += Math.sin(2 * Math.PI * f * x) >= 0 ? 1 : -1; });
        return (hp * 0.45 + m * 0.05) * Math.exp(-x / 0.42);
      });
    })
  };

  function playBuffer(ctx, name, vol, delay) {
    const buf = files[name] || cache[name] || (cache[name] = recipes[name](ctx));
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf;
    g.gain.value = vol;
    src.connect(g); g.connect(ctx.destination);
    src.start(ctx.currentTime + delay);
  }

  function tones(ctx, id, vol, delay) {
    const now = ctx.currentTime + delay;
    const tone = (freq, type, start, dur, gainVal, endFreq) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, now + start);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, now + start + dur);
      g.gain.setValueAtTime(gainVal * vol, now + start);
      g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + start); o.stop(now + start + dur + 0.02);
    };
    switch (id) {
                        case 'classic':
                            tone(523.25, 'triangle', 0, 0.35, 0.45);
                            tone(659.25, 'triangle', 0.04, 0.35, 0.4);
                            tone(783.99, 'triangle', 0.08, 0.42, 0.4);
                            break;
                        case 'sports':
                            tone(190, 'sawtooth', 0, 0.45, 0.35);
                            tone(240, 'square', 0, 0.45, 0.2);
                            break;
                        case 'laser':
                            tone(1250, 'sawtooth', 0, 0.28, 0.32, 150);
                            break;
                        case 'horn':
                            tone(220, 'sawtooth', 0, 0.45, 0.28);
                            tone(277.18, 'sawtooth', 0, 0.45, 0.26);
                            break;
                        case 'chime':
                            tone(880, 'sine', 0, 0.25, 0.45);
                            tone(1174.66, 'sine', 0.07, 0.3, 0.45);
                            break;
                        case 'whistle':
                            tone(2100, 'sine', 0, 0.32, 0.32, 2650);
                            break;
                        case 'metal':
                            tone(980, 'triangle', 0, 0.48, 0.38);
                            tone(1470, 'sine', 0, 0.42, 0.25);
                            break;
                        case 'digital':
                            tone(700, 'square', 0, 0.08, 0.22);
                            tone(1050, 'square', 0.09, 0.14, 0.24);
                            break;
                        case 'deep':
                            tone(130.81, 'triangle', 0, 0.58, 0.55);
                            tone(196, 'sine', 0, 0.52, 0.4);
                            break;
                        case 'victory':
                            tone(523.25, 'triangle', 0, 0.16, 0.38);
                            tone(659.25, 'triangle', 0.1, 0.16, 0.38);
                            tone(783.99, 'triangle', 0.2, 0.18, 0.38);
                            tone(1046.5, 'triangle', 0.3, 0.42, 0.42);
                            break;
                        case 't_alarm':
                            for (let i = 0; i < 3; i++) tone(880, 'square', i * 0.18, 0.12, 0.26);
                            break;
                        case 't_buzzer':
                            tone(150, 'sawtooth', 0, 0.65, 0.38);
                            break;
                        case 't_siren':
                            tone(600, 'sine', 0, 0.25, 0.35, 1200);
                            tone(1200, 'sine', 0.25, 0.25, 0.35, 600);
                            break;
                        case 't_gong':
                            tone(110, 'triangle', 0, 1.0, 0.55, 92);
                            tone(165, 'sine', 0, 0.85, 0.35);
                            break;
                        case 't_double':
                            tone(784, 'triangle', 0, 0.18, 0.4);
                            tone(784, 'triangle', 0.22, 0.22, 0.4);
                            break;
                        case 't_beep':
                            for (let i = 0; i < 4; i++) tone(1350, 'sine', i * 0.1, 0.06, 0.3);
                            break;
                        case 'error':
                            tone(260, 'sawtooth', 0, 0.14, 0.25, 180);
                            tone(190, 'sawtooth', 0.1, 0.18, 0.22, 130);
                            break;
    }
  }

  window.Sounds = {
    play(ctx, name, vol, delay) {
      if (!ctx) return;
      const v = Math.max(0.05, Math.min(1, vol)), d = Math.max(0, delay || 0);
      try {
        if (SFX.indexOf(name) >= 0) playBuffer(ctx, name, v, d);
        else tones(ctx, name, v, d);
      } catch (e) {}
    },
    // تجهيز الأصوات مسبقاً حتى لا يتأخر أول تشغيل، مع تحميل التسجيلات إن وُجدت
    prepare(ctx) {
      if (!ctx || this.ready) return;
      this.ready = true;
      SFX.forEach((name, i) => {
        setTimeout(() => { try { if (!cache[name]) cache[name] = recipes[name](ctx); } catch (e) {} }, 120 * i);
        if (location.protocol.indexOf('http') !== 0) return;
        fetch(name + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).then((a) => a && ctx.decodeAudioData(a, (b) => { files[name] = b; })).catch(() => {});
      });
    }
  };
})();
