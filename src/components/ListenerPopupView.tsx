import { FormEvent, useState } from 'react';
import {
  Coffee,
  Compass,
  Disc3,
  Gift,
  HelpCircle,
  MessageSquare,
  Play,
  Plus,
  Send,
  Sparkles,
  Square,
  Trophy,
  Volume2,
  Vote,
} from 'lucide-react';
import { ZODIAC_SIGNS } from '../constants/defaults';
import { usePublicRadioStream } from '../hooks/usePublicRadioStream';
import { FortuneType, LogLevel } from '../types/radio';

type PopupTab = 'chat' | 'fortune' | 'quiz';

export function ListenerPopupView() {
  const { state, connected, listenerName, setListenerName, submitting, feedback, sendCommand } =
    usePublicRadioStream();

  const [tab, setTab] = useState<PopupTab>('chat');
  const [composerMode, setComposerMode] = useState<'song' | 'dedication' | 'message'>('song');
  const [chatCmd, setChatCmd] = useState('');

  // Structured fields
  const [songQuery, setSongQuery] = useState('');
  const [recipient, setRecipient] = useState('');
  const [note, setNote] = useState('');
  const [selectedSign, setSelectedSign] = useState<string>('Koç');
  const [listenAudio, setListenAudio] = useState(false);

  const handleChatSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!chatCmd.trim()) return;
    const ok = await sendCommand(chatCmd.trim(), 'Açılır Sohbet');
    if (ok) setChatCmd('');
  };

  const handleStructuredSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (composerMode === 'song') {
      if (!songQuery.trim()) return;
      const ok = await sendCommand(`çal ${songQuery.trim()}`, 'Açılır Pencere');
      if (ok) setSongQuery('');
    } else if (composerMode === 'dedication') {
      if (!recipient.trim() || !songQuery.trim()) return;
      const ok = await sendCommand(
        `armağan ${recipient.trim()} | ${songQuery.trim()} | ${
          note.trim() || 'Sana özel keyifli dinlemeler!'
        }`,
        'Açılır Pencere'
      );
      if (ok) {
        setSongQuery('');
        setNote('');
      }
    } else {
      if (!note.trim()) return;
      const ok = await sendCommand(
        `mesaj ${recipient.trim() || 'Tüm Dinleyiciler'} | ${note.trim()}`,
        'Açılır Pencere'
      );
      if (ok) setNote('');
    }
  };

  const handleAskHoroscope = async (randomSign: boolean) => {
    await sendCommand(
      randomSign ? 'burç yorumu' : `burç yorumu ${selectedSign}`,
      'Açılır Pencere'
    );
  };

  const handleAskFortune = async (type: FortuneType) => {
    const cmd = type === 'kahve' ? 'fal bak' : type === 'tarot' ? 'tarot' : 'bilmece';
    await sendCommand(cmd, 'Açılır Pencere');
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

  const totalPollVotes = state.poll.options.reduce((acc, o) => acc + o.votes, 0);

  return (
    <div className="min-h-screen bg-[#0B0F17] p-3 text-slate-100 sm:p-4">
      <div className="mx-auto max-w-2xl space-y-3">
        {/* Header + Nickname bar */}
        <header className="rounded-xl border border-slate-800 bg-[#131A26] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-base font-bold text-slate-50">
                {state.stationName}
              </h1>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                <span className={state.isPlaying ? 'text-emerald-400 font-medium' : 'text-slate-300'}>
                  {state.currentTrack ? `Çalıyor: ${state.currentTrack.baslik}` : 'Yayın Hazır'}
                </span>
                <span aria-hidden="true">·</span>
                <span className={connected ? 'text-emerald-400' : 'text-slate-500'}>
                  {connected ? 'Canlı Bağlı' : 'Bağlanıyor'}
                </span>
                {state.liveDjName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300 font-medium">
                      Yayıncı: {state.liveDjName}
                    </span>
                  </>
                )}
              </div>
            </div>

            <input
              type="text"
              value={listenerName}
              onChange={(e) => setListenerName(e.target.value)}
              placeholder="Okey Nickiniz..."
              aria-label="Okey Nickiniz"
              className="w-40 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="mt-3 border-t border-slate-800/80 pt-2.5 text-xs text-slate-300">
            <span className="font-semibold text-amber-400">Canlı Anons: </span>
            <span className="whitespace-pre-wrap">{state.activeAnonsText}</span>
          </div>

          {state.streamUrl && (
            <div className="mt-2.5 border-t border-slate-800/80 pt-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                Canlı Ses Yayını
              </span>
              <button
                type="button"
                onClick={() => setListenAudio((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  listenAudio
                    ? 'bg-red-600/90 text-white'
                    : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                }`}
              >
                {listenAudio ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {listenAudio ? 'Kapat' : 'Radyoyu Dinle'}
              </button>
              {listenAudio && (
                <audio controls autoPlay src={state.streamUrl} className="w-full h-9 mt-1" />
              )}
            </div>
          )}
        </header>

        {/* Listener Navigation Tabs */}
        <nav className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#131A26] p-1.5">
          <button
            type="button"
            onClick={() => setTab('chat')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
              tab === 'chat' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Sohbet &amp; İstek
          </button>
          <button
            type="button"
            onClick={() => setTab('fortune')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
              tab === 'fortune'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Burç &amp; Fal
          </button>
          <button
            type="button"
            onClick={() => setTab('quiz')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
              tab === 'quiz' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            Yarışma &amp; Anket
          </button>
        </nav>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`rounded-lg border px-3.5 py-2 text-xs ${
              feedback.type === 'ok'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/40 bg-red-500/10 text-red-300'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Tab 1: Chat, Song Request, Dedication, Friend Message */}
        {tab === 'chat' && (
          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setComposerMode('song')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  composerMode === 'song'
                    ? 'bg-slate-800 text-amber-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                Şarkı İste
              </button>
              <button
                type="button"
                onClick={() => setComposerMode('dedication')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  composerMode === 'dedication'
                    ? 'bg-slate-800 text-amber-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Gift className="h-3.5 w-3.5" />
                Armağan Et
              </button>
              <button
                type="button"
                onClick={() => setComposerMode('message')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  composerMode === 'message'
                    ? 'bg-slate-800 text-amber-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Arkadaşa Mesaj
              </button>
            </div>

            <form onSubmit={handleStructuredSubmit} className="space-y-2">
              {composerMode !== 'song' && (
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder={
                    composerMode === 'dedication'
                      ? 'Armağan Edilen Kişi (örn. Ayşe)'
                      : 'Kime (boşsa: Tüm Dinleyiciler)'
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              )}

              {composerMode !== 'message' && (
                <input
                  type="text"
                  value={songQuery}
                  onChange={(e) => setSongQuery(e.target.value)}
                  placeholder="Sanatçı - Şarkı Adı (örn. Sezen Aksu - Gülümse)"
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              )}

              {composerMode !== 'song' && (
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    composerMode === 'dedication'
                      ? 'Özel armağan mesajınız...'
                      : 'Yayında okunacak mesajınız...'
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? 'Gönderiliyor...' : 'Canlı Stüdyoya Gönder'}
              </button>
            </form>

            {/* Direct Command Box */}
            <form
              onSubmit={handleChatSubmit}
              className="flex items-center gap-2 border-t border-slate-800/80 pt-3"
            >
              <input
                type="text"
                value={chatCmd}
                onChange={(e) => setChatCmd(e.target.value)}
                placeholder="Serbest komut: çal ... | burç yorumu | fal bak | !cevap A"
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting || !chatCmd.trim()}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-amber-400 hover:border-amber-500/60 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Gönder
              </button>
            </form>
          </section>
        )}

        {/* Tab 2: Horoscope & Fortune */}
        {tab === 'fortune' && (
          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-4 space-y-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-100">
                Günlük Burç Yorumu
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Burcunuzu seçip canlı radyo yorumu isteyin; hem sesli anons yapılır hem aşağıda yazılı çıkar.
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <select
                  value={selectedSign}
                  onChange={(e) => setSelectedSign(e.target.value)}
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  {ZODIAC_SIGNS.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleAskHoroscope(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Seçili Burcu Oku
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleAskHoroscope(true)}
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-amber-500/60 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  Rastgele Burç
                </button>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-3.5">
              <h2 className="font-display text-sm font-semibold text-slate-100">
                Fal ve Eğlence Komutları
              </h2>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleAskFortune('kahve')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 cursor-pointer"
                >
                  <Coffee className="h-3.5 w-3.5 text-amber-400" />
                  Kahve Falıma Bak
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleAskFortune('tarot')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  Şans Kartı Çek
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleAskFortune('bilmece')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-amber-400" />
                  Günün Bilmecesi
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Tab 3: Live Quiz & Poll */}
        {tab === 'quiz' && (
          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-4 space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-slate-100">
                  Canlı Bilgi Yarışması
                </h2>
                {state.activeQuiz?.winner && (
                  <span className="text-xs font-medium text-emerald-400">
                    Kazanan: {state.activeQuiz.winner}
                  </span>
                )}
              </div>

              {!state.activeQuiz ? (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-slate-800 p-3 text-xs text-slate-400">
                  <span>Şu an aktif yarışma sorusu yok.</span>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => sendCommand('!yarışma', 'Açılır Pencere')}
                    className="rounded-md border border-slate-700 bg-[#0B0F17] px-3 py-1 text-xs font-medium text-amber-400 hover:border-amber-500/60 cursor-pointer"
                  >
                    Yarışma İste (!yarışma)
                  </button>
                </div>
              ) : (
                <div className="mt-2 space-y-2">
                  <p className="text-xs font-medium text-slate-200">
                    {state.activeQuiz.question}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {state.activeQuiz.options.map((opt, idx) => {
                      const letter = ['A', 'B', 'C', 'D'][idx] || 'A';
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitting || state.activeQuiz?.isSolved}
                          onClick={() => sendCommand(`!cevap ${letter}`, 'Yarışma Penceresi')}
                          className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-left text-xs text-slate-200 hover:border-amber-500/60 disabled:opacity-50 cursor-pointer"
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-slate-800/80 pt-3.5">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                <Vote className="h-4 w-4 text-amber-400" />
                {state.poll.question}
              </div>
              <div className="mt-2.5 space-y-2">
                {state.poll.options.map((opt) => {
                  const pct =
                    totalPollVotes > 0 ? Math.round((opt.votes / totalPollVotes) * 100) : 0;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitting}
                      onClick={() => sendCommand(`!oy ${opt.id}`, 'Anket Penceresi')}
                      className="block w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-left transition-colors hover:border-amber-500/60 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-200">{opt.label}</span>
                        <span className="font-mono tabular-nums text-slate-400">
                          {opt.votes} oy ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full bg-amber-500" style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Shared Live Written Log Output & Up Next Strip */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
            <h2 className="font-display text-xs font-semibold text-slate-200">
              Yazılı Lobi Log Çıktısı &amp; Bot Yanıtları
            </h2>
            <span className="font-mono tabular-nums text-[11px] text-slate-500">
              Sırada {state.queue.length} parça
            </span>
          </div>

          <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-lg border border-slate-800/80 bg-[#0B0F17] p-3 font-mono text-xs">
            {state.publicLogs.length === 0 ? (
              <p className="py-4 text-center font-sans text-xs text-slate-500">
                Henüz bot yanıtı yok. Yukarıdan şarkı, burç veya fal isteyerek başlatabilirsiniz.
              </p>
            ) : (
              state.publicLogs
                .slice(-20)
                .reverse()
                .map((entry) => (
                  <div key={entry.id} className="leading-relaxed break-words">
                    <span className="tabular-nums text-slate-500">[{entry.timestamp}]</span>{' '}
                    <span className={`font-semibold ${levelColor(entry.level)}`}>
                      [{entry.level}]
                    </span>{' '}
                    <span className="text-slate-200 whitespace-pre-wrap">{entry.message}</span>
                  </div>
                ))
            )}
          </div>

          {state.queue.length > 0 && (
            <div className="border-t border-slate-800/80 pt-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Disc3 className="h-3.5 w-3.5 text-amber-400" />
                Sıradaki İstekler
              </div>
              <div className="mt-1.5 space-y-1">
                {state.queue.slice(0, 4).map((q, idx) => (
                  <div
                    key={`${q.baslik}-${idx}`}
                    className="flex items-center justify-between gap-2 text-xs text-slate-300"
                  >
                    <span className="truncate">
                      <span className="font-mono tabular-nums text-slate-500">{idx + 1}.</span>{' '}
                      {q.baslik}
                    </span>
                    <span className="shrink-0 text-slate-500">{q.kullanici}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
