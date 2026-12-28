import { useState } from 'react';
import {
  BarChart3,
  Coffee,
  Compass,
  Gift,
  Newspaper,
  Plus,
  Shuffle,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { AGENDA_CATEGORIES, ZODIAC_SIGNS } from '../constants/defaults';
import {
  AgendaCategory,
  AgendaResult,
  FortuneResult,
  FortuneType,
  HoroscopeResult,
  QuizQuestion,
  RadioPoll,
  WeeklyScoreArchive,
} from '../types/radio';
import { TournamentMatchEvent } from '../utils/lobbyTournamentTracker';

interface EntertainmentViewProps {
  latestHoroscope: HoroscopeResult | null;
  latestFortune: FortuneResult | null;
  latestAgenda: AgendaResult | null;
  activeQuiz: QuizQuestion | null;
  scoreboard: Record<string, number>;
  tournamentEvents?: TournamentMatchEvent[];
  onRecordTournamentOutcome?: (params: {
    winner: string;
    loser?: string;
    tableTag?: string;
    scoreSummary?: string;
  }) => void;
  poll: RadioPoll;
  participants: string[];
  lastLuckyWinner: string | null;
  isHoroscopeLoading: boolean;
  isFortuneLoading: boolean;
  isAgendaLoading: boolean;
  isQuizLoading: boolean;
  isAnnouncing: boolean;
  onRequestHoroscope: (user: string, sign?: string) => void;
  onRequestFortune: (user: string, type: FortuneType) => void;
  onRequestAgenda: (category: AgendaCategory, customNote?: string, speakNow?: boolean) => void;
  onStartQuiz: (category?: string) => void;
  onRevealQuizAnswer: () => void;
  onSubmitQuizGuess: (user: string, guess: string) => void;
  onVotePoll: (optionId: string, voter?: string) => void;
  onUpdatePollQuestion: (question: string, options: string[]) => void;
  onAnnouncePollWinner: () => void;
  onResetPoll: () => void;
  onDrawLuckyWinner: (customList: string[]) => void;
  onSpeakText: (text: string) => void;
  onQueueRecommendedSong: (user: string, query: string) => void;
  onRunLobbyModule?: (cmd: string) => void;
  weeklyArchives?: WeeklyScoreArchive[];
  onAnnounceWeeklyChampions?: (archive?: WeeklyScoreArchive) => void;
  onArchiveCurrentWeek?: (resetLiveScores: boolean) => void;
  onDeleteWeeklyArchive?: (id: string) => void;
}

export function EntertainmentView({
  latestHoroscope,
  latestFortune,
  latestAgenda,
  activeQuiz,
  scoreboard,
  tournamentEvents = [],
  onRecordTournamentOutcome,
  poll,
  participants,
  lastLuckyWinner,
  isHoroscopeLoading,
  isFortuneLoading,
  isAgendaLoading,
  isQuizLoading,
  isAnnouncing,
  onRequestHoroscope,
  onRequestFortune,
  onRequestAgenda,
  onStartQuiz,
  onRevealQuizAnswer,
  onSubmitQuizGuess,
  onVotePoll,
  onUpdatePollQuestion,
  onAnnouncePollWinner,
  onResetPoll,
  onDrawLuckyWinner,
  onSpeakText,
  onQueueRecommendedSong,
  onRunLobbyModule,
  weeklyArchives = [],
  onAnnounceWeeklyChampions,
  onArchiveCurrentWeek,
  onDeleteWeeklyArchive,
}: EntertainmentViewProps) {
  const [agendaCategory, setAgendaCategory] = useState<AgendaCategory>('genel');
  const [agendaCustomNote, setAgendaCustomNote] = useState('');
  const [horoscopeUser, setHoroscopeUser] = useState('Dinleyici');
  const [fortuneUser, setFortuneUser] = useState('Elif');
  const [fortuneType, setFortuneType] = useState<FortuneType>('kahve');
  const [quizCategory, setQuizCategory] = useState('Türkçe Müzik ve Genel Kültür');
  const [guessUser, setGuessUser] = useState('Ahmet');
  const [matchWinner, setMatchWinner] = useState('');
  const [matchLoser, setMatchLoser] = useState('');
  const [matchTableScore, setMatchTableScore] = useState('');
  const [moduleNick1, setModuleNick1] = useState('');
  const [moduleNick2, setModuleNick2] = useState('');
  const [moduleTopic, setModuleTopic] = useState('');
  const [customPollTitle, setCustomPollTitle] = useState(poll.question);
  const [customPollOptions, setCustomPollOptions] = useState(
    poll.options.map((o) => o.label).join(', ')
  );
  const [raffleInput, setRaffleInput] = useState(
    participants.length > 0 ? participants.join(', ') : 'Elif, Murat, Zeynep, Can, Deniz'
  );

  const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
  const sortedLeaders = Object.entries(scoreboard).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-50">
          Gündem, Eğlence, Yarışma ve Fal Köşesi
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Canlı Türkiye gündem bültenleri, burç yorumu, kahve falı, ödüllü bilgi yarışması, müzik türü anketi ve şanslı masa çekilişini yönetin.
        </p>
      </div>

      {/* Live Agenda & Radio News Bulletin Panel */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <Newspaper className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Gündem &amp; Canlı Haber Bülteni
              </h2>
              <p className="text-xs text-slate-400">
                Son dakika başlıklarını çeker, akıcı radyo bültenine dönüştürür ve tek tıkla yayında seslendirir.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isAgendaLoading}
              onClick={() => onRequestAgenda(agendaCategory, agendaCustomNote, false)}
              className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              {isAgendaLoading ? 'Hazırlanıyor...' : 'Gündemi Getir'}
            </button>
            <button
              type="button"
              disabled={isAgendaLoading}
              onClick={() => onRequestAgenda(agendaCategory, agendaCustomNote, true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              {isAgendaLoading ? 'Hazırlanıyor...' : 'Bülteni Yayında Okut'}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {AGENDA_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setAgendaCategory(cat.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  agendaCategory === cat.id
                    ? 'border-amber-500/70 bg-amber-500/15 text-amber-300'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={agendaCustomNote}
            onChange={(e) => setAgendaCustomNote(e.target.value)}
            placeholder="Özel odak (örn. İstanbul hava durumu, Süper Lig, altın...)"
            className="w-full lg:w-80 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>

        {latestAgenda ? (
          <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-800/80 pt-5 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-6">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-amber-400">
                  {latestAgenda.categoryLabel} · {latestAgenda.dateLabel}
                </span>
                <span>
                  {latestAgenda.hasLiveFeed ? 'Canlı Haber Akışı' : 'Stüdyo Özeti'}
                </span>
              </div>

              {latestAgenda.headlines.length > 0 ? (
                <div className="divide-y divide-slate-800/70">
                  {latestAgenda.headlines.map((item, idx) => (
                    <div key={`${item.title}-${idx}`} className="py-2.5">
                      <div className="text-xs font-semibold text-slate-100">{item.title}</div>
                      {item.summary && (
                        <p className="mt-0.5 text-xs text-slate-400">{item.summary}</p>
                      )}
                      <div className="mt-1 text-[11px] text-slate-500">
                        Kaynak: {item.source}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Bu başlıkta madde listelenmedi.</p>
              )}
            </div>

            <div className="flex flex-col justify-between space-y-3 rounded-lg bg-[#0B0F17] p-4 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-300">
                    Canlı Radyo Sunum Metni
                  </span>
                  <button
                    type="button"
                    disabled={isAnnouncing}
                    onClick={() => onSpeakText(latestAgenda.broadcastScript)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1 text-xs text-amber-400 hover:border-amber-500/60 disabled:opacity-40 cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    Sesli Oku
                  </button>
                </div>
                <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                  {latestAgenda.broadcastScript}
                </p>
              </div>

              {latestAgenda.closingSongSuggestion && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs">
                  <span className="text-slate-400">
                    Bülten Sonu Şarkı Önerisi:{' '}
                    <strong className="text-slate-200">{latestAgenda.closingSongSuggestion}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onQueueRecommendedSong('Gündem Köşesi', latestAgenda.closingSongSuggestion)
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1 text-amber-400 hover:border-amber-500/60 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    Şarkıyı Sıraya Al
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-5 border-t border-slate-800/80 py-6 text-center text-sm text-slate-500">
            Yukarıdan bir gündem kategorisi seçerek son dakika başlıklarını getirin veya doğrudan yayında okutun.
          </p>
        )}
      </section>

      {/* Row 1: Horoscope & Fortune */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Horoscope Panel */}
        <section className="flex flex-col rounded-xl border border-slate-800 bg-[#131A26] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              <Compass className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Günlük Burç Yorumu
              </h2>
            </div>

            <button
              type="button"
              disabled={isHoroscopeLoading}
              onClick={() => onRequestHoroscope(horoscopeUser.trim() || 'Dinleyici')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" />
              {isHoroscopeLoading ? 'Hazırlanıyor...' : 'Rastgele Burç Anons Et'}
            </button>
          </div>

          <div className="mt-4">
            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">
                İsteyen Dinleyici Adı
              </span>
              <input
                type="text"
                value={horoscopeUser}
                onChange={(e) => setHoroscopeUser(e.target.value)}
                placeholder="İsim yazın..."
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="mt-4">
            <span className="block text-xs font-medium text-slate-400">
              Veya Belirli Bir Burç Seçin
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {ZODIAC_SIGNS.map((sign) => (
                <button
                  key={sign}
                  type="button"
                  disabled={isHoroscopeLoading}
                  onClick={() => onRequestHoroscope(horoscopeUser.trim() || 'Dinleyici', sign)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 ${
                    latestHoroscope?.sign === sign
                      ? 'border-amber-500/70 bg-amber-500/15 text-amber-300'
                      : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600 hover:text-slate-100'
                  }`}
                >
                  {sign}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex-1 border-t border-slate-800/80 pt-5">
            {latestHoroscope ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-amber-400">
                      {latestHoroscope.sign} Burcu
                    </h3>
                    <p className="text-xs text-slate-400">
                      {latestHoroscope.dateLabel} · Uğurlu Sayı:{' '}
                      <span className="font-mono tabular-nums text-slate-200">
                        {latestHoroscope.luckyNumber}
                      </span>{' '}
                      · Renk: <span className="text-slate-200">{latestHoroscope.luckyColor}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isAnnouncing}
                    onClick={() => onSpeakText(latestHoroscope.broadcastScript)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Sesli Oku
                  </button>
                </div>

                <div className="space-y-2.5 text-sm leading-relaxed text-slate-300">
                  <p>{latestHoroscope.summary}</p>
                  <p className="text-xs text-slate-400">
                    <strong className="font-semibold text-slate-200">Aşk ve İletişim:</strong>{' '}
                    {latestHoroscope.love}
                  </p>
                  <p className="text-xs text-slate-400">
                    <strong className="font-semibold text-slate-200">Kariyer ve Para:</strong>{' '}
                    {latestHoroscope.career}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/70 pt-3">
                  <span className="text-xs text-slate-400">
                    Günün Şarkısı:{' '}
                    <strong className="font-medium text-slate-200">
                      {latestHoroscope.recommendedSong}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onQueueRecommendedSong(
                        horoscopeUser.trim() || 'Burç Köşesi',
                        latestHoroscope.recommendedSong
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-amber-400 hover:border-amber-500/60 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Şarkıyı Sıraya Al
                  </button>
                </div>
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-slate-500">
                Henüz burç yorumu üretilmedi. Yukarıdan bir burç seçin veya rastgele anons başlatın.
              </p>
            )}
          </div>
        </section>

        {/* Coffee Fortune / Tarot / Riddle Panel */}
        <section className="flex flex-col rounded-xl border border-slate-800 bg-[#131A26] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              <Coffee className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Fal ve Eğlence Yayını
              </h2>
            </div>

            <button
              type="button"
              disabled={isFortuneLoading}
              onClick={() => onRequestFortune(fortuneUser.trim() || 'Misafir', fortuneType)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isFortuneLoading ? 'Yorumlanıyor...' : 'Yorumla ve Anons Et'}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">
                Fal Bakılacak Dinleyici
              </span>
              <input
                type="text"
                value={fortuneUser}
                onChange={(e) => setFortuneUser(e.target.value)}
                placeholder="Örn. Elif"
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">İçerik Türü</span>
              <div className="flex rounded-lg border border-slate-800 bg-[#0B0F17] p-1">
                {(
                  [
                    { id: 'kahve', label: 'Kahve Falı' },
                    { id: 'tarot', label: 'Şans Kartı' },
                    { id: 'bilmece', label: 'Bilmece' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFortuneType(item.id)}
                    className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      fortuneType === item.id
                        ? 'bg-slate-800 text-amber-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 flex-1 border-t border-slate-800/80 pt-5">
            {latestFortune ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-amber-400">
                      {latestFortune.title}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Dinleyici: <span className="text-slate-200">{latestFortune.user}</span>
                      {latestFortune.symbols.length > 0 && (
                        <>
                          {' '}
                          · Semboller:{' '}
                          <span className="text-slate-200">
                            {latestFortune.symbols.join(' · ')}
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isAnnouncing}
                    onClick={() => onSpeakText(latestFortune.broadcastScript)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Sesli Oku
                  </button>
                </div>

                <p className="text-sm leading-relaxed text-slate-300">{latestFortune.reading}</p>
                <p className="text-xs text-slate-400">
                  <strong className="font-semibold text-slate-200">Günün Tavsiyesi:</strong>{' '}
                  {latestFortune.advice}
                </p>
              </div>
            ) : (
              <p className="py-10 text-center text-sm text-slate-500">
                Kahve falı, şans kartı veya bilmece seçerek radyoda canlı eğlence yayını başlatın.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Row 2: Live Radio Trivia Quiz & Listener Poll + Lucky Raffle */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Live Trivia Quiz */}
        <section className="flex flex-col rounded-xl border border-slate-800 bg-[#131A26] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              <Trophy className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Canlı Lobi Bilgi Yarışması
              </h2>
            </div>

            <button
              type="button"
              disabled={isQuizLoading}
              onClick={() => onStartQuiz(quizCategory)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isQuizLoading ? 'Soru Hazırlanıyor...' : 'Yeni Yarışma Başlat (!yarışma)'}
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1 block space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">Yarışma Kategorisi</span>
              <input
                type="text"
                value={quizCategory}
                onChange={(e) => setQuizCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
            <label className="w-full sm:w-40 block space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">Test Yarışmacı</span>
              <input
                type="text"
                value={guessUser}
                onChange={(e) => setGuessUser(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          {activeQuiz ? (
            <div className="mt-5 space-y-4 border-t border-slate-800/80 pt-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-slate-100">{activeQuiz.question}</p>
                {!activeQuiz.isSolved && (
                  <button
                    type="button"
                    onClick={onRevealQuizAnswer}
                    className="rounded-md border border-slate-700 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-300 hover:border-amber-500/60 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Cevabı Açıkla
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeQuiz.options.map((opt, idx) => {
                  const letter = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);
                  const isCorrect = activeQuiz.isSolved && idx === activeQuiz.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={activeQuiz.isSolved}
                      onClick={() => onSubmitQuizGuess(guessUser.trim() || 'Misafir', letter)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer disabled:cursor-default ${
                        isCorrect
                          ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-800 bg-[#0B0F17] text-slate-200 hover:border-amber-500/60'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {activeQuiz.isSolved && (
                <p className="text-xs text-emerald-400">
                  {activeQuiz.winner
                    ? `Kazanan: ${activeQuiz.winner} · `
                    : 'Süre doldu · '}
                  Doğru Cevap: {activeQuiz.answerText} — {activeQuiz.explanation}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-5 border-t border-slate-800/80 py-6 text-center text-sm text-slate-500">
              Sohbetten <span className="font-mono text-amber-400">!yarışma</span> yazarak veya yukarıdaki butondan canlı soru başlatın; dinleyiciler <span className="font-mono text-amber-400">!cevap A</span> şeklinde yanıtlayabilir.
            </p>
          )}

          {/* Leaderboard & Tournament Match Outcomes */}
          <div className="mt-5 border-t border-slate-800/80 pt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-300">
                  Lobi Skor Tablosu &amp; Turnuva Sonuçları
                </h3>
                <span className="text-[11px] text-slate-500">
                  Kazanan +5p · Teselli +1p
                </span>
              </div>

              {sortedLeaders.length > 0 ? (
                <div className="mt-2 divide-y divide-slate-800/60">
                  {sortedLeaders.slice(0, 7).map(([name, score], i) => (
                    <div
                      key={name}
                      className="flex items-center justify-between py-1.5 text-xs text-slate-300"
                    >
                      <span>
                        <span className="font-mono tabular-nums text-slate-500 mr-2">{i + 1}.</span>
                        {name}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-amber-400">
                        {score} puan
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  Henüz puan kaydedilmedi. Yarışma yanıtları veya aşağıdaki masa eşleşmesi sonuçları skor tablosuna anında yansır.
                </p>
              )}
            </div>

            {onRecordTournamentOutcome && (
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3 space-y-2.5">
                <div className="text-[11px] font-semibold text-amber-300">
                  Masa Sonucu İşle (Tebrik + Teselli + Skor)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={matchWinner}
                    onChange={(e) => setMatchWinner(e.target.value)}
                    placeholder="Kazanan (ör. Ahmet)"
                    className="rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={matchLoser}
                    onChange={(e) => setMatchLoser(e.target.value)}
                    placeholder="Kaybeden (ör. Mehmet)"
                    className="rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={matchTableScore}
                    onChange={(e) => setMatchTableScore(e.target.value)}
                    placeholder="Masa / Skor (ör. Masa 3 · 45-120)"
                    className="rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    Kazananı kutlar, kaybedene esprili &quot;daha şanslı gününde görüşürüz&quot; mesajı yollar.
                  </span>
                  <button
                    type="button"
                    disabled={!matchWinner.trim()}
                    onClick={() => {
                      const cleanWin = matchWinner.trim();
                      if (!cleanWin) return;
                      const rawExtra = matchTableScore.trim();
                      const tableMatch = rawExtra.match(/\b(masa\s*#?\d{1,3})\b/i);
                      const tableTag = tableMatch ? tableMatch[1] : undefined;
                      const scoreSummary = rawExtra
                        .replace(/\bmasa\s*#?\d{1,3}\b[·\-:\s]*/i, '')
                        .trim();
                      onRecordTournamentOutcome({
                        winner: cleanWin,
                        loser: matchLoser.trim() || undefined,
                        tableTag,
                        scoreSummary: scoreSummary || undefined,
                      });
                      setMatchWinner('');
                      setMatchLoser('');
                      setMatchTableScore('');
                    }}
                    className="rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                  >
                    Sonucu İşle &amp; Gönder
                  </button>
                </div>
              </div>
            )}

            {tournamentEvents.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-400">
                  Son Masa Eşleşmeleri ve Sonuçları
                </div>
                <div className="divide-y divide-slate-800/60">
                  {tournamentEvents.slice(0, 4).map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between gap-2 py-1.5 text-xs">
                      <span className="truncate text-slate-300">
                        <span className="font-mono text-[11px] text-slate-500 mr-1.5">
                          [{ev.timestamp}]
                        </span>
                        {ev.kind === 'match_result' ? (
                          <>
                            <strong className="text-emerald-300">@{ev.winner}</strong> kazandı
                            {ev.scoreSummary ? ` (${ev.scoreSummary})` : ''}
                            {ev.loser ? ` · @${ev.loser} (teselli +1p)` : ''}
                          </>
                        ) : (
                          <>
                            Eşleşme: <strong className="text-sky-300">{ev.players.join(' vs ')}</strong>
                          </>
                        )}
                      </span>
                      {ev.tableTag && (
                        <span className="shrink-0 font-mono text-[11px] text-amber-400">
                          {ev.tableTag}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Live Poll & Lucky Table Raffle */}
        <section className="flex flex-col space-y-6 rounded-xl border border-slate-800 bg-[#131A26] p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-2.5">
                <BarChart3 className="h-5 w-5 text-amber-400" />
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Dinleyici Anketi (!oy)
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onAnnouncePollWinner}
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-amber-400 hover:border-amber-500/60 whitespace-nowrap cursor-pointer"
                >
                  Sonucu Anons Et
                </button>
                <button
                  type="button"
                  onClick={onResetPoll}
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 whitespace-nowrap cursor-pointer"
                >
                  Sıfırla
                </button>
              </div>
            </div>

            <p className="mt-3 text-sm font-medium text-slate-200">{poll.question}</p>

            <div className="mt-3 space-y-2.5">
              {poll.options.map((opt) => {
                const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onVotePoll(opt.id, 'Stüdyo')}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5 text-left transition-colors hover:border-amber-500/50 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">
                        <span className="font-mono text-amber-400 mr-1.5">!oy {opt.id}</span>
                        {opt.label}
                      </span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {opt.votes} oy ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-amber-500 transition-[width] duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={customPollTitle}
                onChange={(e) => setCustomPollTitle(e.target.value)}
                placeholder="Anket sorusu..."
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="text"
                value={customPollOptions}
                onChange={(e) => setCustomPollOptions(e.target.value)}
                placeholder="Seçenekler (virgülle)"
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const opts = customPollOptions
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 4);
                  if (customPollTitle.trim() && opts.length >= 2) {
                    onUpdatePollQuestion(customPollTitle.trim(), opts);
                  }
                }}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap cursor-pointer"
              >
                Anketi Güncelle
              </button>
            </div>
          </div>

          {/* Lucky Listener Raffle */}
          <div className="border-t border-slate-800/80 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Gift className="h-4 w-4 text-amber-400" />
                <h3 className="font-display text-base font-semibold text-slate-100">
                  Şanslı Dinleyici / Masa Çekilişi
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  const list = raffleInput
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  onDrawLuckyWinner(list);
                }}
                className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap cursor-pointer"
              >
                Çekiliş Yap ve Anons Et
              </button>
            </div>

            <input
              type="text"
              value={raffleInput}
              onChange={(e) => setRaffleInput(e.target.value)}
              placeholder="Katılımcıları virgülle yazın: Elif, Murat, Masa 4..."
              className="mt-3 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />

            {lastLuckyWinner && (
              <p className="mt-2.5 text-xs text-emerald-400">
                Son Çekiliş Kazananı: <strong className="font-semibold">{lastLuckyWinner}</strong>
              </p>
            )}
          </div>
        </section>
      </div>

      {/* New Interactive Lobby Modules (Şiir/Mani, İkram, Uyum Ölçer, Günün Sözü, Tatlı Kapak) */}
      {onRunLobbyModule && (
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-amber-400" />
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Yeni Lobi Etkileşim Modülleri
                </h2>
                <p className="text-xs text-slate-400">
                  Lobiden <span className="font-mono text-amber-300">!şiir</span>,{' '}
                  <span className="font-mono text-amber-300">!çay</span>,{' '}
                  <span className="font-mono text-amber-300">!kahve</span>,{' '}
                  <span className="font-mono text-amber-300">!aşkölçer</span>,{' '}
                  <span className="font-mono text-amber-300">!gününsözü</span>,{' '}
                  <span className="font-mono text-amber-300">!efkar</span> ve{' '}
                  <span className="font-mono text-amber-300">!kapak</span> komutlarıyla çalışır veya aşağıdan tek tıkla gönderilir.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              value={moduleNick1}
              onChange={(e) => setModuleNick1(e.target.value)}
              placeholder="1. Hedef Nick (ör. Ayşe — isteğe bağlı)"
              className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              value={moduleNick2}
              onChange={(e) => setModuleNick2(e.target.value)}
              placeholder="2. Nick (Uyum Ölçer için — isteğe bağlı)"
              className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="text"
              value={moduleTopic}
              onChange={(e) => setModuleTopic(e.target.value)}
              placeholder="Şiir/Mani konusu (ör. aşk, gece, arabesk)"
              className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const target = moduleTopic.trim() || (moduleNick1.trim() ? `@${moduleNick1.trim().replace(/^@+/, '')}` : '');
                onRunLobbyModule(target ? `!şiir ${target}` : '!şiir');
              }}
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 cursor-pointer"
            >
              📜 Şiir / Mani Yolla
            </button>
            {(['!çay', '!kahve', '!ıhlamur', '!limonata'] as const).map((itemCmd) => (
              <button
                key={itemCmd}
                type="button"
                onClick={() => {
                  const target = moduleNick1.trim().replace(/^@+/, '');
                  onRunLobbyModule(target ? `${itemCmd} @${target}` : itemCmd);
                }}
                className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 cursor-pointer"
              >
                ☕ {itemCmd.replace('!', '').toUpperCase()} İkram Et
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                const n1 = moduleNick1.trim().replace(/^@+/, '');
                const n2 = moduleNick2.trim().replace(/^@+/, '');
                const args = [n1, n2].filter(Boolean).join(' ');
                onRunLobbyModule(args ? `!aşkölçer ${args}` : '!aşkölçer');
              }}
              className="rounded-lg border border-pink-500/40 bg-pink-500/10 px-3 py-1.5 text-xs font-medium text-pink-200 hover:bg-pink-500/20 cursor-pointer"
            >
              💘 Aşk / Uyum Ölçer
            </button>
            <button
              type="button"
              onClick={() => onRunLobbyModule('!gününsözü')}
              className="rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/20 cursor-pointer"
            >
              📜 Günün Sözü
            </button>
            <button
              type="button"
              onClick={() => onRunLobbyModule('!efkar')}
              className="rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/20 cursor-pointer"
            >
              🌙 Efkarlı Söz
            </button>
            <button
              type="button"
              onClick={() => onRunLobbyModule('!tavsiye')}
              className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
            >
              🌿 Günün Tavsiyesi
            </button>
            <button
              type="button"
              onClick={() => {
                const target = moduleNick1.trim().replace(/^@+/, '');
                onRunLobbyModule(target ? `!kapak @${target}` : '!kapak');
              }}
              className="rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/50 cursor-pointer"
            >
              😎 Tatlı Kapak / Takıl
            </button>
          </div>
        </section>
      )}

      {/* Weekly Lobby Score & Competition Archive */}
      {(onArchiveCurrentWeek || onAnnounceWeeklyChampions) && (
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              <Trophy className="h-5 w-5 text-amber-400" />
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Haftalık Lobi Skor &amp; Yarışma Arşivi
                </h2>
                <p className="text-xs text-slate-400">
                  Bilgi yarışması, kelime üretme ve masa oyunlarından toplanan haftalık puan birincilerini duyurun ve arşivleyin.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onAnnounceWeeklyChampions && (
                <button
                  type="button"
                  onClick={() => onAnnounceWeeklyChampions()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Haftalık Birincileri Duyur
                </button>
              )}
              {onArchiveCurrentWeek && (
                <button
                  type="button"
                  disabled={sortedLeaders.length === 0}
                  onClick={() => onArchiveCurrentWeek(false)}
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Haftayı Arşivle
                </button>
              )}
              {onArchiveCurrentWeek && (
                <button
                  type="button"
                  disabled={sortedLeaders.length === 0}
                  onClick={() => onArchiveCurrentWeek(true)}
                  className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
                >
                  Arşivle &amp; Yeni Haftaya Başla
                </button>
              )}
            </div>
          </div>

          {sortedLeaders.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {sortedLeaders.slice(0, 3).map(([name, pts], idx) => (
                <div
                  key={name}
                  className={`rounded-xl border p-4 ${
                    idx === 0
                      ? 'border-amber-500/60 bg-amber-500/10'
                      : 'border-slate-800 bg-[#0B0F17]'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-amber-400">
                    {idx === 0 ? '1. Haftalık Lider' : idx === 1 ? '2. Sıra' : '3. Sıra'}
                  </div>
                  <div className="mt-1 font-display text-base font-bold text-slate-100 truncate">
                    {name}
                  </div>
                  <div className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-slate-300">
                    {pts} puan
                  </div>
                </div>
              ))}
            </div>
          )}

          {weeklyArchives.length === 0 ? (
            <p className="rounded-lg border border-slate-800 bg-[#0B0F17] py-6 text-center text-xs text-slate-500">
              Henüz arşivlenen hafta yok. Puanlar biriktikçe &ldquo;Haftayı Arşivle&rdquo; ile geçmiş şampiyonlar listesi oluşturabilirsiniz.
            </p>
          ) : (
            <div className="divide-y divide-slate-800/70 rounded-lg border border-slate-800 bg-[#0B0F17]">
              {weeklyArchives.map((arch) => (
                <div
                  key={arch.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono tabular-nums font-semibold text-amber-400">
                        {arch.weekLabel}
                      </span>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400">
                        {arch.totalPlayers} oyuncu · {arch.totalPoints} toplam puan
                      </span>
                    </div>
                    <div className="text-slate-200">
                      {arch.topWinners.map((w, i) => (
                        <span key={`${arch.id}-${w.name}`} className="mr-3">
                          <strong>{i + 1}.</strong> {w.name} ({w.points}p)
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onAnnounceWeeklyChampions && (
                      <button
                        type="button"
                        onClick={() => onAnnounceWeeklyChampions(arch)}
                        className="rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1 text-[11px] text-amber-300 hover:border-amber-500/50 cursor-pointer"
                      >
                        Tekrar Duyur
                      </button>
                    )}
                    {onDeleteWeeklyArchive && (
                      <button
                        type="button"
                        onClick={() => onDeleteWeeklyArchive(arch.id)}
                        className="rounded-md border border-slate-700 bg-[#131A26] px-2 py-1 text-[11px] text-slate-400 hover:text-red-300 cursor-pointer"
                      >
                        Sil
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
