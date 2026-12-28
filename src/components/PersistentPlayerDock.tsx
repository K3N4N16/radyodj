import {
  Disc3,
  Mic,
  Pause,
  Play,
  Radio,
  RotateCcw,
  SkipForward,
  Square,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AudioPlaybackState, TrackItem } from '../types/radio';

interface PersistentPlayerDockProps {
  currentTrack: TrackItem | null;
  isPlaying: boolean;
  audioPlaybackState: AudioPlaybackState;
  isAnnouncing: boolean;
  elapsedSeconds: number;
  totalSeconds: number;
  musicVolume: number;
  programMuted?: boolean;
  showVideo: boolean;
  onTogglePlay: () => void;
  onUnlockAudio: () => void;
  onRestart?: () => void;
  onSkip: () => void;
  onStop: () => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute?: () => void;
  onToggleVideo: () => void;
  onOpenDesk: () => void;
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PersistentPlayerDock({
  currentTrack,
  isPlaying,
  audioPlaybackState,
  isAnnouncing,
  elapsedSeconds,
  totalSeconds,
  musicVolume,
  programMuted = false,
  showVideo,
  onTogglePlay,
  onUnlockAudio,
  onRestart,
  onSkip,
  onStop,
  onVolumeChange,
  onToggleMute,
  onToggleVideo,
  onOpenDesk,
}: PersistentPlayerDockProps) {
  if (!currentTrack && !isAnnouncing) return null;

  const duration = totalSeconds > 0 ? totalSeconds : currentTrack?.saniye || 0;
  const remaining = duration > 0 && !currentTrack?.isLiveStream ? Math.max(0, duration - elapsedSeconds) : 0;
  const pct = duration > 0 ? Math.min(100, (elapsedSeconds / duration) * 100) : 0;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800 bg-[#0E1420]/95 backdrop-blur-md">
      {/* Thin top progress line */}
      <div className="h-1 w-full bg-slate-800">
        <div
          className="h-full bg-amber-500 transition-[width] duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-6 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md border border-slate-700 bg-slate-950">
            {currentTrack?.thumbnail ? (
              <img
                src={currentTrack.thumbnail}
                alt={currentTrack.baslik}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-amber-400">
                <Disc3 className="h-5 w-5" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-slate-100">
                {currentTrack?.sarkiAdi || 'Canlı Anons'}
              </span>
              {isAnnouncing && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 whitespace-nowrap">
                  <Mic className="h-2.5 w-2.5" />
                  Anons Yayında
                </span>
              )}
              {!isAnnouncing && !isPlaying && currentTrack && (
                <span className="hidden sm:inline-block rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-300 whitespace-nowrap">
                  Duraklatıldı
                </span>
              )}
              {currentTrack?.isPlaylistTrack && (
                <span className="hidden md:inline-block rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 whitespace-nowrap">
                  {currentTrack.playlistName || 'Oto-Akış'}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
              <span className="truncate">{currentTrack?.sanatci || 'Okeysin Radyo DJ'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums whitespace-nowrap">
                {formatClock(elapsedSeconds)} / {currentTrack?.sure || formatClock(duration)}
              </span>
              {remaining > 0 && (
                <span className="hidden sm:inline font-mono tabular-nums text-[11px] text-amber-400/90 whitespace-nowrap">
                  (-{formatClock(remaining)})
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {audioPlaybackState === 'blocked' && isPlaying && (
            <button
              type="button"
              onClick={onUnlockAudio}
              className="inline-flex items-center gap-1 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-400 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Sesi Başlat
            </button>
          )}
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Duraklat' : 'Devam'}
          </button>

          {onRestart && currentTrack && !currentTrack.isLiveStream && (
            <button
              type="button"
              onClick={onRestart}
              title="Baştan Oynat (0:00)"
              aria-label="Baştan Oynat"
              className="hidden sm:inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-slate-500 hover:text-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 hover:border-slate-500 cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Atla
          </button>

          <button
            type="button"
            onClick={onStop}
            title="Yayını Durdur"
            aria-label="Durdur"
            className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-red-500/50 hover:text-red-300 cursor-pointer"
          >
            <Square className="h-3.5 w-3.5" />
          </button>

          <div className="hidden md:flex items-center gap-1.5 pl-1">
            {onToggleMute ? (
              <button
                type="button"
                onClick={onToggleMute}
                title={programMuted ? 'Program Sesini Aç' : 'Program Sesini Sustur'}
                aria-label={programMuted ? 'Sesi Aç' : 'Sustur'}
                className={`inline-flex items-center rounded p-1 transition-colors cursor-pointer ${
                  programMuted
                    ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {programMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-slate-400" />
            )}
            <input
              type="range"
              min={0}
              max={100}
              value={programMuted ? 0 : musicVolume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              className="h-1.5 w-20 accent-amber-500 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={onToggleVideo}
            className={`hidden sm:inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
              showVideo
                ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                : 'border-slate-700 bg-slate-900 text-slate-300'
            }`}
          >
            <Video className="h-3.5 w-3.5" />
            Video
          </button>

          <button
            type="button"
            onClick={onOpenDesk}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-amber-400 hover:border-amber-500/50 cursor-pointer"
          >
            <Radio className="h-3.5 w-3.5" />
            Yayın Masası
          </button>
        </div>
      </div>
    </div>
  );
}
