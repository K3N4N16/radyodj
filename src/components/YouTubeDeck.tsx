import { useEffect, useRef, useState } from 'react';
import { AudioPlaybackState } from '../types/radio';
import { createBackgroundInterval } from '../utils/backgroundAudio';

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId?: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
            onError?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export interface YTPlayerInstance {
  loadVideoById: (
    videoOrOpts: string | { videoId: string; startSeconds?: number }
  ) => void;
  cueVideoById: (
    videoOrOpts: string | { videoId: string; startSeconds?: number }
  ) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  mute?: () => void;
  unMute?: () => void;
  isMuted?: () => boolean;
  setVolume: (vol: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getPlayerState: () => number;
  getVideoData?: () => { video_id?: string; title?: string };
  destroy: () => void;
}

interface YouTubeDeckProps {
  trackKey?: string;
  videoId: string | null;
  isPlaying: boolean;
  isDucked: boolean;
  duckLevel?: number;
  duckFadeProfile?: 'yumusak' | 'dengeli' | 'hizli';
  suspendWatchdog?: boolean;
  programMuted?: boolean;
  volume: number;
  showVideo: boolean;
  resumeAtSeconds?: number;
  onProgress: (currentSeconds: number, totalSeconds: number) => void;
  onEnded: () => void;
  onError: (code: number) => void;
  onPlaybackStateChange?: (state: AudioPlaybackState) => void;
  playerRefOut: (player: YTPlayerInstance | null) => void;
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      resolve();
    };
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });
  return ytApiPromise;
}

function calcTargetVolume(
  volume: number,
  isDucked: boolean,
  programMuted?: boolean,
  duckLevel = 0.13
): number {
  if (programMuted) return 0;
  const safe = Math.max(0, Math.min(100, volume));
  const clampedDuck = Math.max(0.05, Math.min(0.8, duckLevel));
  return isDucked ? Math.max(5, Math.round(safe * clampedDuck)) : safe;
}

export function YouTubeDeck({
  trackKey = '',
  videoId,
  isPlaying,
  isDucked,
  duckLevel = 0.13,
  duckFadeProfile = 'yumusak',
  suspendWatchdog = false,
  programMuted = false,
  volume,
  showVideo,
  resumeAtSeconds = 0,
  onProgress,
  onEnded,
  onError,
  onPlaybackStateChange,
  playerRefOut,
}: YouTubeDeckProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef(false);
  const loadedKeyRef = useRef<string | null>(null);
  const currentVolRef = useRef<number>(
    calcTargetVolume(volume, isDucked, programMuted, duckLevel)
  );
  const fadeTimerRef = useRef<number | null>(null);
  const resumeAtRef = useRef<number>(resumeAtSeconds);
  resumeAtRef.current = resumeAtSeconds;

  // Stall / duplicate / stale-transition recovery tracking
  const playStartedAtRef = useRef<number>(0);
  const hasConfirmedTrackLoadRef = useRef<boolean>(false);
  const expectedStartSecRef = useRef<number>(0);
  const hasProgressedRef = useRef<boolean>(false);
  const stallReportedForRef = useRef<string | null>(null);
  const endedReportedForRef = useRef<string | null>(null);
  const triedMutedKickForRef = useRef<string | null>(null);
  const mutedSinceRef = useRef<number>(0);
  const prevSuspendRef = useRef<boolean>(suspendWatchdog);

  const [hasEverBooted, setHasEverBooted] = useState(() => Boolean(videoId));
  useEffect(() => {
    if (videoId && !hasEverBooted) {
      setHasEverBooted(true);
    }
  }, [videoId, hasEverBooted]);

  const callbacksRef = useRef({
    onProgress,
    onEnded,
    onError,
    onPlaybackStateChange,
    playerRefOut,
  });
  callbacksRef.current = {
    onProgress,
    onEnded,
    onError,
    onPlaybackStateChange,
    playerRefOut,
  };

  const desiredStateRef = useRef({
    trackKey,
    videoId,
    isPlaying,
    volume,
    isDucked,
    duckLevel,
    duckFadeProfile,
    suspendWatchdog,
    programMuted,
  });
  desiredStateRef.current = {
    trackKey,
    videoId,
    isPlaying,
    volume,
    isDucked,
    duckLevel,
    duckFadeProfile,
    suspendWatchdog,
    programMuted,
  };

  const hasActiveVideo = Boolean(videoId);

  // Boot YT.Player once and keep iframe alive across track transitions so autoplay trust is preserved
  useEffect(() => {
    if (!hasEverBooted) return;
    let mounted = true;
    readyRef.current = false;

    loadYouTubeApi().then(() => {
      if (!mounted || !containerRef.current || !window.YT) return;

      const mountEl = document.createElement('div');
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(mountEl);

      const initialId = desiredStateRef.current.videoId || undefined;
      if (!initialId) return;

      callbacksRef.current.onPlaybackStateChange?.('loading');

      const player = new window.YT.Player(mountEl, {
        videoId: initialId,
        playerVars: {
          autoplay: desiredStateRef.current.isPlaying ? 1 : 0,
          controls: 1,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          enablejsapi: 1,
          ...(typeof window !== 'undefined' && window.location?.origin
            ? { origin: window.location.origin }
            : {}),
        },
        events: {
          onReady: (e) => {
            if (!mounted) return;
            readyRef.current = true;
            playerRef.current = e.target;
            callbacksRef.current.playerRefOut(e.target);

            const targetVol = calcTargetVolume(
              desiredStateRef.current.volume,
              desiredStateRef.current.isDucked,
              desiredStateRef.current.programMuted,
              desiredStateRef.current.duckLevel
            );
            currentVolRef.current = targetVol;
            try {
              if (desiredStateRef.current.programMuted) {
                e.target.mute?.();
              } else {
                e.target.unMute?.();
              }
              e.target.setVolume(targetVol);
            } catch {
              // ignore
            }

            if (desiredStateRef.current.videoId) {
              const key = `${desiredStateRef.current.trackKey}::${desiredStateRef.current.videoId}`;
              loadedKeyRef.current = key;
              playStartedAtRef.current = Date.now();
              hasConfirmedTrackLoadRef.current = false;
              hasProgressedRef.current = false;
              stallReportedForRef.current = null;
              endedReportedForRef.current = null;
              triedMutedKickForRef.current = null;
              mutedSinceRef.current = 0;
              const startSec = Math.floor(resumeAtRef.current || 0);
              expectedStartSecRef.current = startSec;
              const loadArg =
                startSec > 1
                  ? { videoId: desiredStateRef.current.videoId, startSeconds: startSec }
                  : desiredStateRef.current.videoId;
              if (desiredStateRef.current.isPlaying) {
                e.target.loadVideoById(loadArg);
              } else {
                e.target.cueVideoById(loadArg);
              }
            }
          },
          onStateChange: (e) => {
            if (!mounted || !window.YT) return;
            const activeVid = desiredStateRef.current.videoId;
            if (!activeVid) return;
            const activeKey = `${desiredStateRef.current.trackKey}::${activeVid}`;
            let loadedVid: string | undefined;
            try {
              loadedVid = e.target.getVideoData?.()?.video_id;
            } catch {
              // ignore
            }
            if (loadedVid && loadedVid !== activeVid) {
              return;
            }

            if (e.data === window.YT.PlayerState.PLAYING) {
              let ct = 0;
              let dur = 0;
              try {
                ct = e.target.getCurrentTime?.() || 0;
                dur = e.target.getDuration?.() || 0;
              } catch {
                // ignore
              }
              const elapsedSinceLoad = Date.now() - playStartedAtRef.current;
              const looksLikeStaleTail =
                !hasConfirmedTrackLoadRef.current &&
                !loadedVid &&
                dur > 10 &&
                ct >= dur - 2.5 &&
                elapsedSinceLoad < 2500;
              if (!looksLikeStaleTail) {
                hasConfirmedTrackLoadRef.current = true;
              }
              const targetVol = calcTargetVolume(
                desiredStateRef.current.volume,
                desiredStateRef.current.isDucked,
                desiredStateRef.current.programMuted,
                desiredStateRef.current.duckLevel
              );
              try {
                if (desiredStateRef.current.programMuted) {
                  e.target.mute?.();
                  mutedSinceRef.current = 0;
                } else {
                  if (e.target.isMuted?.()) {
                    e.target.unMute?.();
                  }
                  if (e.target.isMuted?.()) {
                    if (!mutedSinceRef.current) mutedSinceRef.current = Date.now();
                  } else {
                    mutedSinceRef.current = 0;
                  }
                }
                e.target.setVolume(targetVol);
              } catch {
                // ignore
              }
              if (desiredStateRef.current.programMuted || !e.target.isMuted?.()) {
                callbacksRef.current.onPlaybackStateChange?.('playing');
              } else {
                callbacksRef.current.onPlaybackStateChange?.('blocked');
              }
            } else if (e.data === window.YT.PlayerState.BUFFERING) {
              hasConfirmedTrackLoadRef.current = true;
              callbacksRef.current.onPlaybackStateChange?.('loading');
            } else if (e.data === window.YT.PlayerState.CUED) {
              hasConfirmedTrackLoadRef.current = true;
              if (desiredStateRef.current.isPlaying) {
                callbacksRef.current.onPlaybackStateChange?.('loading');
                try {
                  e.target.playVideo();
                } catch {
                  // ignore
                }
              }
            } else if (e.data === window.YT.PlayerState.PAUSED) {
              if (
                desiredStateRef.current.isPlaying &&
                typeof document !== 'undefined' &&
                document.hidden
              ) {
                // Browser auto-paused hidden tab video; immediately kick playback back on
                try {
                  e.target.playVideo();
                } catch {
                  // ignore
                }
                return;
              }
              callbacksRef.current.onPlaybackStateChange?.(
                desiredStateRef.current.isPlaying && !desiredStateRef.current.suspendWatchdog
                  ? 'blocked'
                  : 'paused'
              );
            } else if (e.data === window.YT.PlayerState.ENDED) {
              if (desiredStateRef.current.suspendWatchdog && !desiredStateRef.current.isPlaying) {
                return;
              }
              if (!hasConfirmedTrackLoadRef.current) {
                return;
              }
              let ct = 0;
              let dur = 0;
              try {
                ct = e.target.getCurrentTime?.() || 0;
                dur = e.target.getDuration?.() || 0;
              } catch {
                // ignore
              }
              if (!hasProgressedRef.current && ct < 1.5 && dur <= 0) {
                if (stallReportedForRef.current !== activeKey) {
                  stallReportedForRef.current = activeKey;
                  callbacksRef.current.onPlaybackStateChange?.('error');
                  callbacksRef.current.onError(997);
                }
                return;
              }
              if (
                hasProgressedRef.current &&
                Date.now() - playStartedAtRef.current > 2000 &&
                endedReportedForRef.current !== activeKey
              ) {
                endedReportedForRef.current = activeKey;
                callbacksRef.current.onEnded();
              }
            }
          },
          onError: (e) => {
            if (!mounted) return;
            if (desiredStateRef.current.suspendWatchdog && !desiredStateRef.current.isPlaying) {
              return;
            }
            const activeVid = desiredStateRef.current.videoId;
            if (!activeVid) return;
            const activeKey = `${desiredStateRef.current.trackKey}::${activeVid}`;
            if (stallReportedForRef.current !== activeKey) {
              stallReportedForRef.current = activeKey;
              callbacksRef.current.onPlaybackStateChange?.('error');
              callbacksRef.current.onError(e.data);
            }
          },
        },
      });

      playerRef.current = player;
    });

    return () => {
      mounted = false;
      readyRef.current = false;
      loadedKeyRef.current = null;
      if (fadeTimerRef.current) window.clearInterval(fadeTimerRef.current);
      callbacksRef.current.playerRefOut(null);
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore cleanup error
      }
      playerRef.current = null;
    };
  }, [hasEverBooted]);

  // Handle trackKey / videoId / play-pause changes inside the persistent YT.Player
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;

    if (!videoId) {
      loadedKeyRef.current = null;
      hasConfirmedTrackLoadRef.current = false;
      expectedStartSecRef.current = 0;
      hasProgressedRef.current = false;
      stallReportedForRef.current = null;
      endedReportedForRef.current = null;
      triedMutedKickForRef.current = null;
      try {
        player.stopVideo();
      } catch {
        // ignore
      }
      return;
    }

    const activeKey = `${trackKey}::${videoId}`;
    if (loadedKeyRef.current !== activeKey) {
      loadedKeyRef.current = activeKey;
      playStartedAtRef.current = Date.now();
      hasConfirmedTrackLoadRef.current = false;
      hasProgressedRef.current = false;
      stallReportedForRef.current = null;
      endedReportedForRef.current = null;
      triedMutedKickForRef.current = null;
      mutedSinceRef.current = 0;
      callbacksRef.current.onPlaybackStateChange?.('loading');
      const startSec = Math.floor(resumeAtRef.current || 0);
      expectedStartSecRef.current = startSec;
      const loadArg = startSec > 1 ? { videoId, startSeconds: startSec } : videoId;
      if (isPlaying) {
        player.loadVideoById(loadArg);
      } else {
        player.cueVideoById(loadArg);
      }
    } else {
      if (isPlaying) {
        if (!hasProgressedRef.current) {
          playStartedAtRef.current = Date.now();
        }
        try {
          if (!desiredStateRef.current.programMuted) {
            player.unMute?.();
          }
          const st = player.getPlayerState();
          if (st === -1 || st === 5) {
            const startSec = Math.floor(resumeAtRef.current || 0);
            player.loadVideoById(startSec > 1 ? { videoId, startSeconds: startSec } : videoId);
          } else {
            player.playVideo();
          }
        } catch {
          player.playVideo();
        }
      } else {
        player.pauseVideo();
        callbacksRef.current.onPlaybackStateChange?.('paused');
      }
    }
  }, [trackKey, videoId, isPlaying]);

  // Smooth volume ramp for radio auto-ducking & program mute
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;

    try {
      if (programMuted) {
        player.mute?.();
      } else if (player.isMuted?.()) {
        player.unMute?.();
      }
    } catch {
      // ignore
    }

    const targetVol = calcTargetVolume(volume, isDucked, programMuted, duckLevel);
    const startVol = currentVolRef.current;
    if (startVol === targetVol) return;

    if (fadeTimerRef.current) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }

    const isDuckingDown = targetVol < startVol;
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
      const liveDesired = calcTargetVolume(
        desiredStateRef.current.volume,
        desiredStateRef.current.isDucked,
        desiredStateRef.current.programMuted,
        desiredStateRef.current.duckLevel
      );
      if (desiredStateRef.current.isDucked && targetVol > liveDesired) {
        currentVolRef.current = liveDesired;
        try {
          player.setVolume(liveDesired);
        } catch {
          // ignore
        }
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
      const nextVol = Math.round(startVol + (targetVol - startVol) * eased);
      currentVolRef.current = nextVol;
      try {
        player.setVolume(nextVol);
      } catch {
        // ignore
      }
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

  // Unthrottled Web Worker poll + visibilitychange resume + background end-of-track safety net
  useEffect(() => {
    if (!hasActiveVideo) return;
    const activeStartedAt = Date.now();
    let lastKickAt = 0;

    const tick = () => {
      const player = playerRef.current;
      const activeVid = desiredStateRef.current.videoId;
      const activeKey = activeVid ? `${desiredStateRef.current.trackKey}::${activeVid}` : null;

      if (!player || !readyRef.current) {
        if (
          desiredStateRef.current.isPlaying &&
          activeKey &&
          Date.now() - activeStartedAt > 5500 &&
          stallReportedForRef.current !== activeKey
        ) {
          stallReportedForRef.current = activeKey;
          callbacksRef.current.onError(998);
        }
        return;
      }

      if (!activeKey) return;

      const isSuspended = Boolean(desiredStateRef.current.suspendWatchdog);
      if (prevSuspendRef.current && !isSuspended) {
        // Fresh grace window immediately after an announcement/intro-bed rewind finishes
        playStartedAtRef.current = Date.now();
        mutedSinceRef.current = 0;
      }
      prevSuspendRef.current = isSuspended;

      // During an announcement hold (!isPlaying), freeze recovery timers & skip watchdog completely
      if (isSuspended && !desiredStateRef.current.isPlaying) {
        playStartedAtRef.current = Date.now();
        mutedSinceRef.current = 0;
        return;
      }

      try {
        const loadedVid = player.getVideoData?.()?.video_id;
        if (loadedVid && loadedVid !== activeVid) {
          return;
        }

        const current = player.getCurrentTime() || 0;
        const duration = player.getDuration() || 0;
        const state = player.getPlayerState();
        const elapsedSinceLoad = playStartedAtRef.current > 0 ? Date.now() - playStartedAtRef.current : 0;

        if (!hasConfirmedTrackLoadRef.current) {
          const isFreshPlayback =
            (loadedVid === activeVid && (state === 1 || state === 3 || state === 5)) ||
            (state === 3 || state === 5) ||
            (state === 1 &&
              elapsedSinceLoad > 1000 &&
              !(duration > 10 && current >= duration - 2.5));
          if (!isFreshPlayback) {
            return;
          }
          hasConfirmedTrackLoadRef.current = true;
        }

        if (current > 0.6 && (state === 1 || current > expectedStartSecRef.current + 0.5)) {
          hasProgressedRef.current = true;
          if (!desiredStateRef.current.programMuted && player.isMuted?.()) {
            try {
              player.unMute?.();
              player.setVolume(
                calcTargetVolume(
                  desiredStateRef.current.volume,
                  desiredStateRef.current.isDucked,
                  false,
                  desiredStateRef.current.duckLevel
                )
              );
            } catch {
              // ignore
            }
          }
          const stillMuted = !desiredStateRef.current.programMuted && Boolean(player.isMuted?.());
          if (stillMuted) {
            if (!mutedSinceRef.current) mutedSinceRef.current = Date.now();
            callbacksRef.current.onPlaybackStateChange?.('blocked');
          } else {
            mutedSinceRef.current = 0;
            callbacksRef.current.onPlaybackStateChange?.('playing');
          }
        }
        callbacksRef.current.onProgress(current, duration);

        // If browser forced muted kick and refuses to unmute while unmuted broadcast is expected,
        // recover quickly instead of letting the entire track play silently.
        if (
          !desiredStateRef.current.suspendWatchdog &&
          desiredStateRef.current.isPlaying &&
          !desiredStateRef.current.programMuted &&
          triedMutedKickForRef.current === activeKey &&
          mutedSinceRef.current > 0 &&
          Date.now() - mutedSinceRef.current > 4500 &&
          current < 15 &&
          stallReportedForRef.current !== activeKey
        ) {
          stallReportedForRef.current = activeKey;
          callbacksRef.current.onPlaybackStateChange?.('blocked');
          callbacksRef.current.onError(996);
          return;
        }

        // In background tabs YouTube sometimes sits at duration - 0.3s without emitting ENDED
        if (
          desiredStateRef.current.isPlaying &&
          hasConfirmedTrackLoadRef.current &&
          hasProgressedRef.current &&
          elapsedSinceLoad > 4000 &&
          duration > 15 &&
          current >= duration - 0.45 &&
          endedReportedForRef.current !== activeKey
        ) {
          endedReportedForRef.current = activeKey;
          callbacksRef.current.onEnded();
          return;
        }

        if (desiredStateRef.current.isPlaying) {
          if (state === 0) {
            if (!hasProgressedRef.current && current < 1.5 && duration <= 0) {
              if (stallReportedForRef.current !== activeKey) {
                stallReportedForRef.current = activeKey;
                callbacksRef.current.onPlaybackStateChange?.('error');
                callbacksRef.current.onError(997);
              }
              return;
            }
            if (
              hasConfirmedTrackLoadRef.current &&
              (hasProgressedRef.current || elapsedSinceLoad > 3000) &&
              endedReportedForRef.current !== activeKey
            ) {
              endedReportedForRef.current = activeKey;
              callbacksRef.current.onEnded();
              return;
            }
          }

          const waitedMs = elapsedSinceLoad;
          const now = Date.now();

          if (desiredStateRef.current.suspendWatchdog) {
            playStartedAtRef.current = Date.now();
            mutedSinceRef.current = 0;
          } else {
            if (
              (state === -1 || state === 5 || state === 2) &&
              (waitedMs > 1100 || (typeof document !== 'undefined' && document.hidden)) &&
              now - lastKickAt > 1100
            ) {
              lastKickAt = now;
              if (triedMutedKickForRef.current !== activeKey && waitedMs > 2500 && !hasProgressedRef.current && activeVid) {
                triedMutedKickForRef.current = activeKey;
                mutedSinceRef.current = now;
                player.mute?.();
                const kickStart = expectedStartSecRef.current;
                player.loadVideoById(kickStart > 1 ? { videoId: activeVid, startSeconds: kickStart } : activeVid);
              } else {
                if (!desiredStateRef.current.programMuted) {
                  try {
                    player.unMute?.();
                  } catch {
                    // ignore
                  }
                }
                player.playVideo();
              }
            }

            if (
              !hasProgressedRef.current &&
              waitedMs > 6800 &&
              stallReportedForRef.current !== activeKey
            ) {
              stallReportedForRef.current = activeKey;
              callbacksRef.current.onError(999);
            }
          }
        }
      } catch {
        // ignore
      }
    };

    const stopWorkerTimer = createBackgroundInterval(tick, 500);
    const onGestureUnmute = () => {
      const player = playerRef.current;
      if (!player || !readyRef.current || !desiredStateRef.current.isPlaying) return;
      try {
        if (!desiredStateRef.current.programMuted && player.isMuted?.()) {
          player.unMute?.();
          player.setVolume(
            calcTargetVolume(
              desiredStateRef.current.volume,
              desiredStateRef.current.isDucked,
              false,
              desiredStateRef.current.duckLevel
            )
          );
          mutedSinceRef.current = 0;
        }
        const st = player.getPlayerState();
        if (st !== 1) {
          player.playVideo();
        }
      } catch {
        // ignore
      }
    };
    const onVisChange = () => {
      if (desiredStateRef.current.isPlaying && playerRef.current && readyRef.current) {
        try {
          if (!desiredStateRef.current.programMuted && playerRef.current.isMuted?.()) {
            playerRef.current.unMute?.();
          }
          const st = playerRef.current.getPlayerState();
          if (st !== 1) {
            playerRef.current.playVideo();
          }
        } catch {
          // ignore
        }
      }
      tick();
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisChange);
      document.addEventListener('pointerdown', onGestureUnmute, true);
      document.addEventListener('keydown', onGestureUnmute, true);
    }

    return () => {
      stopWorkerTimer();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisChange);
        document.removeEventListener('pointerdown', onGestureUnmute, true);
        document.removeEventListener('keydown', onGestureUnmute, true);
      }
    };
  }, [hasActiveVideo, trackKey, videoId]);

  if (!hasEverBooted) return null;

  return (
    <div
      className={
        !hasActiveVideo || !showVideo
          ? 'fixed -left-[9999px] top-0 h-[180px] w-[320px] overflow-hidden pointer-events-none opacity-0'
          : 'aspect-video w-full overflow-hidden rounded-lg border border-slate-700 bg-black shadow-2xl'
      }
    >
      <div ref={containerRef} className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full" />
    </div>
  );
}
