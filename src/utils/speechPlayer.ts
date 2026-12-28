import { EdgeNeuralVoiceId, GeminiTtsModel, GeminiVoiceName, VoiceEngine } from '../types/radio';
import { stripAudioDirectorTagsForSpeech } from '../constants/audioDirector';
import { apiFetch } from './authSession';

let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let audioCtx: AudioContext | null = null;
let speechEpoch = 0;
let speechQueueChain: Promise<void> = Promise.resolve();
let programAudioMuted = false;

export interface ClientBedAudioConfig {
  enabled: boolean;
  url: string;
  volume: number;
  mode: 'long_loop' | 'duck_smooth';
  introDelaySec: number;
}

let bedConfig: ClientBedAudioConfig = {
  enabled: false,
  url: '',
  volume: 28,
  mode: 'long_loop',
  introDelaySec: 2,
};
let bedAudioEl: HTMLAudioElement | null = null;
let bedFadeTimer: number | null = null;
let bedFadeResolve: (() => void) | null = null;
let bedStartedAtMs = 0;

function clearBedFadeTimer(): void {
  if (bedFadeTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(bedFadeTimer);
    bedFadeTimer = null;
  }
  if (bedFadeResolve) {
    const r = bedFadeResolve;
    bedFadeResolve = null;
    r();
  }
}

export function setClientBedAudioConfig(next: Partial<ClientBedAudioConfig>): void {
  bedConfig = {
    ...bedConfig,
    ...next,
    volume: Math.max(0, Math.min(100, Number(next.volume ?? bedConfig.volume) || 28)),
    introDelaySec: Math.max(
      0,
      Math.min(8, Number(next.introDelaySec ?? bedConfig.introDelaySec ?? 2) || 0)
    ),
  };
  if (bedAudioEl) {
    if (!bedConfig.enabled || !bedConfig.url) {
      void stopClientBedLoop(250);
    } else {
      bedAudioEl.muted = programAudioMuted;
      bedAudioEl.volume = programAudioMuted
        ? 0
        : Math.max(0.02, Math.min(0.75, (bedConfig.volume / 100) * 0.65));
    }
  }
}

export function getClientBedAudioConfig(): ClientBedAudioConfig {
  return { ...bedConfig };
}

export function startClientBedLoop(): void {
  if (typeof window === 'undefined') return;
  if (!bedConfig.enabled || !bedConfig.url.trim()) return;
  clearBedFadeTimer();

  try {
    const targetVol = programAudioMuted
      ? 0
      : Math.max(0.02, Math.min(0.75, (bedConfig.volume / 100) * 0.65));

    // If the exact same bed URL is already actively playing, smoothly ramp to target volume without restarting
    if (
      bedAudioEl &&
      bedAudioEl.getAttribute('data-bed-url') === bedConfig.url &&
      !bedAudioEl.paused
    ) {
      bedAudioEl.muted = programAudioMuted;
      bedAudioEl.volume = targetVol;
      if (bedStartedAtMs <= 0) bedStartedAtMs = Date.now();
      return;
    }

    if (!bedAudioEl || bedAudioEl.getAttribute('data-bed-url') !== bedConfig.url) {
      if (bedAudioEl) {
        bedAudioEl.pause();
        bedAudioEl.src = '';
      }
      bedAudioEl = new Audio(bedConfig.url);
      bedAudioEl.setAttribute('data-bed-url', bedConfig.url);
      bedAudioEl.loop = true;
    }
    bedAudioEl.muted = programAudioMuted;
    bedAudioEl.volume = 0;
    bedStartedAtMs = Date.now();
    bedAudioEl.play().catch(() => {});

    if (!programAudioMuted) {
      let step = 0;
      const steps = 10;
      const el = bedAudioEl;
      bedFadeTimer = window.setInterval(() => {
        step += 1;
        if (!el || programAudioMuted) {
          if (el) el.volume = 0;
          clearBedFadeTimer();
          return;
        }
        el.volume = Math.min(targetVol, (targetVol * step) / steps);
        if (step >= steps) clearBedFadeTimer();
      }, 45);
    }
  } catch {
    // ignore bed playback restriction
  }
}

export function preStartClientBedLoop(): number {
  if (!bedConfig.enabled || !bedConfig.url.trim()) return 0;
  startClientBedLoop();
  return bedStartedAtMs;
}

async function beginBedAndWaitIntro(myEpoch: number): Promise<boolean> {
  if (speechEpoch !== myEpoch) return false;
  if (!bedConfig.enabled || !bedConfig.url.trim()) return true;
  const alreadyPlaying = Boolean(
    bedAudioEl &&
      bedAudioEl.getAttribute('data-bed-url') === bedConfig.url &&
      !bedAudioEl.paused &&
      bedStartedAtMs > 0
  );
  if (!alreadyPlaying) {
    startClientBedLoop();
  }
  const totalDelayMs = Math.max(0, Math.min(8, bedConfig.introDelaySec || 0)) * 1000;
  const elapsedSinceStart = alreadyPlaying && bedStartedAtMs > 0 ? Date.now() - bedStartedAtMs : 0;
  const remainingWaitMs = Math.max(0, totalDelayMs - elapsedSinceStart);
  if (remainingWaitMs > 0 && typeof window !== 'undefined') {
    await new Promise<void>((resolve) => window.setTimeout(resolve, remainingWaitMs));
  }
  return speechEpoch === myEpoch;
}

export function stopClientBedLoop(fadeMs = 850): Promise<void> {
  bedStartedAtMs = 0;
  if (typeof window === 'undefined') return Promise.resolve();
  clearBedFadeTimer();
  const el = bedAudioEl;
  if (!el) return Promise.resolve();
  if (programAudioMuted || fadeMs <= 0 || el.paused) {
    el.pause();
    el.volume = 0;
    return Promise.resolve();
  }
  return new Promise<void>((resolve) => {
    bedFadeResolve = resolve;
    const startVol = el.volume;
    const steps = Math.max(4, Math.round(fadeMs / 45));
    let step = 0;
    bedFadeTimer = window.setInterval(() => {
      step += 1;
      el.volume = Math.max(0, startVol * (1 - step / steps));
      if (step >= steps) {
        el.pause();
        el.volume = 0;
        clearBedFadeTimer();
      }
    }, 45);
  });
}

export function setProgramAudioMuted(muted: boolean): void {
  programAudioMuted = Boolean(muted);
  if (activeAudio) {
    activeAudio.muted = programAudioMuted;
    if (programAudioMuted) {
      activeAudio.volume = 0;
    }
  }
  if (bedAudioEl) {
    bedAudioEl.muted = programAudioMuted;
    if (programAudioMuted) {
      bedAudioEl.volume = 0;
    }
  }
  if (programAudioMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isProgramAudioMuted(): boolean {
  return programAudioMuted;
}

function stopCurrentlyPlayingOnly(preserveBed = false): void {
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.src = '';
    activeAudio = null;
  }
  if (!preserveBed) {
    void stopClientBedLoop(180);
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function stopActiveAnnouncement(): void {
  speechEpoch += 1;
  stopCurrentlyPlayingOnly(false);
}

function enqueueSpeechTask<T>(fn: (myEpoch: number) => Promise<T>, fallbackVal: T): Promise<T> {
  const myEpoch = speechEpoch;
  const run = speechQueueChain.then(async () => {
    if (speechEpoch !== myEpoch) {
      return fallbackVal;
    }
    return fn(myEpoch);
  });
  speechQueueChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export async function playRadioJingle(volume = 55): Promise<void> {
  if (typeof window === 'undefined' || programAudioMuted) return;
  try {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;

    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const masterGain = audioCtx.createGain();
    const level = Math.max(0.02, Math.min(0.35, (volume / 100) * 0.25));
    masterGain.gain.setValueAtTime(level, now);
    masterGain.connect(audioCtx.destination);

    // Warm 3-note broadcast chime (C5 -> E5 -> G5)
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();
      const start = now + idx * 0.11;
      const duration = idx === notes.length - 1 ? 0.38 : 0.16;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      noteGain.gain.setValueAtTime(0.001, start);
      noteGain.gain.exponentialRampToValueAtTime(1.0, start + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(noteGain);
      noteGain.connect(masterGain);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    });

    await new Promise<void>((resolve) => window.setTimeout(resolve, 420));
  } catch {
    // ignore WebAudio restrictions
  }
}

function cleanSpeechText(raw: string): string {
  const { cleanText } = stripAudioDirectorTagsForSpeech(raw);
  return cleanText
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, '')
    .replace(/[✅❌⏭️📢🎧❤️🎵🎤🔍⏱️📋🗑️⏸️▶️🔮☕✨]/g, '')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function speakWithBrowser(
  text: string,
  volume: number,
  preferredGender: 'female' | 'male' = 'female'
): Promise<void> {
  return new Promise((resolve) => {
    const cleaned = cleanSpeechText(text);
    if (!cleaned) {
      resolve();
      return;
    }

    if (programAudioMuted) {
      const waitMs = Math.max(2200, Math.min(22_000, cleaned.length * 65));
      window.setTimeout(resolve, waitMs);
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'tr-TR';
    utterance.rate = 1.02;
    utterance.pitch = preferredGender === 'female' ? 1.04 : 0.96;
    utterance.volume = Math.max(0, Math.min(1, volume / 100));

    const voices = window.speechSynthesis.getVoices();
    const trVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('tr'));
    const femalePattern = /emel|yelda|filiz|seda|natural|google|female|bayan|kadın|woman/i;
    const malePattern = /ahmet|tolga|cem|mehmet|male|erkek|man/i;
    const trVoice =
      trVoices.find((v) =>
        preferredGender === 'female' ? femalePattern.test(v.name) : malePattern.test(v.name)
      ) ||
      trVoices.find((v) => /natural|google/i.test(v.name)) ||
      trVoices[0];
    if (trVoice) {
      utterance.voice = trVoice;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(guardTimer);
      resolve();
    };
    const estimatedDurationMs = Math.max(30_000, Math.min(260_000, cleaned.length * 140));
    const guardTimer = window.setTimeout(finish, estimatedDurationMs);

    utterance.onend = finish;
    utterance.onerror = finish;

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  });
}

let lastTtsNoticeAt = 0;

function emitThrottledNotice(
  onEngineNotice: ((msg: string) => void) | undefined,
  msg: string
): void {
  if (!onEngineNotice) return;
  const now = Date.now();
  if (now - lastTtsNoticeAt < 180_000) return;
  lastTtsNoticeAt = now;
  onEngineNotice(msg);
}

export async function playVoiceAnnouncement(options: {
  text: string;
  engine: VoiceEngine;
  ttsModel: GeminiTtsModel;
  geminiVoice: GeminiVoiceName;
  edgeVoice?: EdgeNeuralVoiceId;
  edgeRate?: number;
  edgePitch?: number;
  djStyle: string;
  volume: number;
  withJingle?: boolean;
  forwardToBroadcaster?: boolean;
  onEngineNotice?: (msg: string) => void;
}): Promise<void> {
  return enqueueSpeechTask<void>(async (myEpoch) => {
    stopCurrentlyPlayingOnly(bedConfig.enabled && Boolean(bedConfig.url.trim()));
    if (speechEpoch !== myEpoch) return;

    const {
      text,
      engine,
      ttsModel,
      geminiVoice,
      edgeVoice = 'tr-TR-EmelNeural',
      edgeRate = 4,
      edgePitch = 0,
      djStyle,
      volume,
      withJingle,
      forwardToBroadcaster,
      onEngineNotice,
    } = options;

    const preferredBrowserGender: 'female' | 'male' =
      edgeVoice === 'tr-TR-AhmetNeural' ? 'male' : 'female';

    if (withJingle) {
      await playRadioJingle(volume);
      if (speechEpoch !== myEpoch) return;
    }

    if (engine === 'browser') {
      if (forwardToBroadcaster) {
        apiFetch('/api/broadcast/announce', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            engine: 'edge_neural',
            edgeVoice,
            edgeRate,
            edgePitch,
            voiceName: geminiVoice,
            style: djStyle,
            withJingle: Boolean(withJingle),
            introDelaySec: bedConfig.enabled ? bedConfig.introDelaySec : 0,
          }),
        }).catch(() => {});
      }
      const canSpeak = await beginBedAndWaitIntro(myEpoch);
      if (!canSpeak) {
        await stopClientBedLoop(250);
        return;
      }
      try {
        await speakWithBrowser(text, volume, preferredBrowserGender);
      } finally {
        await stopClientBedLoop(1450);
      }
      return;
    }

    activeAbort = new AbortController();
    try {
      const res = await apiFetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          engine: engine === 'edge_neural' ? 'edge_neural' : 'gemini',
          model: ttsModel,
          voiceName: geminiVoice,
          style: djStyle,
          edgeVoice,
          edgeRate,
          edgePitch,
        }),
        signal: activeAbort.signal,
      });

      if (speechEpoch !== myEpoch) return;

      const forwardBrowserFallbackToBroadcaster = () => {
        if (!forwardToBroadcaster) return;
        apiFetch('/api/broadcast/announce', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            engine: 'edge_neural',
            edgeVoice,
            edgeRate,
            edgePitch,
            voiceName: geminiVoice,
            style: djStyle,
            withJingle: Boolean(withJingle),
            introDelaySec: bedConfig.enabled ? bedConfig.introDelaySec : 0,
          }),
        }).catch(() => {});
      };

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const rawMsg =
          typeof errData?.error === 'string' ? errData.error : `TTS sunucu hatası (${res.status})`;
        const cleanNotice =
          res.status === 429 || rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED')
            ? 'Gemini TTS ücretsiz kotası doldu; tarayıcı Türkçe sesine geçildi.'
            : rawMsg.length > 140
            ? 'TTS servisi şu an yoğun; tarayıcı Türkçe sesine geçildi.'
            : `${rawMsg} Tarayıcı Türkçe sesine geçildi.`;
        emitThrottledNotice(onEngineNotice, cleanNotice);
        forwardBrowserFallbackToBroadcaster();
        const canSpeak = await beginBedAndWaitIntro(myEpoch);
        if (canSpeak) {
          try {
            await speakWithBrowser(text, volume, preferredBrowserGender);
          } finally {
            await stopClientBedLoop(1450);
          }
        } else {
          await stopClientBedLoop(250);
        }
        return;
      }

      const data = (await res.json()) as {
        audioBase64?: string | null;
        mimeType?: string;
        fallbackToBrowser?: boolean;
        engineUsed?: string;
        reason?: string;
      };
      if (speechEpoch !== myEpoch) return;

      if (data.engineUsed === 'edge_neural_fallback' && data.reason) {
        emitThrottledNotice(onEngineNotice, data.reason);
      }

      if (data.fallbackToBrowser || !data.audioBase64) {
        emitThrottledNotice(
          onEngineNotice,
          data.reason || 'Gemini TTS kotası nedeniyle tarayıcı Türkçe sesine geçildi.'
        );
        forwardBrowserFallbackToBroadcaster();
        const canSpeak = await beginBedAndWaitIntro(myEpoch);
        if (canSpeak) {
          try {
            await speakWithBrowser(text, volume, preferredBrowserGender);
          } finally {
            await stopClientBedLoop(1450);
          }
        } else {
          await stopClientBedLoop(250);
        }
        return;
      }

      const resolvedMime =
        data.mimeType || (engine === 'edge_neural' ? 'audio/mpeg' : 'audio/wav');

      if (forwardToBroadcaster) {
        apiFetch('/api/broadcast/announce', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: data.audioBase64,
            mimeType: resolvedMime,
            withJingle: Boolean(withJingle),
            introDelaySec: bedConfig.enabled ? bedConfig.introDelaySec : 0,
          }),
        }).catch(() => {});
      }

      const canSpeak = await beginBedAndWaitIntro(myEpoch);
      if (!canSpeak) {
        await stopClientBedLoop(250);
        return;
      }

      await new Promise<void>((resolve) => {
        const audio = new Audio(`data:${resolvedMime};base64,${data.audioBase64}`);
        activeAudio = audio;
        audio.muted = programAudioMuted;
        audio.volume = programAudioMuted ? 0 : Math.max(0, Math.min(1, volume / 100));
        let settled = false;
        let guardTimer = window.setTimeout(
          () => void done(),
          Math.max(60_000, Math.min(300_000, text.length * 150))
        );
        const done = async () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(guardTimer);
          if (activeAudio === audio) activeAudio = null;
          await stopClientBedLoop(1450);
          resolve();
        };
        audio.onloadedmetadata = () => {
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            window.clearTimeout(guardTimer);
            guardTimer = window.setTimeout(
              () => void done(),
              Math.max(45_000, Math.min(360_000, Math.ceil((audio.duration + 12) * 1000)))
            );
          }
        };
        audio.onended = () => void done();
        audio.onerror = () => void done();
        audio.play().catch(() => {
          window.clearTimeout(guardTimer);
          if (activeAudio === audio) activeAudio = null;
          if (!programAudioMuted) {
            emitThrottledNotice(
              onEngineNotice,
              'Tarayıcı otomatik ses çalmayı engelledi; tarayıcı sesi deneniyor.'
            );
          }
          speakWithBrowser(text, volume, preferredBrowserGender).then(() => void done());
        });
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        await stopClientBedLoop(200);
        return;
      }
      if (speechEpoch !== myEpoch) {
        await stopClientBedLoop(200);
        return;
      }
      emitThrottledNotice(onEngineNotice, 'Sesli anons isteği başarısız oldu, tarayıcı Türkçe sesi kullanılıyor.');
      if (forwardToBroadcaster) {
        apiFetch('/api/broadcast/announce', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            engine: 'edge_neural',
            edgeVoice,
            edgeRate,
            edgePitch,
            voiceName: geminiVoice,
            style: djStyle,
            withJingle: Boolean(withJingle),
            introDelaySec: bedConfig.enabled ? bedConfig.introDelaySec : 0,
          }),
        }).catch(() => {});
      }
      const canSpeak = await beginBedAndWaitIntro(myEpoch);
      if (canSpeak) {
        try {
          await speakWithBrowser(text, volume, preferredBrowserGender);
        } finally {
          await stopClientBedLoop(1450);
        }
      } else {
        await stopClientBedLoop(250);
      }
    }
  }, undefined);
}

export async function synthesizeSpeechAudio(options: {
  text: string;
  engine: VoiceEngine;
  ttsModel: GeminiTtsModel;
  geminiVoice: GeminiVoiceName;
  edgeVoice?: EdgeNeuralVoiceId;
  edgeRate?: number;
  edgePitch?: number;
  djStyle: string;
  signal?: AbortSignal;
}): Promise<{ audioBase64: string; mimeType: string } | null> {
  const {
    text,
    engine,
    ttsModel,
    geminiVoice,
    edgeVoice = 'tr-TR-EmelNeural',
    edgeRate = 4,
    edgePitch = 0,
    djStyle,
    signal,
  } = options;
  if (!text.trim() || engine === 'browser') return null;

  const localController = signal ? null : new AbortController();
  const timeoutId = localController
    ? window.setTimeout(() => localController.abort(), 38_000)
    : null;

  try {
    const res = await apiFetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        engine: engine === 'edge_neural' ? 'edge_neural' : 'gemini',
        model: ttsModel,
        voiceName: geminiVoice,
        style: djStyle,
        edgeVoice,
        edgeRate,
        edgePitch,
      }),
      signal: signal || localController?.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => ({}))) as {
      audioBase64?: string | null;
      mimeType?: string;
      fallbackToBrowser?: boolean;
    };
    if (data.fallbackToBrowser || !data.audioBase64) return null;
    return {
      audioBase64: data.audioBase64,
      mimeType: data.mimeType || (engine === 'edge_neural' ? 'audio/mpeg' : 'audio/wav'),
    };
  } catch {
    return null;
  } finally {
    if (timeoutId !== null) window.clearTimeout(timeoutId);
  }
}

export async function playPreSynthesizedAudio(options: {
  audioBase64: string;
  mimeType?: string;
  volume: number;
  withJingle?: boolean;
  forwardToBroadcaster?: boolean;
}): Promise<boolean> {
  return enqueueSpeechTask<boolean>(async (myEpoch) => {
    stopCurrentlyPlayingOnly(bedConfig.enabled && Boolean(bedConfig.url.trim()));
    if (speechEpoch !== myEpoch) return false;

    const {
      audioBase64,
      mimeType = 'audio/wav',
      volume,
      withJingle = false,
      forwardToBroadcaster = false,
    } = options;
    if (!audioBase64) return false;

    if (forwardToBroadcaster) {
      apiFetch('/api/broadcast/announce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType,
          withJingle: Boolean(withJingle),
          introDelaySec: bedConfig.enabled ? bedConfig.introDelaySec : 0,
        }),
      }).catch(() => {});
    }

    if (withJingle) {
      await playRadioJingle(volume);
      if (speechEpoch !== myEpoch) return false;
    }

    const canSpeak = await beginBedAndWaitIntro(myEpoch);
    if (!canSpeak) {
      await stopClientBedLoop(250);
      return false;
    }

    return new Promise<boolean>((resolve) => {
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      activeAudio = audio;
      audio.muted = programAudioMuted;
      audio.volume = programAudioMuted ? 0 : Math.max(0, Math.min(1, volume / 100));

      let settled = false;
      let guardTimer = window.setTimeout(() => void done(true), 360_000);
      const done = async (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(guardTimer);
        if (activeAudio === audio) activeAudio = null;
        await stopClientBedLoop(1450);
        resolve(ok);
      };

      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          window.clearTimeout(guardTimer);
          const fullTimeoutMs = Math.max(60_000, Math.min(600_000, Math.ceil((audio.duration + 18) * 1000)));
          guardTimer = window.setTimeout(() => void done(true), fullTimeoutMs);
          if (programAudioMuted) {
            const fallbackWait = Math.ceil((audio.duration + 0.5) * 1000);
            audio.play().catch(() => {
              window.setTimeout(() => void done(true), fallbackWait);
            });
          }
        }
      };
      audio.onended = () => void done(true);
      audio.onerror = () => void done(false);
      audio.play().catch(() => {
        if (programAudioMuted) {
          window.setTimeout(() => void done(true), 4000);
        } else {
          void done(false);
        }
      });
    });
  }, false);
}

export async function playAudioBlobAnnouncement(options: {
  blob: Blob;
  title?: string;
  volume: number;
  withJingle?: boolean;
  forwardToBroadcaster?: boolean;
}): Promise<boolean> {
  return enqueueSpeechTask<boolean>(async (myEpoch) => {
    stopCurrentlyPlayingOnly(bedConfig.enabled && Boolean(bedConfig.url.trim()));
    if (speechEpoch !== myEpoch) return false;

    const { blob, title = 'Canlı Sesli Anons', volume, withJingle = false, forwardToBroadcaster = false } =
      options;
    if (!blob || blob.size === 0) return false;

    if (forwardToBroadcaster) {
      const mime = (blob.type || 'audio/webm').toLowerCase();
      const ext = mime.includes('wav')
        ? 'wav'
        : mime.includes('mp3') || mime.includes('mpeg')
        ? 'mp3'
        : mime.includes('ogg')
        ? 'ogg'
        : mime.includes('mp4') || mime.includes('m4a')
        ? 'm4a'
        : 'webm';
      apiFetch('/api/broadcast/push-audio', {
        method: 'POST',
        headers: {
          'Content-Type': blob.type || 'application/octet-stream',
          'x-audio-kind': 'voice',
          'x-audio-format': ext,
          'x-track-title': encodeURIComponent(title.slice(0, 120)),
        },
        body: blob,
      }).catch(() => {});
    }

    if (withJingle) {
      await playRadioJingle(volume);
      if (speechEpoch !== myEpoch) return false;
    }

    const canSpeak = await beginBedAndWaitIntro(myEpoch);
    if (!canSpeak) {
      await stopClientBedLoop(250);
      return false;
    }

    const objectUrl = URL.createObjectURL(blob);
    return new Promise<boolean>((resolve) => {
      const audio = new Audio(objectUrl);
      activeAudio = audio;
      audio.muted = programAudioMuted;
      audio.volume = programAudioMuted ? 0 : Math.max(0, Math.min(1, volume / 100));

      let settled = false;
      const done = async (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(guardTimer);
        if (activeAudio === audio) activeAudio = null;
        await stopClientBedLoop(1450);
        URL.revokeObjectURL(objectUrl);
        resolve(ok);
      };

      const guardTimer = window.setTimeout(() => void done(true), 240_000);
      audio.onended = () => void done(true);
      audio.onerror = () => void done(false);
      audio.play().catch(() => {
        if (programAudioMuted) {
          window.setTimeout(() => void done(true), 3000);
        } else {
          void done(false);
        }
      });
    });
  }, false);
}
