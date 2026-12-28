let keepAliveCtx: AudioContext | null = null;
let keepAliveOsc: OscillatorNode | null = null;
let keepAliveGain: GainNode | null = null;
let wakeLockSentinel: { release: () => Promise<void>; released?: boolean } | null = null;

export function unlockAudioPlayback(): void {
  if (typeof window === 'undefined') return;
  try {
    if (!keepAliveCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) {
        keepAliveCtx = new Ctor();
      }
    }
    if (keepAliveCtx && keepAliveCtx.state === 'suspended') {
      keepAliveCtx.resume().catch(() => {});
    }
  } catch {
    // ignore
  }
}

export async function requestBroadcastWakeLock(active: boolean): Promise<void> {
  if (typeof navigator === 'undefined') return;
  const nav = navigator as unknown as {
    wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void>; released?: boolean }> };
  };
  if (!nav.wakeLock) return;

  try {
    if (active) {
      if (!wakeLockSentinel || wakeLockSentinel.released) {
        wakeLockSentinel = await nav.wakeLock.request('screen');
      }
    } else if (wakeLockSentinel) {
      await wakeLockSentinel.release();
      wakeLockSentinel = null;
    }
  } catch {
    // WakeLock requires active/visible document or supported browser; silently ignore
  }
}

export function setBackgroundAudioKeepAlive(active: boolean): void {
  if (typeof window === 'undefined') return;

  try {
    if (active) {
      if (!keepAliveCtx) {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        keepAliveCtx = new Ctor();
      }
      if (keepAliveCtx.state === 'suspended') {
        keepAliveCtx.resume().catch(() => {});
      }
      if (!keepAliveOsc) {
        const osc = keepAliveCtx.createOscillator();
        const gain = keepAliveCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(20, keepAliveCtx.currentTime);
        // Virtually silent signal to keep browser tab timers & media active in background
        gain.gain.setValueAtTime(0.00003, keepAliveCtx.currentTime);
        osc.connect(gain);
        gain.connect(keepAliveCtx.destination);
        osc.start();
        keepAliveOsc = osc;
        keepAliveGain = gain;
      }
      void requestBroadcastWakeLock(true);
    } else {
      if (keepAliveOsc) {
        try {
          keepAliveOsc.stop();
          keepAliveOsc.disconnect();
        } catch {
          // ignore
        }
        keepAliveOsc = null;
      }
      if (keepAliveGain) {
        try {
          keepAliveGain.disconnect();
        } catch {
          // ignore
        }
        keepAliveGain = null;
      }
      void requestBroadcastWakeLock(false);
    }
  } catch {
    // ignore WebAudio restrictions
  }
}

/**
 * Creates a timer backed by a dedicated Web Worker so browsers do NOT throttle
 * playlist transition & progress ticks when the user switches windows or tabs.
 */
export function createBackgroundInterval(callback: () => void, intervalMs: number): () => void {
  if (typeof window === 'undefined') return () => {};

  if (typeof Worker !== 'undefined' && typeof Blob !== 'undefined') {
    try {
      const code = `
        var id = setInterval(function () { postMessage(1); }, ${Math.max(50, Math.round(intervalMs))});
        self.onmessage = function (e) {
          if (e.data === 'stop') { clearInterval(id); close(); }
        };
      `;
      const blob = new Blob([code], { type: 'application/javascript' });
      const blobUrl = URL.createObjectURL(blob);
      const worker = new Worker(blobUrl);
      worker.onmessage = () => {
        callback();
      };
      return () => {
        try {
          worker.postMessage('stop');
          worker.terminate();
        } catch {
          // ignore
        }
        URL.revokeObjectURL(blobUrl);
      };
    } catch {
      // Fall back to standard timer if CSP/sandbox disallows Blob workers
    }
  }

  const timer = window.setInterval(callback, intervalMs);
  return () => window.clearInterval(timer);
}

export function updateMediaSession(params: {
  title: string;
  artist: string;
  stationName: string;
  artwork?: string;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onStop: () => void;
}): void {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;

  try {
    const ms = navigator.mediaSession;
    if (typeof window !== 'undefined' && 'MediaMetadata' in window) {
      ms.metadata = new window.MediaMetadata({
        title: params.title || params.stationName,
        artist: params.artist || 'Canlı Yayın',
        album: params.stationName,
        artwork: params.artwork
          ? [{ src: params.artwork, sizes: '512x512', type: 'image/jpeg' }]
          : [],
      });
    }
    ms.playbackState = params.isPlaying ? 'playing' : 'paused';
    ms.setActionHandler('play', params.onPlay);
    ms.setActionHandler('pause', params.onPause);
    ms.setActionHandler('nexttrack', params.onNext);
    ms.setActionHandler('stop', params.onStop);
  } catch {
    // ignore unsupported mediaSession actions
  }
}
