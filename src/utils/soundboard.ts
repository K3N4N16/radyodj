let sbCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sbCtx) sbCtx = new Ctor();
  if (sbCtx.state === 'suspended') {
    sbCtx.resume().catch(() => {});
  }
  return sbCtx;
}

export type SoundEffectType = 'jingle' | 'dedication' | 'applause' | 'laugh' | 'timeSignal' | 'drum';

let soundboardMuted = false;

export function setSoundboardMuted(muted: boolean): void {
  soundboardMuted = Boolean(muted);
}

export function isSoundboardMuted(): boolean {
  return soundboardMuted;
}

export function playSoundEffect(type: SoundEffectType, volume = 70): void {
  if (soundboardMuted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const gain = ctx.createGain();
  const level = Math.max(0.05, Math.min(0.45, (volume / 100) * 0.32));
  gain.gain.setValueAtTime(level, now);
  gain.connect(ctx.destination);

  if (type === 'jingle') {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const start = now + i * 0.1;
      const dur = i === notes.length - 1 ? 0.45 : 0.16;

      // Fundamental + octave warmth
      [1, 0.5].forEach((mult, layer) => {
        const osc = ctx.createOscillator();
        const ng = ctx.createGain();
        osc.type = layer === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq * mult, start);
        ng.gain.setValueAtTime(0.001, start);
        ng.gain.exponentialRampToValueAtTime(layer === 0 ? 0.72 : 0.35, start + 0.018);
        ng.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(ng);
        ng.connect(gain);
        osc.start(start);
        osc.stop(start + dur + 0.03);
      });
    });
    return;
  }

  if (type === 'dedication') {
    // Warm romantic bell chord arpeggio (Fmaj7)
    const freqs = [349.23, 440.0, 523.25, 659.25];
    freqs.forEach((freq, i) => {
      const start = now + i * 0.12;
      [1, 1.5].forEach((mult, layer) => {
        const osc = ctx.createOscillator();
        const ng = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * mult, start);
        ng.gain.setValueAtTime(0.001, start);
        ng.gain.exponentialRampToValueAtTime(layer === 0 ? 0.75 : 0.25, start + 0.025);
        ng.gain.exponentialRampToValueAtTime(0.001, start + 0.75);
        osc.connect(ng);
        ng.connect(gain);
        osc.start(start);
        osc.stop(start + 0.8);
      });
    });
    return;
  }

  if (type === 'timeSignal') {
    // Classic 3 short pips + 1 long pip at 1000Hz
    [0, 0.3, 0.6, 0.9].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const ng = ctx.createGain();
      const start = now + offset;
      const dur = idx === 3 ? 0.45 : 0.1;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1000, start);
      ng.gain.setValueAtTime(0.001, start);
      ng.gain.exponentialRampToValueAtTime(0.65, start + 0.01);
      ng.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(ng);
      ng.connect(gain);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
    return;
  }

  if (type === 'drum') {
    // Punchy broadcast transition kick + tom roll
    [165, 140, 190].forEach((startFreq, i) => {
      const osc = ctx.createOscillator();
      const ng = ctx.createGain();
      const start = now + i * 0.14;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, start);
      osc.frequency.exponentialRampToValueAtTime(48, start + 0.14);
      ng.gain.setValueAtTime(0.9, start);
      ng.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(ng);
      ng.connect(gain);
      osc.start(start);
      osc.stop(start + 0.2);
    });
    return;
  }

  if (type === 'applause') {
    // Layered stereo hand-clap burst texture (no harsh white-noise hiss)
    const duration = 1.6;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    const clapCount = 68;
    for (let c = 0; c < clapCount; c++) {
      const startFrame = Math.floor(Math.random() * (bufferSize - ctx.sampleRate * 0.18));
      const clapLen = Math.floor(ctx.sampleRate * (0.025 + Math.random() * 0.04));
      const pan = Math.random();
      const gL = Math.cos(pan * Math.PI * 0.5);
      const gR = Math.sin(pan * Math.PI * 0.5);
      const amp = 0.22 + Math.random() * 0.22;
      let lp = 0;
      for (let j = 0; j < clapLen && startFrame + j < bufferSize; j++) {
        const white = Math.random() * 2 - 1;
        lp = lp * 0.45 + white * 0.55;
        const env = Math.min(1, j / 40) * Math.exp((-8.5 * j) / clapLen);
        const s = lp * amp * env;
        left[startFrame + j] += s * gL;
        right[startFrame + j] += s * gR;
      }
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.Q.setValueAtTime(0.85, now);

    noise.connect(filter);
    filter.connect(gain);
    noise.start(now);
    noise.stop(now + duration);
    return;
  }

  if (type === 'laugh') {
    // Warm multi-syllable studio chuckle/laughter ("ha-ha-ha-he")
    const syllables = [
      { offset: 0.0, pitch: 265, dur: 0.14 },
      { offset: 0.18, pitch: 245, dur: 0.14 },
      { offset: 0.36, pitch: 225, dur: 0.15 },
      { offset: 0.56, pitch: 210, dur: 0.18 },
    ];
    syllables.forEach((syl, idx) => {
      const start = now + syl.offset;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const formant = ctx.createBiquadFilter();
      const sg = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(syl.pitch + (idx % 2 === 0 ? 12 : -6), start);
      osc.frequency.exponentialRampToValueAtTime(syl.pitch * 0.78, start + syl.dur);

      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(syl.pitch * 2.02, start);
      harmonic.frequency.exponentialRampToValueAtTime(syl.pitch * 1.55, start + syl.dur);

      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(920 - idx * 45, start);
      formant.Q.setValueAtTime(2.6, start);

      sg.gain.setValueAtTime(0.001, start);
      sg.gain.exponentialRampToValueAtTime(0.75, start + 0.025);
      sg.gain.exponentialRampToValueAtTime(0.001, start + syl.dur);

      osc.connect(formant);
      harmonic.connect(formant);
      formant.connect(sg);
      sg.connect(gain);

      osc.start(start);
      harmonic.start(start);
      osc.stop(start + syl.dur + 0.03);
      harmonic.stop(start + syl.dur + 0.03);
    });
  }
}
