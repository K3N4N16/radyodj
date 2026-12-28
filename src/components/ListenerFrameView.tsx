import { FormEvent, useState } from 'react';
import { Disc3, ExternalLink, Gift, Play, Plus, Send, Square, Volume2 } from 'lucide-react';
import { usePublicRadioStream } from '../hooks/usePublicRadioStream';
import { LogLevel } from '../types/radio';

const STATION_ARTWORK = '/src/assets/images/radio_station_emblem_1795555814604.jpg';

export function ListenerFrameView() {
  const { state, connected, listenerName, setListenerName, submitting, feedback, sendCommand } =
    usePublicRadioStream();

  const [mode, setMode] = useState<'request' | 'dedication'>('request');
  const [songQuery, setSongQuery] = useState('');
  const [dedRecipient, setDedRecipient] = useState('');
  const [dedNote, setDedNote] = useState('');
  const [imgError, setImgError] = useState(false);
  const [listenAudio, setListenAudio] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!songQuery.trim()) return;
    if (mode === 'dedication') {
      if (!dedRecipient.trim()) return;
      const ok = await sendCommand(
        `armağan ${dedRecipient.trim()} | ${songQuery.trim()} | ${
          dedNote.trim() || 'Sana özel keyifli dinlemeler!'
        }`,
        'Site Çerçevesi'
      );
      if (ok) {
        setSongQuery('');
        setDedNote('');
      }
    } else {
      const ok = await sendCommand(`çal ${songQuery.trim()}`, 'Site Çerçevesi');
      if (ok) {
        setSongQuery('');
      }
    }
  };

  const levelColor = (level: LogLevel) => {
    switch (level) {
      case 'ANONS':
        return 'text-amber-400';
      case 'BAŞARILI':
        return 'text-emerald-400';
      case 'UYARI':
        return 'text-yellow-300';
      case 'HATA':
        return 'text-red-400';
      case 'SOHBET':
        return 'text-sky-300';
      default:
        return 'text-slate-400';
    }
  };

  const artwork =
    state.currentTrack?.thumbnail && !imgError ? state.currentTrack.thumbnail : STATION_ARTWORK;

  return (
    <div className="min-h-screen bg-[#0B0F17] p-3 text-slate-100 sm:p-4">
      <div className="mx-auto max-w-2xl space-y-3">
        {/* Compact Frame Header */}
        <header className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#131A26] px-4 py-3">
          <div className="min-w-0">
            <h1 className="font-display text-sm font-bold text-slate-50 truncate">
              {state.stationName}
            </h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
              <span
                className={
                  state.isAnnouncing
                    ? 'text-amber-400 font-medium'
                    : state.isPlaying
                    ? 'text-emerald-400 font-medium'
                    : 'text-slate-400'
                }
              >
                {state.isAnnouncing
                  ? 'Sesli Anons Yayında'
                  : state.isPlaying
                  ? 'Canlı Çalıyor'
                  : 'Yayın Hazır'}
              </span>
              <span aria-hidden="true">·</span>
              <span className={connected ? 'text-emerald-400' : 'text-slate-500'}>
                {connected ? 'Canlı Bağlı' : 'Bağlanıyor'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Sırada {state.queue.length}</span>
              {state.liveDjName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-300 font-medium truncate max-w-[160px]">
                    Yayıncı: {state.liveDjName}
                  </span>
                </>
              )}
              {state.activeGenreLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-400/90 truncate max-w-[160px]">
                    Akış: {state.activeGenreLabel}
                  </span>
                </>
              )}
            </div>
          </div>

          <a
            href="?view=popup"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Sohbet &amp; Fal Aç
          </a>
        </header>

        {/* Now Playing + Live Announcement Box */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-4">
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
              {!imgError ? (
                <img
                  src={artwork}
                  alt={state.currentTrack ? state.currentTrack.baslik : 'Radyo yayını'}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-amber-400">
                  <Disc3 className="h-6 w-6" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-50">
                {state.currentTrack ? state.currentTrack.sarkiAdi : 'Şu an istek bekleniyor'}
              </div>
              <div className="mt-0.5 truncate text-xs text-slate-400">
                {state.currentTrack
                  ? `${state.currentTrack.sanatci} · İsteyen: ${state.currentTrack.kullanici}`
                  : 'Aşağıdan ilk şarkıyı siz isteyebilirsiniz.'}
              </div>
              {state.currentTrack?.armagan && (
                <div className="mt-1 truncate text-xs text-amber-400">
                  Armağan: {state.currentTrack.armagan.gonderen} →{' '}
                  {state.currentTrack.armagan.alici} · &ldquo;{state.currentTrack.armagan.mesaj}&rdquo;
                </div>
              )}
            </div>
          </div>

          <div className="mt-3.5 border-t border-slate-800/80 pt-3">
            <div className="text-xs font-semibold text-amber-400">Canlı Anons</div>
            <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-200">
              {state.activeAnonsText}
            </p>
          </div>

          {state.streamUrl && (
            <div className="mt-3 border-t border-slate-800/80 pt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                <span>Canlı Radyo Yayını</span>
                {typeof state.listenerCount === 'number' && state.listenerCount > 0 && (
                  <span className="font-mono tabular-nums text-slate-400">
                    ({state.listenerCount} dinleyici)
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setListenAudio((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                  listenAudio
                    ? 'bg-red-600/90 text-white'
                    : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                }`}
              >
                {listenAudio ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {listenAudio ? 'Yayını Durdur' : 'Radyoyu Dinle'}
              </button>
              {listenAudio && (
                <audio controls autoPlay src={state.streamUrl} className="w-full h-9 mt-1" />
              )}
            </div>
          )}
        </section>

        {/* Request & Dedication Frame */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-1 rounded-lg bg-[#0B0F17] p-1">
              <button
                type="button"
                onClick={() => setMode('request')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  mode === 'request'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                Şarkı İste
              </button>
              <button
                type="button"
                onClick={() => setMode('dedication')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  mode === 'dedication'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Gift className="h-3.5 w-3.5" />
                Armağan Et
              </button>
            </div>

            <span className="text-xs text-slate-500">Lobi İstek Çerçevesi</span>
          </div>

          <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={listenerName}
                onChange={(e) => setListenerName(e.target.value)}
                placeholder="Lobi Nickiniz (örn. Ahmet)"
                className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              {mode === 'dedication' ? (
                <input
                  type="text"
                  value={dedRecipient}
                  onChange={(e) => setDedRecipient(e.target.value)}
                  placeholder="Armağan Edilen Kişi (örn. Ayşe)"
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              ) : (
                <input
                  type="text"
                  value={songQuery}
                  onChange={(e) => setSongQuery(e.target.value)}
                  placeholder="Sanatçı - Şarkı Adı"
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              )}
            </div>

            {mode === 'dedication' && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={songQuery}
                  onChange={(e) => setSongQuery(e.target.value)}
                  placeholder="Sanatçı - Şarkı Adı"
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={dedNote}
                  onChange={(e) => setDedNote(e.target.value)}
                  placeholder="Kısa armağan mesajınız..."
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1 text-xs">
                {feedback && (
                  <span className={feedback.type === 'ok' ? 'text-emerald-400' : 'text-red-400'}>
                    {feedback.text}
                  </span>
                )}
              </div>
              <button
                type="submit"
                disabled={
                  submitting ||
                  !songQuery.trim() ||
                  (mode === 'dedication' && !dedRecipient.trim())
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? 'Gönderiliyor...' : 'İsteği Gönder'}
              </button>
            </div>
          </form>
        </section>

        {/* Written Bot Log Output Feed for Lobby */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
            <h2 className="font-display text-xs font-semibold text-slate-200">
              Canlı Lobi Log Çıktısı
            </h2>
            <span className="font-mono tabular-nums text-[11px] text-slate-500">
              Son {Math.min(10, state.publicLogs.length)} kayıt
            </span>
          </div>

          <div className="mt-2.5 max-h-44 space-y-1.5 overflow-y-auto font-mono text-xs">
            {state.publicLogs.length === 0 ? (
              <p className="py-4 text-center font-sans text-xs text-slate-500">
                Henüz yazılı anons veya lobi yanıtı düşmedi.
              </p>
            ) : (
              state.publicLogs
                .slice(-10)
                .reverse()
                .map((entry) => (
                  <div key={entry.id} className="leading-relaxed break-words">
                    <span className="tabular-nums text-slate-500">[{entry.timestamp}]</span>{' '}
                    <span className={`font-semibold ${levelColor(entry.level)}`}>
                      [{entry.level}]
                    </span>{' '}
                    <span className="text-slate-200">{entry.message}</span>
                  </div>
                ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
