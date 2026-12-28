import { useEffect, useRef } from 'react';
import { AudioPlaybackState } from '../types/radio';
import { createBackgroundInterval } from '../utils/backgroundAudio';

interface LocalAudioDeckProps {
  trackKey?: string;
  src: string | null;
  isPlaying: boolean;
  isDucked: boolean;
  duckLevel?: number;
  duckFadeProfile?: 'yumusak' | 'dengeli' | 'hizli';
  programMuted?: boolean;
  volume: number;
  unlockTrigger?: number;
  onProgress: (currentSeconds: number, totalSeconds: number) => void;
  onEnded: () => void;
  onError: () => void;
  onPlaybackStateChange?: (state: AudioPlaybackState) => void;
  audioRefOut: (audio: HTMLAudioElement | null) => void;
  resumeAtSeconds?: number;
  suspendWatchdog?: boolean;
}

function calcTargetRatio(
  volume: number,
  isDucked: boolean,
  programMuted?: boolean,
  duckLevel = 0.13
): number {
  if (programMuted) return 0;
  const raw = Math.max(0, Math.min(1, volume / 100));
  const clampedDuck = Math.max(0.05, Math.min(0.8, duckLevel));
  return isDucked ? Math.max(0.04, raw * clampedDuck) : raw;
}

export function LocalAudioDeck({
  trackKey = '',
  src,
  isPlaying,
  isDucked,
  duckLevel = 0.13,
  duckFadeProfile = 'yumusak',
  programMuted = false,
  volume,
  unlockTrigger = 0,
  onProgress,
  onEnded,
  onError,
  onPlaybackStateChange,
  audioRefOut,
  resumeAtSeconds = 0,
  suspendWatchdog = false,
}: LocalAudioDeckProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const srcRef = useRef<string | null>(src);
  srcRef.current = src;
  const isPlayingRef = useRef<boolean>(isPlaying);
  isPlayingRef.current = isPlaying;
  const programMutedRef = useRef<boolean>(programMuted);
  programMutedRef.current = programMuted;
  const isDuckedRef = useRef<boolean>(isDucked);
  isDuckedRef.current = isDucked;
  const duckLevelRef = useRef<number>(duckLevel);
  duckLevelRef.current = duckLevel;
  const volumeRef = useRef<number>(volume);
  volumeRef.current = volume;
  const suspendWatchdogRef = useRef<boolean>(suspendWatchdog);
  suspendWatchdogRef.current = suspendWatchdog;

  const lastLoadedKeyRef = useRef<string>('');
  const loadStartedAtRef = useRef<number>(0);
  const lastProgressAtRef = useRef<number>(0);
  const lastCurrentTimeRef = useRef<number>(0);
  const hasProgressedRef = useRef<boolean>(false);
  const blockedRef = useRef<boolean>(false);
  const blockedSinceRef = useRef<number>(0);
  const lastBlockedRetryAtRef = useRef<number>(0);
  const mutedKickInFlightRef = useRef<boolean>(false);
  const reportedErrorKeyRef = useRef<string>('');
  const reportedEndedKeyRef = useRef<string>('');
  const didApplyResumeRef = useRef<boolean>(false);
  const playAttemptIdRef = useRef<number>(0);
  const resumeAtRef = useRef<number>(resumeAtSeconds);
  resumeAtRef.current = resumeAtSeconds;

  const callbacksRef = useRef({
    onProgress,
    onEnded,
    onError,
    onPlaybackStateChange,
    audioRefOut,
  });
  callbacksRef.current = {
    onProgress,
    onEnded,
    onError,
    onPlaybackStateChange,
    audioRefOut,
  };

  useEffect(() => {
    const el = audioRef.current;
    callbacksRef.current.audioRefOut(el);
    return () => {
      if (fadeTimerRef.current) window.clearInterval(fadeTimerRef.current);
      callbacksRef.current.audioRefOut(null);
    };
  }, []);

  const isPlayPendingRef = useRef<boolean>(false);

  const attemptPlay = (el: HTMLAudioElement, currentLoadKey: string) => {
    if (!el.paused && !el.ended) {
      callbacksRef.current.onPlaybackStateChange?.('playing');
      return;
    }
    if (isPlayPendingRef.current) return;
    const attemptId = ++playAttemptIdRef.current;
    isPlayPendingRef.current = true;
    blockedRef.current = false;
    blockedSinceRef.current = 0;
    mutedKickInFlightRef.current = false;
    callbacksRef.current.onPlaybackStateChange?.('loading');
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (playAttemptIdRef.current === attemptId) {
            isPlayPendingRef.current = false;
            mutedKickInFlightRef.current = false;
            el.muted = Boolean(programMutedRef.current);
          }
        })
        .catch((err: unknown) => {
          if (playAttemptIdRef.current !== attemptId || !srcRef.current) {
            isPlayPendingRef.current = false;
            mutedKickInFlightRef.current = false;
            return;
          }
          const name = err instanceof Error ? err.name : '';
          if (name === 'NotAllowedError') {
            // Try muted kick -> immediate unmute (works in many browsers after async TTS announcement)
            mutedKickInFlightRef.current = true;
            el.muted = true;
            const mutedPromise = el.play();
            if (mutedPromise && typeof mutedPromise.then === 'function') {
              mutedPromise
                .then(() => {
                  isPlayPendingRef.current = false;
                  window.setTimeout(() => {
                    mutedKickInFlightRef.current = false;
                    if (!srcRef.current || playAttemptIdRef.current !== attemptId) return;
                    try {
                      el.muted = Boolean(programMutedRef.current);
                      const isActuallyAudible = !el.paused && (Boolean(programMutedRef.current) || !el.muted);
                      if (!isActuallyAudible) {
                        el.pause();
                        blockedRef.current = true;
                        if (!blockedSinceRef.current) blockedSinceRef.current = Date.now();
                        callbacksRef.current.onPlaybackStateChange?.('blocked');
                      } else {
                        blockedRef.current = false;
                        blockedSinceRef.current = 0;
                        callbacksRef.current.onPlaybackStateChange?.('playing');
                      }
                    } catch {
                      blockedRef.current = true;
                      if (!blockedSinceRef.current) blockedSinceRef.current = Date.now();
                      callbacksRef.current.onPlaybackStateChange?.('blocked');
                    }
                  }, 120);
                })
                .catch(() => {
                  mutedKickInFlightRef.current = false;
                  isPlayPendingRef.current = false;
                  el.muted = Boolean(programMutedRef.current);
                  blockedRef.current = true;
                  if (!blockedSinceRef.current) blockedSinceRef.current = Date.now();
                  callbacksRef.current.onPlaybackStateChange?.('blocked');
                });
            } else {
              mutedKickInFlightRef.current = false;
              isPlayPendingRef.current = false;
              el.muted = Boolean(programMutedRef.current);
              blockedRef.current = true;
              if (!blockedSinceRef.current) blockedSinceRef.current = Date.now();
              callbacksRef.current.onPlaybackStateChange?.('blocked');
            }
          } else if (name !== 'AbortError') {
            isPlayPendingRef.current = false;
            if (reportedErrorKeyRef.current !== currentLoadKey) {
              reportedErrorKeyRef.current = currentLoadKey;
              callbacksRef.current.onPlaybackStateChange?.('error');
              callbacksRef.current.onError();
            }
          } else {
            isPlayPendingRef.current = false;
          }
        });
    } else {
      isPlayPendingRef.current = false;
    }
  };

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    if (!src) {
      isPlayPendingRef.current = false;
      el.pause();
      lastLoadedKeyRef.current = '';
      el.removeAttribute('src');
      el.removeAttribute('data-src');
      return;
    }

    const loadKey = `${trackKey}::${src}`;
    if (lastLoadedKeyRef.current !== loadKey) {
      lastLoadedKeyRef.current = loadKey;
      loadStartedAtRef.current = Date.now();
      lastProgressAtRef.current = Date.now();
      lastCurrentTimeRef.current = 0;
      hasProgressedRef.current = false;
      blockedRef.current = false;
      blockedSinceRef.current = 0;
      lastBlockedRetryAtRef.current = 0;
      mutedKickInFlightRef.current = false;
      isPlayPendingRef.current = false;
      reportedErrorKeyRef.current = '';
      reportedEndedKeyRef.current = '';
      didApplyResumeRef.current = false;
      if (fadeTimerRef.current) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      el.muted = Boolean(programMutedRef.current);
      el.setAttribute('data-src', src);
      el.src = src;
      el.currentTime = 0;
      el.volume = calcTargetRatio(
        volumeRef.current,
        isDuckedRef.current,
        programMutedRef.current,
        duckLevelRef.current
      );
      el.load();
    }

    if (isPlaying) {
      if (!hasProgressedRef.current) {
        loadStartedAtRef.current = Date.now();
        blockedRef.current = false;
        blockedSinceRef.current = 0;
        if (el.readyState === 0 && el.networkState === 3) {
          el.load();
        }
      }
      attemptPlay(el, loadKey);
    } else {
      isPlayPendingRef.current = false;
      el.pause();
      callbacksRef.current.onPlaybackStateChange?.('paused');
    }
  }, [trackKey, src, isPlaying]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = Boolean(programMuted);
    if (programMuted) {
      el.volume = 0;
    } else {
      el.volume = calcTargetRatio(
        volumeRef.current,
        isDuckedRef.current,
        false,
        duckLevelRef.current
      );
    }
  }, [programMuted]);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = src && isPlaying ? 'playing' : 'paused';
      } catch {
        // ignore browser mediaSession limitation
      }
    }
  }, [src, isPlaying]);

  useEffect(() => {
    if (unlockTrigger <= 0) return;
    const el = audioRef.current;
    if (el && srcRef.current && isPlayingRef.current) {
      blockedRef.current = false;
      el.muted = false;
      attemptPlay(el, lastLoadedKeyRef.current);
    }
  }, [unlockTrigger]);

  // Auto-unlock audio element on any user click/tap when blocked + Web Worker stall watchdog
  useEffect(() => {
    if (!src || !isPlaying) return;
    const onGestureUnlock = () => {
      const el = audioRef.current;
      if (el && blockedRef.current && srcRef.current && isPlayingRef.current) {
        blockedRef.current = false;
        el.muted = false;
        attemptPlay(el, lastLoadedKeyRef.current);
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('pointerdown', onGestureUnlock, true);
      document.addEventListener('keydown', onGestureUnlock, true);
    }

    const stopTimer = createBackgroundInterval(() => {
      const el = audioRef.current;
      const activeKey = lastLoadedKeyRef.current;
      if (!el || !srcRef.current || !isPlayingRef.current || !activeKey) return;
      if (reportedErrorKeyRef.current === activeKey || reportedEndedKeyRef.current === activeKey) {
        return;
      }

      if (el.error || (el.networkState === 3 && !hasProgressedRef.current && Date.now() - loadStartedAtRef.current > 1500)) {
        reportedErrorKeyRef.current = activeKey;
        callbacksRef.current.onPlaybackStateChange?.('error');
        callbacksRef.current.onError();
        return;
      }

      const now = Date.now();
      if (suspendWatchdogRef.current) {
        // Keep watchdog clocks fresh during intro-bed / announcement holds so tracks never fail over mid-announcement
        loadStartedAtRef.current = now;
        lastProgressAtRef.current = now;
        return;
      }

      if (!mutedKickInFlightRef.current && !programMutedRef.current && el.muted) {
        el.muted = false;
      }

      if (blockedRef.current) {
        if (!blockedSinceRef.current) blockedSinceRef.current = now;
        if (now - lastBlockedRetryAtRef.current > 2400) {
          lastBlockedRetryAtRef.current = now;
          attemptPlay(el, activeKey);
        }
        // Fail over cleanly to YouTubeDeck or next track if audio stays autoplay-blocked
        if (now - blockedSinceRef.current > 5500) {
          blockedRef.current = false;
          reportedErrorKeyRef.current = activeKey;
          callbacksRef.current.onPlaybackStateChange?.('error');
          callbacksRef.current.onError();
        }
        return;
      }

      if (el.paused && hasProgressedRef.current && !el.ended) {
        attemptPlay(el, activeKey);
      }

      if (!hasProgressedRef.current && el.currentTime < 0.15) {
        if (now - loadStartedAtRef.current > 6800) {
          reportedErrorKeyRef.current = activeKey;
          callbacksRef.current.onPlaybackStateChange?.('error');
          callbacksRef.current.onError();
        }
        return;
      }

      // Catch BOTH buffering stalls (readyState < 3) AND frozen chunked MP3 streams (progress paused > 11s)
      if (hasProgressedRef.current && !el.paused && !el.ended) {
        const stalledMs = now - lastProgressAtRef.current;
        if ((el.readyState < 3 && stalledMs > 10500) || stalledMs > 12000) {
          reportedErrorKeyRef.current = activeKey;
          callbacksRef.current.onPlaybackStateChange?.('error');
          callbacksRef.current.onError();
        }
      }
    }, 1000);

    const onVisChange = () => {
      const el = audioRef.current;
      if (el && el.paused && !el.ended && srcRef.current && isPlayingRef.current && !blockedRef.current) {
        attemptPlay(el, lastLoadedKeyRef.current);
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisChange);
    }

    return () => {
      stopTimer();
      if (typeof document !== 'undefined') {
        document.removeEventListener('pointerdown', onGestureUnlock, true);
        document.removeEventListener('keydown', onGestureUnlock, true);
        document.removeEventListener('visibilitychange', onVisChange);
      }
    };
  }, [src, isPlaying, trackKey]);

  // Smooth volume ramp for voiceover ducking
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const target = calcTargetRatio(volume, isDucked, programMuted, duckLevel);
    const start = el.volume;
    if (Math.abs(start - target) < 0.008) {
      el.volume = target;
      return;
    }

    if (fadeTimerRef.current) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }

    const isDuckingDown = target < start;
    const tickMs = 30;
    const durationMs =
      duckFadeProfile === 'hizli'
        ? isDuckingDown
          ? 240
          : 480
        : duckFadeProfile === 'dengeli'
        ? isDuckingDown
          ? 420
          : 780
        : isDuckingDown
        ? 540
        : 1140;
    const steps = Math.max(6, Math.round(durationMs / tickMs));
    let step = 0;
    fadeTimerRef.current = window.setInterval(() => {
      const liveDesired = calcTargetRatio(
        volumeRef.current,
        isDuckedRef.current,
        programMutedRef.current,
        duckLevelRef.current
      );
      if (isDuckedRef.current && target > liveDesired + 0.01) {
        el.volume = liveDesired;
        if (fadeTimerRef.current) {
          window.clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
        }
        return;
      }
      step += 1;
      const t = Math.min(1, step / steps);
      // Ease-out for gentle dip beneath voice; cosine ease-in-out for natural swell back up
      const eased = isDuckingDown ? 1 - (1 - t) * (1 - t) : 0.5 - 0.5 * Math.cos(Math.PI * t);
      el.volume = Math.max(0, Math.min(1, start + (target - start) * eased));
      if (step >= steps && fadeTimerRef.current) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    }, tickMs);

    return () => {
      if (fadeTimerRef.current) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    };
  }, [volume, isDucked, duckLevel, duckFadeProfile, programMuted]);

  return (
    <audio
      ref={audioRef}
      preload="auto"
      className="hidden"
      onLoadStart={() => {
        if (srcRef.current && isPlayingRef.current) {
          callbacksRef.current.onPlaybackStateChange?.('loading');
        }
      }}
      onWaiting={() => {
        if (srcRef.current && isPlayingRef.current) {
          callbacksRef.current.onPlaybackStateChange?.('loading');
        }
      }}
      onCanPlay={() => {
        const el = audioRef.current;
        if (
          el &&
          srcRef.current &&
          isPlayingRef.current &&
          el.paused &&
          !el.ended &&
          !blockedRef.current &&
          !isPlayPendingRef.current
        ) {
          attemptPlay(el, lastLoadedKeyRef.current);
        }
      }}
      onPlaying={() => {
        const el = audioRef.current;
        if (srcRef.current) {
          if (el) {
            const desired = calcTargetRatio(
              volumeRef.current,
              isDuckedRef.current,
              programMutedRef.current,
              duckLevelRef.current
            );
            if (isDuckedRef.current && el.volume > desired + 0.02) {
              el.volume = desired;
            }
          }
          isPlayPendingRef.current = false;
          blockedRef.current = false;
          lastProgressAtRef.current = Date.now();
          callbacksRef.current.onPlaybackStateChange?.('playing');
        }
      }}
      onPause={() => {
        if (srcRef.current && !isPlayingRef.current) {
          callbacksRef.current.onPlaybackStateChange?.('paused');
        }
      }}
      onSeeked={(e) => {
        const el = e.currentTarget;
        if (srcRef.current && el.getAttribute('data-src') === srcRef.current) {
          const ct = el.currentTime || 0;
          // Prevent false stall detections after intro-bed rewind or manual seek backward
          lastCurrentTimeRef.current = ct;
          lastProgressAtRef.current = Date.now();
          loadStartedAtRef.current = Date.now();
          didApplyResumeRef.current = true;
          const safeTotal = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
          callbacksRef.current.onProgress(ct, safeTotal);
        }
      }}
      onTimeUpdate={(e) => {
        const el = e.currentTarget;
        if (srcRef.current && el.getAttribute('data-src') === srcRef.current) {
          const ct = el.currentTime || 0;
          const safeTotal = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
          if (ct > lastCurrentTimeRef.current + 0.05 || ct < lastCurrentTimeRef.current - 0.5) {
            lastCurrentTimeRef.current = ct;
            lastProgressAtRef.current = Date.now();
          }
          if (ct > 0.15) {
            hasProgressedRef.current = true;
          }
          if (ct > 0.5) {
            didApplyResumeRef.current = true;
          }
          callbacksRef.current.onProgress(ct, safeTotal);
          if (!mutedKickInFlightRef.current && !programMutedRef.current && el.muted) {
            el.muted = false;
          }
          if (!el.paused && !el.ended && ct > 0.1) {
            callbacksRef.current.onPlaybackStateChange?.(
              !programMutedRef.current && el.muted ? 'blocked' : 'playing'
            );
          }
        }
      }}
      onLoadedMetadata={(e) => {
        const el = e.currentTarget;
        if (srcRef.current && Number.isFinite(el.duration) && el.duration > 0) {
          const targetResume = resumeAtRef.current || 0;
          if (!didApplyResumeRef.current && targetResume > 1 && targetResume < el.duration - 2) {
            didApplyResumeRef.current = true;
            try {
              el.currentTime = targetResume;
            } catch {
              // ignore unseekable stream
            }
          }
          callbacksRef.current.onProgress(el.currentTime || 0, el.duration);
        }
      }}
      onEnded={(e) => {
        if (!isPlayingRef.current) return;
        const el = e.currentTarget;
        const activeKey = lastLoadedKeyRef.current;
        if (!srcRef.current || !activeKey || el.getAttribute('data-src') !== srcRef.current) return;
        const ct = el.currentTime || 0;
        const hasRealShortDuration =
          Number.isFinite(el.duration) && el.duration > 0 && el.duration < 2.5;
        // Guard against 0-byte empty HTTP 200 streams falsely reporting normal completion
        if (!hasProgressedRef.current && ct < 1.5 && !hasRealShortDuration) {
          if (reportedErrorKeyRef.current !== activeKey) {
            reportedErrorKeyRef.current = activeKey;
            callbacksRef.current.onPlaybackStateChange?.('error');
            callbacksRef.current.onError();
          }
          return;
        }
        if (reportedEndedKeyRef.current !== activeKey) {
          reportedEndedKeyRef.current = activeKey;
          callbacksRef.current.onEnded();
        }
      }}
      onError={() => {
        if (!isPlayingRef.current) return;
        const activeKey = lastLoadedKeyRef.current;
        if (srcRef.current && activeKey && reportedErrorKeyRef.current !== activeKey) {
          reportedErrorKeyRef.current = activeKey;
          callbacksRef.current.onPlaybackStateChange?.('error');
          callbacksRef.current.onError();
        }
      }}
    />
  );
}
