/* ===========================================================
 *  实体钢片琴 / 立体声水晶八音盒 + 冬夜微风 + 精准音画联动
 *  - 物理建模音色：温润基音 + 快衰减金属泛音 + 6ms 机械拨片瞬态敲击
 *  - 立体声声场摆位（低音偏左、高音偏右）+ 左右交叉立体声混响
 *  - 3 首经典圣诞曲目切换 + 全套互动音效（零外部音频文件）
 * =========================================================== */
const MusicBox = (() => {
  let ctx = null, master = null, toneBus = null, sfxGain = null, windGain = null, timer = null;
  let clickBuffer = null;
  let playing = false, muted = false, nextTime = 0, nextTime0 = 0, step = 0;
  let trackIndex = 0;

  // 音画联动能量状态
  const pulseQueue = [];
  let melodyEnergy = 0;
  let bassEnergy = 0;
  let sparkleEnergy = 0;
  let lastEnergyAt = performance.now() / 1000;

  const NOTE_BASE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const N = (name) => {
    const letter = name[0];
    let semi = NOTE_BASE[letter];
    let idx = 1;
    if (name[idx] === '#') { semi += 1; idx++; }
    else if (name[idx] === 'b') { semi -= 1; idx++; }
    const oct = parseInt(name.slice(idx), 10);
    return 440 * Math.pow(2, (semi + (oct - 4) * 12) / 12);
  };

  function buildTrack(name, subtitle, beat, loopBeats, melody, bassEvents) {
    const events = [];
    let t = 0;
    melody.forEach(([n, d]) => {
      if (n) events.push({ t, f: N(n), d, v: 0.20, bass: false });
      t += d;
    });
    bassEvents.forEach(([bt, n, d, v]) => {
      events.push({ t: bt, f: N(n), d, v, bass: true });
    });
    events.sort((a, b) => a.t - b.t);
    return { name, subtitle, beat, loopBeats, events };
  }

  // 1) Jingle Bells（铃儿响叮当）
  const JB_A = [
    ['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],
    ['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],
  ];
  const JB_B1 = [
    ['F5',1],['F5',1],['F5',1.5],['F5',.5],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],
    ['E5',1],['D5',1],['D5',1],['E5',1],['D5',2],['G5',2],
  ];
  const JB_B2 = [
    ['F5',1],['F5',1],['F5',1.5],['F5',.5],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],
    ['G5',1],['G5',1],['F5',1],['D5',1],['C5',4],
  ];
  const JB_BASS = [];
  ['C3','C3','C3','C3','F3','C3','D3','G3','C3','C3','C3','C3','F3','C3','G3','C3'].forEach((n, i) => {
    JB_BASS.push([i * 4, n, 2, 0.115]);
    JB_BASS.push([i * 4 + 2, n[0] + '4', 2, 0.062]);
  });

  // 2) Silent Night（平安夜）
  const SN_MEL = [
    ['G5',1.5],['A5',.5],['G5',1],['E5',3],
    ['G5',1.5],['A5',.5],['G5',1],['E5',3],
    ['D6',2],['D6',1],['B5',3],
    ['C6',2],['C6',1],['G5',3],
    ['A5',2],['A5',1],['C6',1.5],['B5',.5],['A5',1],
    ['G5',1.5],['A5',.5],['G5',1],['E5',3],
    ['A5',2],['A5',1],['C6',1.5],['B5',.5],['A5',1],
    ['G5',1.5],['A5',.5],['G5',1],['E5',3],
    ['D6',2],['D6',1],['F6',1.5],['D6',.5],['B5',1],
    ['C6',3],['E6',3],
    ['C6',1.5],['G5',.5],['E5',1],['G5',1.5],['F5',.5],['D5',1],
    ['C5',6],
  ];
  const SN_CHORDS = [
    ['C3','G3','E4'], ['C3','G3','E4'], ['C3','G3','E4'], ['C3','G3','E4'],
    ['G3','D4','B4'], ['G3','D4','B4'], ['C3','G3','E4'], ['C3','G3','E4'],
    ['F3','C4','A4'], ['F3','C4','A4'], ['C3','G3','E4'], ['C3','G3','E4'],
    ['F3','C4','A4'], ['F3','C4','A4'], ['C3','G3','E4'], ['C3','G3','E4'],
    ['G3','D4','B4'], ['G3','D4','B4'], ['C3','G3','E4'], ['C3','G3','E4'],
    ['C3','G3','E4'], ['G3','D4','B4'], ['C3','G3','E4'], ['C3','G3','C4'],
  ];
  const SN_BASS = [];
  SN_CHORDS.forEach((ch, bar) => {
    const t0 = bar * 3;
    SN_BASS.push([t0, ch[0], 2.5, 0.115]);
    SN_BASS.push([t0 + 1, ch[1], 1.5, 0.068]);
    SN_BASS.push([t0 + 2, ch[2], 1.2, 0.056]);
  });

  // 3) We Wish You a Merry Christmas（祝你圣诞快乐）
  const WW_MEL = [
    ['G5',1],
    ['C6',1],['C6',.5],['D6',.5],['C6',.5],['B5',.5],['A5',1],['A5',1],['A5',1],
    ['D6',1],['D6',.5],['E6',.5],['D6',.5],['C6',.5],['B5',1],['G5',1],['G5',1],
    ['E6',1],['E6',.5],['F6',.5],['E6',.5],['D6',.5],['C6',1],['A5',1],['G5',.5],['G5',.5],
    ['A5',1],['D6',1],['B5',1],['C6',2],['G5',1],
    ['C6',1],['C6',1],['C6',1],['B5',2],['B5',1],
    ['C6',1],['B5',1],['A5',1],['G5',2],['D6',1],
    ['E6',1],['D6',1],['C6',1],['G6',1],['G5',1],['G5',.5],['G5',.5],
    ['A5',1],['D6',1],['B5',1],['C6',2],
  ];
  const WW_DOWN = [
    [1,'C3'],[4,'F3'],[7,'D3'],[10,'G3'],[13,'E3'],[16,'A3'],[19,'F3'],[22,'C3'],
    [25,'C3'],[28,'G3'],[31,'A3'],[34,'G3'],[37,'C3'],[40,'G3'],[43,'F3'],[46,'C3'],
  ];
  const WW_BASS = [];
  WW_DOWN.forEach(([bt, n]) => {
    WW_BASS.push([bt, n, 2.2, 0.115]);
    WW_BASS.push([bt + 1.5, n[0] + '4', 1.2, 0.058]);
  });

  const TRACKS = [
    buildTrack('Jingle Bells', '铃儿响叮当', 0.35, 64, [...JB_A, ...JB_B1, ...JB_A, ...JB_B2], JB_BASS),
    buildTrack('Silent Night', '平安夜', 0.45, 72, SN_MEL, SN_BASS),
    buildTrack('We Wish You a Merry Christmas', '祝你圣诞快乐', 0.37, 48, WW_MEL, WW_BASS),
  ];

  // 立体声交叉延迟混响（营造音乐厅/水晶盒自然空间余韵）
  function setupStereoReverb(input) {
    const dL = ctx.createDelay(0.8);
    const dR = ctx.createDelay(0.8);
    dL.delayTime.value = 0.23;
    dR.delayTime.value = 0.36;

    const lpL = ctx.createBiquadFilter();
    lpL.type = 'lowpass';
    lpL.frequency.value = 2400;

    const lpR = ctx.createBiquadFilter();
    lpR.type = 'lowpass';
    lpR.frequency.value = 2100;

    const fbL = ctx.createGain(); fbL.gain.value = 0.34;
    const fbR = ctx.createGain(); fbR.gain.value = 0.32;

    const wetL = ctx.createGain(); wetL.gain.value = 0.36;
    const wetR = ctx.createGain(); wetR.gain.value = 0.36;

    input.connect(dL);
    input.connect(dR);

    dL.connect(lpL);
    dR.connect(lpR);

    // 交叉回授：左声道延迟回馈到右声道，右声道回馈到左声道，空间感自然
    lpL.connect(fbL).connect(dR);
    lpR.connect(fbR).connect(dL);

    if (ctx.createStereoPanner) {
      const pL = ctx.createStereoPanner(); pL.pan.value = -0.62;
      const pR = ctx.createStereoPanner(); pR.pan.value = 0.62;
      lpL.connect(wetL).connect(pL).connect(ctx.destination);
      lpR.connect(wetR).connect(pR).connect(ctx.destination);
    } else {
      lpL.connect(wetL).connect(ctx.destination);
      lpR.connect(wetR).connect(ctx.destination);
    }
  }

  // 生成极短 8ms 实体机械音梳/软木槌瞬态敲击采样
  function createPluckTransient() {
    const len = Math.floor(ctx.sampleRate * 0.012);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 3.2);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    return buf;
  }

  // 极轻柔冬夜雪风底噪
  function setupAmbientWind() {
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.58;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 360;
    bp.Q.value = 1.6;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.1;
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain).connect(bp.frequency);

    windGain = ctx.createGain();
    windGain.gain.value = 0;

    src.connect(bp).connect(windGain).connect(ctx.destination);
    src.start();
    lfo.start();
  }

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();

      // 温暖箱体母线（柔和滚降刺耳极高频，保留温润钢片琴质感）
      toneBus = ctx.createBiquadFilter();
      toneBus.type = 'lowpass';
      toneBus.frequency.value = 4400;
      toneBus.Q.value = 0.6;

      master = ctx.createGain();
      master.gain.value = 0;
      toneBus.connect(master);
      master.connect(ctx.destination);
      setupStereoReverb(master);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.56;
      sfxGain.connect(ctx.destination);
      setupStereoReverb(sfxGain);

      clickBuffer = createPluckTransient();
      setupAmbientWind();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  // 按音高计算立体声声像（低音偏左 -0.32，高音偏右 +0.34）
  function freqToPan(freq) {
    const semi = Math.log2(Math.max(110, Math.min(2000, freq)) / 440);
    return Math.max(-0.36, Math.min(0.38, semi * 0.24));
  }

  // 实体钢片琴 / 水晶八音盒发声引擎
  function pluck(time, freq, vol, dur, bass, beatSec) {
    const ring = (bass ? 1.85 : 1.45) + dur * BEAT_FALLBACK(beatSec) * 0.3;
    const end = time + ring;

    // 立体声声像节点
    let dest = toneBus;
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.setValueAtTime(freqToPan(freq), time);
      pan.connect(toneBus);
      dest = pan;
    }

    // 1) 温润基音 + 柔和二倍泛音（长余韵木质/水晶共鸣）
    const gBody = ctx.createGain();
    gBody.gain.setValueAtTime(0.0001, time);
    gBody.gain.linearRampToValueAtTime(vol, time + 0.006);
    gBody.gain.exponentialRampToValueAtTime(vol * 0.36, time + 0.24);
    gBody.gain.exponentialRampToValueAtTime(0.0005, end);
    gBody.connect(dest);

    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, time);
    o1.connect(gBody);
    o1.start(time);
    o1.stop(end + 0.04);

    // 2) 钢片琴快衰减金属泛音（起音晶莹剔透，随后迅速化入温润基音）
    const shEnd = time + (bass ? 0.55 : 0.42);
    const gSpark = ctx.createGain();
    gSpark.gain.setValueAtTime(0.0001, time);
    gSpark.gain.linearRampToValueAtTime(vol * (bass ? 0.24 : 0.34), time + 0.003);
    gSpark.gain.exponentialRampToValueAtTime(0.0005, shEnd);
    gSpark.connect(dest);

    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2.0, time);
    o2.connect(gSpark);
    o2.start(time);
    o2.stop(shEnd + 0.03);

    if (!bass) {
      const bellEnd = time + 0.26;
      const gBell = ctx.createGain();
      gBell.gain.setValueAtTime(0.0001, time);
      gBell.gain.linearRampToValueAtTime(vol * 0.14, time + 0.002);
      gBell.gain.exponentialRampToValueAtTime(0.0005, bellEnd);
      gBell.connect(dest);

      const o3 = ctx.createOscillator();
      o3.type = 'sine';
      o3.frequency.setValueAtTime(freq * 3.004, time); // 微失谐钢片泛音
      o3.connect(gBell);
      o3.start(time);
      o3.stop(bellEnd + 0.03);

      // 3) 极轻 8ms 机械音梳拨动瞬态敲击感
      if (clickBuffer) {
        const hit = ctx.createBufferSource();
        hit.buffer = clickBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(Math.min(5200, freq * 3.6), time);
        bp.Q.value = 3.2;
        const hg = ctx.createGain();
        hg.gain.setValueAtTime(vol * 0.28, time);
        hit.connect(bp).connect(hg).connect(dest);
        hit.start(time);
      }
    }

    pulseQueue.push({ time, bass, strength: bass ? 0.85 : Math.min(1, 0.55 + dur * 0.15) });
    if (pulseQueue.length > 96) pulseQueue.shift();
  }

  function BEAT_FALLBACK(b) { return b || 0.35; }

  function scheduler() {
    const tr = TRACKS[trackIndex];
    const events = tr.events;
    while (nextTime < ctx.currentTime + 0.36) {
      const loopIndex = Math.floor(step / events.length);
      const ev = events[step % events.length];
      const time = nextTime0 + (loopIndex * tr.loopBeats + ev.t) * tr.beat;
      if (time >= ctx.currentTime - 0.05) {
        pluck(time, ev.f, ev.v, ev.d, ev.bass, tr.beat);
      }
      step++;
      const nLoop = Math.floor(step / events.length);
      const nev = events[step % events.length];
      nextTime = nextTime0 + (nLoop * tr.loopBeats + nev.t) * tr.beat;
    }
  }

  function start() {
    muted = false;
    if (!ensureCtx()) return;
    if (playing) return;
    playing = true;
    step = 0;
    pulseQueue.length = 0;
    nextTime0 = ctx.currentTime + 0.22;
    nextTime = nextTime0;

    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.62, ctx.currentTime + 1.15);

    if (windGain) {
      windGain.gain.cancelScheduledValues(ctx.currentTime);
      windGain.gain.setValueAtTime(windGain.gain.value, ctx.currentTime);
      windGain.gain.linearRampToValueAtTime(0.02, ctx.currentTime + 1.8);
    }

    timer = setInterval(scheduler, 90);
    scheduler();
  }

  function stop() {
    muted = true;
    if (!ctx || !playing) return;
    playing = false;
    clearInterval(timer);
    pulseQueue.length = 0;

    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35);

    if (windGain) {
      windGain.gain.cancelScheduledValues(ctx.currentTime);
      windGain.gain.setValueAtTime(windGain.gain.value, ctx.currentTime);
      windGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
    }
  }

  function nextTrack() {
    trackIndex = (trackIndex + 1) % TRACKS.length;
    if (playing && ctx) {
      clearInterval(timer);
      pulseQueue.length = 0;
      step = 0;
      nextTime0 = ctx.currentTime + 0.14;
      nextTime = nextTime0;
      timer = setInterval(scheduler, 90);
      scheduler();
    } else if (!muted) {
      start();
    }
    const tr = TRACKS[trackIndex];
    return { index: trackIndex, name: tr.name, subtitle: tr.subtitle };
  }

  function getTrack() {
    const tr = TRACKS[trackIndex];
    return { index: trackIndex, name: tr.name, subtitle: tr.subtitle };
  }

  function getEnergy() {
    const nowPerf = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0.001, nowPerf - lastEnergyAt));
    lastEnergyAt = nowPerf;

    if (ctx && playing && ctx.state === 'running') {
      const t = ctx.currentTime;
      while (pulseQueue.length && pulseQueue[0].time <= t) {
        const p = pulseQueue.shift();
        if (t - p.time < 0.25) {
          if (p.bass) bassEnergy = Math.min(1.0, bassEnergy * 0.35 + p.strength);
          else melodyEnergy = Math.min(1.0, melodyEnergy * 0.35 + p.strength);
        }
      }
    }

    melodyEnergy *= Math.pow(0.035, dt);
    bassEnergy *= Math.pow(0.06, dt);
    sparkleEnergy *= Math.pow(0.04, dt);

    return {
      beat: Math.min(1, melodyEnergy + sparkleEnergy * 0.6),
      bass: bassEnergy,
      sparkle: sparkleEnergy,
    };
  }

  // ---------------- 立体声互动音效 ----------------
  function tone(freq, startOffset, dur, vol, panVal = 0) {
    if (muted) return;
    if (!ensureCtx() || ctx.state !== 'running') return;
    const t = ctx.currentTime + startOffset;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);

    if (ctx.createStereoPanner && panVal !== 0) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(panVal, t);
      o.connect(g).connect(p).connect(sfxGain);
    } else {
      o.connect(g).connect(sfxGain);
    }
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  // 启封火漆印章的温润水晶竖琴和弦
  function playSealOpen() {
    sparkleEnergy = 1.0;
    const chord = [['C5', -0.25], ['G5', -0.08], ['B5', 0.08], ['D6', 0.22], ['G6', 0.34]];
    chord.forEach(([n, pan], i) => {
      const f = N(n);
      tone(f, i * 0.055, 1.35, 0.11, pan);
      tone(f * 2, i * 0.055, 0.42, 0.03, pan);
    });
  }

  function playSleighBells() {
    sparkleEnergy = Math.min(1, sparkleEnergy + 0.65);
    const bells = [2637, 3136, 3520, 2637, 3951];
    bells.forEach((f, i) => {
      const off = i * 0.072;
      const pan = -0.35 + i * 0.18;
      tone(f, off, 0.28, 0.068, pan);
      tone(f * 1.503, off, 0.16, 0.025, pan);
    });
  }

  function playGiftOpen() {
    sparkleEnergy = 1.0;
    const notes = ['C5', 'E5', 'G5', 'B5', 'C6', 'E6'];
    notes.forEach((n, i) => {
      const f = N(n);
      const pan = -0.25 + i * 0.1;
      tone(f, i * 0.06, 1.05, 0.13, pan);
      tone(f * 2, i * 0.06, 0.38, 0.038, pan);
    });
  }

  function playSparkle() {
    sparkleEnergy = Math.min(1, sparkleEnergy + 0.45);
    const pool = ['G5', 'A5', 'C6', 'D6', 'E6'];
    const f = N(pool[(Math.random() * pool.length) | 0]);
    const pan = (Math.random() - 0.5) * 0.5;
    tone(f, 0, 0.48, 0.075, pan);
    tone(f * 2, 0.015, 0.22, 0.022, pan);
  }

  function playShootingStar() {
    sparkleEnergy = Math.min(1, sparkleEnergy + 0.55);
    ['E6', 'B5', 'G5', 'C6'].forEach((n, i) => {
      tone(N(n), i * 0.045, 0.62, 0.062, -0.3 + i * 0.22);
    });
  }

  function playWishLaunch() {
    sparkleEnergy = 1.0;
    ['C5', 'G5', 'B5', 'D6', 'E6', 'G6'].forEach((n, i) => {
      const f = N(n);
      const pan = -0.2 + i * 0.08;
      tone(f, i * 0.072, 1.2, 0.115, pan);
      tone(f * 2, i * 0.072 + 0.01, 0.42, 0.032, pan);
    });
  }

  function playThemeChime() {
    sparkleEnergy = Math.min(1, sparkleEnergy + 0.7);
    ['G5', 'C6', 'E6'].forEach((n, i) => tone(N(n), i * 0.055, 0.72, 0.08, -0.18 + i * 0.18));
  }

  function playScatter(expanding) {
    sparkleEnergy = 1.0;
    const seq = expanding ? ['C5','E5','G5','B5','D6','G6'] : ['G6','D6','B5','G5','E5','C5'];
    seq.forEach((n, i) => tone(N(n), i * 0.048, 0.8, 0.076, -0.25 + i * 0.1));
  }

  return {
    start,
    stop,
    nextTrack,
    getTrack,
    getEnergy,
    playSealOpen,
    playSleighBells,
    playGiftOpen,
    playSparkle,
    playShootingStar,
    playWishLaunch,
    playThemeChime,
    playScatter,
    get playing() { return playing; },
  };
})();
